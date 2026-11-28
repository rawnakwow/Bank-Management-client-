import "server-only";

import {
    randomUUID,
    randomInt,
    createHash
} from "node:crypto";

import bcrypt from "bcryptjs";

import { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";

import {
    HttpError,
    permit,
    owned,
    type Actor
} from "@/server/authorization";

import type { z } from "zod";

import {
    transferSchema,
    requestSchema,
    loanSchema,
    customerSchema,
    accountSchema,
    accountUpdateSchema
} from "@/schemas/banking";

const D = (s: string | number) =>
    new Prisma.Decimal(s);

const ref = () =>
    "NX-" + randomUUID().toUpperCase();

type Tx = Prisma.TransactionClient;

export async function serial<T>(
    fn: (tx: Tx) => Promise<T>
): Promise<T> {
    for (let i = 0; i < 4; i++) {
        try {
            return await db.$transaction(fn, {
                isolationLevel:
                    Prisma.TransactionIsolationLevel.Serializable
            });
        } catch (e) {
            if (
                (e as { code?: string }).code !== "P2034" ||
                i === 3
            ) {
                throw e;
            }

            await new Promise((r) =>
                setTimeout(r, 20 * (i + 1))
            );
        }
    }

    throw new HttpError(409, "Please retry");
}

const audit = (
    tx: Tx,
    a: Actor,
    action: string,
    entityId: string,
    detail?: string
) =>
    tx.auditLog.create({
        data: {
            actorId: a.id,
            action,
            entityId,
            detail
        }
    });

async function account(
    tx: Tx,
    id: string
) {
    const v = await tx.bankAccount.findUnique({
        where: {
            id
        },
        include: {
            owner: {
                select: {
                    status: true
                }
            }
        }
    });

    if (!v) {
        throw new HttpError(404, "Account not found");
    }

    return v;
}

function active(
    v: Awaited<ReturnType<typeof account>>
) {
    if (
        v.status !== "ACTIVE" ||
        v.owner.status !== "ACTIVE"
    ) {
        throw new HttpError(
            409,
            "Account is not active"
        );
    }
}

function debitCheck(
    v: Awaited<ReturnType<typeof account>>,
    amount: Prisma.Decimal
) {
    active(v);

    if (
        v.balance.minus(amount).lt(v.minimumBalance)
    ) {
        throw new HttpError(
            400,
            "Insufficient available balance"
        );
    }
}

async function pinCheck(
    a: Actor,
    pin: string
) {
    const now = new Date();

    const u = await db.user.findUnique({
        where: {
            id: a.id
        },
        select: {
            pinHash: true
        }
    });

    const ok =
        !!u?.pinHash &&
        await bcrypt.compare(pin, u.pinHash);

    const allowed = await serial(async (tx) => {
        const row = await tx.pinAttempt.findUnique({
            where: {
                userId: a.id
            }
        });

        const expired =
            !row ||
            now.getTime() - row.windowStart.getTime() >
                15 * 60 * 1000;

        if (!expired && row.count >= 5) {
            return false;
        }

        await tx.pinAttempt.upsert({
            where: {
                userId: a.id
            },

            create: {
                userId: a.id,
                count: ok ? 0 : 1,
                windowStart: now
            },

            update: {
                count: ok
                    ? 0
                    : expired
                        ? 1
                        : row.count + 1,

                windowStart:
                    expired || ok
                        ? now
                        : row.windowStart
            }
        });

        return true;
    });

    if (!allowed) {
        throw new HttpError(
            429,
            "Too many PIN attempts. Try again in 15 minutes."
        );
    }

    if (!ok) {
        throw new HttpError(
            400,
            "Incorrect transaction PIN"
        );
    }
}

const digest = (s: string) =>
    createHash("sha256")
        .update(s)
        .digest("hex");

async function existing(
    tx: Tx,
    a: Actor,
    key: string,
    fingerprint: string
) {
    const prev = await tx.transaction.findUnique({
        where: {
            actorId_idempotencyKey: {
                actorId: a.id,
                idempotencyKey: key
            }
        }
    });

    if (
        prev &&
        prev.requestFingerprint !== fingerprint
    ) {
        throw new HttpError(
            409,
            "This request key has already been used"
        );
    }

    return prev;
}

// TRANSFER MONEY

export async function transfer(
    a: Actor,
    input: z.infer<typeof transferSchema>
) {
    permit(a, "CUSTOMER");

    await pinCheck(a, input.pin);

    const amount = D(input.amount);

    const fingerprint = digest(
        JSON.stringify([
            input.sourceAccountId,
            input.recipientNumber,
            amount.toFixed(2),
            input.description
        ])
    );

    return serial(async (tx) => {
        const prev = await existing(
            tx,
            a,
            input.key,
            fingerprint
        );

        if (prev) {
            return prev;
        }

        const source = await account(
            tx,
            input.sourceAccountId
        );

        owned(a, source.ownerId);
        debitCheck(source, amount);

        const receiver =
            await tx.bankAccount.findUnique({
                where: {
                    number: input.recipientNumber
                },
                include: {
                    owner: {
                        select: {
                            status: true
                        }
                    }
                }
            });

        if (!receiver) {
            throw new HttpError(
                404,
                "Recipient account not found"
            );
        }

        active(receiver);

        if (source.id === receiver.id) {
            throw new HttpError(
                400,
                "Choose another account"
            );
        }

        if (amount.gt(source.singleLimit)) {
            throw new HttpError(
                400,
                "Single transfer limit exceeded"
            );
        }

        const today = new Date();

        today.setUTCHours(0, 0, 0, 0);

        const sum = await tx.transaction.aggregate({
            where: {
                senderId: source.id,
                type: "TRANSFER",
                status: "COMPLETED",
                createdAt: {
                    gte: today
                }
            },
            _sum: {
                amount: true
            }
        });

        if (
            (sum._sum.amount ?? D(0))
                .plus(amount)
                .gt(source.dailyLimit)
        ) {
            throw new HttpError(
                400,
                "Daily transfer limit exceeded"
            );
        }

        await tx.bankAccount.update({
            where: {
                id: source.id
            },
            data: {
                balance: {
                    decrement: amount
                }
            }
        });

        await tx.bankAccount.update({
            where: {
                id: receiver.id
            },
            data: {
                balance: {
                    increment: amount
                }
            }
        });

        return tx.transaction.create({
            data: {
                reference: ref(),
                actorId: a.id,
                idempotencyKey: input.key,
                requestFingerprint: fingerprint,
                senderId: source.id,
                receiverId: receiver.id,
                type: "TRANSFER",
                amount,
                description: input.description,

                entries: {
                    create: [
                        {
                            accountId: source.id,
                            direction: "DEBIT",
                            amount
                        },
                        {
                            accountId: receiver.id,
                            direction: "CREDIT",
                            amount
                        }
                    ]
                }
            }
        });
    });
}

// CREATE DEPOSIT / WITHDRAWAL REQUEST

export async function createRequest(
    a: Actor,
    input: z.infer<typeof requestSchema>
) {
    permit(a, "CUSTOMER");

    return serial(async (tx) => {
        const acc = await account(
            tx,
            input.accountId
        );

        owned(a, acc.ownerId);
        active(acc);

        const amount = D(input.amount);

        if (input.type === "WITHDRAWAL") {
            debitCheck(acc, amount);
        }

        return tx.bankingRequest.create({
            data: {
                ...input,
                amount
            }
        });
    });
}

// ADMIN APPROVES OR REJECTS REQUEST

export async function decideRequest(
    a: Actor,
    id: string,
    decision: string,
    reason: string
) {
    permit(a, "ADMIN");

    return serial(async (tx) => {
        const r = await tx.bankingRequest.findUnique({
            where: {
                id
            }
        });

        if (!r) {
            throw new HttpError(
                404,
                "Request not found"
            );
        }

        if (r.status !== "PENDING") {
            throw new HttpError(
                409,
                "Request already decided"
            );
        }

        if (decision === "REJECT") {
            if (!reason.trim()) {
                throw new HttpError(
                    400,
                    "A reason is required"
                );
            }

            await audit(
                tx,
                a,
                "REJECT_REQUEST",
                id,
                reason
            );

            return tx.bankingRequest.update({
                where: {
                    id
                },
                data: {
                    status: "REJECTED",
                    decisionReason: reason,
                    decidedBy: a.id,
                    decidedAt: new Date()
                }
            });
        }

        const acc = await account(
            tx,
            r.accountId
        );

        active(acc);

        const withdrawal =
            r.type === "WITHDRAWAL";

        if (withdrawal) {
            debitCheck(acc, r.amount);
        }

        await tx.bankAccount.update({
            where: {
                id: acc.id
            },
            data: {
                balance: withdrawal
                    ? {
                        decrement: r.amount
                    }
                    : {
                        increment: r.amount
                    }
            }
        });

        const tr = await tx.transaction.create({
            data: {
                reference: ref(),
                actorId: a.id,
                type: r.type,
                amount: r.amount,
                description: r.description,

                senderId: withdrawal
                    ? acc.id
                    : null,

                receiverId: withdrawal
                    ? null
                    : acc.id,

                entries: {
                    create: {
                        accountId: acc.id,
                        direction: withdrawal
                            ? "DEBIT"
                            : "CREDIT",
                        amount: r.amount
                    }
                }
            }
        });

        await audit(
            tx,
            a,
            "APPROVE_REQUEST",
            id
        );

        return tx.bankingRequest.update({
            where: {
                id
            },
            data: {
                status: "APPROVED",
                decidedBy: a.id,
                decidedAt: new Date(),
                transactionId: tr.id
            }
        });
    });
}

// CREATE CUSTOMER

export async function createCustomer(
    a: Actor,
    input: z.infer<typeof customerSchema>
) {
    permit(a, "ADMIN", "STAFF");

    const {
        password,
        pin,
        ...data
    } = input;

    const [
        passwordHash,
        pinHash
    ] = await Promise.all([
        bcrypt.hash(password, 12),
        bcrypt.hash(pin, 12)
    ]);

    return serial(async (tx) => {
        const user = await tx.user.create({
            data: {
                ...data,
                email: data.email.toLowerCase(),
                passwordHash,
                pinHash,
                role: "CUSTOMER"
            },

            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                status: true,
                verified: true
            }
        });

        await audit(
            tx,
            a,
            "REGISTER_CUSTOMER",
            user.id
        );

        return user;
    });
}

