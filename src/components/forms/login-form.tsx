 "use client";

import { useState, type FormEvent } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";

import {
    ArrowRight,
    Eye,
    EyeOff,
    LockKeyhole,
    Mail,
    Phone,
    ShieldCheck,
} from "lucide-react";

import { toast } from "sonner";
import { signIn } from "next-auth/react";

import { loginSchema } from "@/schemas/banking";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const demoRoles = [
    { role: "customer", label: "Customer" },
    { role: "staff", label: "Staff" },
    { role: "admin", label: "Admin" },
];

type LoginMode = "email" | "phone";

export default function LoginForm({
    googleEnabled = false,
    phoneOtpEnabled = false,
}: {
    googleEnabled?: boolean;
    phoneOtpEnabled?: boolean;
}) {
    const router = useRouter();

    const [show, setShow] = useState(false);
    const [mode, setMode] = useState<LoginMode>("email");
    const [selectedRole, setSelectedRole] = useState<string | null>(null);
    const [googleLoading, setGoogleLoading] = useState(false);
    const [phone, setPhone] = useState("");
    const [code, setCode] = useState("");
    const [otpSent, setOtpSent] = useState(false);
    const [sendingOtp, setSendingOtp] = useState(false);
    const [verifyingOtp, setVerifyingOtp] = useState(false);

    const {
        register,
        handleSubmit,
        setValue,
        clearErrors,
        formState: {
            errors,
            isSubmitting,
        },
    } = useForm<z.infer<typeof loginSchema>>({
        resolver: zodResolver(loginSchema),
        defaultValues: {
            email: "",
            password: "",
        },
    });

    async function submitEmail(values: z.infer<typeof loginSchema>) {
        try {
            const result = await signIn("credentials", {
                ...values,
                redirect: false,
            });

            if (!result || result.error) {
                throw new Error("Invalid email address or password.");
            }

            toast.success("Welcome back to NexaBank.");
            router.replace("/workspace");
            router.refresh();
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Unable to sign in. Please try again.",
            );
        }
    }

    async function googleSignIn() {
        if (!googleEnabled) {
            toast.info(
                "Google sign-in is not configured. Add your Google OAuth credentials to the server environment.",
            );
            return;
        }

        try {
            setGoogleLoading(true);
            await signIn("google", {
                callbackUrl: "/workspace",
            });
        } catch {
            toast.error("Unable to start Google sign-in.");
            setGoogleLoading(false);
        }
    }

    function changeMode(nextMode: LoginMode) {
        setMode(nextMode);
        setSelectedRole(null);
        setPhone("");
        setCode("");
        setOtpSent(false);
        setValue("email", "");
        setValue("password", "");
        clearErrors();
    }

    async function sendPhoneOtp() {
        const cleanPhone = phone.trim();

        if (!/^\+[1-9]\d{7,14}$/.test(cleanPhone)) {
            toast.error("Enter your phone number in international format, e.g. +8801XXXXXXXXX.");
            return;
        }

        if (!phoneOtpEnabled) {
            toast.info(
                "Phone OTP is not configured yet. Add the Twilio Verify environment variables first.",
            );
            return;
        }

        try {
            setSendingOtp(true);

            const response = await fetch("/api/auth/phone/send", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    phone: cleanPhone,
                }),
            });

            const result = await response.json().catch(() => null);

            if (!response.ok) {
                throw new Error(
                    result?.message || "Unable to send verification code.",
                );
            }

            setOtpSent(true);
            toast.success(
                result?.message ||
                    "If the number is registered, a verification code has been sent.",
            );
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Unable to send verification code.",
            );
        } finally {
            setSendingOtp(false);
        }
    }

    async function verifyPhoneOtp(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const cleanPhone = phone.trim();
        const cleanCode = code.trim();

        if (!/^\+[1-9]\d{7,14}$/.test(cleanPhone)) {
            toast.error("Enter a valid phone number in international format.");
            return;
        }

        if (!/^\d{6}$/.test(cleanCode)) {
            toast.error("Enter the 6-digit verification code.");
            return;
        }

        try {
            setVerifyingOtp(true);

            const result = await signIn("phone-otp", {
                phone: cleanPhone,
                code: cleanCode,
                redirect: false,
            });

            if (!result || result.error) {
                throw new Error("The verification code is invalid or expired.");
            }

            toast.success("Phone number verified. Welcome to NexaBank.");
            router.replace("/workspace");
            router.refresh();
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Unable to verify your phone number.",
            );
        } finally {
            setVerifyingOtp(false);
        }
    }

    function fillDemo(role: string) {
        setMode("email");
        setSelectedRole(role);
        setPhone("");
        setCode("");
        setOtpSent(false);

        setValue("email", `${role}@nexabank.demo`, {
            shouldValidate: true,
            shouldDirty: true,
        });

        setValue("password", "DemoBank!2026", {
            shouldValidate: true,
            shouldDirty: true,
        });

        clearErrors();
    }

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-2 rounded-xl bg-[#EFF4FF] p-1">
                <button
                    type="button"
                    onClick={() => changeMode("email")}
                    aria-pressed={mode === "email"}
                    className={`flex min-h-11 items-center justify-center gap-2 rounded-lg px-3 text-xs font-semibold transition ${
                        mode === "email"
                            ? "bg-white text-[#000D23] shadow-sm"
                            : "text-slate-500 hover:text-[#000D23]"
                    }`}
                >
                    <Mail size={15} />
                    Password
                </button>

                <button
                    type="button"
                    onClick={() => changeMode("phone")}
                    aria-pressed={mode === "phone"}
                    className={`flex min-h-11 items-center justify-center gap-2 rounded-lg px-3 text-xs font-semibold transition ${
                        mode === "phone"
                            ? "bg-white text-[#000D23] shadow-sm"
                            : "text-slate-500 hover:text-[#000D23]"
                    }`}
                >
                    <Phone size={15} />
                    Phone OTP
                </button>
            </div>

            {mode === "email" ? (
                <form
                    className="space-y-5"
                    onSubmit={handleSubmit(submitEmail)}
                    noValidate
                >
                    <div>
                        <div className="mb-2 flex items-center justify-between gap-3">
                            <label htmlFor="email">Email address</label>
                            <span className="text-[10px] text-slate-400">
                                Registered email
                            </span>
                        </div>

                        <div className="relative">
                            <Mail
                                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                                size={17}
                            />
                            <Input
                                id="email"
                                type="email"
                                autoComplete="username"
                                placeholder="customer@nexabank.demo"
                                className="h-12 rounded-lg border-slate-200 bg-white pl-10"
                                {...register("email")}
                            />
                        </div>

                        {errors.email?.message && (
                            <p className="mt-1.5 text-xs text-red-700">
                                {errors.email.message}
                            </p>
                        )}
                    </div>

                    <div>
                        <div className="mb-2 flex items-center justify-between gap-3">
                            <label htmlFor="password">Password</label>
                            <span className="text-[10px] text-slate-400">
                                Account password
                            </span>
                        </div>

                        <div className="relative">
                            <LockKeyhole
                                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                                size={17}
                            />
                            <Input
                                id="password"
                                type={show ? "text" : "password"}
                                autoComplete="current-password"
                                placeholder="Enter your password"
                                className="h-12 rounded-lg border-slate-200 bg-white pl-10 pr-12"
                                {...register("password")}
                            />
                            <button
                                type="button"
                                aria-label={show ? "Hide password" : "Show password"}
                                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-500 transition hover:bg-slate-100"
                                onClick={() => setShow((value) => !value)}
                            >
                                {show ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>

                        {errors.password?.message && (
                            <p className="mt-1.5 text-xs text-red-700">
                                {errors.password.message}
                            </p>
                        )}
                    </div>

                    <div className="flex items-center justify-between gap-3 text-xs">
                        <span className="inline-flex items-center gap-2 text-slate-500">
                            <ShieldCheck size={14} className="text-[#006C4E]" />
                            Protected account access
                        </span>
                        <span className="font-medium text-[#006C4E]">
                            Email sign-in
                        </span>
                    </div>

                    <Button
                        type="submit"
                        disabled={isSubmitting}
                        className="h-12 w-full rounded-lg bg-[#006C4E] text-sm font-bold text-white shadow-md shadow-[#006C4E]/15 hover:bg-[#00513A]"
                    >
                        {isSubmitting ? "Verifying..." : "Sign in to NexaBank"}
                        {!isSubmitting && <ArrowRight size={17} />}
                    </Button>
                </form>
            ) : (
                <form
                    className="space-y-5"
                    onSubmit={verifyPhoneOtp}
                    noValidate
                >
                    <div>
                        <div className="mb-2 flex items-center justify-between gap-3">
                            <label htmlFor="phone">Registered phone number</label>
                            <span className="text-[10px] text-slate-400">
                                International format
                            </span>
                        </div>

                        <div className="relative">
                            <Phone
                                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                                size={17}
                            />
                            <Input
                                id="phone"
                                type="tel"
                                inputMode="tel"
                                autoComplete="tel"
                                placeholder="+8801XXXXXXXXX"
                                value={phone}
                                onChange={(event) => {
                                    setPhone(event.target.value);
                                    setOtpSent(false);
                                    setCode("");
                                }}
                                className="h-12 rounded-lg border-slate-200 bg-white pl-10"
                                required
                            />
                        </div>
                        <p className="mt-1.5 text-[10px] leading-5 text-slate-400">
                            Use the same +country-code number saved in your customer profile.
                        </p>
                    </div>

                    {otpSent && (
                        <div>
                            <div className="mb-2 flex items-center justify-between gap-3">
                                <label htmlFor="phone-code">6-digit verification code</label>
                                <button
                                    type="button"
                                    onClick={sendPhoneOtp}
                                    disabled={sendingOtp}
                                    className="text-[10px] font-semibold text-[#006C4E] hover:text-[#00513A] disabled:opacity-50"
                                >
                                    {sendingOtp ? "Sending..." : "Resend code"}
                                </button>
                            </div>

                            <Input
                                id="phone-code"
                                type="text"
                                inputMode="numeric"
                                autoComplete="one-time-code"
                                maxLength={6}
                                placeholder="Enter 6-digit code"
                                value={code}
                                onChange={(event) =>
                                    setCode(event.target.value.replace(/\D/g, "").slice(0, 6))
                                }
                                className="h-12 rounded-lg border-slate-200 bg-white text-center text-lg font-bold tracking-[0.45em]"
                                required
                            />
                        </div>
                    )}

                    {!otpSent ? (
                        <Button
                            type="button"
                            onClick={sendPhoneOtp}
                            disabled={sendingOtp || !phoneOtpEnabled}
                            className="h-12 w-full rounded-lg bg-[#006C4E] text-sm font-bold text-white hover:bg-[#00513A]"
                        >
                            {sendingOtp ? "Sending verification code..." : "Send verification code"}
                            {!sendingOtp && <ArrowRight size={17} />}
                        </Button>
                    ) : (
                        <Button
                            type="submit"
                            disabled={verifyingOtp || code.length !== 6}
                            className="h-12 w-full rounded-lg bg-[#006C4E] text-sm font-bold text-white hover:bg-[#00513A]"
                        >
                            {verifyingOtp ? "Verifying..." : "Verify & sign in"}
                            {!verifyingOtp && <ArrowRight size={17} />}
                        </Button>
                    )}

                    {!phoneOtpEnabled && (
                        <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-[10px] leading-5 text-amber-800">
                            Phone OTP is not configured yet. Add the Twilio Verify settings to enable SMS verification.
                        </p>
                    )}
                </form>
            )}

            <div className="relative">
                <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-slate-200" />
                </div>
                <div className="relative flex justify-center">
                    <span className="bg-white px-3 text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400">
                        Or continue with
                    </span>
                </div>
            </div>

            <button
                type="button"
                onClick={googleSignIn}
                disabled={!googleEnabled || googleLoading}
                className="flex min-h-12 w-full items-center justify-center gap-3 rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-[#000D23] shadow-sm transition hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
                <span className="flex size-6 items-center justify-center rounded-full border border-slate-100 bg-white text-sm font-black text-[#4285F4]">
                    G
                </span>
                {googleLoading ? "Connecting to Google..." : "Continue with Google"}
            </button>

            {!googleEnabled && (
                <p className="text-center text-[10px] leading-5 text-slate-400">
                    Google OAuth needs server credentials before this option can be used.
                </p>
            )}

            <div className="rounded-xl border border-slate-200 bg-[#F8F9FF] p-4">
                <div className="flex items-center justify-between gap-3">
                    <div>
                        <p className="text-sm font-bold text-[#000D23]">
                            Try the demo
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                            Fill sample email and password with one click.
                        </p>
                    </div>

                    <span className="rounded-full bg-[#FFF5D9] px-2.5 py-1 text-[10px] font-bold text-[#006C4E]">
                        DEMO
                    </span>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2">
                    {demoRoles.map(({ role, label }) => (
                        <Button
                            key={role}
                            type="button"
                            variant="outline"
                            onClick={() => fillDemo(role)}
                            className={`h-10 rounded-lg px-2 text-xs ${
                                selectedRole === role
                                    ? "border-[#006C4E] bg-[#DFF7EC] text-[#006C4E]"
                                    : "border-slate-200 bg-white text-slate-700"
                            }`}
                        >
                            {label}
                        </Button>
                    ))}
                </div>

                <p className="mt-3 text-[10px] leading-5 text-slate-400">
                    Demo password: <span className="font-semibold">DemoBank!2026</span>.
                    These fictional credentials are for this project only.
                </p>
            </div>
        </div>
    );
}
