
"use client";

import { useState } from "react";

import { useForm } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import { z } from "zod";

import { signIn } from "next-auth/react";

import {
    Eye,
    EyeOff,
    LockKeyhole,
    Mail,
    ShieldCheck
} from "lucide-react";

import { toast } from "sonner";

import { Button } from "@/components/ui/button";

import { Input } from "@/components/ui/input";

import { loginSchema } from "@/schemas/banking";

type LoginFormProps = {
    googleEnabled: boolean;
};

export default function LoginForm({
    googleEnabled
}: LoginFormProps) {

    const [mode, setMode] = useState<
        "password" | "otp"
    >("password");

    const [show, setShow] = useState(false);

    const [otpEmail, setOtpEmail] = useState("");

    const [otpCode, setOtpCode] = useState("");

    const [otpSent, setOtpSent] = useState(false);

    const [sendingOtp, setSendingOtp] = useState(false);

    const [verifyingOtp, setVerifyingOtp] = useState(false);

    const [googleLoading, setGoogleLoading] = useState(false);

    // ======================================
    // EMAIL/PASSWORD FORM
    // ======================================

    const {
        register,
        handleSubmit,
        setValue,
        formState: {
            errors,
            isSubmitting
        }
    } = useForm<z.infer<typeof loginSchema>>({

        resolver: zodResolver(loginSchema),

        defaultValues: {
            email: "",
            password: ""
        }

    });

    async function submit(
        values: z.infer<typeof loginSchema>
    ) {

        try {

            const result = await signIn(
                "credentials",
                {
                    ...values,
                    redirect: false
                }
            );

            if (!result || result.error) {
                throw new Error(
                    "Invalid email or password"
                );
            }

            window.location.assign("/workspace");

        } catch (error) {

            toast.error(
                error instanceof Error
                    ? error.message
                    : "Unable to sign in"
            );

        }

    }

    // ======================================
    // SEND GMAIL OTP
    // ======================================

    async function sendOtp() {

        const email = otpEmail.trim().toLowerCase();

        if (!z.string().email().safeParse(email).success) {

            toast.error(
                "Enter a valid email address"
            );

            return;
        }

        try {

            setSendingOtp(true);

            const response = await fetch(
                "/api/auth/email/send",
                {
                    method: "POST",

                    credentials: "same-origin",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        email
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message ||
                    "Unable to send verification code"
                );
            }

            setOtpSent(true);

            toast.success(data.message);

        } catch (error) {

            toast.error(
                error instanceof Error
                    ? error.message
                    : "Unable to send OTP"
            );

        } finally {

            setSendingOtp(false);

        }

    }

    // ======================================
    // VERIFY GMAIL OTP
    // ======================================

    async function verifyOtp() {

        if (!/^\d{6}$/.test(otpCode)) {

            toast.error(
                "Enter the six-digit verification code"
            );

            return;
        }

        try {

            setVerifyingOtp(true);

            const result = await signIn(
                "email-otp",
                {
                    email: otpEmail.trim().toLowerCase(),
                    code: otpCode,
                    redirect: false
                }
            );

            if (!result || result.error) {
                throw new Error(
                    "Invalid or expired verification code"
                );
            }

            window.location.assign("/workspace");

        } catch (error) {

            toast.error(
                error instanceof Error
                    ? error.message
                    : "Verification failed"
            );

        } finally {

            setVerifyingOtp(false);

        }

    }

    // ======================================
    // GOOGLE LOGIN
    // ======================================

    async function googleLogin() {

        try {

            setGoogleLoading(true);

            await signIn("google", {
                callbackUrl: "/workspace"
            });

        } catch {

            setGoogleLoading(false);

            toast.error(
                "Google login failed"
            );

        }

    }

    // ======================================
    // DEMO LOGIN
    // ======================================

    function fillDemo(role: string) {

        setValue(
            "email",
            `${role}@nexabank.demo`
        );

        setValue(
            "password",
            "DemoBank!2026"
        );

        setMode("password");

    }

    // ======================================
    // USER INTERFACE
    // ======================================

    return (

        <div className="space-y-5">

            {/* LOGIN MODE */}

            <div className="grid grid-cols-2 gap-2">

                <button
                    type="button"
                    onClick={() => setMode("password")}
                    className={`rounded-xl border p-3 text-sm font-semibold ${
                        mode === "password"
                            ? "border-bank-green bg-emerald-50 text-bank-green"
                            : "border-slate-200 text-slate-500"
                    }`}
                >
                    <LockKeyhole
                        size={16}
                        className="mr-2 inline"
                    />
                    Password
                </button>

                <button
                    type="button"
                    onClick={() => setMode("otp")}
                    className={`rounded-xl border p-3 text-sm font-semibold ${
                        mode === "otp"
                            ? "border-bank-green bg-emerald-50 text-bank-green"
                            : "border-slate-200 text-slate-500"
                    }`}
                >
                    <Mail
                        size={16}
                        className="mr-2 inline"
                    />
                    Gmail OTP
                </button>

            </div>

            {/* PASSWORD LOGIN */}

            {mode === "password" && (

                <form
                    className="space-y-5"
                    onSubmit={handleSubmit(submit)}
                >

                    <div>

                        <label htmlFor="email">
                            Email address
                        </label>

                        <Input
                            id="email"
                            type="email"
                            autoComplete="username"
                            placeholder="you@gmail.com"
                            className="mt-2"
                            {...register("email")}
                        />

                        <p className="text-sm text-red-700">
                            {errors.email?.message}
                        </p>

                    </div>

                    <div>

                        <label htmlFor="password">
                            Password
                        </label>

                        <div className="relative mt-2">

                            <Input
                                id="password"
                                type={show ? "text" : "password"}
                                autoComplete="current-password"
                                placeholder="Enter your password"
                                className="pr-12"
                                {...register("password")}
                            />

                            <button
                                type="button"
                                aria-label={
                                    show
                                        ? "Hide password"
                                        : "Show password"
                                }
                                className="absolute right-3 top-3 text-slate-500"
                                onClick={() => setShow(!show)}
                            >

                                {show
                                    ? <EyeOff size={20}/>
                                    : <Eye size={20}/>
                                }

                            </button>

                        </div>

                        <p className="text-sm text-red-700">
                            {errors.password?.message}
                        </p>

                    </div>

                    <Button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full"
                    >
                        {isSubmitting
                            ? "Signing in..."
                            : "Sign in"}
                    </Button>

                </form>

            )}

            {/* GMAIL OTP LOGIN */}

            {mode === "otp" && (

                <div className="space-y-4">

                    <div>

                        <label htmlFor="otp-email">
                            Registered Gmail address
                        </label>

                        <Input
                            id="otp-email"
                            type="email"
                            autoComplete="email"
                            placeholder="you@gmail.com"
                            className="mt-2"
                            value={otpEmail}
                            onChange={(event) => {
                                setOtpEmail(event.target.value);
                                setOtpSent(false);
                                setOtpCode("");
                            }}
                        />

                    </div>

                    <Button
                        type="button"
                        variant="outline"
                        className="w-full"
                        disabled={
                            sendingOtp ||
                            !z.string().email().safeParse(
                                otpEmail.trim()
                            ).success
                        }
                        onClick={sendOtp}
                    >
                        {sendingOtp
                            ? "Sending OTP..."
                            : otpSent
                                ? "Resend OTP"
                                : "Send Gmail OTP"}
                    </Button>

                    {otpSent && (

                        <>

                            <div>

                                <label htmlFor="otp-code">
                                    Six-digit verification code
                                </label>

                                <Input
                                    id="otp-code"
                                    type="text"
                                    inputMode="numeric"
                                    autoComplete="one-time-code"
                                    maxLength={6}
                                    placeholder="000000"
                                    className="mt-2 text-center text-xl tracking-[0.4em]"
                                    value={otpCode}
                                    onChange={(event) =>
                                        setOtpCode(
                                            event.target.value
                                                .replace(/\D/g, "")
                                                .slice(0, 6)
                                        )
                                    }
                                />

                                <p className="mt-2 text-xs text-slate-500">
                                    Check your Gmail inbox and spam folder.
                                </p>

                            </div>

                            <Button
                                type="button"
                                className="w-full"
                                disabled={
                                    verifyingOtp ||
                                    !/^\d{6}$/.test(otpCode)
                                }
                                onClick={verifyOtp}
                            >
                                {verifyingOtp
                                    ? "Verifying..."
                                    : "Verify and sign in"}
                            </Button>

                        </>

                    )}

                </div>

            )}

            {/* GOOGLE LOGIN */}

            {googleEnabled && (

                <>

                    <div className="relative py-2">

                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-slate-200"/>
                        </div>

                        <div className="relative flex justify-center">
                            <span className="bg-white px-3 text-xs text-slate-400">
                                OR CONTINUE WITH
                            </span>
                        </div>

                    </div>

                    <Button
                        type="button"
                        variant="outline"
                        className="w-full"
                        disabled={googleLoading}
                        onClick={googleLogin}
                    >

                        <span className="mr-2 text-lg font-bold text-[#4285F4]">
                            G
                        </span>

                        {googleLoading
                            ? "Connecting..."
                            : "Continue with Google"}

                    </Button>

                </>

            )}

            {/* SECURITY */}

            <p className="flex items-center justify-center gap-2 text-sm text-slate-500">

                <ShieldCheck
                    size={16}
                    className="text-bank-green"
                />

                Protected NexaBank account access

            </p>

            {/* DEMO ACCOUNTS */}

            {mode === "password" && (

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">

                    <p className="text-sm font-semibold">
                        Try the demo
                    </p>

                    <p className="my-2 text-xs text-slate-600">
                        Populate demo credentials.
                    </p>

                    <div className="flex flex-wrap gap-2">

                        {["customer", "admin", "staff"].map((role) => (
    <Button
        key={role}
        type="button"
        variant="outline"
        onClick={() => fillDemo(role)}
    >
        {role}
    </Button>
))}

                    </div>

                </div>

            )}

        </div>

    );

}