// CREATE BANK ACCOUNT

export async function createAccount(
    a: Actor,
    input: z.infer<typeof accountSchema>
) {
    permit(a, "ADMIN", "STAFF");

    return serial(async (tx) => {
        const user = await tx.user.findUnique({
            where: {
                id: input.ownerId
            }
        });

        if (
            !user ||
            user.role !== "CUSTOMER" ||
            user.status !== "ACTIVE" ||
            !user.verified
        ) {
            throw new HttpError(
                400,
                "Choose an active verified customer"
            );
        }

        const item = await tx.bankAccount.create({
            data: {
                ...input,
                number: String(
                    randomInt(
                        1000000000,
                        10000000000
                    )
                )
            }
        });

        await audit(
            tx,
            a,
            "CREATE_ACCOUNT",
            item.id
        );

        return item;
    });
}

// UPDATE BANK ACCOUNT

export async function updateAccount(
    a: Actor,
    id: string,
    input: z.infer<typeof accountUpdateSchema>
) {
    permit(a, "ADMIN");

    return serial(async (tx) => {
        const acc = await account(tx, id);

        const single = input.singleLimit
            ? D(input.singleLimit)
            : acc.singleLimit;

        const daily = input.dailyLimit
            ? D(input.dailyLimit)
            : acc.dailyLimit;

        if (single.gt(daily)) {
            throw new HttpError(
                400,
                "Single limit cannot exceed daily limit"
            );
        }

        const updated = await tx.bankAccount.update({
            where: {
                id
            },
            data: input
        });

        await audit(
            tx,
            a,
            "UPDATE_ACCOUNT",
            id,
            JSON.stringify(input)
        );

        return updated;
    });
}

