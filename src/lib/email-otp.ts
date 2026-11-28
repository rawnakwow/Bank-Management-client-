
import "server-only";

import {
    createHmac,
    timingSafeEqual
} from "node:crypto";

export function getSecret(): string {
    const secret =
        process.env.AUTH_SECRET ||
        process.env.NEXTAUTH_SECRET;

    if (!secret || secret.length < 32) {
        throw new Error(
            "AUTH_SECRET must contain at least 32 characters."
        );
    }

    return secret;
}

// Hash email or other identifier.
export function hashIdentifier(
    identifier: string
): string {
    if (!identifier?.trim()) {
        throw new Error("Identifier is required.");
    }

    return createHmac("sha256", getSecret())
        .update(
            `identifier:${identifier.trim().toLowerCase()}`
        )
        .digest("hex");
}

// Hash OTP using all supplied values.
// Creation and verification must use identical arguments.
export function hashOtpCode(
    ...values: string[]
): string {
    if (
        values.length === 0 ||
        values.some(value => typeof value !== "string")
    ) {
        throw new Error("Invalid OTP hash input.");
    }

    const payload = values
        .map(value => `${value.length}:${value}`)
        .join("|");

    return createHmac("sha256", getSecret())
        .update(`email-otp:${payload}`)
        .digest("hex");
}

// Constant-time hash comparison.
export function safeHashCompare(
    expected: string,
    actual: string
): boolean {
    if (
        !/^[a-f0-9]{64}$/i.test(expected) ||
        !/^[a-f0-9]{64}$/i.test(actual)
    ) {
        return false;
    }

    const a = Buffer.from(expected, "hex");
    const b = Buffer.from(actual, "hex");

    return (
        a.length === b.length &&
        timingSafeEqual(a, b)
    );
}
