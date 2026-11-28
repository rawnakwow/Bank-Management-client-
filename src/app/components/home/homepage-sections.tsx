import Link from "next/link";

import {
    Activity,
    ArrowDownToLine,
    ArrowLeftRight,
    ArrowRight,
    ArrowUpRight,
    BadgeCheck,
    Building2,
    CheckCircle2,
    ChevronDown,
    CreditCard,
    FileText,
    Fingerprint,
    History,
    Landmark,
    LockKeyhole,
    PiggyBank,
    ReceiptText,
    ShieldCheck,
    Users,
    Wallet,
} from "lucide-react";

const quickServices = [
    { icon: Wallet, title: "Account overview", description: "Review account details, available balances and account status.", tag: "ACCOUNT CONTROL" },
    { icon: ArrowLeftRight, title: "Fund transfers", description: "Move funds between your own accounts or to another NexaBank customer.", tag: "MONEY MOVEMENT" },
    { icon: ArrowDownToLine, title: "Deposit requests", description: "Submit a deposit request and follow its approval status.", tag: "DEPOSIT" },
    { icon: Activity, title: "Withdrawals", description: "Request a withdrawal and keep track of the review outcome.", tag: "WITHDRAWAL" },
    { icon: History, title: "Transaction history", description: "Search and review available transaction records and references.", tag: "ACTIVITY" },
    { icon: Landmark, title: "Loan applications", description: "Apply for a loan and follow application and repayment information.", tag: "LENDING WORKFLOW" },
    { icon: FileText, title: "Account statements", description: "Review account activity and export supported statement records.", tag: "RECORDS" },
    { icon: Users, title: "Role-based workspace", description: "Use the tools assigned to Customer, Bank Staff or Admin roles.", tag: "ACCESS" },
];

const advantages = [
    { icon: CreditCard, title: "A clearer account overview", description: "See account details, account types, status and available balances in one organised workspace." },
    { icon: ArrowLeftRight, title: "Guided money movement", description: "Use structured transfer steps with recipient checks, transaction limits and PIN verification." },
    { icon: ReceiptText, title: "Activity you can follow", description: "Review transaction references, amounts, dates and statuses with searchable records." },
    { icon: ShieldCheck, title: "Controls built into workflows", description: "Role permissions, account ownership checks and approval steps help protect banking operations." },
];

const accountTypes = [
    {
        icon: PiggyBank,
        title: "Savings Account",
        label: "PERSONAL SAVINGS",
        description: "A simple account category for managing savings information and everyday account activity.",
        features: ["Account balance overview", "Deposit and withdrawal requests", "Transaction history"],
        featured: false,
    },
    {
        icon: Wallet,
        title: "Current Account",
        label: "EVERYDAY BANKING",
        description: "A practical account workspace for regular transactions and supported money movement.",
        features: ["Fund transfer workflow", "Account activity records", "Available balance checks"],
        featured: true,
    },
    {
        icon: Building2,
        title: "Business Account",
        label: "BUSINESS BANKING",
        description: "A structured account category for business-oriented banking information and activity.",
        features: ["Business account details", "Transaction monitoring", "Role-based access"],
        featured: false,
    },
];

const infrastructure = [
    { icon: ArrowLeftRight, title: "Unified fund transfer", description: "Transfer between your own accounts or to another customer, with validation for balance, recipient, account status, limits and PIN." },
    { icon: ArrowDownToLine, title: "Deposit & withdrawal requests", description: "Submit requests with an account, amount, date and description, then follow Pending, Approved or Rejected status." },
    { icon: History, title: "Transaction records", description: "Review transaction IDs, account references, type, amount, fee, date, status and description." },
    { icon: Landmark, title: "Loan management", description: "Apply for supported loan types and track review status, approved details and repayment information." },
];

