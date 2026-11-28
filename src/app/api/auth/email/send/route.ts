
import { randomInt } from "node:crypto";

import {
    NextRequest,
    NextResponse
} from "next/server";

import { Prisma } from "@/generated/prisma/client";
import { sendLoginOtpEmail } from "@/lib/email";

import { db } from "@/lib/db";

import { emailOtpSendSchema } from "@/schemas/auth";

import {
    hashIdentifier,
    hashOtpCode
} from "@/lib/email-otp";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {

    // Same-origin protection.

    const origin = req.headers.get("origin");

    if (
        origin &&
        origin !== req.nextUrl.origin
    ) {
        return NextResponse.json(
            { message: "Invalid request origin" },
            { status: 403 }
        );
    }

    // Validate request.

    const body = await req.json().catch(() => null);

    const parsed = emailOtpSendSchema.safeParse(body);

    if (!parsed.success) {
        return NextResponse.json(
            { message: "Enter a valid email address." },
            { status: 400 }
        );
    }

    const email = parsed.data.email.toLowerCase();

    // Use a trusted reverse proxy for the
    // forwarded client IP in production.

    const ip =
        req.headers
            .get("x-forwarded-for")
            ?.split(",")[0]
            ?.trim() ||
        req.headers.get("x-real-ip") ||
        "unknown";

    const emailHash = hashIdentifier(
        `email:${email}`
    );

    const ipHash = hashIdentifier(
        `ip:${ip}`
    );

    const now = new Date();

    const windowStart = new Date(
        now.getTime() - 15 * 60 * 1000
    );

    const expiresAt = new Date(
        now.getTime() + 10 * 60 * 1000
    );

    const code = String(
        randomInt(100000, 1000000)
    );

    const codeHash = hashOtpCode(
        emailHash,
        code
    );

    try {

        // Find an existing active NexaBank user.

        const user = await db.user.findUnique({
            where: { email },
            select: {
                status: true
            }
        });

        // Apply rate limits and create the OTP
        // record, including for unknown emails,
        // to reduce account enumeration.

        const result = await db.$transaction(
            async (tx) => {

                // Clean old records.

                await tx.emailOtp.deleteMany({
                    where: {
                        createdAt: {
                            lt: new Date(
                                now.getTime() - 24 * 60 * 60 * 1000
                            )
                        }
                    }
                });

                const [
                    emailCount,
                    ipCount
                ] = await Promise.all([

                    tx.emailOtp.count({
                        where: {
                            emailHash,
                            createdAt: {
                                gte: windowStart
                            }
                        }
                    }),

                    tx.emailOtp.count({
                        where: {
                            ipHash,
                            createdAt: {
                                gte: windowStart
                            }
                        }
                    })

                ]);

                if (
                    emailCount >= 3 ||
                    ipCount >= 10
                ) {
                    return {
                        limited: true,
                        id: null
                    };
                }

                // Invalidate previous codes.

                await tx.emailOtp.updateMany({
                    where: {
                        emailHash,
                        consumedAt: null
                    },
                    data: {
                        consumedAt: now
                    }
                });

                const otp = await tx.emailOtp.create({
                    data: {
                        emailHash,
                        codeHash,
                        ipHash,
                        expiresAt
                    }
                });

                return {
                    limited: false,
                    id: otp.id
                };

            },
            {
                isolationLevel:
                    Prisma.TransactionIsolationLevel.Serializable
            }
        );

        if (result.limited) {
            return NextResponse.json(
                {
                    message:
                        "Too many requests. Please try again later."
                },
                { status: 429 }
            );
        }

        // Send only to an existing ACTIVE user.

        if (user?.status === "ACTIVE") {

            try {

                await sendLoginOtpEmail(
                    email,
                    code
                );

            } catch {

                await db.emailOtp.updateMany({
                    where: {
                        id: result.id!,
                        consumedAt: null
                    },
                    data: {
                        consumedAt: now
                    }
                });

                return NextResponse.json(
                    {
                        message:
                            "Unable to send the verification email right now."
                    },
                    { status: 503 }
                );
            }

        }

        // Do not disclose whether the email exists.

        return NextResponse.json(
            {
                message:
                    "If this email is registered and active, a verification code has been sent."
            },
            {
                status: 200,
                headers: {
                    "Cache-Control": "no-store"
                }
            }
        );

    } catch {

        return NextResponse.json(
            {
                message:
                    "Unable to process your request right now."
            },
            { status: 503 }
        );

    }

}