// CUSTOMER APPLIES FOR LOAN

export async function applyLoan(
    a: Actor,
    input: z.infer<typeof loanSchema>
) {
    permit(a, "CUSTOMER");

    return serial(async (tx) => {
        const acc = await account(
            tx,
            input.accountId
        );

        owned(a, acc.ownerId);
        active(acc);

        if (
            D(input.amount)
                .mul(100)
                .lt(input.duration)
        ) {
            throw new HttpError(
                400,
                "Amount too small for installment count"
            );
        }

        return tx.loan.create({
            data: {
                ...input,
                customerId: a.id,
                amount: D(input.amount),
                income: D(input.income)
            }
        });
    });
}

// STAFF REVIEWS LOAN

export async function reviewLoan(
    a: Actor,
    id: string,
    text: string
) {
    permit(a, "STAFF");

    return serial(async (tx) => {
        const loan = await tx.loan.findUnique({
            where: {
                id
            }
        });

        if (!loan) {
            throw new HttpError(
                404,
                "Loan not found"
            );
        }

        if (
            ![
                "PENDING",
                "UNDER_REVIEW"
            ].includes(loan.status)
        ) {
            throw new HttpError(
                409,
                "Application already decided"
            );
        }

        await tx.loanNote.create({
            data: {
                loanId: id,
                staffId: a.id,
                text
            }
        });

        await audit(
            tx,
            a,
            "FORWARD_LOAN",
            id
        );

        return tx.loan.update({
            where: {
                id
            },
            data: {
                status: "UNDER_REVIEW"
            }
        });
    });
}

// ADMIN APPROVES OR REJECTS LOAN

