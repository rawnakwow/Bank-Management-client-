"use server";

import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { z } from "zod";

// =============================================
// REGISTRATION SCHEMA
// =============================================

export const registerSchema = z.object({
    name:            z.string().min(2, "Name must be at least 2 characters").max(100),
    email:           z.email("Enter a valid email address"),
    password:        z
        .string()
        .min(8, "Password must be at least 8 characters")
        .max(72)
        .regex(/[A-Z]/, "Must contain an uppercase letter")
        .regex(/[0-9]/, "Must contain a number"),
    confirmPassword: z.string(),
    phone:           z.string().max(40).optional(),
    agreeTerms:      z.boolean().refine(v => v === true, "You must agree to the terms"),
}).refine(d => d.password === d.confirmPassword, {
    message: "Passwords do not match",
    path:    ["confirmPassword"],
});

export type RegisterInput = z.infer<typeof registerSchema>;

type RegisterResult =
    | { success: true;  message: string }
    | { success: false; error: string; fieldErrors?: Record<string, string[]> };

// =============================================
// REGISTER ACTION
// =============================================

export async function registerAction(raw: unknown): Promise<RegisterResult> {
    const parsed = registerSchema.safeParse(raw);

    if (!parsed.success) {
        return {
            success:     false,
            error:       "Please fix the errors below.",
            fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
        };
    }

    const { name, email, password, phone } = parsed.data;
    const normalEmail = email.trim().toLowerCase();

    // Check for existing user
    const existing = await db.user.findUnique({
        where:  { email: normalEmail },
        select: { id: true },
    });

    if (existing) {
        return {
            success: false,
            error:   "An account with this email already exists. Try signing in instead.",
        };
    }

    const passwordHash = await bcrypt.hash(password, 12);

    await db.user.create({
        data: {
            name:         name.trim(),
            email:        normalEmail,
            passwordHash,
            phone:        phone?.trim() || null,
            role:         "CUSTOMER",
            status:       "ACTIVE",
            verified:     false,
        },
    });

    return {
        success: true,
        message: "Account created! You can now sign in with your email and password.",
    };
}
