"use client";

import Link from "next/link";
import { useState } from "react";

import {
    ArrowDownLeft,
    ArrowLeftRight,
    ArrowRight,
    ArrowUpRight,
    Building2,
    ClipboardList,
    FileText,
    Flag,
    Landmark,
    ShieldCheck,
    Users,
    Wallet,
    Eye,
    EyeOff,
    type LucideIcon,
} from "lucide-react";

import {
    Area,
    AreaChart,
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Legend,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";

import {
    useDashboardQuery,
    useMeQuery
} from "@/features/dashboard/dashboardApi";

import {
    useAppDispatch,
    useAppSelector
} from "@/redux/hooks";

import { setValue } from "@/features/accounts/accountsSlice";

import {
    money,
    date
} from "@/lib/format";

import type { Portal } from "@/lib/navigation";

import type {
    Dashboard,
    Transaction
} from "@/types/bank";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

import {
    Heading,
    State,
    Status,
    Table
} from "./common";

const chartColors = [
    "#006C4E",
    "#526d9a",
    "#97d9bb",
    "#000D23",
    "#D4AF37",
    "#94a3b8"
];

type Metric = {
    label: string;
    value: React.ReactNode;
    helper?: string;
    icon: LucideIcon;
    tone?: "green" | "blue" | "amber" | "red";
};

function MetricCard({
    label,
    value,
    helper,
    icon: Icon,
    tone = "green"
}: Metric) {
    const toneClasses = {
        green: "bg-[#DFF7EC] text-[#006C4E]",
        blue: "bg-[#e8efff] text-[#365b91]",
        amber: "bg-amber-50 text-amber-700",
        red: "bg-red-50 text-red-700",
    };

    return (
        <Card className="min-w-0 p-5">
            <div className="flex items-start justify-between gap-3">
                <p className="text-xs font-medium leading-5 text-slate-500">
                    {label}
                </p>

                <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${toneClasses[tone]}`}
                >
                    <Icon size={18} />
                </span>
            </div>

            <p className="num mt-3 break-words text-xl font-bold tracking-tight text-[#000D23] sm:text-2xl">
                {value}
            </p>

            {helper && (
                <p className="mt-1.5 text-[10px] leading-4 text-slate-500">
                    {helper}
                </p>
            )}
        </Card>
    );
}

function PieBlock({
    title,
    description,
    data
}: {
    title: string;
    description?: string;
    data: {
        name: string;
        value: number;
    }[];
}) {
    const hasData = data.some(
        item => item.value > 0
    );

    return (
        <Card className="p-5 sm:p-6">
            <div className="mb-3">
                <h2 className="text-sm font-bold text-[#000D23]">
                    {title}
                </h2>

                {description && (
                    <p className="mt-1 text-[10px] leading-4 text-slate-500">
                        {description}
                    </p>
                )}
            </div>

            {hasData ? (
                <>
                    <div className="h-48">
                        <ResponsiveContainer
                            width="100%"
                            height="100%"
                        >
                            <PieChart>
                                <Pie
                                    data={data}
                                    dataKey="value"
                                    nameKey="name"
                                    innerRadius="58%"
                                    outerRadius="82%"
                                    paddingAngle={3}
                                >
                                    {data.map((item, index) => (
                                        <Cell
                                            key={item.name}
                                            fill={
                                                chartColors[
                                                    index % chartColors.length
                                                ]
                                            }
                                        />
                                    ))}
                                </Pie>

                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>

                    <div className="flex flex-wrap gap-x-4 gap-y-2">
                        {data.map((item, index) => (
                            <span
                                key={item.name}
                                className="inline-flex items-center gap-1.5 text-[10px] text-slate-500"
                            >
                                <span
                                    className="h-2 w-2 rounded-full"
                                    style={{
                                        background:
                                            chartColors[
                                                index % chartColors.length
                                            ]
                                    }}
                                />

                                {item.name.replaceAll("_", " ")}

                                <strong className="text-[#000D23]">
                                    {item.value}
                                </strong>
                            </span>
                        ))}
                    </div>
                </>
            ) : (
                <div className="flex h-48 items-center justify-center text-xs text-slate-400">
                    No recorded activity yet.
                </div>
            )}
        </Card>
    );
}

function ChartCard({
    title,
    description,
    children,
    className = ""
}: {
    title: string;
    description?: string;
    children: React.ReactNode;
    className?: string;
}) {
    return (
        <Card className={`min-w-0 p-5 sm:p-6 ${className}`}>
            <div className="mb-4">
                <h2 className="text-sm font-bold text-[#000D23]">
                    {title}
                </h2>

                {description && (
                    <p className="mt-1 text-[10px] leading-4 text-slate-500">
                        {description}
                    </p>
                )}
            </div>

            {children}
        </Card>
    );
}

function RecentTransactions({
    transactions,
    portal
}: {
    transactions: Transaction[];
    portal: Portal;
}) {
    const allHref =
        portal === "customer"
            ? "/customer/transactions"
            : `/${portal}/operations?tab=transactions`;

    return (
        <section className="mt-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h2 className="text-base font-bold text-[#000D23]">
                        Recent transactions
                    </h2>

                    <p className="mt-1 text-xs text-slate-500">
                        Latest activity recorded in your workspace.
                    </p>
                </div>

                <Link
                    href={allHref}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#006C4E] hover:text-[#00513A]"
                >
                    View all
                    <ArrowRight size={14} />
                </Link>
            </div>

            {transactions.length ? (
                <Table
                    headers={[
                        "Reference",
                        "Type",
                        "Date",
                        "Amount",
                        "Status"
                    ]}
                    rows={transactions.map(item => [
                        <span
                            key="reference"
                            className="font-semibold text-[#000D23]"
                        >
                            {item.reference}
                        </span>,

                        item.type.replaceAll("_", " "),

                        date(item.createdAt),

                        <span
                            key="amount"
                            className="num font-bold text-[#000D23]"
                        >
                            {money(item.amount)}
                        </span>,

                        <Status
                            key="status"
                            value={item.status}
                        />,
                    ])}
                />
            ) : (
                <State empty />
            )}
        </section>
    );
}

function CustomerDashboard({
    data,
    name,
    selectedAccountId,
    setSelectedAccountId
}: {
    data: Dashboard;
    name: string;
    selectedAccountId: string;
    setSelectedAccountId: (value: string) => void;
}) {
    const [showBalance, setShowBalance] = useState(true);

    const account = data.accounts.find(
        item => item.id === selectedAccountId
    );

    const activeAccounts = data.accounts.filter(
        item => item.status === "ACTIVE"
    ).length;

    const activeLoans =
        data.loans.find(
            item => item.name === "ACTIVE"
        )?.value ?? 0;

    const actions = [
        {
            label: "Transfer money",
            href: "/customer/transfer",
            icon: ArrowLeftRight,
            primary: true
        },
        {
            label: "Deposit funds",
            href: "/customer/requests?tab=deposit",
            icon: ArrowDownLeft
        },
        {
            label: "Withdraw",
            href: "/customer/requests?tab=withdraw",
            icon: ArrowUpRight
        },
        {
            label: "Statement",
            href: "/customer/accounts?tab=statements",
            icon: FileText
        },
    ];

    return (
        <>
            <Heading
                title={`Good morning${name ? `, ${name.split(" ")[0]}` : ""}.`}
                desc="Here is your account overview and recent financial activity."
                action={
                    <div className="flex flex-wrap gap-2">
                        {actions.map(({
                            label,
                            href,
                            icon: Icon,
                            primary
                        }) => (
                            <Button
                                key={label}
                                asChild
                                variant={primary ? "default" : "outline"}
                                className={
                                    primary
                                        ? "h-10 bg-[#006C4E] text-white hover:bg-[#00513A]"
                                        : "h-10 border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                                }
                            >
                                <Link href={href}>
                                    <Icon size={15} />
                                    {label}
                                </Link>
                            </Button>
                        ))}
                    </div>
                }
            />

            <div className="mb-5 grid gap-4 xl:grid-cols-[1.35fr_1fr]">
                <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#10233F] via-[#000D23] to-[#000D23] p-6 text-white shadow-sm sm:p-7">
                    <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full border-[42px] border-white/[0.05]" />

                    <div className="relative">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <span className="inline-flex items-center gap-2 rounded-full bg-[#006C4E]/35 px-3 py-1.5 text-[10px] font-bold text-[#b5f5da]">
                                <span className="h-1.5 w-1.5 rounded-full bg-[#97f5cc]" />
                                NexaBank demo account
                            </span>

                            <button
                                type="button"
                                onClick={() => setShowBalance(value => !value)}
                                aria-label={
                                    showBalance
                                        ? "Hide balance"
                                        : "Show balance"
                                }
                                className="rounded-lg p-2 text-[#F8F9FF] hover:bg-white/10"
                            >
                                {showBalance
                                    ? <Eye size={17} />
                                    : <EyeOff size={17} />}
                            </button>
                        </div>

                        <div className="mt-8 flex flex-wrap items-end justify-between gap-4">
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#E5DFD2]">
                                    {account
                                        ? "Selected account balance"
                                        : "Total available balance"}
                                </p>

                                <p className="num mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                                    {showBalance
                                        ? money(account?.balance ?? data.balance)
                                        : "••••••••"}
                                </p>
                            </div>

                            <div className="w-full max-w-[210px]">
                                <label
                                    htmlFor="account-select"
                                    className="mb-1.5 block text-[10px] font-semibold text-[#F8F9FF]"
                                >
                                    Account selection
                                </label>

                                <select
                                    id="account-select"
                                    value={selectedAccountId}
                                    onChange={event =>
                                        setSelectedAccountId(event.target.value)
                                    }
                                    className="min-h-10 border-white/20 bg-white/10 py-2 text-xs text-white [color-scheme:dark]"
                                >
                                    <option
                                        value=""
                                        className="text-slate-900"
                                    >
                                        All accounts
                                    </option>

                                    {data.accounts.map(item => (
                                        <option
                                            key={item.id}
                                            value={item.id}
                                            className="text-slate-900"
                                        >
                                            {item.type} ••{item.number.slice(-4)}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="mt-8 flex flex-wrap items-end justify-between gap-4 border-t border-white/15 pt-5">
                            <div>
                                <p className="text-[9px] font-bold tracking-[0.15em] text-[#E5DFD2]">
                                    ACCOUNT NUMBER
                                </p>

                                <p className="mt-1 text-sm font-semibold tracking-wider">
                                    {account
                                        ? `•••• ${account.number.slice(-4)}`
                                        : `${data.accounts.length} linked account${data.accounts.length === 1 ? "" : "s"}`}
                                </p>
                            </div>

                            <div className="text-right">
                                <p className="text-[9px] font-bold tracking-[0.15em] text-[#E5DFD2]">
                                    ACCOUNT STATUS
                                </p>

                                <div className="mt-1">
                                    {account
                                        ? <Status value={account.status} />
                                        : (
                                            <span className="text-xs font-semibold text-[#97f5cc]">
                                                {activeAccounts} active
                                            </span>
                                        )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
                    <MetricCard
                        label="Total deposits"
                        value={money(data.deposit)}
                        helper="Completed deposits recorded"
                        icon={ArrowDownLeft}
                    />

                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-2">
                        <MetricCard
                            label="Total withdrawals"
                            value={money(data.withdrawal)}
                            helper="Completed withdrawals"
                            icon={ArrowUpRight}
                            tone="blue"
                        />

                        <MetricCard
                            label="Active loans"
                            value={activeLoans}
                            helper="Current loan status count"
                            icon={Landmark}
                            tone="amber"
                        />
                    </div>
                </div>
            </div>

            <div className="grid gap-5 xl:grid-cols-[1.55fr_0.85fr]">
                <ChartCard
                    title="Monthly cash flow"
                    description="Completed deposits compared with outgoing account activity · BDT"
                >
                    <div className="h-[260px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart
                                data={data.months}
                                margin={{
                                    top: 8,
                                    right: 8,
                                    left: -18,
                                    bottom: 0
                                }}
                            >
                                <defs>
                                    <linearGradient
                                        id="customerDeposit"
                                        x1="0"
                                        y1="0"
                                        x2="0"
                                        y2="1"
                                    >
                                        <stop
                                            offset="0%"
                                            stopColor="#006C4E"
                                            stopOpacity={0.22}
                                        />
                                        <stop
                                            offset="95%"
                                            stopColor="#006C4E"
                                            stopOpacity={0}
                                        />
                                    </linearGradient>

                                    <linearGradient
                                        id="customerOutgoing"
                                        x1="0"
                                        y1="0"
                                        x2="0"
                                        y2="1"
                                    >
                                        <stop
                                            offset="0%"
                                            stopColor="#526d9a"
                                            stopOpacity={0.16}
                                        />
                                        <stop
                                            offset="95%"
                                            stopColor="#526d9a"
                                            stopOpacity={0}
                                        />
                                    </linearGradient>
                                </defs>

                                <CartesianGrid
                                    vertical={false}
                                    stroke="#E5EEFF"
                                    strokeDasharray="3 4"
                                />

                                <XAxis
                                    dataKey="month"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{
                                        fill: "#94a3b8",
                                        fontSize: 10
                                    }}
                                />

                                <YAxis
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{
                                        fill: "#94a3b8",
                                        fontSize: 9
                                    }}
                                />

                                <Tooltip />

                                <Legend
                                    wrapperStyle={{
                                        fontSize: 10
                                    }}
                                />

                                <Area
                                    type="monotone"
                                    dataKey="deposit"
                                    name="Deposits"
                                    stroke="#006C4E"
                                    strokeWidth={2.5}
                                    fill="url(#customerDeposit)"
                                />

                                <Area
                                    type="monotone"
                                    dataKey="spending"
                                    name="Outgoing"
                                    stroke="#526d9a"
                                    strokeWidth={2}
                                    fill="url(#customerOutgoing)"
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </ChartCard>

                <div className="grid gap-5">
                    <PieBlock
                        title="Transaction mix"
                        description="Count of completed transactions by type"
                        data={data.types}
                    />

                    <Card className="p-5">
                        <div className="flex items-center justify-between gap-3">
                            <div>
                                <h2 className="text-sm font-bold text-[#000D23]">
                                    Loan overview
                                </h2>

                                <p className="mt-1 text-[10px] text-slate-500">
                                    Current application status counts
                                </p>
                            </div>

                            <Link
                                href="/customer/loans"
                                className="text-[10px] font-bold text-[#006C4E]"
                            >
                                View loans →
                            </Link>
                        </div>

                        {data.loans.length ? (
                            <div className="mt-4 space-y-3">
                                {data.loans.map(item => (
                                    <div
                                        key={item.name}
                                        className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3 last:border-0 last:pb-0"
                                    >
                                        <span className="text-xs capitalize text-slate-600">
                                            {item.name
                                                .replaceAll("_", " ")
                                                .toLowerCase()}
                                        </span>

                                        <span className="num text-sm font-bold text-[#000D23]">
                                            {item.value}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="mt-4 text-xs text-slate-400">
                                No loan records found.
                            </p>
                        )}
                    </Card>
                </div>
            </div>

            <div className="mt-5 grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
                <div>
                    <RecentTransactions
                        transactions={data.recent}
                        portal="customer"
                    />
                </div>

                <Card className="p-5 sm:p-6">
                    <div className="flex items-center justify-between gap-3">
                        <div>
                            <h2 className="text-sm font-bold text-[#000D23]">
                                My accounts
                            </h2>

                            <p className="mt-1 text-[10px] text-slate-500">
                                Accounts linked to your profile
                            </p>
                        </div>

                        <Link
                            href="/customer/accounts"
                            className="text-[10px] font-bold text-[#006C4E]"
                        >
                            Manage →
                        </Link>
                    </div>

                    {data.accounts.length ? (
                        <div className="mt-4 space-y-3">
                            {data.accounts.map(item => (
                                <div
                                    key={item.id}
                                    className="flex items-center justify-between gap-3 rounded-xl bg-[#F8F9FF] p-3"
                                >
                                    <div className="flex min-w-0 items-center gap-3">
                                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#E5EEFF] text-[#000D23]">
                                            <Wallet size={17} />
                                        </span>

                                        <div className="min-w-0">
                                            <p className="text-xs font-bold text-[#000D23]">
                                                {item.label || `${item.type} account`}
                                            </p>

                                            <p className="mt-1 text-[10px] text-slate-500">
                                                •••• {item.number.slice(-4)}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="text-right">
                                        <p className="num text-xs font-bold text-[#000D23]">
                                            {money(item.balance)}
                                        </p>

                                        <div className="mt-1">
                                            <Status value={item.status} />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="mt-4 text-xs text-slate-400">
                            No accounts are linked to this profile.
                        </p>
                    )}
                </Card>
            </div>
        </>
    );
}

function AdminDashboard({
    data
}: {
    data: Dashboard;
}) {
    const pendingLoans = data.loans
        .filter(item => ["PENDING", "UNDER_REVIEW"].includes(item.name))
        .reduce((sum, item) => sum + item.value, 0);

    const metrics: Metric[] = [
        {
            label: "Registered customers",
            value: data.totalCustomers,
            helper: "Customer profiles",
            icon: Users,
            tone: "blue"
        },
        {
            label: "Bank accounts",
            value: data.accounts.length,
            helper: "Accounts in the system",
            icon: Building2
        },
        {
            label: "Total bank balance",
            value: money(data.balance),
            helper: "Combined account balance",
            icon: Wallet
        },
        {
            label: "Pending requests",
            value: data.pendingRequests,
            helper: "Awaiting an admin decision",
            icon: ClipboardList,
            tone: "amber"
        },
        {
            label: "Flagged transactions",
            value: data.flaggedCount,
            helper: "Flagged for review",
            icon: Flag,
            tone: data.flaggedCount ? "red" : "green"
        },
    ];

    return (
        <>
            <Heading
                title="Banking overview"
                desc="Monitor customer accounts, transaction activity and administrative review queues."
                action={
                    <Button
                        asChild
                        className="h-10 bg-[#006C4E] text-xs text-white hover:bg-[#00513A]"
                    >
                        <Link href="/admin/operations">
                            <FileText size={15} />
                            Open management center
                        </Link>
                    </Button>
                }
            />

            {(data.flaggedCount > 0 ||
                data.pendingRequests > 0 ||
                pendingLoans > 0) && (
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
                    <div className="flex items-start gap-3">
                        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-800">
                            <ShieldCheck size={17} />
                        </span>

                        <div>
                            <p className="text-xs font-bold text-amber-900">
                                Administrative review required
                            </p>

                            <p className="mt-1 text-[11px] leading-5 text-amber-800">
                                {data.pendingRequests} pending requests ·{" "}
                                {pendingLoans} pending loan applications ·{" "}
                                {data.flaggedCount} flagged transactions.
                            </p>
                        </div>
                    </div>

                    <Link
                        href="/admin/operations?tab=approvals"
                        className="text-xs font-bold text-amber-900 underline underline-offset-4"
                    >
                        Review queue
                    </Link>
                </div>
            )}

            <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
                {metrics.map(item => (
                    <MetricCard
                        key={item.label}
                        {...item}
                    />
                ))}
            </div>

            <div className="grid gap-5 xl:grid-cols-[1.35fr_1fr]">
                <ChartCard
                    title="Consolidated transaction volume"
                    description="Monthly completed transaction value across the system · BDT"
                >
                    <div className="h-[260px]">
                        <ResponsiveContainer
                            width="100%"
                            height="100%"
                        >
                            <AreaChart
                                data={data.months}
                                margin={{
                                    top: 8,
                                    right: 8,
                                    left: -18,
                                    bottom: 0
                                }}
                            >
                                <defs>
                                    <linearGradient
                                        id="adminVolume"
                                        x1="0"
                                        y1="0"
                                        x2="0"
                                        y2="1"
                                    >
                                        <stop
                                            offset="0%"
                                            stopColor="#006C4E"
                                            stopOpacity={0.22}
                                        />
                                        <stop
                                            offset="95%"
                                            stopColor="#006C4E"
                                            stopOpacity={0}
                                        />
                                    </linearGradient>
                                </defs>

                                <CartesianGrid
                                    vertical={false}
                                    stroke="#E5EEFF"
                                    strokeDasharray="3 4"
                                />

                                <XAxis
                                    dataKey="month"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{
                                        fill: "#94a3b8",
                                        fontSize: 10
                                    }}
                                />

                                <YAxis
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{
                                        fill: "#94a3b8",
                                        fontSize: 9
                                    }}
                                />

                                <Tooltip />

                                <Area
                                    type="monotone"
                                    dataKey="volume"
                                    name="Transaction volume"
                                    stroke="#006C4E"
                                    strokeWidth={2.5}
                                    fill="url(#adminVolume)"
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </ChartCard>

                <ChartCard
                    title="Deposits vs withdrawals"
                    description="Completed deposit and withdrawal values by month"
                >
                    <div className="h-[260px]">
                        <ResponsiveContainer
                            width="100%"
                            height="100%"
                        >
                            <BarChart
                                data={data.months}
                                margin={{
                                    top: 8,
                                    right: 4,
                                    left: -20,
                                    bottom: 0
                                }}
                            >
                                <CartesianGrid
                                    vertical={false}
                                    stroke="#E5EEFF"
                                    strokeDasharray="3 4"
                                />

                                <XAxis
                                    dataKey="month"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{
                                        fill: "#94a3b8",
                                        fontSize: 10
                                    }}
                                />

                                <YAxis
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{
                                        fill: "#94a3b8",
                                        fontSize: 9
                                    }}
                                />

                                <Tooltip />

                                <Legend
                                    wrapperStyle={{
                                        fontSize: 10
                                    }}
                                />

                                <Bar
                                    dataKey="deposit"
                                    name="Deposits"
                                    fill="#006C4E"
                                    radius={[4, 4, 0, 0]}
                                />

                                <Bar
                                    dataKey="withdrawal"
                                    name="Withdrawals"
                                    fill="#d97777"
                                    radius={[4, 4, 0, 0]}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </ChartCard>
            </div>

            <div className="mt-5 grid gap-5 xl:grid-cols-2">
                <PieBlock
                    title="Account distribution"
                    description="Number of accounts by account type"
                    data={data.distribution}
                />

                <PieBlock
                    title="Loan application status"
                    description="Count of loan applications by current status"
                    data={data.loans}
                />
            </div>

            <div className="mt-5 grid gap-5 xl:grid-cols-[1fr_1fr]">
                <Card className="p-5 sm:p-6">
                    <div className="flex items-center justify-between gap-3">
                        <div>
                            <h2 className="text-sm font-bold text-[#000D23]">
                                Executive authorization queue
                            </h2>

                            <p className="mt-1 text-[10px] text-slate-500">
                                Items requiring administrative attention
                            </p>
                        </div>

                        <span className="rounded-full bg-[#EFF4FF] px-3 py-1 text-[10px] font-bold text-[#365b91]">
                            Live counts
                        </span>
                    </div>

                    <div className="mt-4 space-y-2">
                        {[
                            {
                                label: "Deposit & withdrawal approvals",
                                value: data.pendingRequests,
                                href: "/admin/operations?tab=approvals",
                                icon: ClipboardList
                            },
                            {
                                label: "Pending loan applications",
                                value: pendingLoans,
                                href: "/admin/operations?tab=loans",
                                icon: Landmark
                            },
                            {
                                label: "Pending transactions",
                                value: data.pendingTransactions,
                                href: "/admin/operations?tab=transactions",
                                icon: ArrowLeftRight
                            },
                            {
                                label: "Flagged activity",
                                value: data.flaggedCount,
                                href: "/admin/operations?tab=flagged",
                                icon: Flag
                            },
                        ].map(item => {
                            const Icon = item.icon;

                            return (
                                <Link
                                    key={item.label}
                                    href={item.href}
                                    className="flex items-center justify-between gap-3 rounded-xl bg-[#F8F9FF] p-3 transition hover:bg-[#EFF4FF]"
                                >
                                    <span className="flex min-w-0 items-center gap-3">
                                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-[#006C4E]">
                                            <Icon size={17} />
                                        </span>

                                        <span className="text-xs font-semibold text-slate-700">
                                            {item.label}
                                        </span>
                                    </span>

                                    <span className="num text-sm font-extrabold text-[#000D23]">
                                        {item.value}
                                    </span>
                                </Link>
                            );
                        })}
                    </div>
                </Card>

                <Card className="p-5 sm:p-6">
                    <h2 className="text-sm font-bold text-[#000D23]">
                        System activity summary
                    </h2>

                    <p className="mt-1 text-[10px] text-slate-500">
                        Current totals from the NexaBank database
                    </p>

                    <div className="mt-4 grid grid-cols-2 gap-3">
                        <div className="rounded-xl bg-[#F8F9FF] p-4">
                            <p className="text-[10px] text-slate-500">
                                Total transactions
                            </p>

                            <p className="num mt-2 text-xl font-bold text-[#000D23]">
                                {data.transactionCount}
                            </p>
                        </div>

                        <div className="rounded-xl bg-[#F8F9FF] p-4">
                            <p className="text-[10px] text-slate-500">
                                Total deposits
                            </p>

                            <p className="num mt-2 break-words text-lg font-bold text-[#006C4E]">
                                {money(data.deposit)}
                            </p>
                        </div>

                        <div className="rounded-xl bg-[#F8F9FF] p-4">
                            <p className="text-[10px] text-slate-500">
                                Total withdrawals
                            </p>

                            <p className="num mt-2 break-words text-lg font-bold text-[#000D23]">
                                {money(data.withdrawal)}
                            </p>
                        </div>

                        <div className="rounded-xl bg-[#F8F9FF] p-4">
                            <p className="text-[10px] text-slate-500">
                                Accounts active
                            </p>

                            <p className="num mt-2 text-xl font-bold text-[#000D23]">
                                {data.accounts.filter(
                                    item => item.status === "ACTIVE"
                                ).length}
                            </p>
                        </div>
                    </div>
                </Card>
            </div>

            <RecentTransactions
                transactions={data.recent}
                portal="admin"
            />
        </>
    );
}

function StaffDashboard({
    data,
    name
}: {
    data: Dashboard;
    name: string;
}) {
    const pendingLoans = data.loans
        .filter(item => ["PENDING", "UNDER_REVIEW"].includes(item.name))
        .reduce((sum, item) => sum + item.value, 0);

    const metrics: Metric[] = [
        {
            label: "New customers today",
            value: data.newCustomers,
            helper: "New customer profiles",
            icon: Users,
            tone: "blue"
        },
        {
            label: "Accounts opened today",
            value: data.createdAccounts,
            helper: "Newly created accounts",
            icon: Wallet
        },
        {
            label: "Awaiting verification",
            value: data.verificationPending,
            helper: "Customer profiles",
            icon: ShieldCheck,
            tone: "amber"
        },
        {
            label: "Loans to review",
            value: pendingLoans,
            helper: "Pending loan applications",
            icon: Landmark,
            tone: "blue"
        },
        {
            label: "Pending requests",
            value: data.pendingRequests,
            helper: "Deposit / withdrawal requests",
            icon: ClipboardList,
            tone: "amber"
        },
        {
            label: "Flagged transactions",
            value: data.flaggedCount,
            helper: "Require review",
            icon: Flag,
            tone: data.flaggedCount ? "red" : "green"
        },
    ];

    const workflows = [
        {
            title: "Customer operations",
            description: "Register customers and review profile information.",
            href: "/staff/operations?tab=customers",
            icon: Users,
            tone: "green"
        },
        {
            title: "Create bank account",
            description: "Open a supported account for an eligible customer.",
            href: "/staff/operations?tab=accounts",
            icon: Wallet,
            tone: "blue"
        },
        {
            title: "Transaction review",
            description: "Inspect recorded transfers and transaction status.",
            href: "/staff/operations?tab=transactions",
            icon: ArrowLeftRight,
            tone: "amber"
        },
        {
            title: "Loan assistance",
            description: "Review application details and add internal notes.",
            href: "/staff/operations?tab=loans",
            icon: FileText,
            tone: "red"
        },
    ];

    return (
        <>
            <Heading
                title="Staff operations"
                desc={`Welcome${name ? `, ${name}` : ""}. Review branch workflows and customer service activity.`}
                action={
                    <span className="inline-flex items-center gap-2 rounded-full bg-[#FFF5D9] px-3 py-2 text-[10px] font-bold text-[#006C4E]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#006C4E]" />
                        Demo operations workspace
                    </span>
                }
            />

            <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {metrics.map(item => (
                    <MetricCard
                        key={item.label}
                        {...item}
                    />
                ))}
            </div>

            <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
                <div>
                    <p className="eyebrow">
                        Operational workflows
                    </p>

                    <h2 className="mt-1 text-base font-bold text-[#000D23]">
                        Your daily workbench
                    </h2>
                </div>

                <span className="text-[10px] text-slate-400">
                    Select a workflow to continue
                </span>
            </div>

            <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {workflows.map(item => {
                    const Icon = item.icon;

                    const tones = {
                        green: "bg-[#FFF5D9] text-[#006C4E]",
                        blue: "bg-[#E5EEFF] text-[#365b91]",
                        amber: "bg-amber-50 text-amber-700",
                        red: "bg-red-50 text-red-700"
                    };

                    return (
                        <Link
                            key={item.title}
                            href={item.href}
                            className="group rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_3px_rgba(16,35,63,0.04)] transition hover:-translate-y-0.5 hover:border-[#b8d8ca] hover:shadow-md"
                        >
                            <div className="flex items-center justify-between">
                                <span
                                    className={`flex h-10 w-10 items-center justify-center rounded-lg ${
                                        tones[item.tone as keyof typeof tones]
                                    }`}
                                >
                                    <Icon size={19} />
                                </span>

                                <ArrowRight
                                    size={16}
                                    className="text-slate-400 transition group-hover:translate-x-1 group-hover:text-[#006C4E]"
                                />
                            </div>

                            <h3 className="mt-4 text-sm font-bold text-[#000D23]">
                                {item.title}
                            </h3>

                            <p className="mt-2 text-xs leading-5 text-slate-500">
                                {item.description}
                            </p>
                        </Link>
                    );
                })}
            </div>

            <div className="grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
                <Card className="p-5 sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="text-sm font-bold text-[#000D23]">
                                Operational review queue
                            </h2>

                            <p className="mt-1 text-[10px] text-slate-500">
                                Current workload counts from the system
                            </p>
                        </div>

                        <span className="rounded-full bg-[#EFF4FF] px-3 py-1 text-[10px] font-bold text-[#365b91]">
                            Staff view
                        </span>
                    </div>

                    <div className="mt-4 space-y-3">
                        {[
                            {
                                label: "Customer verification",
                                value: data.verificationPending,
                                href: "/staff/operations?tab=customers",
                                icon: ShieldCheck
                            },
                            {
                                label: "Deposit / withdrawal requests",
                                value: data.pendingRequests,
                                href: "/staff/operations?tab=requests",
                                icon: ClipboardList
                            },
                            {
                                label: "Pending transactions",
                                value: data.pendingTransactions,
                                href: "/staff/operations?tab=transactions",
                                icon: ArrowLeftRight
                            },
                            {
                                label: "Loan applications",
                                value: pendingLoans,
                                href: "/staff/operations?tab=loans",
                                icon: Landmark
                            },
                            {
                                label: "Flagged transactions",
                                value: data.flaggedCount,
                                href: "/staff/operations?tab=transactions",
                                icon: Flag
                            },
                        ].map(item => {
                            const Icon = item.icon;

                            return (
                                <Link
                                    key={item.label}
                                    href={item.href}
                                    className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3 last:border-0 last:pb-0"
                                >
                                    <span className="flex items-center gap-3 text-xs font-semibold text-slate-600">
                                        <Icon
                                            size={16}
                                            className="text-[#006C4E]"
                                        />
                                        {item.label}
                                    </span>

                                    <span className="num rounded-full bg-[#F8F9FF] px-3 py-1 text-xs font-bold text-[#000D23]">
                                        {item.value}
                                    </span>
                                </Link>
                            );
                        })}
                    </div>
                </Card>

                <ChartCard
                    title="Monthly transaction activity"
                    description="Recorded transaction volume over the last six months"
                >
                    <div className="h-[245px]">
                        <ResponsiveContainer
                            width="100%"
                            height="100%"
                        >
                            <BarChart
                                data={data.months}
                                margin={{
                                    top: 8,
                                    right: 0,
                                    left: -20,
                                    bottom: 0
                                }}
                            >
                                <CartesianGrid
                                    vertical={false}
                                    stroke="#E5EEFF"
                                    strokeDasharray="3 4"
                                />

                                <XAxis
                                    dataKey="month"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{
                                        fill: "#94a3b8",
                                        fontSize: 10
                                    }}
                                />

                                <YAxis
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{
                                        fill: "#94a3b8",
                                        fontSize: 9
                                    }}
                                />

                                <Tooltip />

                                <Bar
                                    dataKey="count"
                                    name="Transactions"
                                    fill="#006C4E"
                                    radius={[5, 5, 0, 0]}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </ChartCard>
            </div>

            <RecentTransactions
                transactions={data.recent}
                portal="staff"
            />
        </>
    );
}

export default function DashboardView({
    portal
}: {
    portal: Portal;
}) {
    const {
        data,
        isLoading,
        isError,
        refetch
    } = useDashboardQuery();

    const me = useMeQuery();

    const dispatch = useAppDispatch();

    const selectedAccountId = useAppSelector(
        state => state.accounts.selectedAccountId
    );

    if (!data) {
        return (
            <State
                loading={isLoading}
                error={isError}
                retry={refetch}
            />
        );
    }

    if (portal === "customer") {
        return (
            <CustomerDashboard
                data={data}
                name={me.data?.name ?? ""}
                selectedAccountId={selectedAccountId}
                setSelectedAccountId={value => dispatch(setValue(value))}
            />
        );
    }

    if (portal === "staff") {
        return (
            <StaffDashboard
                data={data}
                name={me.data?.name ?? ""}
            />
        );
    }

    return <AdminDashboard data={data} />;
}