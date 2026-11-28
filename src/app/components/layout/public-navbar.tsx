"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Brand from "@/components/brand";

const navigationItems = [
    { label: "Personal Banking", href: "/" },
    { label: "Banking Services", href: "#services" },
    { label: "Accounts", href: "#accounts" },
    { label: "Features", href: "#features" },
    { label: "Digital Banking", href: "#digital-banking" },
    { label: "Security", href: "#security" },
    { label: "About", href: "#about" },
    { label: "Contact", href: "#contact" },
];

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
        <div className="flex min-w-0 flex-1 items-center gap-1">
            <button
                type="button"
                aria-label="Scroll navigation to the left"
                onClick={() => slide(-1)}
                className="flex size-8 shrink-0 items-center justify-center rounded-full border border-[#E8E2D4] bg-white text-[#806313] transition hover:border-[#D4AF37] hover:bg-[#F7F0D7]"
            >
                <ChevronLeft size={17} />
            </button>

            <nav aria-label="Main navigation" className="min-w-0 flex-1">
                <div
                    ref={trackRef}
                    className="flex min-w-0 items-center gap-1 overflow-x-auto scroll-smooth whitespace-nowrap [scrollbar-width:none] snap-x snap-mandatory [&::-webkit-scrollbar]:hidden"
                >
                    {navigationItems.map((item) => {
                        const isActive = active === item.label;

                        return (
                            <Link
                                key={item.label}
                                href={item.href}
                                onClick={() => onSelect(item.label)}
                                aria-current={isActive ? "location" : undefined}
                                className={`shrink-0 snap-start rounded-lg border px-3 py-2.5 text-[11px] font-extrabold transition-colors duration-200 sm:text-xs ${
                                    isActive
                                        ? "border-[#D4AF37]/35 bg-[#F7F0D7] text-[#806313]"
                                        : "border-transparent text-slate-600 hover:border-[#E8E2D4] hover:bg-white hover:text-[#047857]"
                                }`}
                            >
                                {item.label}
                            </Link>
                        );
                    })}
                </div>
            </nav>

            <button
                type="button"
                aria-label="Scroll navigation to the right"
                onClick={() => slide(1)}
                className="flex size-8 shrink-0 items-center justify-center rounded-full border border-[#E8E2D4] bg-white text-[#806313] transition hover:border-[#D4AF37] hover:bg-[#F7F0D7]"
            >
                <ChevronRight size={17} />
            </button>
        </div>
    );
}

export default function PublicNavbar() {
    const pathname = usePathname();
    const [active, setActive] = useState(
        pathname === "/" ? "Personal Banking" : "",
    );

    useEffect(() => {
        if (pathname !== "/") {
            setActive("");
            return;
        }

        const sections = navigationItems
            .filter((item) => item.href.startsWith("#"))
            .map((item) => ({
                label: item.label,
                element: document.getElementById(item.href.slice(1)),
            }))
            .filter(
                (item): item is { label: string; element: HTMLElement } =>
                    item.element instanceof HTMLElement,
            );

        if (!("IntersectionObserver" in window)) return;

        const observer = new IntersectionObserver(
            (entries) => {
                const visible = entries
                    .filter((entry) => entry.isIntersecting)
                    .sort(
                        (a, b) =>
                            a.boundingClientRect.top - b.boundingClientRect.top,
                    )[0];

                if (!visible) return;

                const selected = sections.find(
                    (item) => item.element === visible.target,
                );

                if (selected) setActive(selected.label);
            },
            {
                rootMargin: "-20% 0px -68% 0px",
                threshold: 0,
            },
        );

        sections.forEach(({ element }) => observer.observe(element));

        const handleScroll = () => {
            if (window.scrollY < 180) setActive("Personal Banking");
        };

        window.addEventListener("scroll", handleScroll, { passive: true });

        return () => {
            observer.disconnect();
            window.removeEventListener("scroll", handleScroll);
        };
    }, [pathname]);

    return (
        <header className="sticky top-0 z-50 border-b border-[#D4AF37]/20 bg-[#FBFAF6]/95 shadow-[0_2px_12px_rgba(10,25,47,0.045)] backdrop-blur-xl">
            <div className="mx-auto flex h-[72px] max-w-[1440px] items-center gap-3 px-4 md:gap-4 md:px-7">
                <div className="shrink-0">
                    <Brand />
                </div>

                <div className="hidden min-w-0 flex-1 md:flex">
                    <SlidingMenu active={active} onSelect={setActive} />
                </div>

                <Link
                    href="/login"
                    className="ml-auto inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-lg border border-[#D4AF37]/35 bg-[#047857] px-4 py-2.5 text-xs font-extrabold text-white shadow-[0_6px_16px_rgba(4,120,87,0.14)] transition hover:bg-[#065F46] sm:px-5 sm:text-sm"
                >
                    Sign In
                </Link>
            </div>

            <div className="border-t border-[#E8E2D4] px-2 py-2 md:hidden">
                <SlidingMenu active={active} onSelect={setActive} />
            </div>
        </header>
    );
}
