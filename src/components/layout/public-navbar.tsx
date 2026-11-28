
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import {
    ChevronLeft,
    ChevronRight,
    MapPin,
    Search,
    LockKeyhole,
    Menu,
} from "lucide-react";

import {
    FaFacebookF as Facebook,
    FaInstagram as Instagram,
    FaLinkedinIn as Linkedin,
    FaYoutube as Youtube,
} from "react-icons/fa";

import Brand from "@/components/brand";

// ==========================================
// NAVIGATION ITEMS - EXACTLY 10
// ==========================================

const navigationItems = [
    { label: "Home", href: "#home" },
    { label: "Services", href: "#services" },
    { label: "Accounts", href: "#accounts" },
    { label: "Calculator", href: "#calculator" },
    { label: "Mobile", href: "#mobile" },
    { label: "Security", href: "#security" },
    { label: "Insights", href: "#insights" },
    { label: "How it works", href: "#steps" },
    { label: "FAQ", href: "#faq" },
    { label: "Contact", href: "#contact" },
];

// ==========================================
// SLIDING NAVIGATION COMPONENT
// ==========================================

function SlidingMenu({
    active,
    onSelect,
}: {
    active: string;
    onSelect: (label: string) => void;
}) {
    const trackRef = useRef<HTMLDivElement>(null);

    function slide(direction: -1 | 1) {
        trackRef.current?.scrollBy({
            left: direction * 260,
            behavior: "smooth",
        });
    }

    return (
        <div className="flex min-w-0 flex-1 items-center gap-1.5">

            {/* LEFT ARROW */}

            <button
                type="button"
                aria-label="Scroll navigation to the left"
                onClick={() => slide(-1)}
                className="flex size-8 shrink-0 items-center justify-center rounded-full border border-[#DCE5F2] bg-white text-[#006C4E] transition hover:border-[#006C4E]/35 hover:bg-[#EFF4FF]"
            >
                <ChevronLeft size={16} />
            </button>

            {/* NAVIGATION TRACK */}

            <nav
                aria-label="Main navigation"
                className="min-w-0 flex-1"
            >
                <div
                    ref={trackRef}
                    className="flex min-w-0 items-center gap-1 overflow-x-auto scroll-smooth whitespace-nowrap snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                >
                    {navigationItems.map((item) => {
                        const isActive = active === item.label;

                        return (
                            <Link
                                key={item.label}
                                href={item.href}
                                onClick={() => onSelect(item.label)}
                                aria-current={
                                    isActive ? "location" : undefined
                                }
                                className={`relative shrink-0 snap-start rounded-lg px-2.5 py-2.5 text-[10px] font-extrabold transition-colors duration-200 sm:px-3 sm:text-[11px] ${
                                    isActive
                                        ? "bg-[#EFF4FF] text-[#006C4E]"
                                        : "text-[#334155] hover:bg-[#F8F9FF] hover:text-[#006C4E]"
                                }`}
                            >
                                {item.label}

                                {isActive && (
                                    <span className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-[#006C4E]" />
                                )}
                            </Link>
                        );
                    })}
                </div>
            </nav>

            {/* RIGHT ARROW */}

            <button
                type="button"
                aria-label="Scroll navigation to the right"
                onClick={() => slide(1)}
                className="flex size-8 shrink-0 items-center justify-center rounded-full border border-[#DCE5F2] bg-white text-[#006C4E] transition hover:border-[#006C4E]/35 hover:bg-[#EFF4FF]"
            >
                <ChevronRight size={16} />
            </button>

        </div>
    );
}

// ==========================================
// PUBLIC NAVBAR
// ==========================================

export default function PublicNavbar() {
    const pathname = usePathname();

    // Active navigation state is associated with its route.
    // This avoids resetting state synchronously inside useEffect.

    const [activeState, setActiveState] = useState<{
        pathname: string;
        label: string;
    }>({
        pathname,
        label: pathname === "/" ? "Home" : "",
    });

    const active =
        activeState.pathname === pathname
            ? activeState.label
            : pathname === "/"
                ? "Home"
                : "";

    // Mobile menu is associated with the current pathname.
    // Changing routes automatically makes the menu closed.

    const [mobileOpenPath, setMobileOpenPath] =
        useState<string | null>(null);

    const mobileOpen = mobileOpenPath === pathname;

    function toggleMobileMenu() {
        setMobileOpenPath(
            mobileOpen ? null : pathname
        );
    }

    // ======================================
    // ACTIVE SECTION TRACKING
    // ======================================

    useEffect(() => {
        if (pathname !== "/") {
            return;
        }

        const sections = navigationItems
            .map((item) => ({
                label: item.label,
                element: document.getElementById(
                    item.href.slice(1)
                ),
            }))
            .filter(
                (
                    item
                ): item is {
                    label: string;
                    element: HTMLElement;
                } => item.element instanceof HTMLElement
            );

        if (!("IntersectionObserver" in window)) {
            return;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                const visible = entries
                    .filter((entry) => entry.isIntersecting)
                    .sort(
                        (a, b) =>
                            a.boundingClientRect.top -
                            b.boundingClientRect.top
                    )[0];

                if (!visible) {
                    return;
                }

                const selected = sections.find(
                    (item) =>
                        item.element === visible.target
                );

                if (selected) {
                    setActiveState({
                        pathname,
                        label: selected.label,
                    });
                }
            },
            {
                rootMargin: "-18% 0px -68% 0px",
                threshold: 0,
            }
        );

        sections.forEach(({ element }) => {
            observer.observe(element);
        });

        // Return to Home when near the top.

        const handleScroll = () => {
            if (window.scrollY < 180) {
                setActiveState({
                    pathname,
                    label: "Home",
                });
            }
        };

        window.addEventListener(
            "scroll",
            handleScroll,
            { passive: true }
        );

        return () => {
            observer.disconnect();

            window.removeEventListener(
                "scroll",
                handleScroll
            );
        };
    }, [pathname]);

    // ======================================
    // NAVBAR UI
    // ======================================

    return (
        <header className="sticky top-0 z-50 border-b border-[#DCE5F2] bg-white/95 shadow-[0_2px_14px_rgba(0,13,35,0.06)] backdrop-blur-xl">

            {/* ==================================
                UTILITY STRIP
            ================================== */}

            <div className="hidden bg-[#000D23] text-[#DCE5F2] md:block">

                <div className="mx-auto flex h-9 max-w-[1440px] items-center justify-between px-5 lg:px-8">

                    {/* SOCIAL LINKS */}

                    <div className="flex items-center gap-3 text-[10px]">

                        <span className="font-bold uppercase tracking-[0.13em] text-slate-400">
                            Follow us
                        </span>

                        <a
                            href="#contact"
                            aria-label="Facebook"
                            className="transition hover:text-[#97F5CC]"
                        >
                            <Facebook size={12} />
                        </a>

                        <a
                            href="#contact"
                            aria-label="Instagram"
                            className="transition hover:text-[#97F5CC]"
                        >
                            <Instagram size={12} />
                        </a>

                        <a
                            href="#contact"
                            aria-label="LinkedIn"
                            className="transition hover:text-[#97F5CC]"
                        >
                            <Linkedin size={12} />
                        </a>

                        <a
                            href="#contact"
                            aria-label="YouTube"
                            className="transition hover:text-[#97F5CC]"
                        >
                            <Youtube size={12} />
                        </a>

                    </div>

                    {/* UTILITY LINKS */}

                    <div className="flex items-center gap-4 text-[9px] font-semibold uppercase tracking-[0.1em] text-slate-300">

                        <Link
                            href="#contact"
                            className="hover:text-[#97F5CC]"
                        >
                            Connect
                        </Link>

                        <span className="text-white/20">|</span>

                        <Link
                            href="#contact"
                            className="hover:text-[#97F5CC]"
                        >
                            Careers
                        </Link>

                        <span className="text-white/20">|</span>

                        <Link
                            href="#insights"
                            className="hover:text-[#97F5CC]"
                        >
                            Insights
                        </Link>

                        <span className="text-white/20">|</span>

                        <Link
                            href="#contact"
                            className="inline-flex items-center gap-1 hover:text-[#97F5CC]"
                        >
                            <MapPin size={11} />
                            Contact
                        </Link>

                        <span className="rounded bg-white/10 px-2 py-1 text-[#97F5CC]">
                            EN
                        </span>

                    </div>

                </div>
            </div>

            {/* ==================================
                MAIN BRAND NAVIGATION
            ================================== */}

            <div className="mx-auto flex min-h-[68px] max-w-[1440px] items-center gap-3 px-4 sm:px-5 lg:px-8">

                {/* BRAND */}

                <Brand />

                {/* DESKTOP SLIDING MENU */}

                <div className="hidden min-w-0 flex-1 xl:flex">

                    <SlidingMenu
                        active={active}
                        onSelect={(label) =>
                            setActiveState({
                                pathname,
                                label,
                            })
                        }
                    />

                </div>

                {/* RIGHT ACTIONS */}

                <div className="ml-auto flex shrink-0 items-center gap-2">

                    {/* SEARCH */}

                    <Link
                        href="#insights"
                        aria-label="Explore insights"
                        className="hidden size-10 items-center justify-center rounded-lg text-[#526174] transition hover:bg-[#EFF4FF] hover:text-[#006C4E] sm:flex"
                    >
                        <Search size={18} />
                    </Link>

                    {/* INTERNET BANKING */}

                   <Link
    href="/login"
    style={{
        backgroundColor: "#000D23",
        color: "#FFFFFF",
    }}
    className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-[#1E3452] px-4 py-2.5 text-[10px] font-extrabold uppercase tracking-wide !text-white opacity-100 shadow-md transition-all duration-300 hover:!bg-[#006C4E] hover:shadow-lg sm:px-5 sm:text-xs"
>
    <LockKeyhole
        size={14}
        className="text-[#97F5CC]"
    />

    <span className="!text-white">
        Internet Banking
    </span>
</Link>

                    {/* MOBILE MENU BUTTON */}

                    <button
                        type="button"
                        aria-label={
                            mobileOpen
                                ? "Close navigation"
                                : "Open navigation"
                        }
                        aria-expanded={mobileOpen}
                        onClick={toggleMobileMenu}
                        className="flex size-10 items-center justify-center rounded-lg border border-[#DCE5F2] text-[#000D23] transition hover:bg-[#EFF4FF] xl:hidden"
                    >
                        <Menu size={18} />
                    </button>

                </div>

            </div>

            {/* ==================================
                TABLET AND MOBILE NAVIGATION
            ================================== */}

            <div
                className={`${
                    mobileOpen ? "block" : "hidden"
                } border-t border-[#DCE5F2] px-2 py-2 xl:hidden`}
            >

                <div className="mx-auto max-w-[1440px] px-1 sm:px-4">

                    <SlidingMenu
                        active={active}
                        onSelect={(label) => {
                            setActiveState({
                                pathname,
                                label,
                            });

                            setMobileOpenPath(null);
                        }}
                    />

                </div>

            </div>

        </header>
    );
}