const controls = [
    { icon: Users, title: "Role-based permissions", description: "Customer, Bank Staff and Admin workspaces have different access rights." },
    { icon: LockKeyhole, title: "Server-side authorization", description: "Access checks are enforced by protected routes and server/API logic, not only by hidden interface elements." },
    { icon: Fingerprint, title: "Transaction PIN checks", description: "Sensitive transfer and repayment actions use a separate transaction PIN verification step." },
    { icon: BadgeCheck, title: "Consistent transaction processing", description: "Fund transfers use database transaction handling so one-sided balance updates are avoided." },
];

const steps = [
    { number: "01", icon: LockKeyhole, title: "Access your workspace", description: "Sign in with your registered credentials or an enabled authentication option.", note: "Customer · Staff · Admin" },
    { number: "02", icon: Wallet, title: "Review your accounts", description: "Check account information, balances, recent activity and available banking tools.", note: "One connected overview" },
    { number: "03", icon: Activity, title: "Manage your activity", description: "Follow supported transfers, deposit and withdrawal requests, transactions and loan workflows.", note: "Clear status tracking" },
];

const faqs = [
    { question: "Is NexaBank a licensed commercial bank?", answer: "No. NexaBank is an educational digital banking management system. It is a simulation project, not a licensed financial institution." },
    { question: "Can I transfer real money through this platform?", answer: "No. Transactions are simulated inside the application. The system does not move real-world funds or connect to a live payment network." },
    { question: "Which user roles are available?", answer: "The application has three primary roles: Admin, Bank Staff and Customer. Each role has its own protected workspace and permissions." },
    { question: "How do deposit and withdrawal requests work?", answer: "Customers submit a request with the account, amount and description. The request then follows the staff/admin approval workflow and can be Pending, Approved or Rejected." },
    { question: "Can customers apply for loans?", answer: "Yes. Customers can submit loan applications and follow their status. Admin users can review applications and approve or reject them." },
];

