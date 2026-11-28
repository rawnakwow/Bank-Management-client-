import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";

import type { Role } from "@/generated/prisma/client";

import bcrypt from "bcryptjs";

import { db } from "@/lib/db";
import { loginSchema } from "@/schemas/banking";

const googleProviders =
    process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET
        ? [
              Google({
                  clientId: process.env.AUTH_GOOGLE_ID,
                  clientSecret: process.env.AUTH_GOOGLE_SECRET,
              }),
          ]
        : [];

const phoneOtpProvider = Credentials({
    id: "phone-otp",
    name: "Phone OTP",
    credentials: {
        phone: {
            label: "Phone number",
            type: "tel"
        },
        code: {
            label: "Verification code",
            type: "text"
        }
    },

    async authorize(raw) {
        const phone =
            typeof raw.phone === "string" ? raw.phone.trim() : "";
        const code =
            typeof raw.code === "string" ? raw.code.trim() : "";

        const accountSid = process.env.TWILIO_ACCOUNT_SID;
        const authToken = process.env.TWILIO_AUTH_TOKEN;
        const serviceSid = process.env.TWILIO_VERIFY_SERVICE_SID;

        if (
            !/^\+[1-9]\d{7,14}$/.test(phone) ||
            !/^\d{6}$/.test(code) ||
            !accountSid ||
            !authToken ||
            !serviceSid
        ) {
            return null;
        }

        const users = await db.user.findMany({
            where: {
                phone
            },
            take: 2
        });

        // A phone number must map to exactly one active NexaBank user.
        if (users.length !== 1 || users[0].status !== "ACTIVE") {
            return null;
        }

        const response = await fetch(
            `https://verify.twilio.com/v2/Services/${serviceSid}/VerificationCheck`,
            {
                method: "POST",
                headers: {
                    Authorization:
                        `Basic ${Buffer.from(`${accountSid}:${authToken}`).toString("base64")}`,
                    "Content-Type": "application/x-www-form-urlencoded"
                },
                body: new URLSearchParams({
                    To: phone,
                    Code: code
                }),
                cache: "no-store"
            }
        ).catch(() => null);

        if (!response?.ok) {
            return null;
        }

        const verification = await response.json().catch(() => null) as
            | { status?: string }
            | null;

        if (verification?.status !== "approved") {
            return null;
        }

        const user = users[0];

        return {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
        };
    }
});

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

    providers: [
        Credentials({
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

                const user = await db.user.findUnique({
                    where: {
                        email: parsed.data.email.toLowerCase()
                    }
                });

                if (
                    !user ||
                    user.status !== "ACTIVE" ||
                    !(await bcrypt.compare(
                        parsed.data.password,
                        user.passwordHash
                    ))
                ) {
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

        phoneOtpProvider,
        ...googleProviders
    ],

    callbacks: {
        async signIn({ user, account, profile }) {
            if (account?.provider !== "google") {
                return true;
            }

            if (!user.email) {
                return false;
            }

            const googleProfile = profile as
                | { email_verified?: boolean }
                | undefined;

            if (googleProfile?.email_verified === false) {
                return false;
            }

            // Google sign-in is limited to an existing, active NexaBank
            // user whose registered email matches the Google account.
            const existingUser = await db.user.findUnique({
                where: {
                    email: user.email.toLowerCase()
                },
                select: {
                    status: true
                }
            });

            return existingUser?.status === "ACTIVE";
        },

        async jwt({ token, user, account }) {
            if (account?.provider === "google" && user?.email) {
                const existingUser = await db.user.findUnique({
                    where: {
                        email: user.email.toLowerCase()
                    },
                    select: {
                        id: true,
                        role: true,
                        status: true
                    }
                });

                if (
                    existingUser &&
                    existingUser.status === "ACTIVE"
                ) {
                    token.sub = existingUser.id;
                    token.role = existingUser.role;
                }

                return token;
            }

            if (user) {
                token.sub = user.id;

                if (
                    "role" in user &&
                    typeof user.role === "string"
                ) {
                    token.role = user.role as Role;
                }
            }

            return token;
        },

        session({ session, token }) {
            const role = token.role;

            if (
                token.sub &&
                typeof role === "string" &&
                ["ADMIN", "STAFF", "CUSTOMER"].includes(role)
            ) {
                session.user.id = token.sub;
                session.user.role = role as Role;
            }

            return session;
        }
    }
});