export async function decideLoan(
    a: Actor,
    id: string,
    decision: string,
    reason: string
) {
    permit(a, "ADMIN");

    return serial(async (tx) => {
        const l = await tx.loan.findUnique({
            where: {
                id
            }
        });

        if (!l) {
            throw new HttpError(
                404,
                "Loan not found"
            );
        }

        if (
            ![
                "PENDING",
                "UNDER_REVIEW"
            ].includes(l.status)
        ) {
            throw new HttpError(
                409,
                "Application already decided"
            );
        }

        if (decision === "REJECT") {
            if (!reason.trim()) {
                throw new HttpError(
                    400,
                    "A reason is required"
                );
            }

            await audit(
                tx,
                a,
                "REJECT_LOAN",
                id,
                reason
            );

            return tx.loan.update({
                where: {
                    id
                },
                data: {
                    status: "REJECTED",
                    decisionReason: reason
                }
            });
        }

        const acc = await account(
            tx,
            l.accountId
        );

        active(acc);

        await tx.bankAccount.update({
            where: {
                id: acc.id
            },
            data: {
                balance: {
                    increment: l.amount
                }
            }
        });

        const tr = await tx.transaction.create({
            data: {
                reference: ref(),
                actorId: a.id,
                receiverId: acc.id,
                type: "LOAN_DISBURSEMENT",
                amount: l.amount,
                description:
                    "Simulated zero-interest loan disbursement",

                entries: {
                    create: {
                        accountId: acc.id,
                        direction: "CREDIT",
                        amount: l.amount
                    }
                }
            }
        });

        const cents = BigInt(
            l.amount.mul(100).toFixed(0)
        );

        const base =
            cents / BigInt(l.duration);

        const rem =
            cents % BigInt(l.duration);

        const start = new Date();

        await tx.installment.createMany({
            data: Array.from(
                {
                    length: l.duration
                },
                (_, i) => {
                    const due = new Date(
                        Date.UTC(
                            start.getUTCFullYear(),
                            start.getUTCMonth() + i + 1,
                            1
                        )
                    );

                    return {
                        loanId: id,
                        number: i + 1,
                        dueAt: due,
                        amount: D(
                            (
                                base +
                                (BigInt(i) < rem ? BigInt(1) : BigInt(0))
                            ).toString()
                        ).div(100)
                    };
                }
            )
        });

        await audit(
            tx,
            a,
            "APPROVE_AND_DISBURSE_LOAN",
            id
        );

        return tx.loan.update({
            where: {
                id
            },
            data: {
                status: "ACTIVE",
                outstanding: l.amount,
                disbursementId: tr.id
            }
        });
    });
}

// CUSTOMER REPAYS LOAN

export async function repay(
    a: Actor,
    id: string,
    pin: string,
    key: string
) {
    permit(a, "CUSTOMER");

    await pinCheck(a, pin);

    const fingerprint = digest("repay:" + id);

    return serial(async (tx) => {
        const prev = await existing(
            tx,
            a,
            key,
            fingerprint
        );

        if (prev) {
            return prev;
        }

        const l = await tx.loan.findUnique({
            where: {
                id
            },
            include: {
                installments: {
                    where: {
                        paidAt: null
                    },
                    orderBy: {
                        number: "asc"
                    },
                    take: 1
                }
            }
        });

        if (!l) {
            throw new HttpError(
                404,
                "Loan not found"
            );
        }

        owned(a, l.customerId);

        const item = l.installments[0];

        if (
            l.status !== "ACTIVE" ||
            !item
        ) {
            throw new HttpError(
                409,
                "No outstanding installment"
            );
        }

        const acc = await account(
            tx,
            l.accountId
        );

        owned(a, acc.ownerId);
        debitCheck(acc, item.amount);

        await tx.bankAccount.update({
            where: {
                id: acc.id
            },
            data: {
                balance: {
                    decrement: item.amount
                }
            }
        });

        const tr = await tx.transaction.create({
            data: {
                reference: ref(),
                actorId: a.id,
                idempotencyKey: key,
                requestFingerprint: fingerprint,
                senderId: acc.id,
                type: "LOAN_REPAYMENT",
                amount: item.amount,
                description:
                    "Loan installment " + item.number,

                entries: {
                    create: {
                        accountId: acc.id,
                        direction: "DEBIT",
                        amount: item.amount
                    }
                }
            }
        });

        await tx.installment.update({
            where: {
                id: item.id
            },
            data: {
                paidAt: new Date(),
                transactionId: tr.id
            }
        });

        const remaining =
            l.outstanding.minus(item.amount);

        await tx.loan.update({
            where: {
                id
            },
            data: {
                outstanding: remaining,
                status: remaining.eq(0)
                    ? "COMPLETED"
                    : "ACTIVE"
            }
        });

        return tr;
    });
}