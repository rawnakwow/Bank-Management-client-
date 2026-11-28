"use client";

import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import {
    Activity,
    ArrowDownToLine,
    ArrowLeftRight,
    ArrowRight,
    ArrowUpRight,
    BadgeCheck,
    Banknote,
    Building2,
    Calculator,
    CheckCircle2,
    ChevronDown,
    CircleHelp,
    CreditCard,
    FileCheck2,
    Fingerprint,
    Globe,
    Landmark,
    LockKeyhole,
    MapPin,
    PiggyBank,
    ReceiptText,
    ShieldCheck,
    Smartphone,
    Users,
    Wallet,
    BookOpen,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

type ServiceItem = {
    icon: LucideIcon;
    title: string;
    detail: string;
    href: string;
    tone: string;
};

const services: ServiceItem[] = [
    { icon: Wallet, title: "Open Account", detail: "Start with a NexaBank demo account", href: "/login", tone: "cyan" },
    { icon: CreditCard, title: "MyNexa Portal", detail: "Customer sign-in and workspace", href: "/login", tone: "green" },
    { icon: MapPin, title: "Branch & ATM", detail: "Branch locator is a future module", href: "#contact", tone: "blue" },
    { icon: Building2, title: "Nexa Shonjog", detail: "Business and institutional access", href: "/institutional-access", tone: "violet" },
    { icon: FileCheck2, title: "Apply for a Loan", detail: "Submit a demo loan application", href: "/login", tone: "orange" },
    { icon: Calculator, title: "Rates & Calculator", detail: "View sample rates and estimates", href: "#calculator", tone: "teal" },
    { icon: Globe, title: "OBU Accounts", detail: "Explore an account concept", href: "#accounts", tone: "blue" },
    { icon: PiggyBank, title: "DPS / Savings", detail: "Estimate an illustrative savings plan", href: "#calculator", tone: "gold" },
];

const products = [
    {
        name: "Termed Max-Saver",
        type: "RETAIL SAVINGS",
        rate: "7.85%",
        period: "p.a. sample",
        description: "A sample savings concept with a clear account overview and activity history.",
        features: ["Illustrative return estimate", "Account activity overview", "Demo customer workspace"],
        theme: "blue",
    },
    {
        name: "Nexa Shonjoy DPS",
        type: "MONTHLY DPS",
        rate: "8.60%",
        period: "p.a. sample",
        description: "A monthly savings concept for exploring regular contributions and maturity estimates.",
        features: ["Monthly contribution planning", "Sample maturity calculator", "Simple tenure comparison"],
        theme: "green",
        featured: true,
    },
    {
        name: "Al-Amanah Term Deposit",
        type: "TERM DEPOSIT",
        rate: "8.25%",
        period: "p.a. sample",
        description: "An illustrative term-deposit concept with a simple view of tenure and expected returns.",
        features: ["Term-based planning", "Illustrative profit estimate", "Clear product information"],
        theme: "cyan",
    },
    {
        name: "Al-Karam Savings",
        type: "SAVINGS ACCOUNT",
        rate: "8.75%",
        period: "p.a. sample",
        description: "A sample savings account concept for everyday account management and planning.",
        features: ["Savings overview", "Deposit and withdrawal workflow", "Transaction records"],
        theme: "green",
    },
    {
        name: "Mudabara Barakah Savings",
        type: "PROFIT-SHARING CONCEPT",
        rate: "8.90%",
        period: "p.a. sample",
        description: "A concept card demonstrating how product details and illustrative returns can be presented.",
        features: ["Illustrative profit display", "Account information", "Demo-only product details"],
        theme: "navy",
    },
    {
        name: "Sovereign Growth Concept",
        type: "PREMIUM CONCEPT",
        rate: "9.40%",
        period: "p.a. sample",
        description: "A premium-themed concept card inspired by the supplied visual reference.",
        features: ["Premium product presentation", "Sample return comparison", "No real investment offer"],
        theme: "gold",
    },
];

const advantages = [
    { icon: Activity, title: "Clear account overview", detail: "Review account balances, ownership and account status in one place." },
    { icon: ArrowLeftRight, title: "Guided money movement", detail: "Follow a transfer workflow with review, PIN verification and receipt steps." },
    { icon: ShieldCheck, title: "Role-aware access", detail: "Customer, staff and admin users see the tools assigned to their role." },
    { icon: ReceiptText, title: "Traceable activity", detail: "Use transaction references, dates and statuses to follow demo activity." },
];

const securityItems = [
    { icon: Users, title: "Role-based permissions", detail: "Customer, Bank Staff and Admin workspaces expose different tools and access rights." },
    { icon: LockKeyhole, title: "Server-side authorization", detail: "Protected routes and server/API checks enforce access beyond the visible interface." },
    { icon: Fingerprint, title: "Transaction PIN checks", detail: "Sensitive transfer workflows include a separate transaction PIN verification step." },
    { icon: BadgeCheck, title: "Consistent transaction records", detail: "Transaction references and database-backed records help users follow workflow outcomes." },
];

const insights = [
    {
        category: "BANKING BASICS",
        title: "Understanding account types",
        description: "Learn the difference between savings, current and business account records in the NexaBank demo.",
        date: "Platform guide",
        icon: BookOpen,
    },
    {
        category: "DIGITAL WORKFLOWS",
        title: "How a transfer review works",
        description: "See how source account, recipient details, available balance, limits and PIN checks fit together.",
        date: "Platform guide",
        icon: ArrowLeftRight,
    },
    {
        category: "SAVINGS PLANNING",
        title: "Build a regular savings habit",
        description: "Use a simple monthly contribution estimate to understand how time and regular saving affect a projection.",
        date: "Learning note",
        icon: PiggyBank,
    },
];

const faqs = [
    {
        question: "Is NexaBank a licensed commercial bank?",
        answer: "No. NexaBank is an educational digital banking management system. It is a simulation project, not a licensed financial institution.",
    },
    {
        question: "Can I transfer real money through this platform?",
        answer: "No. Transfers and account activity are simulated inside the application. The system does not move real-world funds or connect to a live payment network.",
    },
    {
        question: "Which user roles are available?",
        answer: "The application supports Admin, Bank Staff and Customer roles. Each role has its own protected workspace and available tools.",
    },
    {
        question: "Can I sign in using Google or a phone number?",
        answer: "Google sign-in and phone OTP are available only when their provider credentials and server environment settings have been configured. Password sign-in remains available for the demo accounts.",
    },
    {
        question: "Are the product returns and currency rates live?",
        answer: "No. Values on this public demo page are illustrative examples only. They are not live market rates, guaranteed returns or real banking offers.",
    },
];

const SAMPLE_ANNUAL_RATE = 0.09;

const fxRows = [
    { currency: "US Dollar", code: "USD / BDT", value: "118.40", change: "+0.12%" },
    { currency: "Euro", code: "EUR / BDT", value: "127.40", change: "+0.08%" },
    { currency: "British Pound", code: "GBP / BDT", value: "153.20", change: "−0.03%" },
    { currency: "Saudi Riyal", code: "SAR / BDT", value: "31.60", change: "+0.04%" },
];

function formatBDT(value: number) {
    return `৳ ${Math.round(value).toLocaleString("en-US")}`;
}

function SectionHeader({
    eyebrow,
    title,
    description,
    action,
}: {
    eyebrow: string;
    title: string;
    description?: string;
    action?: ReactNode;
}) {
    return (
        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
                <p className="nb-kicker">{eyebrow}</p>
                <h2 className="nb-section-title mt-2">{title}</h2>
                {description && <p className="nb-body-copy mt-2 max-w-2xl">{description}</p>}
            </div>
            {action}
        </div>
    );
}

function MobileBottomNavigation() {
    const items = [
        { label: "Home", href: "#home", icon: Landmark },
        { label: "Accounts", href: "#accounts", icon: CreditCard },
        { label: "Transfer", href: "/workspace", icon: ArrowLeftRight },
        { label: "Savings", href: "#calculator", icon: PiggyBank },
        { label: "More", href: "#contact", icon: CircleHelp },
    ];

    return (
        <nav aria-label="Mobile quick navigation" className="nb-mobile-dock fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-[#DCE5F2] bg-white/95 px-2 pt-2 backdrop-blur-xl lg:hidden">
            {items.map(({ label, href, icon: Icon }, index) => (
                <Link key={label} href={href} className={`flex min-h-12 flex-col items-center justify-center gap-1 text-[9px] font-bold ${index === 0 ? "text-[#006C4E]" : "text-[#64748B]"}`}>
                    <Icon size={18} />
                    {label}
                </Link>
            ))}
        </nav>
    );
}

export default function HomepageSections() {
    const [monthlyAmount, setMonthlyAmount] = useState(5000);
    const [tenureYears, setTenureYears] = useState(3);
    const maturityEstimate = useMemo(() => {
        const monthlyRate = SAMPLE_ANNUAL_RATE / 12;
        const months = tenureYears * 12;
        if (monthlyRate === 0) return monthlyAmount * months;
        return monthlyAmount * ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate);
    }, [monthlyAmount, tenureYears]);

    return (
        <>
            {/* 02 — QUICK SERVICES */}
            <section id="services" className="nb-scroll-section bg-white px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
                <div className="mx-auto max-w-7xl">
                    <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                        <div>
                            <p className="nb-kicker">Quick access · Self-service</p>
                            <h2 className="mt-2 font-display text-xl font-bold tracking-tight text-[#000D23] sm:text-2xl">Popular Banking Services & Self-Service Gateways</h2>
                            <p className="mt-1 text-xs text-[#64748B]">Quickly access account entry, workspace tools and illustrative savings utilities.</p>
                        </div>
                        <Link href="/workspace" className="inline-flex items-center gap-2 text-xs font-extrabold text-[#006C4E] hover:gap-3">View all services <ArrowRight size={14} /></Link>
                    </div>

                    <div className="grid grid-cols-2 overflow-hidden rounded-2xl border border-[#DCE5F2] bg-[#DCE5F2] gap-px sm:grid-cols-4">
                        {services.map(({ icon: Icon, title, detail, href, tone }) => (
                            <Link key={title} href={href} className="group flex min-h-[142px] flex-col items-center justify-center bg-white px-3 py-5 text-center transition hover:bg-[#F8FAFF] sm:min-h-[164px] sm:px-5">
                                <span className={`flex size-11 items-center justify-center rounded-full transition group-hover:-translate-y-1 ${
                                    tone === "green" ? "bg-emerald-50 text-[#006C4E]" :
                                    tone === "cyan" ? "bg-cyan-50 text-cyan-700" :
                                    tone === "blue" ? "bg-blue-50 text-blue-700" :
                                    tone === "violet" ? "bg-violet-50 text-violet-700" :
                                    tone === "orange" ? "bg-orange-50 text-orange-700" :
                                    tone === "teal" ? "bg-teal-50 text-teal-700" :
                                    "bg-amber-50 text-amber-700"
                                }`}>
                                    <Icon size={20} />
                                </span>
                                <span className="mt-3 text-xs font-extrabold text-[#000D23] sm:text-sm">{title}</span>
                                <span className="mt-1 max-w-[190px] text-[9px] leading-4 text-[#8291A7] sm:text-[10px]">{detail}</span>
                            </Link>
                        ))}
                    </div>
                    <p className="mt-3 text-[9px] text-[#94A3B8]">Some destinations are demo or concept entry points. No real branch locator or external payment rail is connected.</p>
                </div>
            </section>

            {/* 03 — THE NEXABANK ADVANTAGE */}
            <section className="bg-[#F8F9FF] px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
                <div className="mx-auto max-w-7xl">
                    <SectionHeader
                        eyebrow="Built for clarity & usability"
                        title="The NexaBank Advantage"
                        description="A consistent interface for account information, guided banking tasks and role-aware access."
                    />
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        {advantages.map(({ icon: Icon, title, detail }) => (
                            <article key={title} className="nb-panel p-5">
                                <span className="flex size-10 items-center justify-center rounded-xl bg-[#EFF4FF] text-[#006C4E]"><Icon size={19} /></span>
                                <h3 className="mt-4 text-sm font-extrabold text-[#000D23]">{title}</h3>
                                <p className="mt-2 text-[11px] leading-5 text-[#64748B]">{detail}</p>
                            </article>
                        ))}
                    </div>
                </div>
            </section>

            {/* 04 — FEATURED ACCOUNTS & INVESTMENT CONCEPTS */}
            <section id="accounts" className="nb-scroll-section bg-[#EFF4FF] px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
                <div className="mx-auto max-w-7xl">
                    <SectionHeader
                        eyebrow="Tailored for growth · Demo products"
                        title="Featured Accounts & Investment Portfolios"
                        description="Explore six sample product cards inspired by the supplied design. Rates and product names are illustrative, not real offers."
                        action={<span className="inline-flex w-fit items-center gap-2 rounded-full border border-[#006C4E]/15 bg-white px-3 py-2 text-[9px] font-extrabold text-[#006C4E]"><CheckCircle2 size={13} /> Demo product catalogue</span>}
                    />

                    <div className="mb-5 flex flex-wrap items-center gap-2 text-[9px] font-semibold text-[#64748B]">
                        <span className="rounded-full border border-[#DCE5F2] bg-white px-3 py-1.5">All products</span>
                        <span className="rounded-full border border-[#DCE5F2] bg-white px-3 py-1.5">Savings concepts</span>
                        <span className="rounded-full border border-[#DCE5F2] bg-white px-3 py-1.5">Monthly DPS</span>
                        <span className="rounded-full border border-[#DCE5F2] bg-white px-3 py-1.5">Term deposits</span>
                        <span className="ml-auto text-[#006C4E]">Illustrative values only</span>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                        {products.map((product) => (
                            <article key={product.name} className={`relative flex flex-col rounded-xl border bg-white p-5 shadow-[0_2px_8px_rgba(0,13,35,0.035)] transition hover:-translate-y-1 hover:shadow-[0_12px_28px_rgba(0,13,35,0.09)] ${
                                product.featured ? "border-[#006C4E]/50 ring-1 ring-[#006C4E]/15" : product.theme === "gold" ? "border-[#D4AF37]/50" : "border-[#DCE5F2]"
                            }`}>
                                {product.featured && <span className="absolute -top-2.5 right-4 rounded-full bg-[#006C4E] px-3 py-1 text-[8px] font-extrabold uppercase tracking-wider text-white">Popular concept</span>}
                                <div className="flex items-start justify-between gap-3">
                                    <div>
                                        <p className={`text-[8px] font-extrabold tracking-[0.14em] ${product.theme === "gold" ? "text-[#A47A12]" : "text-[#006C4E]"}`}>{product.type}</p>
                                        <h3 className="mt-2 text-sm font-extrabold text-[#000D23]">{product.name}</h3>
                                    </div>
                                    <span className={`rounded-lg px-2 py-1 text-[8px] font-bold ${product.theme === "gold" ? "bg-[#FFF5D9] text-[#8A6410]" : "bg-[#EFF4FF] text-[#526174]"}`}>DEMO</span>
                                </div>
                                <div className="mt-5 flex items-end gap-2">
                                    <span className={`font-display text-3xl font-extrabold tracking-tight ${product.theme === "gold" ? "text-[#A47A12]" : "text-[#006C4E]"}`}>{product.rate}</span>
                                    <span className="pb-1 text-[9px] font-semibold text-[#64748B]">{product.period}</span>
                                </div>
                                <p className="mt-3 min-h-[46px] text-[10px] leading-5 text-[#64748B]">{product.description}</p>
                                <ul className="mt-4 flex-1 space-y-2 border-t border-[#DCE5F2] pt-4">
                                    {product.features.map((feature) => <li key={feature} className="flex items-start gap-2 text-[9px] text-[#526174]"><CheckCircle2 size={12} className="mt-0.5 shrink-0 text-[#006C4E]" />{feature}</li>)}
                                </ul>
                                <Link href="/login" className={`mt-5 inline-flex min-h-9 items-center justify-center gap-2 rounded-lg px-4 py-2 text-[9px] font-extrabold uppercase tracking-wide transition ${product.featured ? "bg-[#006C4E] text-white hover:bg-[#00513A]" : product.theme === "gold" ? "bg-[#D4AF37] text-[#000D23] hover:bg-[#E5C158]" : "border border-[#DCE5F2] bg-[#F8F9FF] text-[#000D23] hover:border-[#006C4E]/40 hover:text-[#006C4E]"}`}>
                                    Explore demo account <ArrowUpRight size={13} />
                                </Link>
                            </article>
                        ))}
                    </div>
                    <p className="mt-4 text-[9px] leading-4 text-[#8291A7]">The percentages above are sample display values only. They are not verified market rates, guaranteed returns or investment recommendations.</p>
                </div>
            </section>

            {/* 05 — FINANCIAL MARKET & YIELD CALCULATOR */}
            <section id="calculator" className="nb-scroll-section bg-white px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
                <div className="mx-auto max-w-7xl">
                    <div className="mb-8 text-center">
                        <p className="nb-kicker">Financial transparency · Demo tools</p>
                        <h2 className="nb-section-title mt-2">Live Financial Market & Yield Calculator</h2>
                        <p className="mx-auto mt-2 max-w-2xl text-xs leading-5 text-[#64748B]">Explore a sample currency board and estimate a monthly savings plan. The displayed market values and assumed return are not live or guaranteed.</p>
                    </div>

                    <div className="grid items-stretch gap-4 lg:grid-cols-[0.8fr_1.2fr]">
                        <article className="overflow-hidden rounded-2xl border border-[#243A5C] bg-[#000D23] p-5 text-white shadow-[0_12px_28px_rgba(0,13,35,0.12)]">
                            <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-4">
                                <div>
                                    <p className="text-[9px] font-extrabold uppercase tracking-[0.15em] text-[#97F5CC]">Illustrative FX board</p>
                                    <h3 className="mt-1 text-sm font-extrabold">Currency watchlist</h3>
                                </div>
                                <span className="rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/10 px-2.5 py-1 text-[8px] font-bold text-[#E5C158]">SAMPLE DATA</span>
                            </div>
                            <div className="mt-2 divide-y divide-white/10">
                                {fxRows.map((row) => (
                                    <div key={row.code} className="flex items-center justify-between gap-3 py-4">
                                        <div>
                                            <p className="text-xs font-bold text-white">{row.currency}</p>
                                            <p className="mt-1 text-[9px] text-slate-400">{row.code}</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="num text-sm font-bold text-white">৳ {row.value}</p>
                                            <p className={`mt-1 text-[9px] font-bold ${row.change.startsWith("−") ? "text-amber-300" : "text-[#97F5CC]"}`}>{row.change} sample</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <div className="mt-3 rounded-lg border border-white/10 bg-white/[0.04] p-3 text-[9px] leading-4 text-slate-400">Not connected to a live FX provider. Do not use these sample values for a transaction.</div>
                        </article>

                        <article className="rounded-2xl border border-[#DCE5F2] bg-[#F8FAFF] p-5 sm:p-6">
                            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                                <div>
                                    <p className="text-[9px] font-extrabold uppercase tracking-[0.15em] text-[#006C4E]">Compound return & monthly calculator</p>
                                    <h3 className="mt-1 text-base font-extrabold text-[#000D23]">Estimate a regular savings plan</h3>
                                    <p className="mt-1 text-[10px] text-[#64748B]">Assumed annual return: 9.0% · Compounded monthly · Illustrative only</p>
                                </div>
                                <span className="w-fit rounded-full bg-[#DFF7EC] px-3 py-1.5 text-[9px] font-extrabold text-[#006C4E]">9.0% SAMPLE</span>
                            </div>

                            <div className="mt-6 grid gap-5 sm:grid-cols-2">
                                <div>
                                    <div className="flex items-center justify-between gap-2">
                                        <label htmlFor="monthly-amount" className="text-[10px] font-bold text-[#526174]">Monthly installment</label>
                                        <strong className="num text-sm text-[#006C4E]">{formatBDT(monthlyAmount)}</strong>
                                    </div>
                                    <input
                                        id="monthly-amount"
                                        type="range"
                                        min={500}
                                        max={50000}
                                        step={500}
                                        value={monthlyAmount}
                                        onChange={(event) => setMonthlyAmount(Number(event.target.value))}
                                        className="mt-4 w-full"
                                    />
                                    <div className="mt-1 flex justify-between text-[8px] text-[#94A3B8]"><span>৳ 500</span><span>৳ 50,000</span></div>
                                </div>
                                <div>
                                    <p className="text-[10px] font-bold text-[#526174]">Tenure</p>
                                    <div className="mt-3 grid grid-cols-4 gap-1.5">
                                        {[1, 3, 5, 10].map((year) => (
                                            <button key={year} type="button" onClick={() => setTenureYears(year)} aria-pressed={tenureYears === year} className={`min-h-9 rounded-lg px-2 text-[9px] font-extrabold transition ${tenureYears === year ? "bg-[#006C4E] text-white shadow-sm" : "border border-[#DCE5F2] bg-white text-[#526174] hover:border-[#006C4E]/40"}`}>
                                                {year} Yr
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <div className="mt-6 grid gap-3 rounded-xl border border-[#DCE5F2] bg-white p-4 sm:grid-cols-3">
                                <div><p className="text-[8px] font-extrabold uppercase tracking-wider text-[#8291A7]">Total invested</p><p className="num mt-2 text-sm font-bold text-[#000D23]">{formatBDT(monthlyAmount * tenureYears * 12)}</p></div>
                                <div><p className="text-[8px] font-extrabold uppercase tracking-wider text-[#006C4E]">Estimated profit</p><p className="num mt-2 text-sm font-bold text-[#006C4E]">{formatBDT(maturityEstimate - monthlyAmount * tenureYears * 12)}</p></div>
                                <div><p className="text-[8px] font-extrabold uppercase tracking-wider text-[#8291A7]">Maturity estimate</p><p className="num mt-2 text-sm font-bold text-[#000D23]">{formatBDT(maturityEstimate)}</p></div>
                            </div>
                            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                                <Link href="/login" className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-[#000D23] px-4 py-2 text-[9px] font-extrabold uppercase tracking-wide text-white transition hover:bg-[#10233F]">Explore savings workspace <ArrowUpRight size={13} /></Link>
                                <Link href="#accounts" className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-lg border border-[#DCE5F2] bg-white px-4 py-2 text-[9px] font-extrabold uppercase tracking-wide text-[#000D23] transition hover:border-[#006C4E]/40 hover:text-[#006C4E]">Compare sample products <ArrowRight size={13} /></Link>
                            </div>
                        </article>
                    </div>
                </div>
            </section>

            {/* 06 — MOBILE BANKING EXPERIENCE */}
            <section id="mobile" className="nb-scroll-section relative overflow-hidden bg-[#000D23] px-4 py-14 text-white sm:px-6 lg:px-8 lg:py-20">
                <div className="pointer-events-none absolute -right-40 top-0 size-[460px] rounded-full bg-[#006C4E]/20 blur-3xl" />
                <div className="pointer-events-none absolute -left-40 bottom-0 size-[360px] rounded-full bg-[#D4AF37]/10 blur-3xl" />
                <div className="relative mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
                    <div className="mx-auto w-full max-w-[280px]">
                        <div className="rounded-[34px] border-[7px] border-[#273A55] bg-[#07172E] p-3 shadow-[0_25px_65px_rgba(0,0,0,0.4)]">
                            <div className="rounded-[25px] bg-[#F8F9FF] p-3 text-[#000D23]">
                                <div className="flex items-center justify-between text-[8px] font-bold"><span>9:41</span><span className="flex items-center gap-1"><span className="size-1.5 rounded-full bg-[#006C4E]" /> Demo</span></div>
                                <div className="mt-4 flex items-center justify-between"><div className="flex items-center gap-2"><span className="flex size-7 items-center justify-center rounded-lg bg-[#006C4E] text-white"><Landmark size={15} /></span><span className="text-xs font-extrabold">NexaBank</span></div><span className="rounded-full bg-[#DFF7EC] px-2 py-1 text-[7px] font-bold text-[#006C4E]">DEMO</span></div>
                                <div className="mt-4 rounded-xl bg-gradient-to-br from-[#000D23] to-[#10233F] p-3 text-white">
                                    <p className="text-[7px] font-bold uppercase tracking-wider text-[#97F5CC]">Sample available balance</p>
                                    <p className="num mt-2 text-lg font-bold">৳ 1,28,450</p>
                                    <p className="mt-1 text-[7px] text-slate-300">Fictional demo account</p>
                                </div>
                                <div className="mt-3 grid grid-cols-3 gap-2">
                                    {["Transfer", "Deposit", "History"].map((label, index) => <div key={label} className="rounded-lg border border-[#DCE5F2] bg-white p-2 text-center"><span className="mx-auto flex size-6 items-center justify-center rounded-full bg-[#EFF4FF] text-[#006C4E]">{index === 0 ? <ArrowLeftRight size={12} /> : index === 1 ? <ArrowDownToLine size={12} /> : <ReceiptText size={12} />}</span><p className="mt-1 text-[7px] font-bold">{label}</p></div>)}
                                </div>
                                <div className="mt-3 rounded-lg border border-[#DCE5F2] bg-white p-3">
                                    <p className="text-[8px] font-extrabold">Recent activity</p>
                                    <div className="mt-3 space-y-2 text-[7px]">
                                        <div className="flex justify-between"><span className="text-[#64748B]">Transfer received</span><strong className="text-[#006C4E]">+ ৳ 8,500</strong></div>
                                        <div className="flex justify-between"><span className="text-[#64748B]">Savings deposit</span><strong className="text-[#000D23]">৳ 2,000</strong></div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div>
                        <p className="text-[9px] font-extrabold uppercase tracking-[0.17em] text-[#97F5CC]">Responsive browser experience</p>
                        <h2 className="mt-3 max-w-2xl font-display text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl">Institutional control in your pocket with <span className="text-[#10B981]">clear digital workflows.</span></h2>
                        <p className="mt-4 max-w-2xl text-xs leading-6 text-slate-300 sm:text-sm">The NexaBank workspace adapts to smaller screens so users can review account information, follow transaction activity and access supported banking workflows on a mobile browser.</p>

                        <div className="mt-7 grid gap-4 sm:grid-cols-2">
                            {[
                                { icon: Smartphone, title: "Responsive layout", text: "A compact interface designed for phone, tablet and desktop browsers." },
                                { icon: LockKeyhole, title: "Transaction PIN", text: "A separate PIN step is included in the simulated transfer workflow." },
                                { icon: Users, title: "Role-aware workspace", text: "Customer, staff and admin navigation is based on assigned access." },
                                { icon: Activity, title: "Activity overview", text: "Review balances, transaction references and status information." },
                            ].map(({ icon: Icon, title, text }) => <div key={title} className="flex gap-3"><span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-[#10B981]/20 bg-[#006C4E]/20 text-[#97F5CC]"><Icon size={17} /></span><div><h3 className="text-xs font-extrabold text-white">{title}</h3><p className="mt-1 text-[10px] leading-5 text-slate-400">{text}</p></div></div>)}
                        </div>

                        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                            <Link href="/login" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#006C4E] px-5 py-3 text-[10px] font-extrabold uppercase tracking-wide text-white transition hover:bg-[#059669]">Open web workspace <ArrowUpRight size={14} /></Link>
                            <Link href="#security" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-white/20 bg-white/[0.04] px-5 py-3 text-[10px] font-extrabold uppercase tracking-wide text-white transition hover:border-[#97F5CC]/50 hover:bg-white/[0.08]">Explore security features <ArrowRight size={14} /></Link>
                        </div>
                        <p className="mt-3 text-[9px] text-slate-500">This is a responsive web application preview, not a published iOS or Android app.</p>
                    </div>
                </div>
            </section>

            {/* 07 — SECURITY & TRUST */}
            <section id="security" className="nb-scroll-section bg-[#EFF4FF] px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
                <div className="mx-auto max-w-7xl">
                    <div className="mb-8 text-center">
                        <p className="nb-kicker">Project security features</p>
                        <h2 className="nb-section-title mt-2">Institutional Trust, Access Controls & Security</h2>
                        <p className="mx-auto mt-2 max-w-2xl text-xs leading-5 text-[#64748B]">A clear explanation of the controls implemented in this educational banking management system. No external certification is claimed.</p>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                        {securityItems.map(({ icon: Icon, title, detail }, index) => (
                            <article key={title} className="rounded-xl border border-[#DCE5F2] bg-white p-5 text-center shadow-[0_1px_4px_rgba(0,13,35,0.035)]">
                                <span className={`mx-auto flex size-11 items-center justify-center rounded-xl ${index === 1 ? "bg-cyan-50 text-cyan-700" : index === 2 ? "bg-emerald-50 text-[#006C4E]" : index === 3 ? "bg-amber-50 text-amber-700" : "bg-[#EFF4FF] text-[#006C4E]"}`}><Icon size={20} /></span>
                                <h3 className="mt-4 text-xs font-extrabold text-[#000D23]">{title}</h3>
                                <p className="mt-2 text-[9px] leading-5 text-[#64748B]">{detail}</p>
                            </article>
                        ))}
                    </div>
                    <p className="mt-4 text-center text-[9px] text-[#8291A7]">FIDO2, Smart ID, HSM hardware custody, PCI-DSS, ISO certification and live bank rails are not represented as active features.</p>
                </div>
            </section>

            {/* 08 — INSIGHTS */}
            <section id="insights" className="nb-scroll-section bg-white px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
                <div className="mx-auto max-w-7xl">
                    <SectionHeader
                        eyebrow="Knowledge & leadership"
                        title="News, Insights & Market Literacy"
                        description="Short platform guides that explain the banking workflows and concepts shown in this demo."
                        action={<Link href="#faq" className="inline-flex items-center gap-2 text-xs font-extrabold text-[#006C4E]">Explore FAQs <ArrowRight size={14} /></Link>}
                    />
                    <div className="grid gap-4 md:grid-cols-3">
                        {insights.map(({ category, title, description, date: label, icon: Icon }) => (
                            <article key={title} className="nb-panel flex flex-col p-5">
                                <div className="flex items-center justify-between gap-3"><span className="rounded-full bg-[#EFF4FF] px-2.5 py-1 text-[8px] font-extrabold tracking-wider text-[#006C4E]">{category}</span><Icon size={17} className="text-[#006C4E]" /></div>
                                <h3 className="mt-5 text-sm font-extrabold leading-5 text-[#000D23]">{title}</h3>
                                <p className="mt-2 flex-1 text-[10px] leading-5 text-[#64748B]">{description}</p>
                                <div className="mt-5 flex items-center justify-between border-t border-[#DCE5F2] pt-3 text-[8px] text-[#8291A7]"><span>{label}</span><Link href="#faq" className="inline-flex items-center gap-1 font-extrabold text-[#006C4E]">Read guide <ArrowUpRight size={11} /></Link></div>
                            </article>
                        ))}
                    </div>
                </div>
            </section>

            {/* 09 — HOW IT WORKS */}
            <section id="steps" className="nb-scroll-section bg-[#F8F9FF] px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
                <div className="mx-auto max-w-7xl">
                    <div className="mb-8 text-center">
                        <p className="nb-kicker">A simple starting point</p>
                        <h2 className="nb-section-title mt-2">Start Banking in 3 Simple Steps</h2>
                    </div>
                    <div className="grid gap-3 md:grid-cols-3">
                        {[
                            { number: "01", title: "Open the demo portal", text: "Use the sign-in page and the supplied demo credentials to enter the application." },
                            { number: "02", title: "Explore your workspace", text: "Your assigned role determines which account, customer and banking tools are available." },
                            { number: "03", title: "Track your activity", text: "Review transactions, requests, balances and workflow status from your role workspace." },
                        ].map((step) => <article key={step.number} className="rounded-xl border border-[#DCE5F2] bg-white p-5"><p className="font-display text-4xl font-extrabold text-[#DCE5F2]">{step.number}</p><h3 className="mt-3 text-sm font-extrabold text-[#000D23]">{step.title}</h3><p className="mt-2 text-[10px] leading-5 text-[#64748B]">{step.text}</p><div className="mt-4 flex items-center gap-2 text-[9px] font-bold text-[#006C4E]"><CheckCircle2 size={12} /> Guided demo workflow</div></article>)}
                    </div>
                </div>
            </section>

            {/* 10 — FAQ */}
            <section id="faq" className="nb-scroll-section bg-[#EFF4FF] px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
                <div className="mx-auto max-w-4xl">
                    <div className="mb-8 text-center"><p className="nb-kicker">Got questions?</p><h2 className="nb-section-title mt-2">Frequently Asked Questions</h2></div>
                    <div className="space-y-2.5">
                        {faqs.map((faq, index) => (
                            <details key={faq.question} open={index === 0} className="group rounded-xl border border-[#DCE5F2] bg-white px-5 py-4 shadow-[0_1px_4px_rgba(0,13,35,0.025)] open:border-[#006C4E]/25">
                                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-xs font-bold text-[#000D23] marker:hidden [&::-webkit-details-marker]:hidden sm:text-sm">{faq.question}<ChevronDown size={16} className="shrink-0 text-[#006C4E] transition-transform group-open:rotate-180" /></summary>
                                <p className="mt-3 border-t border-[#DCE5F2] pt-3 text-[10px] leading-6 text-[#64748B]">{faq.answer}</p>
                            </details>
                        ))}
                    </div>
                </div>
            </section>

            {/* 11 — FINAL CTA */}
            <section className="bg-white px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
                <div className="relative mx-auto max-w-7xl overflow-hidden rounded-2xl border border-[#D4AF37]/25 bg-gradient-to-br from-[#000D23] via-[#10233F] to-[#002B2A] px-6 py-12 text-white shadow-[0_18px_45px_rgba(0,13,35,0.16)] sm:px-10 lg:px-14 lg:py-16">
                    <div className="pointer-events-none absolute -right-24 -top-28 size-80 rounded-full bg-[#006C4E]/25 blur-3xl" />
                    <div className="relative z-10 max-w-2xl">
                        <p className="text-[9px] font-extrabold uppercase tracking-[0.18em] text-[#97F5CC]">Immediate demo access</p>
                        <h2 className="mt-3 font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">Ready to experience modern banking?</h2>
                        <p className="mt-3 max-w-xl text-xs leading-6 text-slate-300">Explore account information, guided transfers and role-based banking workflows in the NexaBank educational demo.</p>
                        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                            <Link href="/login" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#008B68] px-5 py-3 text-[10px] font-extrabold uppercase tracking-wide text-white transition hover:bg-[#059669]">Open your account <ArrowUpRight size={14} /></Link>
                            <Link href="/institutional-access" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-white/20 bg-white/[0.04] px-5 py-3 text-[10px] font-extrabold uppercase tracking-wide text-white transition hover:border-[#D4AF37]/50 hover:text-[#E5C158]">Institutional access <Building2 size={14} /></Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* 12 — FOOTER */}
            <footer id="contact" className="nb-scroll-section bg-[#000D23] px-4 pb-24 pt-12 text-white sm:px-6 lg:px-8 lg:pb-8">
                <div className="mx-auto grid max-w-7xl gap-9 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr]">
                    <div>
                        <div className="flex items-center gap-3"><span className="flex size-10 items-center justify-center rounded-xl bg-[#006C4E] text-white"><Landmark size={21} /></span><div><p className="text-lg font-extrabold">NexaBank</p><p className="text-[8px] font-bold uppercase tracking-[0.16em] text-[#97F5CC]">Excellence in banking</p></div></div>
                        <p className="mt-4 max-w-xs text-[10px] leading-6 text-slate-400">An educational digital banking management system for exploring essential banking operations in one connected workspace.</p>
                        <p className="mt-4 text-[9px] text-[#97F5CC]">Demo platform · No real funds or financial services</p>
                    </div>
                    <div><h3 className="mb-4 text-[9px] font-extrabold uppercase tracking-[0.15em] text-[#E5C158]">Retail banking</h3><ul className="space-y-3 text-[10px] text-slate-300"><li><Link href="#accounts" className="hover:text-[#97F5CC]">Savings concepts</Link></li><li><Link href="#calculator" className="hover:text-[#97F5CC]">Monthly savings calculator</Link></li><li><Link href="/login" className="hover:text-[#97F5CC]">Customer portal</Link></li><li><Link href="/login" className="hover:text-[#97F5CC]">Transfers & payments</Link></li></ul></div>
                    <div><h3 className="mb-4 text-[9px] font-extrabold uppercase tracking-[0.15em] text-[#E5C158]">Business & institutional</h3><ul className="space-y-3 text-[10px] text-slate-300"><li><Link href="/institutional-access" className="hover:text-[#97F5CC]">Institutional demo access</Link></li><li><Link href="#services" className="hover:text-[#97F5CC]">Business services</Link></li><li><Link href="#security" className="hover:text-[#97F5CC]">Access controls</Link></li><li><Link href="#insights" className="hover:text-[#97F5CC]">Learning guides</Link></li></ul></div>
                    <div><h3 className="mb-4 text-[9px] font-extrabold uppercase tracking-[0.15em] text-[#E5C158]">Support & information</h3><ul className="space-y-3 text-[10px] text-slate-300"><li><Link href="#faq" className="hover:text-[#97F5CC]">Frequently asked questions</Link></li><li><Link href="#steps" className="hover:text-[#97F5CC]">Getting started</Link></li><li><Link href="#contact" className="hover:text-[#97F5CC]">Contact information</Link></li><li><Link href="/login" className="hover:text-[#97F5CC]">Sign in</Link></li></ul></div>
                </div>
                <div className="mx-auto mt-10 flex max-w-7xl flex-col justify-between gap-3 border-t border-white/10 pt-5 text-[9px] text-slate-500 sm:flex-row"><p>© {new Date().getFullYear()} NexaBank. All rights reserved.</p><p>Educational banking simulation · Sample data only · Not a licensed bank</p></div>
            </footer>

            <MobileBottomNavigation />
        </>
    );
}
