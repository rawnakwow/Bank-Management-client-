import crypto from "node:crypto";
import NextAuth from "next-auth";

import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";

import bcrypt from "bcryptjs";

import { db } from "@/lib/db";
import { loginSchema } from "@/schemas/banking";

const providers = [
    // ======================================
    // 1. EMAIL AND PASSWORD LOGIN
    // ======================================

    Credentials({
        id: "credentials",
        name: "Email and Password",

        credentials: {
            email: {
                label: "Email",
                type: "email"
            },
            password: {
                label: "Password",
                type: "password"
            }
        },

        async authorize(raw) {
            const parsed = loginSchema.safeParse(raw);

            if (!parsed.success) {
                return null;
            }

            const email =
                parsed.data.email.trim().toLowerCase();

            const user = await db.user.findUnique({
                where: { email }
            });

            if (
                !user ||
                user.status !== "ACTIVE"
            ) {
                return null;
            }

            const valid = await bcrypt.compare(
                parsed.data.password,
                user.passwordHash
            );

            if (!valid) {
                return null;
            }

            return {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            };
        }
    }),

    // ======================================
    // 2. GOOGLE ACCOUNT LOGIN
    // ======================================

    ...(process.env.AUTH_GOOGLE_ID &&
    process.env.AUTH_GOOGLE_SECRET
        ? [
            Google({
                clientId: process.env.AUTH_GOOGLE_ID,
                clientSecret: process.env.AUTH_GOOGLE_SECRET
            })
        ]
        : [])
];

// ==========================================
// AUTH.JS CONFIGURATION
// ==========================================

export const {
    handlers,
    auth,
    signIn,
    signOut
} = NextAuth({
    trustHost: true,

    session: {
        strategy: "jwt",
        maxAge: 60 * 60 * 8
    },

    pages: {
        signIn: "/login",
        error: "/login"
    },

    providers,

    callbacks: {

        // ==================================
        // GOOGLE ACCOUNT VALIDATION & AUTO-PROVISIONING
        // ==================================

        async signIn({ user, account, profile }) {
            if (account?.provider !== "google") {
                return true;
            }

            const email = user.email?.trim().toLowerCase();

            const googleProfile = profile as
                | { email_verified?: boolean; name?: string }
                | undefined;

            if (!email) {
                console.warn("[NexaBank Google] Rejected: Google email missing");
                return false;
            }

            if (googleProfile?.email_verified === false) {
                console.warn("[NexaBank Google] Rejected: Google email not verified");
                return false;
            }

            try {
                let localUser = await db.user.findFirst({
                    where: {
                        email: {
                            equals: email,
                            mode: "insensitive"
                        }
                    },
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        role: true,
                        status: true
                    }
                });

                // Auto-create a CUSTOMER account if user does not exist yet.
                if (!localUser) {
                    const fallbackName = email.split("@")[0] || "NexaBank Customer";
                    const displayName =
                        user.name?.trim() ||
                        googleProfile?.name?.trim() ||
                        fallbackName;

                    const randomSecret = crypto.randomBytes(32).toString("hex");
                    const placeholderHash = await bcrypt.hash(randomSecret, 10);

                    localUser = await db.user.create({
                        data: {
                            name: displayName,
                            email,
                            passwordHash: placeholderHash,
                            role: "CUSTOMER",
                            status: "ACTIVE",
                            verified: true
                        },
                        select: {
                            id: true,
                            name: true,
                            email: true,
                            role: true,
                            status: true
                        }
                    });
                }

                if (localUser.status !== "ACTIVE") {
                    console.warn("[NexaBank Google] Rejected: Account inactive");
                    return false;
                }

                user.id = localUser.id;
                user.name = localUser.name;
                user.email = localUser.email;
                user.role = localUser.role;

                return true;
            } catch (error) {
                console.error("[NexaBank Google] Database error:", error);
                return false;
            }
        },

        // ==================================
        // JWT SESSION
        // ==================================

        async jwt({ token, user }) {
            if (user) {
                token.sub = user.id;

                if (user.role) {
                    token.role = user.role;
                }
            }

            return token;
        },

        // ==================================
        // SESSION DATA
        // ==================================

        async session({ session, token }) {
            if (session.user && token.sub) {
                session.user.id = token.sub;

                if (token.role) {
                    session.user.role = token.role as typeof session.user.role;
                }
            }

            return session;
        }
    }
});
