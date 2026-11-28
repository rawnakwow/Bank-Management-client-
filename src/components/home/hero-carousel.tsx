
"use client";

import Link from "next/link";
import {
    useEffect,
    useState,
    type FocusEvent
} from "react";

import type { LucideIcon } from "lucide-react";

import {
    Activity,
    ArrowRight,
    ArrowUpRight,
    Building2,
    ChevronLeft,
    ChevronRight,
    GraduationCap,
    LockKeyhole,
    PiggyBank,
    ShieldCheck,
    Wallet
} from "lucide-react";

type HeroSlide = {
    eyebrow: string;
    title: string;
    highlight: string;
    brand: string;
    brandStyle: string;
    description: string;
    primary: string;
    primaryHref: string;
    secondary: string;
    secondaryHref: string;
    icon: LucideIcon;
    theme: "green" | "gold" | "cyan";
};

/* =========================================
   EXACTLY 4 HERO SLIDES
========================================= */

const slides: HeroSlide[] = [
    {
        eyebrow: "NEXA ACADEMIA · INSTITUTIONAL BANKING",
        title: "A connected banking workspace for",
        highlight: "education.",
        brand: "nexaacademia",
        brandStyle:
            "from-white via-sky-300 to-cyan-400",
        description:
            "A comprehensive banking concept for educational institutions, bringing tuition collections, campus accounts and financial administration into one connected workspace.",
        primary: "Explore institutional access",
        primaryHref: "/institutional-access",
        secondary: "View banking services",
        secondaryHref: "#services",
        icon: GraduationCap,
        theme: "cyan"
    },
    {
        eyebrow: "NEXA SOVEREIGN · SAVINGS & INVESTMENT",
        title: "Build a more considered approach to",
        highlight: "savings.",
        brand: "nexa sovereign",
        brandStyle:
            "from-[#FFF2B8] via-[#E5C158] to-[#D4AF37]",
        description:
            "Explore illustrative savings and deposit concepts with clear product information and a simple return-planning calculator.",
        primary: "Explore account concepts",
        primaryHref: "#accounts",
        secondary: "Calculate a sample return",
        secondaryHref: "#calculator",
        icon: PiggyBank,
        theme: "gold"
    },
    {
        eyebrow: "NEXA SHONJOG TRADE · BUSINESS BANKING",
        title: "Bring business banking information into",
        highlight: "one view.",
        brand: "nexa shonjog trade",
        brandStyle:
            "from-sky-300 via-cyan-400 to-emerald-300",
        description:
            "A business-banking concept for organising account information, trade documents and payment activity in a connected workspace.",
        primary: "Explore business access",
        primaryHref: "/institutional-access",
        secondary: "See available services",
        secondaryHref: "#services",
        icon: Building2,
        theme: "cyan"
    },
    {
        eyebrow: "EVERYDAY DIGITAL BANKING",
        title: "Make more of your",
        highlight: "money.",
        brand: "NexaBank",
        brandStyle:
            "from-white via-[#B9F1D7] to-[#10B981]",
        description:
            "Bring account information, transaction activity and essential banking tools together in one clear digital workspace.",
        primary: "Access your account",
        primaryHref: "/login",
        secondary: "Explore banking",
        secondaryHref: "#services",
        icon: Wallet,
        theme: "green"
    }
];

/* =========================================
   HERO CAROUSEL
========================================= */

