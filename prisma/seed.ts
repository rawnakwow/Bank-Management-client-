import "dotenv/config";

import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

const connectionString =
    process.env.DIRECT_URL || process.env.DATABASE_URL;

if (!connectionString) {
    throw new Error("Set database credentials");
}

const db = new PrismaClient({
    adapter: new PrismaPg({
        connectionString
    })
});

async function main() {
    const passwordHash = await bcrypt.hash("DemoBank!2026", 12);
    const pinHash = await bcrypt.hash("1234", 12);

    const people = [
        {
            email: "admin@nexabank.demo",
            name: "Alex Morgan",
            role: "ADMIN" as const
        },
        {
            email: "staff@nexabank.demo",
            name: "Maya Rahman",
            role: "STAFF" as const
        },
        {
            email: "customer@nexabank.demo",
            name: "John Ahmed",
            role: "CUSTOMER" as const
        },
        {
            email: "receiver@nexabank.demo",
            name: "Sarah Roy",
            role: "CUSTOMER" as const
        }
    ];

    for (const person of people) {
        const user = await db.user.upsert({
            where: {
                email: person.email
            },
            update: {},
            create: {
                ...person,
                passwordHash,
                pinHash,
                verified: true
            }
        });

        if (person.role === "CUSTOMER") {
            const numbers = person.email.startsWith("customer")
                ? ["1000000001", "1000000002"]
                : ["1000000003"];

            for (const [i, number] of numbers.entries()) {
                await db.$transaction(async (tx) => {
                    const old = await tx.bankAccount.findUnique({
                        where: {
                            number
                        }
                    });

                    if (old) {
                        return;
                    }

                    const acc = await tx.bankAccount.create({
                        data: {
                            number,
                            ownerId: user.id,
                            type: i === 0 ? "SAVINGS" : "CURRENT",
                            label:
                                i === 0
                                    ? "Everyday savings"
                                    : "Current account",
                            balance: i === 0 ? 85000 : 40000
                        }
                    });

                    await tx.transaction.create({
                        data: {
                            reference: "SEED-" + number,
                            actorId: user.id,
                            receiverId: acc.id,
                            type: "DEPOSIT",
                            amount: acc.balance,
                            description: "Fictional opening deposit",
                            entries: {
                                create: {
                                    accountId: acc.id,
                                    direction: "CREDIT",
                                    amount: acc.balance
                                }
                            }
                        }
                    });
                });
            }
        }
    }

    console.log(
        "Demo accounts ready. Password: DemoBank!2026; PIN: 1234"
    );
}

main()
    .catch((e) => {
        console.error(e);
        process.exitCode = 1;
    })
    .finally(() => db.$disconnect());