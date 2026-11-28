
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

    session: {
        strategy: "jwt",
        maxAge: 60 * 60 * 8
    },

    pages: {
        signIn: "/login"
    },

    providers,

    callbacks: {

        // ==================================
        // GOOGLE ACCOUNT VALIDATION
        // ==================================

        
async signIn({ user, account, profile }) {

    // Allow normal email/password authentication.
    if (account?.provider !== "google") {
        return true;
    }

    const email = user.email?.trim().toLowerCase();

    const googleProfile = profile as
        | { email_verified?: boolean }
        | undefined;

    // Check Google email verification.
    if (!email) {
        console.warn(
            "[NexaBank Google] Rejected: Google email missing"
        );
        return false;
    }

    if (googleProfile?.email_verified !== true) {
        console.warn(
            "[NexaBank Google] Rejected: Google email not verified"
        );
        return false;
    }

    try {
        // Find existing NexaBank user.
        const localUser = await db.user.findFirst({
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

        // User does not exist.
        if (!localUser) {
            console.warn(
                "[NexaBank Google] Rejected: User not registered"
            );
            return false;
        }

        // Account must be active.
        if (localUser.status !== "ACTIVE") {
            console.warn(
                "[NexaBank Google] Rejected: Account inactive"
            );
            return false;
        }

        // Use the existing NexaBank identity.
        user.id = localUser.id;
        user.name = localUser.name;
        user.email = localUser.email;
        user.role = localUser.role;

        console.info(
            "[NexaBank Google] Authentication accepted",
            {
                role: localUser.role,
                status: localUser.status
            }
        );

        return true;

    } catch (error) {

        console.error(
            "[NexaBank Google] Database error:",
            error
        );

        throw error;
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

            if (
                session.user &&
                token.sub
            ) {

                session.user.id = token.sub;

                if (token.role) {
                    session.user.role = token.role as typeof session.user.role;
                }
            }

            return session;
        }

    }

});
