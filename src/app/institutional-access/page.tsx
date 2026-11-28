import Link from "next/link";
import Brand from "@/components/brand";
import LoginForm from "@/components/forms/login-form";
import {
    Activity,
    ArrowLeft,
    Building2,
    CheckCircle2,
    LockKeyhole,
    ShieldCheck,
    Users,
} from "lucide-react";

const accessItems = [
    {
        icon: ShieldCheck,
        title: "Role-based access",
        description: "Customer, staff and administrator roles use their assigned workspaces.",
    },
    {
        icon: LockKeyhole,
        title: "Server-side checks",
        description: "Protected application routes and API operations verify access on the server.",
    },
    {
        icon: Activity,
        title: "Transaction PIN step",
        description: "The simulated transfer workflow includes a separate transaction PIN check.",
    },
];

export default function InstitutionalAccessPage() {
    const googleEnabled = Boolean(
        process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET,
    );
    const phoneOtpEnabled = Boolean(
        process.env.TWILIO_ACCOUNT_SID &&
        process.env.TWILIO_AUTH_TOKEN &&
        process.env.TWILIO_VERIFY_SERVICE_SID,
    );

    return (
        <main className="min-h-screen bg-[#F8F9FF] px-4 py-5 text-[#0B1C30] sm:px-6 lg:px-8 lg:py-8">
            <div className="mx-auto max-w-[1440px]">
                <header className="flex items-center justify-between gap-4">
                    <Brand />
                    <Link href="/" className="inline-flex items-center gap-2 text-xs font-bold text-[#526174] transition hover:text-[#006C4E]">
                        <ArrowLeft size={15} /> Back to homepage
                    </Link>
                </header>

                <div className="mt-8 grid overflow-hidden rounded-2xl border border-[#DCE5F2] bg-white shadow-[0_18px_55px_rgba(0,13,35,0.09)] lg:mt-10 lg:grid-cols-[0.9fr_1.1fr]">
                    <section className="relative overflow-hidden bg-gradient-to-br from-[#000D23] via-[#10233F] to-[#073A3A] p-6 text-white sm:p-9 lg:p-12">
                        <div className="pointer-events-none absolute -right-24 top-10 size-80 rounded-full border-[42px] border-white/[0.035]" />
                        <div className="pointer-events-none absolute -bottom-28 -left-20 size-80 rounded-full bg-[#006C4E]/25 blur-3xl" />

                        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-2 text-[9px] font-extrabold uppercase tracking-[0.15em] text-[#97F5CC]">
                                <span className="size-2 rounded-full bg-[#10B981]" /> Demo access portal
                            </div>
                            <span className="rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/10 px-3 py-1.5 text-[8px] font-extrabold uppercase tracking-wider text-[#E5C158]">NexaBank workspace</span>
                        </div>

                        <div className="relative z-10 mt-12 max-w-xl lg:mt-20">
                            <p className="text-[9px] font-extrabold uppercase tracking-[0.18em] text-[#E5C158]">Institutional & treasury access</p>
                            <h1 className="mt-4 font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-5xl">A connected workspace for institutional banking workflows.</h1>
                            <p className="mt-5 max-w-lg text-xs leading-6 text-slate-300 sm:text-sm sm:leading-7">Use your existing NexaBank demo credentials to enter the role-based workspace. This page is a visual access portal for the educational banking management system.</p>
                        </div>

                        <div className="relative z-10 mt-10 grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
                            {accessItems.map(({ icon: Icon, title, description }) => (
                                <article key={title} className="flex gap-3 rounded-xl border border-white/10 bg-white/[0.055] p-4">
                                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#006C4E]/25 text-[#97F5CC]"><Icon size={18} /></span>
                                    <div><h2 className="text-xs font-extrabold text-white">{title}</h2><p className="mt-1 text-[9px] leading-4 text-slate-400">{description}</p></div>
                                </article>
                            ))}
                        </div>

                        <div className="relative z-10 mt-10 flex items-start gap-2 border-t border-white/10 pt-5 text-[9px] leading-5 text-slate-400">
                            <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-[#97F5CC]" />
                            Demo environment only · No real funds, treasury settlement or external banking network is connected.
                        </div>
                    </section>

                    <section className="flex items-center justify-center px-5 py-9 sm:px-9 lg:px-12 xl:px-16">
                        <div className="w-full max-w-lg">
                            <div className="mb-6 flex items-center gap-2 text-[9px] font-extrabold uppercase tracking-[0.16em] text-[#006C4E]">
                                <Building2 size={15} /> Authorized demo entry
                            </div>
                            <h2 className="font-display text-3xl font-extrabold tracking-tight text-[#000D23]">Authenticate identity</h2>
                            <p className="mt-2 text-xs leading-5 text-[#64748B]">Sign in with the same account credentials used by the NexaBank application.</p>

                            <div className="mt-6 flex items-center gap-3 rounded-xl border border-[#DCE5F2] bg-[#EFF4FF] p-4">
                                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-white text-[#006C4E]"><Users size={19} /></span>
                                <div className="min-w-0"><p className="text-xs font-extrabold text-[#000D23]">Unified role-based access</p><p className="mt-1 text-[9px] leading-4 text-[#64748B]">Customer, staff and admin roles are resolved by the existing backend authorization.</p></div>
                            </div>

                            <div className="mt-7">
                                <LoginForm googleEnabled={googleEnabled} phoneOtpEnabled={phoneOtpEnabled} />
                            </div>

                            <p className="mt-6 text-center text-[9px] leading-5 text-[#8291A7]">Google SSO and phone OTP appear only when configured. Smart ID, FIDO2 hardware keys and HSM-based vault access are not connected in this project.</p>
                        </div>
                    </section>
                </div>

                <footer className="mx-auto mt-5 flex max-w-7xl flex-col justify-between gap-2 px-1 text-[9px] text-[#8291A7] sm:flex-row">
                    <span>NexaBank · Institutional demo access</span>
                    <span>Educational banking management system · Not a licensed bank</span>
                </footer>
            </div>
        </main>
    );
}
