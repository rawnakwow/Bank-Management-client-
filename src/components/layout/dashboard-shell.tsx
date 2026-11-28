"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

import {
    Activity,
    ChevronDown,
    CircleHelp,
    LogOut,
    Menu,
    ShieldCheck,
    X,
} from "lucide-react";

import { signOut } from "next-auth/react";

import Brand from "@/components/brand";
import { nav, type Portal } from "@/lib/navigation";

import { useAppDispatch } from "@/redux/hooks";
import { setValue } from "@/features/auth/authSlice";
import { baseApi } from "@/redux/base-api";

export default function DashboardShell({
    portal,
    name,
    userId,
    children,
}: {
    portal: Portal;
    name: string;
    userId: string;
    children: ReactNode;
}) {
    const pathname = usePathname();
    const router = useRouter();
    const [open, setOpen] = useState(false);
    const [signingOut, setSigningOut] = useState(false);
    const dispatch = useAppDispatch();
    const items = nav[portal];

    useEffect(() => {
        dispatch(setValue(userId));
    }, [dispatch, userId]);

    useEffect(() => {
        setOpen(false);
    }, [pathname]);

    const selected = items.find(
        (item) => pathname === `/${portal}/${item.section}`,
    );

    const initials = name
        .trim()
        .split(/\s+/)
        .map((part) => part[0])
        .filter(Boolean)
        .slice(0, 2)
        .join("")
        .toUpperCase();

    async function handleSignOut() {
        if (signingOut) return;

        setSigningOut(true);
        dispatch(baseApi.util.resetApiState());
        dispatch(setValue(""));

        try {
            await signOut({ redirect: false });
            router.replace("/login");
            router.refresh();
        } finally {
            setSigningOut(false);
        }
    }

    return (
        <div className="min-h-screen bg-[#F8F9FF]">
            <aside
                className={`fixed inset-y-0 left-0 z-50 flex w-[258px] flex-col border-r border-[#D4AF37]/15 bg-gradient-to-b from-[#000D23] via-[#000D23] to-[#10233F] px-4 py-5 text-white transition-transform duration-300 lg:translate-x-0 ${
                    open ? "translate-x-0" : "-translate-x-full"
                }`}
            >
                <div className="flex items-center justify-between px-1">
                    <Brand light />
                    <button
                        type="button"
                        aria-label="Close navigation"
                        onClick={() => setOpen(false)}
                        className="flex size-9 items-center justify-center rounded-lg text-slate-300 transition hover:bg-white/10 lg:hidden"
                    >
                        <X size={19} />
                    </button>
                </div>

                <div className="mt-9 rounded-xl border border-[#D4AF37]/25 bg-[#D4AF37]/[0.07] p-3">
                    <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-2 text-[9px] font-extrabold uppercase tracking-[0.13em] text-[#E5C158]">
                            <span className="size-1.5 rounded-full bg-[#10B981]" />
                            NexaBank workspace
                        </span>
                        <span className="rounded-full border border-[#10B981]/25 bg-[#006C4E]/20 px-2 py-1 text-[8px] font-extrabold text-[#97F5CC]">
                            ACTIVE
                        </span>
                    </div>
                    <p className="mt-2 text-xs font-extrabold capitalize text-white">
                        {portal} portal
                    </p>
                    <p className="mt-1 text-[10px] leading-4 text-[#AEB8C7]">
                        Tools and records available to your assigned role.
                    </p>
                </div>

                <div className="mb-3 mt-8 px-2 text-[9px] font-extrabold uppercase tracking-[0.18em] text-[#C5A059]">
                    Main menu
                </div>

                <nav
                    aria-label={`${portal} workspace navigation`}
                    className="flex-1 space-y-1 overflow-y-auto"
                >
                    {items.map(({ section, label, icon: Icon }) => {
                        const isActive = selected?.section === section;

                        return (
                            <Link
                                key={section}
                                href={`/${portal}/${section}`}
                                aria-current={isActive ? "page" : undefined}
                                className={`group relative flex min-h-11 items-center gap-3 rounded-lg border px-3 py-3 text-[12px] font-bold transition-all duration-200 ${
                                    isActive
                                        ? "border-[#D4AF37]/25 bg-white/[0.09] text-[#E5C158] shadow-[0_6px_18px_rgba(0,0,0,0.14)]"
                                        : "border-transparent text-[#C5C6CD] hover:bg-white/[0.06] hover:text-white"
                                }`}
                            >
                                {isActive && (
                                    <span className="absolute bottom-2 left-0 top-2 w-[2px] rounded-r-full bg-[#D4AF37]" />
                                )}
                                <span className={`flex size-8 shrink-0 items-center justify-center rounded-lg transition ${
                                    isActive
                                        ? "bg-[#D4AF37]/10 text-[#E5C158]"
                                        : "bg-white/[0.055] text-[#AEB8C7] group-hover:bg-[#006C4E]/20 group-hover:text-[#97F5CC]"
                                }`}>
                                    <Icon size={17} />
                                </span>
                                <span className="min-w-0 flex-1 truncate">{label}</span>
                                {isActive && <span className="size-1.5 rounded-full bg-[#D4AF37]" />}
                            </Link>
                        );
                    })}
                </nav>

                <div className="mt-5 border-t border-white/10 pt-4">
                    <div className="mb-3 flex items-start gap-2 rounded-lg border border-white/[0.07] bg-white/[0.04] p-3">
                        <ShieldCheck size={15} className="mt-0.5 shrink-0 text-[#E5C158]" />
                        <div>
                            <p className="text-[10px] font-extrabold text-white">Simulation environment</p>
                            <p className="mt-1 text-[9px] leading-4 text-[#AEB8C7]">
                                All balances and banking activity are simulated.
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        disabled={signingOut}
                        onClick={handleSignOut}
                        className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 py-2.5 text-xs font-bold text-[#FCA5A5] transition hover:bg-red-500/10 disabled:opacity-50"
                    >
                        <LogOut size={17} />
                        {signingOut ? "Signing out..." : "Sign out"}
                    </button>
                </div>
            </aside>

            {open && (
                <button
                    type="button"
                    aria-label="Close sidebar overlay"
                    onClick={() => setOpen(false)}
                    className="fixed inset-0 z-40 bg-[#000D23]/60 backdrop-blur-[2px] lg:hidden"
                />
            )}

            <div className="min-h-screen lg:pl-[258px]">
                <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between gap-3 border-b border-[#D4AF37]/20 bg-[#FFFFFF]/95 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
                    <div className="flex min-w-0 items-center gap-3">
                        <button
                            type="button"
                            aria-label="Open navigation"
                            onClick={() => setOpen(true)}
                            className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-[#DCE5F2] text-[#8A6410] transition hover:border-[#D4AF37] hover:bg-[#FFF5D9] lg:hidden"
                        >
                            <Menu size={19} />
                        </button>
                        <div className="min-w-0">
                            <div className="flex items-center gap-2 text-[10px] font-semibold text-slate-400 sm:text-xs">
                                <span className="hidden sm:inline">NexaBank</span>
                                <span className="hidden sm:inline">/</span>
                                <span className="capitalize">{portal}</span>
                                <span>/</span>
                                <span className="truncate font-extrabold text-[#000D23]">
                                    {selected?.label ?? "Workspace"}
                                </span>
                            </div>
                            <p className="mt-1 truncate text-[10px] font-semibold text-slate-500 sm:text-xs">
                                Banking management workspace
                            </p>
                        </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2 sm:gap-4">
                        <span className="hidden items-center gap-2 rounded-full border border-[#D4AF37]/30 bg-[#FFF5D9] px-3 py-2 text-[9px] font-extrabold tracking-[0.1em] text-[#8A6410] md:inline-flex">
                            <Activity size={13} /> DEMO SYSTEM
                        </span>
                        <Link
                            href="/"
                            title="Public homepage"
                            className="hidden size-9 items-center justify-center rounded-lg text-[#8A6410] transition hover:bg-[#FFF5D9] sm:flex"
                        >
                            <CircleHelp size={18} />
                        </Link>
                        <div className="flex items-center gap-2.5 border-l border-[#DCE5F2] pl-3 sm:pl-4">
                            <span className="flex size-9 items-center justify-center rounded-full border border-[#D4AF37]/45 bg-[#FFF5D9] text-xs font-extrabold text-[#8A6410]">
                                {initials || "NB"}
                            </span>
                            <div className="hidden min-w-0 sm:block">
                                <p className="max-w-[150px] truncate text-xs font-extrabold text-[#000D23]">{name}</p>
                                <p className="mt-0.5 text-[10px] capitalize text-slate-500">{portal} account</p>
                            </div>
                            <ChevronDown size={14} className="hidden text-[#8A6410] sm:block" />
                        </div>
                    </div>
                </header>

                <main className="mx-auto min-h-[calc(100vh-72px)] max-w-[1600px] bg-[#F8F9FF] p-4 sm:p-6 lg:p-8">
                    {children}
                </main>
            </div>
        </div>
    );
}
