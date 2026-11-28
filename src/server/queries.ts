import "server-only";

import { db } from "@/lib/db";
import { Prisma } from "@/generated/prisma/client";
import { type Actor } from "@/server/authorization";

export const publicUser = {
    id: true,
    name: true,
    email: true,
    phone: true,
    address: true,
    role: true,
    status: true,
    verified: true,
    createdAt: true
} as const;

export const ownerView = {
    id: true,
    name: true,
    email: true,
    status: true,
    verified: true
} as const;

export const accountView = {
    owner: {
        select: ownerView
    }
} as const;

export const txView = {
    sender: {
        select: {
            id: true,
            number: true,
            ownerId: true
        }
    },
    receiver: {
        select: {
            id: true,
            number: true,
            ownerId: true
        }
    },
    entries: true
} as const;

export const loanView = {
    customer: {
        select: ownerView
    },
    account: {
        select: {
            number: true,
            id: true
        }
    },
    installments: {
        orderBy: {
            number: "asc" as const
        }
    }
} as const;

export const accountScope = (a: Actor) =>
    a.role === "CUSTOMER"
        ? {
            ownerId: a.id
        }
        : {};

export const txScope = (
    a: Actor
): Prisma.TransactionWhereInput =>
    a.role === "CUSTOMER"
        ? {
            OR: [
                {
                    sender: {
                        ownerId: a.id
                    }
                },
                {
                    receiver: {
                        ownerId: a.id
                    }
                }
            ]
        }
        : {};

export async function dashboard(a: Actor) {
    const own = accountScope(a);
    const scope = txScope(a);

    const begin = new Date();

    begin.setUTCDate(1);
    begin.setUTCHours(0, 0, 0, 0);
    begin.setUTCMonth(
        begin.getUTCMonth() - 5
    );

    const [
        accounts,
        transactions,
        totalCustomers,
        loanGroups,
        pendingRequests,
        recent,
        newCustomers,
        createdAccounts,
        verificationPending,
        flaggedCount,
        transactionCount,
        depositSum,
        withdrawalSum,
        pendingTransactions
    ] = await Promise.all([
        db.bankAccount.findMany({
            where: own,
            select: {
                id: true,
                type: true,
                balance: true,
                number: true,
                status: true,
                dailyLimit: true,
                singleLimit: true,
                minimumBalance: true,
                label: true,
                createdAt: true,
                ownerId: true
            }
        }),

        db.transaction.findMany({
            where: {
                AND: [
                    scope,
                    {
                        status: "COMPLETED",
                        createdAt: {
                            gte: begin
                        }
                    }
                ]
            },
            include: {
                entries: {
                    include: {
                        account: {
                            select: {
                                ownerId: true
                            }
                        }
                    }
                }
            }
        }),

        a.role === "CUSTOMER"
            ? Promise.resolve(0)
            : db.user.count({
                where: {
                    role: "CUSTOMER"
                }
            }),

        db.loan.groupBy({
            by: [
                "status"
            ],
            where:
                a.role === "CUSTOMER"
                    ? {
                        customerId: a.id
                    }
                    : {},
            _count: {
                _all: true
            }
        }),

        db.bankingRequest.count({
            where: {
                status: "PENDING",
                account: own
            }
        }),

        db.transaction.findMany({
            where: scope,
            include: txView,
            orderBy: {
                createdAt: "desc"
            },
            take: 6
        }),

        a.role === "CUSTOMER"
            ? Promise.resolve(0)
            : db.user.count({
                where: {
                    role: "CUSTOMER",
                    createdAt: {
                        gte: new Date(
                            new Date().setUTCHours(
                                0,
                                0,
                                0,
                                0
                            )
                        )
                    }
                }
            }),

        db.bankAccount.count({
            where: {
                ...own,
                createdAt: {
                    gte: new Date(
                        new Date().setUTCHours(
                            0,
                            0,
                            0,
                            0
                        )
                    )
                }
            }
        }),

        a.role === "CUSTOMER"
            ? Promise.resolve(0)
            : db.user.count({
                where: {
                    role: "CUSTOMER",
                    verified: false
                }
            }),

        db.transaction.count({
            where: {
                AND: [
                    scope,
                    {
                        flagged: true
                    }
                ]
            }
        }),

        db.transaction.count({
            where: scope
        }),

        db.transaction.aggregate({
            where: {
                AND: [
                    scope,
                    {
                        type: "DEPOSIT",
                        status: "COMPLETED"
                    }
                ]
            },
            _sum: {
                amount: true
            }
        }),

        db.transaction.aggregate({
            where: {
                AND: [
                    scope,
                    {
                        type: "WITHDRAWAL",
                        status: "COMPLETED"
                    }
                ]
            },
            _sum: {
                amount: true
            }
        }),

        db.transaction.count({
            where: {
                AND: [
                    scope,
                    {
                        status: "PENDING"
                    }
                ]
            }
        })
    ]);

    const months = Array.from(
        {
            length: 6
        },
        (_, i) => {
            const d = new Date(begin);

            d.setUTCMonth(
                d.getUTCMonth() + i
            );

            return {
                key: d.toISOString().slice(0, 7),

                month: d.toLocaleString("en", {
                    month: "short",
                    timeZone: "UTC"
                }),

                deposit: 0,
                withdrawal: 0,
                spending: 0,
                volume: 0,
                count: 0
            };
        }
    );

    const types: Record<string, number> = {};

    for (const t of transactions) {
        const m = months.find(
            (x) =>
                x.key ===
                t.createdAt.toISOString().slice(0, 7)
        );

        if (!m) {
            continue;
        }

        const n = Number(t.amount);

        types[t.type] =
            (types[t.type] ?? 0) + 1;

        m.volume += n;
        m.count++;

        if (t.type === "DEPOSIT") {
            m.deposit += n;
        }

        if (t.type === "WITHDRAWAL") {
            m.withdrawal += n;
        }

        const myEntries = t.entries.filter(
            (e) =>
                a.role !== "CUSTOMER" ||
                e.account.ownerId === a.id
        );

        m.spending += myEntries
            .filter((e) => e.direction === "DEBIT")
            .reduce(
                (s, e) => s + Number(e.amount),
                0
            );
    }

    const balance = accounts.reduce(
        (sum, x) => sum.plus(x.balance),
        new Prisma.Decimal(0)
    );

    const distribution = [
        "SAVINGS",
        "CURRENT",
        "BUSINESS"
    ].map((name) => ({
        name,
        value: accounts.filter(
            (x) => x.type === name
        ).length
    }));

    const loans = loanGroups.map((x) => ({
        name: x.status,
        value: x._count._all
    }));

    return {
        accounts,
        totalCustomers,
        balance: balance.toString(),

        deposit:
            depositSum._sum.amount?.toString() ?? "0",

        withdrawal:
            withdrawalSum._sum.amount?.toString() ?? "0",

        transactionCount,
        pendingRequests,
        recent,
        months,
        distribution,
        loans,

        types: Object.entries(types).map(
            ([name, value]) => ({
                name,
                value
            })
        ),

        newCustomers,
        createdAccounts,
        verificationPending,
        flaggedCount,
        pendingTransactions
    };
}