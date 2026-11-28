import { NextRequest, NextResponse } from "next/server";

import { db } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const genericMessage =
    "If the number is registered and eligible, a verification code has been sent.";

export async function POST(request: NextRequest) {
    try {
        const origin = request.headers.get("origin");

        if (origin && origin !== request.nextUrl.origin) {
            return NextResponse.json(
                { message: "Invalid request origin." },
                { status: 403 },
            );
        }

        const payload = await request.json().catch(() => null);
        const phone =
            payload && typeof payload.phone === "string"
                ? payload.phone.trim()
                : "";

        if (!/^\+[1-9]\d{7,14}$/.test(phone)) {
            return NextResponse.json(
                { message: "Enter a valid phone number in international format." },
                { status: 400 },
            );
        }

        const accountSid = process.env.TWILIO_ACCOUNT_SID;
        const authToken = process.env.TWILIO_AUTH_TOKEN;
        const serviceSid = process.env.TWILIO_VERIFY_SERVICE_SID;

        if (!accountSid || !authToken || !serviceSid) {
            return NextResponse.json(
                { message: "Phone verification is not configured on this server." },
                { status: 503 },
            );
        }

        const users = await db.user.findMany({
            where: {
                phone
            },
            select: {
                id: true,
                status: true
            },
            take: 2
        });

        // Return a generic response for unknown or ambiguous phone numbers.
        if (users.length !== 1 || users[0].status !== "ACTIVE") {
            return NextResponse.json({
                ok: true,
                message: genericMessage
            });
        }

        const twilioResponse = await fetch(
            `https://verify.twilio.com/v2/Services/${serviceSid}/Verifications`,
            {
                method: "POST",
                headers: {
                    Authorization:
                        `Basic ${Buffer.from(`${accountSid}:${authToken}`).toString("base64")}`,
                    "Content-Type": "application/x-www-form-urlencoded"
                },
                body: new URLSearchParams({
                    To: phone,
                    Channel: "sms"
                }),
                cache: "no-store"
            }
        );

        if (!twilioResponse.ok) {
            return NextResponse.json(
                { message: "Unable to send the verification code. Check the SMS provider configuration." },
                { status: 502 },
            );
        }

        return NextResponse.json({
            ok: true,
            message: genericMessage
        });
    } catch {
        return NextResponse.json(
            { message: "Unable to process the phone verification request." },
            { status: 500 },
        );
    }
}