export default function HeroCarousel() {
    const [active, setActive] = useState(0);
    const [paused, setPaused] = useState(false);

    /* AUTO SLIDE */

    useEffect(() => {
        const reduceMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

        if (paused || reduceMotion) return;

        const timer = window.setInterval(() => {
            setActive(current =>
                (current + 1) % slides.length
            );
        }, 6500);

        return () => window.clearInterval(timer);
    }, [paused]);

    const slide = slides[active];
    const SlideIcon = slide.icon;

    /* PREVIOUS SLIDE */

    function previous() {
        setActive(current =>
            current === 0
                ? slides.length - 1
                : current - 1
        );
    }

    /* NEXT SLIDE */

    function next() {
        setActive(current =>
            (current + 1) % slides.length
        );
    }

    /* KEYBOARD ACCESSIBILITY */

    function handleBlur(event: FocusEvent<HTMLElement>) {
        if (
            !event.currentTarget.contains(
                event.relatedTarget as Node | null
            )
        ) {
            setPaused(false);
        }
    }

    return (
        <section
            id="home"
            aria-label="Featured NexaBank services"
            aria-roledescription="carousel"
            className="nb-hero relative isolate overflow-hidden text-white"
            style={{
                background:
                    "radial-gradient(ellipse at 50% 100%, rgba(0,139,104,0.23), transparent 48%), radial-gradient(ellipse at 85% 10%, rgba(20,110,150,0.18), transparent 40%), linear-gradient(125deg, #061426 0%, #0A2038 52%, #001F35 100%)"
            }}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocusCapture={() => setPaused(true)}
            onBlurCapture={handleBlur}
        >
            {/* BACKGROUND EFFECTS */}

            <div className="nb-hero-grid" />

            <div className="nb-hero-orb nb-hero-orb-gold" />

            <div className="nb-hero-orb nb-hero-orb-green" />

            {/* PREVIOUS */}

            <button
                type="button"
                aria-label="Previous hero slide"
                onClick={previous}
                className="absolute left-3 top-1/2 z-20 flex size-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-white/[0.08] text-white backdrop-blur-md transition hover:border-[#D4AF37] hover:bg-[#006C4E] sm:left-6 sm:size-12"
            >
                <ChevronLeft size={21} />
            </button>

            {/* SLIDE CONTENT */}

            <div className="relative mx-auto flex min-h-[510px] max-w-[1440px] items-center justify-center px-8 py-16 sm:min-h-[560px] sm:px-16 lg:min-h-[610px] lg:px-20 lg:py-20">

                <div
                    key={active}
                    className="nb-slide-enter mx-auto flex w-full max-w-5xl flex-col items-center text-center"
                >
                    {/* EYEBROW */}

                    <div className="inline-flex items-center gap-2 rounded-full border border-emerald-300/20 bg-emerald-400/[0.09] px-4 py-2 text-[9px] font-extrabold uppercase tracking-[0.16em] text-[#97F5CC] sm:text-[10px]">
                        <span className="size-2 rounded-full bg-[#10B981] shadow-[0_0_12px_rgba(16,185,129,0.8)]" />

                        {slide.eyebrow}
                    </div>

                    {/* MAIN HEADING */}

                    <h1 className="mt-7 max-w-4xl text-[30px] font-bold leading-[1.18] tracking-[-0.045em] text-white sm:text-4xl md:text-5xl lg:text-[58px]">
                        {slide.title}{" "}

                        <span
                            className={
                                slide.theme === "gold"
                                    ? "text-[#E5C158]"
                                    : slide.theme === "cyan"
                                        ? "text-cyan-300"
                                        : "text-[#97F5CC]"
                            }
                        >
                            {slide.highlight}
                        </span>
                    </h1>

                    {/* BRAND */}

                    <div className="mt-7 flex items-center justify-center gap-3">

                        <span
                            className={`flex size-10 items-center justify-center rounded-xl border ${
                                slide.theme === "gold"
                                    ? "border-[#D4AF37]/40 bg-[#D4AF37]/10 text-[#E5C158]"
                                    : "border-[#10B981]/30 bg-[#006C4E]/25 text-[#97F5CC]"
                            }`}
                        >
                            <SlideIcon size={21} />
                        </span>

                        <p
                            className={`bg-gradient-to-r ${slide.brandStyle} bg-clip-text text-3xl font-extrabold tracking-[-0.05em] text-transparent sm:text-4xl md:text-5xl lg:text-6xl`}
                        >
                            {slide.brand}
                        </p>

                    </div>

                    {/* DESCRIPTION */}

                    <p className="mt-6 max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">
                        {slide.description}
                    </p>

                    {/* BUTTONS */}

                    <div className="mt-9 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">

                        <Link
                            href={slide.primaryHref}
                            className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-7 py-3 text-[10px] font-extrabold uppercase tracking-[0.1em] text-white shadow-[0_10px_28px_rgba(0,0,0,0.25)] transition hover:-translate-y-1 sm:min-w-[210px] sm:text-xs ${
                                slide.theme === "gold"
                                    ? "bg-[#B88916] hover:bg-[#D4AF37] hover:text-[#000D23]"
                                    : "bg-[#008B68] hover:bg-[#059669]"
                            }`}
                        >
                            {slide.primary}

                            <ArrowUpRight size={16} />
                        </Link>

                        <Link
                            href={slide.secondaryHref}
                            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/35 bg-white/[0.05] px-7 py-3 text-[10px] font-extrabold uppercase tracking-[0.1em] text-white transition hover:border-[#97F5CC] hover:bg-white/10 sm:min-w-[210px] sm:text-xs"
                        >
                            {slide.secondary}

                            <ArrowRight size={15} />
                        </Link>

                    </div>

                    {/* TRUST INDICATORS */}

                    <div className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-[9px] font-semibold text-slate-300 sm:text-[10px]">

                        <span className="inline-flex items-center gap-1.5">
                            <ShieldCheck
                                size={14}
                                className="text-[#97F5CC]"
                            />

                            Role-based access
                        </span>

                        <span className="inline-flex items-center gap-1.5">
                            <Activity
                                size={14}
                                className="text-[#97F5CC]"
                            />

                            Guided banking workflows
                        </span>

                        <span className="inline-flex items-center gap-1.5">
                            <LockKeyhole
                                size={14}
                                className="text-[#E5C158]"
                            />

                            Educational demo environment
                        </span>

                    </div>

                </div>
            </div>

            {/* NEXT */}

            <button
                type="button"
                aria-label="Next hero slide"
                onClick={next}
                className="absolute right-3 top-1/2 z-20 flex size-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-white/[0.08] text-white backdrop-blur-md transition hover:border-[#D4AF37] hover:bg-[#006C4E] sm:right-6 sm:size-12"
            >
                <ChevronRight size={21} />
            </button>

            {/* FOUR SLIDE INDICATORS */}

            <div className="absolute inset-x-0 bottom-0 z-20">

                <div className="mx-auto flex max-w-7xl items-center justify-center gap-2 px-4 pb-6">

                    {slides.map((item, index) => (
                        <button
                            key={item.eyebrow}
                            type="button"
                            aria-label={`Show slide ${index + 1}: ${item.eyebrow}`}
                            aria-current={
                                active === index
                                    ? "true"
                                    : undefined
                            }
                            onClick={() => setActive(index)}
                            className={`h-2 rounded-full transition-all duration-300 ${
                                active === index
                                    ? "w-9 bg-[#10B981] shadow-[0_0_12px_rgba(16,185,129,0.6)]"
                                    : "w-2 bg-white/40 hover:bg-white/80"
                            }`}
                        />
                    ))}

                </div>

                {/* SLIDE PROGRESS */}

                <div
                    className={`nb-hero-progress ${
                        paused
                            ? "nb-hero-progress-paused"
                            : ""
                    }`}
                    key={active}
                />

            </div>

        </section>
    );
}
