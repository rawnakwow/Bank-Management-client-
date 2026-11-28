"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import {
    Activity,
    ArrowDownLeft,
    ArrowLeftRight,
    ArrowRight,
    ArrowUpRight,
    ChevronLeft,
    ChevronRight,
    CreditCard,
    ShieldCheck,
    Wallet,
} from "lucide-react";

const slides = [
    {
        eyebrow: "THE NEXABANK EXPERIENCE",
        title: "Make more of your",
        highlight: "money.",
        description:
            "Bring account information, transaction activity and essential banking tools together in one clear digital workspace.",
        primary: "Access your account",
        secondary: "Explore banking",
        icon: Wallet,
        cardTitle: "Your money, in perspective",
        balanceLabel: "ILLUSTRATIVE AVAILABLE BALANCE",
        balance: "৳ 125,480.00",
        metricOne: "02",
        metricOneLabel: "Sample accounts",
        metricTwo: "24/7",
        metricTwoLabel: "Workspace access",
        activityTitle: "Recent activity preview",
        activityOne: "Transfer received",
        activityOneAmount: "+ ৳ 12,500",
        activityTwo: "Utility payment",
        activityTwoAmount: "− ৳ 2,450",
    },
    {
        eyebrow: "CONNECTED ACCOUNT MANAGEMENT",
        title: "Every account. One",
        highlight: "clear view.",
        description:
            "Review savings, current and business account information with a consistent overview of balances and account activity.",
        primary: "View your workspace",
        secondary: "Explore accounts",
        icon: CreditCard,
        cardTitle: "A more organised overview",
        balanceLabel: "SAMPLE TOTAL BALANCE",
        balance: "৳ 125,480.00",
        metricOne: "03",
        metricOneLabel: "Account types",
        metricTwo: "01",
        metricTwoLabel: "Connected view",
        activityTitle: "Account snapshot",
        activityOne: "Savings account",
        activityOneAmount: "৳ 85,000",
        activityTwo: "Current account",
        activityTwoAmount: "৳ 40,480",
    },
    {
        eyebrow: "CONFIDENT EVERYDAY BANKING",
        title: "Move through banking with",
        highlight: "confidence.",
        description:
            "Follow guided transfer, deposit, withdrawal and loan workflows with clear status information and verification steps.",
        primary: "Explore the features",
        secondary: "Sign in securely",
        icon: ArrowLeftRight,
        cardTitle: "A guided banking workflow",
        balanceLabel: "ILLUSTRATIVE TRANSFER AMOUNT",
        balance: "৳ 5,000.00",
        metricOne: "PIN",
        metricOneLabel: "Verification step",
        metricTwo: "ID",
        metricTwoLabel: "Unique reference",
        activityTitle: "Transfer checklist",
        activityOne: "Recipient details",
        activityOneAmount: "Review",
        activityTwo: "Final confirmation",
        activityTwoAmount: "Required",
    },
] as const;

