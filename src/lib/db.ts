import "server-only";

import { PrismaClient } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const globalDb = globalThis as unknown as {
    prisma?: PrismaClient;
};

function makeClient() {
    const connectionString = process.env.DATABASE_URL;

    if (!connectionString) {
        throw new Error("DATABASE_URL is required");
    }

    return new PrismaClient({
        adapter: new PrismaPg({
            connectionString
        })
    });
}

export const db = globalDb.prisma ?? makeClient();

if (process.env.NODE_ENV !== "production") {
    globalDb.prisma = db;
}