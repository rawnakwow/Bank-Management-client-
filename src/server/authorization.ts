import "server-only";

import { auth } from "@/auth";
import { db } from "@/lib/db";

import type { Role } from "@/generated/prisma/client";

export class HttpError extends Error {
    constructor(
        public status: number,
        message: string
    ) {
        super(message);
    }
}

export async function actor() {
    const session = await auth();

    if (!session?.user?.id) {
        throw new HttpError(401, "Sign in required");
    }

    const user = await db.user.findUnique({
        where: {
            id: session.user.id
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

    if (!user || user.status !== "ACTIVE") {
        throw new HttpError(
            403,
            "Account access is restricted"
        );
    }

    return user;
}

export type Actor = Awaited<
    ReturnType<typeof actor>
>;

export function permit(
    a: Actor,
    ...roles: Role[]
) {
    if (!roles.includes(a.role)) {
        throw new HttpError(
            403,
            "You do not have permission for this action"
        );
    }
}

export function owned(
    a: Actor,
    ownerId: string
) {
    if (
        a.role === "CUSTOMER" &&
        a.id !== ownerId
    ) {
        throw new HttpError(
            404,
            "Resource not found"
        );
    }
}