export default function HeroCarousel() {
    const [active, setActive] = useState(0);
    const [paused, setPaused] = useState(false);

    useEffect(() => {
        if (paused) return;

        const timer = window.setInterval(() => {
            setActive((current) => (current + 1) % slides.length);
        }, 7200);

        return () => window.clearInterval(timer);
    }, [paused]);

    const slide = slides[active];
    const PreviewIcon = slide.icon;

    const previous = () => {
        setActive((current) => current === 0 ? slides.length - 1 : current - 1);
    };

    const next = () => {
        setActive((current) => (current + 1) % slides.length);
    };

    return (
        <section
            id="home"
            aria-label="Featured NexaBank services"
            aria-roledescription="carousel"
            className="nb-hero"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocusCapture={() => setPaused(true)}
            onBlurCapture={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                    setPaused(false);
                }
            }}
        >
            <div className="nb-hero-grid" />
            <div className="nb-hero-orb nb-hero-orb-gold" />
            <div className="nb-hero-orb nb-hero-orb-green" />

            <div className="relative mx-auto flex min-h-[650px] max-w-[1440px] items-center px-5 pb-20 pt-16 sm:px-8 lg:min-h-[700px] lg:px-14 lg:py-20">
                <button
                    type="button"
                    aria-label="Previous hero slide"
                    onClick={previous}
                    className="absolute left-3 top-1/2 z-20 hidden size-11 -translate-y-1/2 items-center justify-center rounded-full border border-[#D4AF37]/25 bg-white/[0.06] text-[#E5C158] backdrop-blur-md transition hover:border-[#D4AF37]/60 hover:bg-[#D4AF37]/10 md:flex lg:left-5"
                >
                    <ChevronLeft size={20} />
                </button>

                <div className="grid w-full items-center gap-12 lg:grid-cols-[1.02fr_0.98fr] lg:gap-16 xl:gap-20">
                    <div key={`copy-${active}`} className="nb-slide-enter relative z-10 max-w-2xl">
                        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/[0.09] px-4 py-2 text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#E5C158] sm:text-[11px]">
                            <span className="size-2 rounded-full bg-[#10B981] shadow-[0_0_12px_rgba(16,185,129,0.75)]" />
                            {slide.eyebrow}
                        </div>

                        <h1 className="max-w-2xl font-display text-[43px] font-medium leading-[1.04] tracking-[-0.035em] text-[#F8FAFC] sm:text-5xl md:text-6xl lg:text-[66px] xl:text-[74px]">
                            {slide.title}{" "}
                            <span className="italic text-[#E5C158]">
                                {slide.highlight}
                            </span>
                        </h1>

                        <p className="mt-7 max-w-xl text-sm leading-7 text-[#C5C6CD] sm:text-base sm:leading-8">
                            {slide.description}
                        </p>

                        <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                            <Link
                                href="/login"
                                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-[#D4AF37]/35 bg-[#047857] px-6 py-3 text-sm font-extrabold text-white shadow-[0_12px_28px_rgba(4,120,87,0.24)] transition hover:-translate-y-0.5 hover:bg-[#065F46] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E5C158]"
                            >
                                {slide.primary}
                                <ArrowUpRight size={17} />
                            </Link>

                            <Link
                                href={active === 1 ? "#accounts" : "#services"}
                                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-white/20 bg-white/[0.045] px-6 py-3 text-sm font-bold text-[#F8FAFC] transition hover:border-[#D4AF37]/45 hover:bg-[#D4AF37]/[0.08] hover:text-[#E5C158]"
                            >
                                {slide.secondary}
                                <ArrowRight size={16} />
                            </Link>
                        </div>

                        <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-white/10 pt-6 text-[10px] font-semibold text-[#AEB8C7] sm:text-xs">
                            <span className="inline-flex items-center gap-2">
                                <ShieldCheck size={15} className="text-[#E5C158]" />
                                Role-based access
                            </span>
                            <span className="inline-flex items-center gap-2">
                                <Activity size={15} className="text-[#10B981]" />
                                Clear activity tracking
                            </span>
                            <span className="inline-flex items-center gap-2">
                                <span className="size-1.5 rounded-full bg-[#D4AF37]" />
                                Simulated banking environment
                            </span>
                        </div>
                    </div>

                    <div key={`preview-${active}`} className="nb-slide-enter relative mx-auto w-full max-w-[560px] lg:ml-auto">
                        <div className="absolute -inset-5 rounded-[32px] bg-gradient-to-br from-[#D4AF37]/[0.13] via-[#047857]/[0.10] to-transparent blur-2xl" />

                        <div className="nb-premium-outline relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#10233F] via-[#0A192F] to-[#070E1A] p-5 shadow-[0_32px_90px_rgba(0,0,0,0.38)] sm:p-7">
                            <div className="absolute -right-20 -top-24 size-64 rounded-full border border-[#D4AF37]/[0.12]" />
                            <div className="absolute -right-10 -top-14 size-44 rounded-full border border-[#D4AF37]/[0.10]" />
                            <div className="absolute bottom-0 left-0 h-px w-full bg-gradient-to-r from-transparent via-[#D4AF37]/45 to-transparent" />

                            <div className="relative flex items-center justify-between gap-4">
                                <div className="flex items-center gap-3">
                                    <div className="flex size-11 items-center justify-center rounded-xl border border-[#D4AF37]/25 bg-[#D4AF37]/[0.09] text-[#E5C158]">
                                        <PreviewIcon size={20} />
                                    </div>
                                    <div>
                                        <p className="text-[9px] font-extrabold tracking-[0.18em] text-[#E5C158]">
                                            NEXABANK OVERVIEW
                                        </p>
                                        <p className="mt-1 text-sm font-bold text-white">
                                            {slide.cardTitle}
                                        </p>
                                    </div>
                                </div>

                                <span className="nb-gold-badge rounded-full px-3 py-1.5 text-[9px] font-extrabold uppercase tracking-wider">
                                    Demo
                                </span>
                            </div>

                            <div className="relative mt-9">
                                <p className="text-[9px] font-bold uppercase tracking-[0.17em] text-[#AEB8C7]">
                                    {slide.balanceLabel}
                                </p>
                                <p className="nb-financial mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                                    {slide.balance}
                                </p>
                                <p className="mt-2 text-[10px] text-[#94A3B8]">
                                    Fictional sample data · Not a real account balance
                                </p>
                            </div>

                            <div className="relative mt-7 grid grid-cols-2 gap-3">
                                <div className="rounded-xl border border-white/[0.09] bg-white/[0.045] p-4">
                                    <p className="text-[9px] font-bold uppercase tracking-wider text-[#AEB8C7]">
                                        {slide.metricOneLabel}
                                    </p>
                                    <p className="nb-financial mt-2 text-xl font-semibold text-white">
                                        {slide.metricOne}
                                    </p>
                                </div>
                                <div className="rounded-xl border border-[#D4AF37]/20 bg-[#D4AF37]/[0.055] p-4">
                                    <p className="text-[9px] font-bold uppercase tracking-wider text-[#AEB8C7]">
                                        {slide.metricTwoLabel}
                                    </p>
                                    <p className="nb-financial mt-2 text-xl font-semibold text-[#E5C158]">
                                        {slide.metricTwo}
                                    </p>
                                </div>
                            </div>

                            <div className="relative mt-6 rounded-xl border border-white/[0.09] bg-[#070E1A]/70 p-4">
                                <div className="mb-4 flex items-center justify-between">
                                    <p className="text-xs font-bold text-white">
                                        {slide.activityTitle}
                                    </p>
                                    <span className="text-[9px] text-[#94A3B8]">
                                        Sample activity
                                    </span>
                                </div>

                                <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] py-3 first:pt-0">
                                    <div className="flex items-center gap-3">
                                        <span className="flex size-8 items-center justify-center rounded-lg bg-[#047857]/15 text-[#10B981]">
                                            <ArrowDownLeft size={15} />
                                        </span>
                                        <span className="text-xs font-semibold text-[#DCE2F4]">
                                            {slide.activityOne}
                                        </span>
                                    </div>
                                    <span className="nb-financial text-xs font-semibold text-[#10B981]">
                                        {slide.activityOneAmount}
                                    </span>
                                </div>

                                <div className="flex items-center justify-between gap-3 pt-3">
                                    <div className="flex items-center gap-3">
                                        <span className="flex size-8 items-center justify-center rounded-lg bg-[#D4AF37]/10 text-[#E5C158]">
                                            <ArrowLeftRight size={15} />
                                        </span>
                                        <span className="text-xs font-semibold text-[#DCE2F4]">
                                            {slide.activityTwo}
                                        </span>
                                    </div>
                                    <span className="nb-financial text-xs font-semibold text-[#E5C158]">
                                        {slide.activityTwoAmount}
                                    </span>
                                </div>
                            </div>

                            <div className="relative mt-5 flex items-center justify-between gap-3 text-[9px] text-[#94A3B8]">
                                <span>Illustrative interface preview</span>
                                <span className="inline-flex items-center gap-1.5 text-[#E5C158]">
                                    <span className="size-1.5 rounded-full bg-[#10B981]" />
                                    NexaBank workspace
                                </span>
                            </div>
                        </div>

                        <div className="absolute -bottom-5 -left-4 hidden items-center gap-3 rounded-xl border border-[#D4AF37]/25 bg-[#10233F]/95 px-4 py-3 shadow-xl backdrop-blur-xl sm:flex">
                            <div className="flex size-9 items-center justify-center rounded-lg bg-[#D4AF37]/10 text-[#E5C158]">
                                <ShieldCheck size={18} />
                            </div>
                            <div>
                                <p className="text-[10px] font-bold text-white">
                                    Controlled access
                                </p>
                                <p className="mt-0.5 text-[9px] text-[#AEB8C7]">
                                    Customer · Staff · Admin
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                <button
                    type="button"
                    aria-label="Next hero slide"
                    onClick={next}
                    className="absolute right-3 top-1/2 z-20 hidden size-11 -translate-y-1/2 items-center justify-center rounded-full border border-[#D4AF37]/25 bg-white/[0.06] text-[#E5C158] backdrop-blur-md transition hover:border-[#D4AF37]/60 hover:bg-[#D4AF37]/10 md:flex lg:right-5"
                >
                    <ChevronRight size={20} />
                </button>

                <div className="absolute bottom-7 left-1/2 z-20 flex -translate-x-1/2 items-center gap-3">
                    <div className="flex items-center gap-2 rounded-full border border-white/10 bg-black/20 px-3 py-2 backdrop-blur-md">
                        {slides.map((item, index) => (
                            <button
                                key={item.eyebrow}
                                type="button"
                                aria-label={`Go to slide ${index + 1}`}
                                aria-current={active === index ? "true" : undefined}
                                onClick={() => setActive(index)}
                                className={`h-2 rounded-full transition-all duration-300 ${
                                    active === index
                                        ? "w-8 bg-[#D4AF37]"
                                        : "w-2 bg-white/35 hover:bg-white/75"
                                }`}
                            />
                        ))}
                    </div>
                    <span className="hidden text-[10px] font-semibold tracking-widest text-[#AEB8C7] sm:inline">
                        0{active + 1} / 0{slides.length}
                    </span>
                </div>

                <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-white/[0.06]">
                    <div
                        key={active}
                        className={`nb-hero-progress ${paused ? "nb-hero-progress-paused" : ""}`}
                    />
                </div>
            </div>
        </section>
    );
}
