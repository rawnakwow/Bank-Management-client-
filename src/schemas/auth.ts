
import { z } from "zod";

// ==========================================
// EMAIL OTP SEND VALIDATION
// ==========================================

export const emailOtpSendSchema = z.object({
    email: z
        .string()
        .trim()
        .email("Enter a valid email address")
        .max(254)
        .transform(value => value.toLowerCase())
});

// ==========================================
// EMAIL OTP LOGIN CREDENTIALS
// ==========================================

export const emailOtpCredentialsSchema = z.object({
    email: z
        .string()
        .trim()
        .email("Invalid email address")
        .max(254)
        .transform(value => value.toLowerCase()),

    code: z
        .string()
        .trim()
        .regex(/^\d{6}$/, "OTP must contain exactly 6 digits")
});

// ==========================================
// EMAIL OTP VERIFICATION
// ==========================================

export const emailOtpVerifySchema = z.object({
    email: z
        .string()
        .trim()
        .email()
        .transform(value => value.toLowerCase()),

    code: z
        .string()
        .trim()
        .regex(/^\d{6}$/)
});

// ==========================================
// TYPESCRIPT TYPES
// ==========================================

export type EmailOtpSendInput =
    z.infer<typeof emailOtpSendSchema>;

export type EmailOtpCredentials =
    z.infer<typeof emailOtpCredentialsSchema>;

export type EmailOtpVerifyInput =
    z.infer<typeof emailOtpVerifySchema>;
