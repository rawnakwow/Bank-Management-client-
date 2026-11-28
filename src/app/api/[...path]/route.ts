import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { db } from "@/lib/db";

import {
    actor,
    permit,
    owned,
    HttpError
} from "@/server/authorization";

import * as bank from "@/server/banking";
import * as s from "@/schemas/banking";

import {
    dashboard,
    accountScope,
    txScope,
    publicUser,
    accountView,
    txView,
    loanView
} from "@/server/queries";

import type { Prisma } from "@/generated/prisma/client";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Context = {
    params: Promise<{
        path: string[];
    }>;
};

const out = (
    data: unknown,
    status = 200
) =>
    NextResponse.json(data, {
        status,
        headers: {
            "Cache-Control": "private, no-store"
        }
    });

async function handle(
    req: NextRequest,
    ctx: Context
) {
    try {
        const a = await actor();

        const [
            resource,
            id,
            action,
            ...extra
        ] = (await ctx.params).path;

        if (extra.length) {
            throw new HttpError(
                404,
                "Endpoint not found"
            );
        }

        const method = req.method;
        const q = req.nextUrl.searchParams;

        const page = Math.max(
            1,
            Math.min(
                100000,
                Number(q.get("page")) || 1
            )
        );

        const take = 15;
        const skip = (page - 1) * take;

        const search = (
            q.get("search") || ""
        ).slice(0, 100);

        const json = () =>
            req.json().catch(() => {
                throw new HttpError(
                    400,
                    "Invalid JSON"
                );
            });

        // Request origin protection

        if (
            method !== "GET" &&
            req.headers.get("origin") &&
            req.headers.get("origin") !==
                req.nextUrl.origin
        ) {
            throw new HttpError(
                403,
                "Invalid request origin"
            );
        }

        // CURRENT USER

        if (
            resource === "me" &&
            method === "GET" &&
            !id
        ) {
            return out(a);
        }

        // DASHBOARD

        if (
            resource === "dashboard" &&
            method === "GET" &&
            !id
        ) {
            return out(await dashboard(a));
        }

        // ACCOUNTS

        if (resource === "accounts") {
            if (method === "GET" && !id) {
                const where: Prisma.BankAccountWhereInput = {
                    ...accountScope(a),

                    ...(search
                        ? {
                            OR: [
                                {
                                    number: {
                                        contains: search
                                    }
                                },
                                {
                                    owner: {
                                        name: {
                                            contains: search,
                                            mode: "insensitive"
                                        }
                                    }
                                }
                            ]
                        }
                        : {})
                };

                const [
                    items,
                    total
                ] = await Promise.all([
                    db.bankAccount.findMany({
                        where,
                        include: accountView,
                        orderBy: {
                            createdAt: "desc"
                        },
                        skip,
                        take
                    }),

                    db.bankAccount.count({
                        where
                    })
                ]);

                return out({
                    items,
                    total,
                    page
                });
            }

            if (method === "POST" && !id) {
                return out(
                    await bank.createAccount(
                        a,
                        s.accountSchema.parse(
                            await json()
                        )
                    ),
                    201
                );
            }

            if (
                id &&
                method === "GET" &&
                !action
            ) {
                const item =
                    await db.bankAccount.findUnique({
                        where: {
                            id
                        },
                        include: accountView
                    });

                if (!item) {
                    throw new HttpError(
                        404,
                        "Account not found"
                    );
                }

                owned(a, item.ownerId);

                return out(item);
            }

            if (
                id &&
                method === "PATCH" &&
                !action
            ) {
                return out(
                    await bank.updateAccount(
                        a,
                        id,
                        s.accountUpdateSchema.parse(
                            await json()
                        )
                    )
                );
            }

            if (
                id &&
                method === "GET" &&
                action === "statement"
            ) {
                const acc =
                    await db.bankAccount.findUnique({
                        where: {
                            id
                        }
                    });

                if (!acc) {
                    throw new HttpError(
                        404,
                        "Account not found"
                    );
                }

                owned(a, acc.ownerId);

                const dates: Prisma.DateTimeFilter = {};

                if (q.get("from")) {
                    dates.gte = new Date(
                        q.get("from") + "T00:00:00Z"
                    );
                }

                if (q.get("to")) {
                    const d = new Date(
                        q.get("to") + "T00:00:00Z"
                    );

                    d.setUTCDate(
                        d.getUTCDate() + 1
                    );

                    dates.lt = d;
                }

                return out(
                    await db.transactionEntry.findMany({
                        where: {
                            accountId: id,
                            transaction: {
                                createdAt: dates
                            }
                        },

                        include: {
                            transaction: true
                        },

                        orderBy: {
                            transaction: {
                                createdAt: "desc"
                            }
                        }
                    })
                );
            }
        }

        // CUSTOMERS

        if (resource === "customers") {
            permit(a, "ADMIN", "STAFF");

            if (method === "GET" && !id) {
                const where: Prisma.UserWhereInput = {
                    role: "CUSTOMER",

                    ...(search
                        ? {
                            OR: [
                                {
                                    name: {
                                        contains: search,
                                        mode: "insensitive"
                                    }
                                },
                                {
                                    email: {
                                        contains: search,
                                        mode: "insensitive"
                                    }
                                },
                                {
                                    id: {
                                        contains: search
                                    }
                                }
                            ]
                        }
                        : {})
                };

                const [
                    items,
                    total
                ] = await Promise.all([
                    db.user.findMany({
                        where,
                        select: publicUser,
                        skip,
                        take,
                        orderBy: {
                            createdAt: "desc"
                        }
                    }),

                    db.user.count({
                        where
                    })
                ]);

                return out({
                    items,
                    total,
                    page
                });
            }

            if (method === "POST" && !id) {
                return out(
                    await bank.createCustomer(
                        a,
                        s.customerSchema.parse(
                            await json()
                        )
                    ),
                    201
                );
            }

            if (
                id &&
                method === "GET" &&
                !action
            ) {
                const u = await db.user.findFirst({
                    where: {
                        id,
                        role: "CUSTOMER"
                    },

                    select: {
                        ...publicUser,
                        accounts: true
                    }
                });

                if (!u) {
                    throw new HttpError(
                        404,
                        "Customer not found"
                    );
                }

                const history =
                    await db.transaction.findMany({
                        where: {
                            OR: [
                                {
                                    sender: {
                                        ownerId: id
                                    }
                                },
                                {
                                    receiver: {
                                        ownerId: id
                                    }
                                }
                            ]
                        },

                        include: txView,

                        orderBy: {
                            createdAt: "desc"
                        },

                        take: 20
                    });

                return out({
                    ...u,
                    history
                });
            }

            if (
                id &&
                method === "PATCH" &&
                !action
            ) {
                const input = z.object({
                    verified: z.boolean().optional(),

                    status: z.enum([
                        "ACTIVE",
                        "INACTIVE",
                        "BLOCKED"
                    ]).optional()
                }).parse(await json());

                if (input.status) {
                    permit(a, "ADMIN");
                }

                return out(
                    await bank.serial(async (tx) => {
                        const u =
                            await tx.user.findFirst({
                                where: {
                                    id,
                                    role: "CUSTOMER"
                                }
                            });

                        if (!u) {
                            throw new HttpError(
                                404,
                                "Customer not found"
                            );
                        }

                        const updated =
                            await tx.user.update({
                                where: {
                                    id
                                },
                                data: input,
                                select: publicUser
                            });

                        await tx.auditLog.create({
                            data: {
                                actorId: a.id,
                                action: "UPDATE_CUSTOMER",
                                entityId: id,
                                detail: JSON.stringify(input)
                            }
                        });

                        return updated;
                    })
                );
            }
        }

        // TRANSACTIONS

        if (resource === "transactions") {
            if (
                id === "transfer" &&
                method === "POST" &&
                !action
            ) {
                return out(
                    await bank.transfer(
                        a,
                        s.transferSchema.parse(
                            await json()
                        )
                    ),
                    201
                );
            }

            if (method === "GET" && !id) {
                const type = q.get("type");
                const status = q.get("status");

                const types = [
                    "DEPOSIT",
                    "WITHDRAWAL",
                    "TRANSFER",
                    "LOAN_DISBURSEMENT",
                    "LOAN_REPAYMENT"
                ] as const;

                const statuses = [
                    "PENDING",
                    "COMPLETED",
                    "FAILED",
                    "REVERSED"
                ] as const;

                const dates: Prisma.DateTimeFilter = {};

                if (q.get("from")) {
                    dates.gte = new Date(
                        q.get("from") + "T00:00:00Z"
                    );
                }

                if (q.get("to")) {
                    const d = new Date(
                        q.get("to") + "T00:00:00Z"
                    );

                    d.setUTCDate(
                        d.getUTCDate() + 1
                    );

                    dates.lt = d;
                }

                const where: Prisma.TransactionWhereInput = {
                    AND: [
                        txScope(a),

                        {
                            ...(search
                                ? {
                                    reference: {
                                        contains: search,
                                        mode: "insensitive"
                                    }
                                }
                                : {}),

                            ...(types.includes(
                                type as typeof types[number]
                            )
                                ? {
                                    type: type as typeof types[number]
                                }
                                : {}),

                            ...(statuses.includes(
                                status as typeof statuses[number]
                            )
                                ? {
                                    status: status as typeof statuses[number]
                                }
                                : {}),

                            createdAt: dates,

                            ...(a.role !== "CUSTOMER" &&
                                q.get("flagged") === "true"
                                ? {
                                    flagged: true
                                }
                                : {})
                        }
                    ]
                };

                const [
                    items,
                    total
                ] = await Promise.all([
                    db.transaction.findMany({
                        where,
                        include: txView,
                        skip,
                        take,
                        orderBy: {
                            createdAt: "desc"
                        }
                    }),

                    db.transaction.count({
                        where
                    })
                ]);

                return out({
                    items,
                    total,
                    page
                });
            }

            if (
                id &&
                method === "GET" &&
                !action
            ) {
                const item =
                    await db.transaction.findFirst({
                        where: {
                            AND: [
                                {
                                    id
                                },
                                txScope(a)
                            ]
                        },
                        include: txView
                    });

                if (!item) {
                    throw new HttpError(
                        404,
                        "Transaction not found"
                    );
                }

                return out(item);
            }

            if (
                id &&
                action === "flag" &&
                method === "PATCH"
            ) {
                permit(a, "ADMIN", "STAFF");

                const { reason } = z.object({
                    reason: z.string().min(3).max(500)
                }).parse(await json());

                return out(
                    await bank.serial(async (tx) => {
                        const t =
                            await tx.transaction.update({
                                where: {
                                    id
                                },
                                data: {
                                    flagged: true,
                                    flagReason: reason
                                }
                            });

                        await tx.auditLog.create({
                            data: {
                                actorId: a.id,
                                action: "FLAG_TRANSACTION",
                                entityId: id,
                                detail: reason
                            }
                        });

                        return t;
                    })
                );
            }
        }

        // DEPOSIT / WITHDRAWAL REQUESTS

        if (resource === "requests") {
            if (method === "GET" && !id) {
                const where: Prisma.BankingRequestWhereInput = {
                    account: accountScope(a),

                    ...(q.get("status") === "PENDING"
                        ? {
                            status: "PENDING"
                        }
                        : {}),

                    ...(q.get("type") === "DEPOSIT"
                        ? {
                            type: "DEPOSIT"
                        }
                        : q.get("type") === "WITHDRAWAL"
                            ? {
                                type: "WITHDRAWAL"
                            }
                            : {})
                };

                const [
                    items,
                    total
                ] = await Promise.all([
                    db.bankingRequest.findMany({
                        where,

                        include: {
                            account: {
                                include: accountView
                            }
                        },

                        skip,
                        take,

                        orderBy: {
                            createdAt: "desc"
                        }
                    }),

                    db.bankingRequest.count({
                        where
                    })
                ]);

                return out({
                    items,
                    total,
                    page
                });
            }

            if (method === "POST" && !id) {
                return out(
                    await bank.createRequest(
                        a,
                        s.requestSchema.parse(
                            await json()
                        )
                    ),
                    201
                );
            }

            if (
                id &&
                method === "PATCH" &&
                !action
            ) {
                const input =
                    s.decisionSchema.parse(
                        await json()
                    );

                return out(
                    await bank.decideRequest(
                        a,
                        id,
                        input.decision,
                        input.reason
                    )
                );
            }
        }

        // LOANS

        if (resource === "loans") {
            if (method === "GET" && !id) {
                const where: Prisma.LoanWhereInput = {
                    ...(a.role === "CUSTOMER"
                        ? {
                            customerId: a.id
                        }
                        : {}),

                    ...(search
                        ? {
                            OR: [
                                {
                                    type: {
                                        contains: search,
                                        mode: "insensitive"
                                    }
                                },
                                {
                                    id: {
                                        contains: search
                                    }
                                }
                            ]
                        }
                        : {})
                };

                const [
                    items,
                    total
                ] = await Promise.all([
                    db.loan.findMany({
                        where,
                        include: loanView,
                        skip,
                        take,
                        orderBy: {
                            createdAt: "desc"
                        }
                    }),

                    db.loan.count({
                        where
                    })
                ]);

                return out({
                    items,
                    total,
                    page
                });
            }

            if (method === "POST" && !id) {
                return out(
                    await bank.applyLoan(
                        a,
                        s.loanSchema.parse(
                            await json()
                        )
                    ),
                    201
                );
            }

            if (
                id &&
                method === "GET" &&
                !action
            ) {
                const l = await db.loan.findUnique({
                    where: {
                        id
                    },

                    include: {
                        ...loanView,
                        notes: a.role !== "CUSTOMER"
                    }
                });

                if (!l) {
                    throw new HttpError(
                        404,
                        "Loan not found"
                    );
                }

                owned(a, l.customerId);

                return out(l);
            }

            if (
                id &&
                method === "PATCH" &&
                !action
            ) {
                const input =
                    s.decisionSchema.parse(
                        await json()
                    );

                return out(
                    await bank.decideLoan(
                        a,
                        id,
                        input.decision,
                        input.reason
                    )
                );
            }

            if (
                id &&
                action === "review" &&
                method === "PATCH"
            ) {
                const input =
                    s.noteSchema.parse(
                        await json()
                    );

                return out(
                    await bank.reviewLoan(
                        a,
                        id,
                        input.text
                    )
                );
            }

            if (
                id &&
                action === "repay" &&
                method === "POST"
            ) {
                const input =
                    s.repaySchema.parse(
                        await json()
                    );

                return out(
                    await bank.repay(
                        a,
                        id,
                        input.pin,
                        input.key
                    )
                );
            }
        }

        throw new HttpError(
            404,
            "Endpoint not found"
        );

    } catch (e) {
        if (e instanceof HttpError) {
            return out(
                {
                    message: e.message
                },
                e.status
            );
        }

        if (e instanceof z.ZodError) {
            return out(
                {
                    message:
                        e.issues[0]?.message ??
                        "Invalid input"
                },
                422
            );
        }

        const code = (e as { code?: string }).code;

        if (
            code === "P2002" ||
            code === "P2034"
        ) {
            return out(
                {
                    message:
                        "Conflicting or duplicate request. Check the latest status before retrying."
                },
                409
            );
        }

        if (code === "P2025") {
            return out(
                {
                    message: "Record not found"
                },
                404
            );
        }

        console.error(
            "Bank API error",
            code ?? "unexpected"
        );

        return out(
            {
                message: "Unable to complete the request"
            },
            500
        );
    }
}

export const GET = handle;
export const POST = handle;
export const PATCH = handle;