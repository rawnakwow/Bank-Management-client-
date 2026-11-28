
import { z } from "zod";

export const emailOtpSendSchema = z.object({
    email: z.string().trim().email().max(254)
});

export const emailOtpCredentialsSchema = z.object({
    email: z.string().trim().email().max(254),
    code: z.string().trim().regex(
        /^\d{6}$/,
        "Enter the six-digit verification code"
    )
});