export default function HomepageSections() {
    return (
        <>
            {/* STITCH: POPULAR BANKING SERVICES & SELF-SERVICE GATEWAYS */}
            <section id="services" className="nb-scroll-section bg-[#F8F6EF] px-5 py-16 sm:px-8 lg:py-24">
                <div className="mx-auto max-w-7xl">
                    <div className="mb-10 flex flex-col justify-between gap-5 md:flex-row md:items-end">
                        <div>
                            <p className="nb-kicker">Your banking, in one place</p>
                            <h2 className="nb-section-title mt-3 max-w-2xl">Popular banking services & quick access.</h2>
                        </div>
                        <p className="nb-body-copy max-w-md">
                            Explore the core services available in the NexaBank management system. Sign in to access the workflows assigned to your role.
                        </p>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        {quickServices.map((item, index) => {
                            const Icon = item.icon;
                            return (
                                <Link
                                    key={item.title}
                                    href={item.title === "Role-based workspace" ? "#security" : "/login"}
                                    className="nb-panel group flex min-h-[205px] flex-col p-5 sm:p-6"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <span className="flex size-11 items-center justify-center rounded-xl border border-[#D4AF37]/25 bg-[#F7F0D7] text-[#806313] transition group-hover:bg-[#D4AF37] group-hover:text-[#0A192F]">
                                            <Icon size={21} />
                                        </span>
                                        <span className="text-[9px] font-extrabold tracking-[0.14em] text-[#A68A46]">0{index + 1}</span>
                                    </div>
                                    <p className="mt-5 text-[9px] font-extrabold tracking-[0.15em] text-[#047857]">{item.tag}</p>
                                    <h3 className="mt-1.5 text-base font-extrabold text-[#0A192F]">{item.title}</h3>
                                    <p className="mt-2 flex-1 text-xs leading-6 text-slate-500">{item.description}</p>
                                    <span className="mt-4 inline-flex items-center gap-2 text-[10px] font-extrabold text-[#047857] transition group-hover:gap-3">
                                        Explore service <ArrowRight size={13} />
                                    </span>
                                </Link>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* STITCH: THE NEXABANK ADVANTAGE */}
            <section className="bg-white px-5 py-16 sm:px-8 lg:py-24">
                <div className="mx-auto max-w-7xl">
                    <div className="mb-10 grid gap-5 md:grid-cols-[1fr_0.75fr] md:items-end">
                        <div>
                            <p className="nb-kicker">The NexaBank advantage</p>
                            <h2 className="nb-section-title mt-3 max-w-2xl">A more considered way to manage everyday banking.</h2>
                        </div>
                        <p className="nb-body-copy">
                            A unified experience for account visibility, financial activity and essential banking workflows, with clear controls at every step.
                        </p>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        {advantages.map((item) => {
                            const Icon = item.icon;
                            return (
                                <article key={item.title} className="nb-panel group p-6">
                                    <div className="mb-7 flex size-12 items-center justify-center rounded-xl bg-[#0A192F] text-[#E5C158] shadow-[0_8px_18px_rgba(10,25,47,0.12)] transition group-hover:bg-[#10233F]">
                                        <Icon size={22} />
                                    </div>
                                    <h3 className="text-base font-extrabold text-[#0A192F]">{item.title}</h3>
                                    <p className="mt-3 text-xs leading-6 text-slate-500">{item.description}</p>
                                    <div className="mt-6 flex items-center gap-2 border-t border-[#E8E2D4] pt-4 text-[9px] font-extrabold uppercase tracking-[0.13em] text-[#967116]">
                                        <CheckCircle2 size={13} /> Designed for clarity
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* STITCH: ACCOUNT PORTFOLIOS, ADAPTED TO THE PROJECT'S REAL ACCOUNT TYPES */}
            <section id="accounts" className="nb-scroll-section bg-[#F1EFE8] px-5 py-16 sm:px-8 lg:py-24">
                <div className="mx-auto max-w-7xl">
                    <div className="mx-auto mb-12 max-w-2xl text-center">
                        <p className="nb-kicker">Choose your account type</p>
                        <h2 className="nb-section-title mt-3">Designed for individuals, built for business.</h2>
                        <p className="nb-body-copy mt-4">Explore the three account categories supported by the NexaBank application.</p>
                    </div>
                    <div className="grid items-stretch gap-5 lg:grid-cols-3">
                        {accountTypes.map((account) => {
                            const Icon = account.icon;
                            return (
                                <article
                                    key={account.title}
                                    className={`relative flex flex-col rounded-2xl border p-7 transition duration-300 hover:-translate-y-1 ${
                                        account.featured
                                            ? "border-[#D4AF37]/60 bg-[#0A192F] text-white shadow-[0_22px_55px_rgba(10,25,47,0.20)]"
                                            : "border-[#E4DDCD] bg-white text-[#0A192F] shadow-[0_8px_24px_rgba(10,25,47,0.045)]"
                                    }`}
                                >
                                    {account.featured && (
                                        <span className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-[#D4AF37]/45 bg-[#D4AF37] px-4 py-1.5 text-[9px] font-extrabold uppercase tracking-[0.15em] text-[#0A192F]">
                                            Featured account
                                        </span>
                                    )}
                                    <div className="mb-7 flex items-center justify-between gap-3">
                                        <div className={`flex size-12 items-center justify-center rounded-xl ${
                                            account.featured
                                                ? "border border-[#D4AF37]/30 bg-[#D4AF37]/10 text-[#E5C158]"
                                                : "border border-[#D4AF37]/25 bg-[#F7F0D7] text-[#806313]"
                                        }`}>
                                            <Icon size={23} />
                                        </div>
                                        <span className={`text-[9px] font-extrabold tracking-[0.15em] ${
                                            account.featured ? "text-[#E5C158]" : "text-[#967116]"
                                        }`}>{account.label}</span>
                                    </div>
                                    <h3 className="text-xl font-extrabold">{account.title}</h3>
                                    <p className={`mt-3 min-h-[66px] text-xs leading-6 ${
                                        account.featured ? "text-[#C5C6CD]" : "text-slate-500"
                                    }`}>{account.description}</p>
                                    <div className={`my-6 border-t ${account.featured ? "border-white/15" : "border-[#E8E2D4]"}`} />
                                    <ul className="flex-1 space-y-4">
                                        {account.features.map((feature) => (
                                            <li key={feature} className="flex items-start gap-3 text-xs">
                                                <CheckCircle2 size={15} className={`mt-0.5 shrink-0 ${account.featured ? "text-[#10B981]" : "text-[#047857]"}`} />
                                                <span className={account.featured ? "text-[#E2E8F0]" : "text-slate-600"}>{feature}</span>
                                            </li>
                                        ))}
                                    </ul>
                                    <Link
                                        href="/login"
                                        className={`mt-8 inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-5 py-3 text-xs font-extrabold transition ${
                                            account.featured
                                                ? "border border-[#D4AF37]/35 bg-[#047857] text-white hover:bg-[#065F46]"
                                                : "border border-[#D4AF37]/35 bg-[#F7F0D7] text-[#0A192F] hover:bg-[#D4AF37]"
                                        }`}
                                    >
                                        Access account workspace <ArrowUpRight size={14} />
                                    </Link>
                                </article>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* STITCH: PRECISION FINANCIAL INFRASTRUCTURE */}
            <section id="features" className="nb-scroll-section bg-white px-5 py-16 sm:px-8 lg:py-24">
                <div className="mx-auto max-w-7xl">
                    <div className="mb-10 max-w-2xl">
                        <p className="nb-kicker">Core banking workflows</p>
                        <h2 className="nb-section-title mt-3">Precision in every financial interaction.</h2>
                        <p className="nb-body-copy mt-4">The core workflows are designed around clear information, validation and traceable activity.</p>
                    </div>
                    <div className="grid gap-4 md:grid-cols-2">
                        {infrastructure.map((item, index) => {
                            const Icon = item.icon;
                            return (
                                <article key={item.title} className="nb-panel flex gap-4 p-6 sm:p-7">
                                    <div className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-[#D4AF37]/25 bg-[#F7F0D7] text-[#806313]">
                                        <Icon size={22} />
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-[9px] font-extrabold tracking-[0.15em] text-[#967116]">WORKFLOW 0{index + 1}</p>
                                        <h3 className="mt-1 text-base font-extrabold text-[#0A192F]">{item.title}</h3>
                                        <p className="mt-3 text-xs leading-6 text-slate-500">{item.description}</p>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* SECURITY / TRUST — ONLY CLAIMS SUPPORTED BY THE PROJECT BRIEF */}
            <section id="security" className="nb-scroll-section relative overflow-hidden bg-[#070E1A] px-5 py-16 text-white sm:px-8 lg:py-24">
                <div className="pointer-events-none absolute -right-32 -top-32 size-[420px] rounded-full bg-[#D4AF37]/[0.08] blur-[100px]" />
                <div className="pointer-events-none absolute -bottom-40 -left-20 size-[400px] rounded-full bg-[#047857]/[0.15] blur-[100px]" />
                <div className="relative mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[0.88fr_1.12fr]">
                    <div>
                        <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#E5C158]">Access & accountability</p>
                        <h2 className="mt-4 font-display text-3xl font-medium leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
                            Thoughtful controls. Clear accountability.
                        </h2>
                        <p className="mt-5 max-w-xl text-sm leading-7 text-[#AEB8C7]">
                            NexaBank brings together role permissions, server-side authorization and transaction validation for a more responsible simulated banking workflow.
                        </p>
                        <div className="mt-8 flex flex-wrap items-center gap-3">
                            <Link href="/login" className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[#D4AF37]/35 bg-[#047857] px-5 py-3 text-xs font-extrabold text-white transition hover:bg-[#065F46]">
                                Access NexaBank <ArrowUpRight size={14} />
                            </Link>
                            <span className="text-[10px] text-[#94A3B8]">Educational simulation only</span>
                        </div>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                        {controls.map((item) => {
                            const Icon = item.icon;
                            return (
                                <article key={item.title} className="rounded-xl border border-white/10 bg-white/[0.045] p-6 backdrop-blur-sm transition hover:border-[#D4AF37]/30 hover:bg-white/[0.065]">
                                    <div className="mb-6 flex size-11 items-center justify-center rounded-xl border border-[#D4AF37]/25 bg-[#D4AF37]/[0.09] text-[#E5C158]">
                                        <Icon size={21} />
                                    </div>
                                    <h3 className="text-sm font-extrabold text-white">{item.title}</h3>
                                    <p className="mt-2 text-xs leading-6 text-[#AEB8C7]">{item.description}</p>
                                </article>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* THREE SIMPLE STEPS */}
            <section id="digital-banking" className="nb-scroll-section bg-[#F8F6EF] px-5 py-16 sm:px-8 lg:py-24">
                <div className="mx-auto max-w-7xl">
                    <div className="mx-auto mb-12 max-w-2xl text-center">
                        <p className="nb-kicker">A simple digital experience</p>
                        <h2 className="nb-section-title mt-3">Start banking in three simple steps.</h2>
                        <p className="nb-body-copy mt-4">A straightforward path from sign-in to everyday banking activity.</p>
                    </div>
                    <div className="grid gap-4 md:grid-cols-3">
                        {steps.map((step) => {
                            const Icon = step.icon;
                            return (
                                <article key={step.number} className="nb-panel p-7">
                                    <div className="flex items-center justify-between">
                                        <span className="font-display text-5xl text-[#D4AF37]/40">{step.number}</span>
                                        <div className="flex size-12 items-center justify-center rounded-xl bg-[#0A192F] text-[#E5C158]">
                                            <Icon size={22} />
                                        </div>
                                    </div>
                                    <h3 className="mt-7 text-lg font-extrabold text-[#0A192F]">{step.title}</h3>
                                    <p className="mt-3 min-h-[72px] text-xs leading-6 text-slate-500">{step.description}</p>
                                    <div className="mt-5 flex items-center gap-2 border-t border-[#E8E2D4] pt-4 text-[10px] font-extrabold text-[#047857]">
                                        <CheckCircle2 size={13} /> {step.note}
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* FAQ */}
            <section id="about" className="nb-scroll-section bg-white px-5 py-16 sm:px-8 lg:py-24">
                <div className="mx-auto max-w-4xl">
                    <div className="mb-10 text-center">
                        <p className="nb-kicker">Questions, answered</p>
                        <h2 className="nb-section-title mt-3">Frequently asked questions.</h2>
                    </div>
                    <div className="space-y-3">
                        {faqs.map((faq, index) => (
                            <details key={faq.question} open={index === 0} className="group rounded-xl border border-[#E8E2D4] bg-white px-5 py-4 shadow-[0_3px_12px_rgba(10,25,47,0.025)] transition open:border-[#D4AF37]/45">
                                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-extrabold text-[#0A192F] marker:hidden [&::-webkit-details-marker]:hidden">
                                    {faq.question}
                                    <ChevronDown size={17} className="shrink-0 text-[#967116] transition-transform group-open:rotate-180" />
                                </summary>
                                <p className="mt-4 border-t border-[#E8E2D4] pt-4 text-xs leading-6 text-slate-500">{faq.answer}</p>
                            </details>
                        ))}
                    </div>
                </div>
            </section>

            {/* FINAL CALL TO ACTION */}
            <section className="bg-white px-5 pb-16 sm:px-8 lg:pb-20">
                <div className="relative mx-auto max-w-7xl overflow-hidden rounded-2xl border border-[#D4AF37]/30 bg-gradient-to-br from-[#10233F] via-[#0A192F] to-[#070E1A] px-6 py-14 text-white shadow-[0_24px_65px_rgba(10,25,47,0.18)] sm:px-12 lg:px-16 lg:py-20">
                    <div className="pointer-events-none absolute -bottom-36 -right-20 size-96 rounded-full bg-[#047857]/20 blur-3xl" />
                    <div className="pointer-events-none absolute -left-20 -top-32 size-80 rounded-full bg-[#D4AF37]/[0.12] blur-3xl" />
                    <div className="relative z-10 max-w-2xl">
                        <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#E5C158]">Explore NexaBank</p>
                        <h2 className="mt-4 font-display text-3xl font-medium leading-tight tracking-tight sm:text-4xl lg:text-5xl">
                            A clearer view of your banking starts here.
                        </h2>
                        <p className="mt-5 max-w-xl text-sm leading-7 text-[#C5C6CD]">
                            Explore the NexaBank digital banking management experience with account information, transaction records and guided financial workflows.
                        </p>
                        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                            <Link href="/login" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-[#D4AF37]/35 bg-[#047857] px-6 py-3 text-xs font-extrabold text-white transition hover:bg-[#065F46]">
                                Access your account <ArrowUpRight size={15} />
                            </Link>
                            <Link href="#services" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-white/20 bg-white/[0.045] px-6 py-3 text-xs font-extrabold text-white transition hover:border-[#D4AF37]/45 hover:bg-[#D4AF37]/[0.08] hover:text-[#E5C158]">
                                Explore services <ArrowRight size={15} />
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* FOOTER */}
            <footer id="contact" className="nb-scroll-section bg-[#070E1A] px-5 py-12 text-white sm:px-8">
                <div className="mx-auto grid max-w-7xl gap-10 sm:grid-cols-2 lg:grid-cols-4">
                    <div>
                        <div className="flex items-center gap-3">
                            <span className="flex size-10 items-center justify-center rounded-xl border border-[#D4AF37]/35 bg-[#D4AF37]/10 text-[#E5C158]">
                                <Landmark size={21} />
                            </span>
                            <div>
                                <p className="text-lg font-extrabold tracking-tight text-white">NexaBank</p>
                                <p className="text-[9px] font-bold uppercase tracking-[0.17em] text-[#E5C158]">Banking, simplified.</p>
                            </div>
                        </div>
                        <p className="mt-5 max-w-xs text-xs leading-6 text-[#94A3B8]">
                            A digital banking management system for exploring essential banking operations in one connected workspace.
                        </p>
                    </div>
                    <div>
                        <h3 className="mb-5 text-xs font-extrabold uppercase tracking-[0.15em] text-[#E5C158]">Accounts</h3>
                        <ul className="space-y-3 text-xs text-[#AEB8C7]">
                            <li><Link href="#accounts" className="transition hover:text-[#E5C158]">Savings account</Link></li>
                            <li><Link href="#accounts" className="transition hover:text-[#E5C158]">Current account</Link></li>
                            <li><Link href="#accounts" className="transition hover:text-[#E5C158]">Business account</Link></li>
                        </ul>
                    </div>
                    <div>
                        <h3 className="mb-5 text-xs font-extrabold uppercase tracking-[0.15em] text-[#E5C158]">Banking services</h3>
                        <ul className="space-y-3 text-xs text-[#AEB8C7]">
                            <li><Link href="/login" className="transition hover:text-[#E5C158]">Fund transfers</Link></li>
                            <li><Link href="/login" className="transition hover:text-[#E5C158]">Deposit & withdrawal</Link></li>
                            <li><Link href="/login" className="transition hover:text-[#E5C158]">Transaction records</Link></li>
                            <li><Link href="/login" className="transition hover:text-[#E5C158]">Loan applications</Link></li>
                        </ul>
                    </div>
                    <div>
                        <h3 className="mb-5 text-xs font-extrabold uppercase tracking-[0.15em] text-[#E5C158]">Account access</h3>
                        <ul className="space-y-3 text-xs text-[#AEB8C7]">
                            <li><Link href="/login" className="transition hover:text-[#E5C158]">Sign in</Link></li>
                            <li><Link href="#security" className="transition hover:text-[#E5C158]">Security & access</Link></li>
                            <li><Link href="#about" className="transition hover:text-[#E5C158]">About NexaBank</Link></li>
                        </ul>
                    </div>
                </div>
                <div className="mx-auto mt-12 flex max-w-7xl flex-col justify-between gap-4 border-t border-white/10 pt-6 text-[10px] text-[#94A3B8] sm:flex-row">
                    <p>© {new Date().getFullYear()} NexaBank. All rights reserved.</p>
                    <p>Educational banking simulation · No real funds or financial services</p>
                </div>
            </footer>
        </>
    );
}
