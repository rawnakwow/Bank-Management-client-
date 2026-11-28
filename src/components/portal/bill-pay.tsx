"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import {
    Zap,
    Flame,
    Droplets,
    Wifi,
    Tv2,
    GraduationCap,
    ShieldCheck,
    Landmark,
    CheckCircle2,
    Receipt,
    ChevronRight,
    ArrowLeft,
    AlertCircle,
    CreditCard,
} from "lucide-react";

import { Button }  from "@/components/ui/button";
import { Card }    from "@/components/ui/card";
import { Heading, Field, State, errorText } from "./common";
import { AccountSelect } from "./forms";
import { useDashboardQuery } from "@/features/dashboard/dashboardApi";
import { money } from "@/lib/format";

// =========================================================
// TYPES
// =========================================================

type Biller = {
    id:   string;
    name: string;
    hint: string;
    accountPattern?: string;
};

type Category = {
    id:      string;
    label:   string;
    billers: Biller[];
};

type SuccessResult = {
    reference:     string;
    amount:        string;
    fee:           string;
    totalDeducted: string;
    biller:        string;
    billAccount:   string;
    category:      string;
    createdAt:     string;
};

// =========================================================
// CATEGORY ICON MAP
// =========================================================

const CATEGORY_ICONS: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
    electricity: Zap,
    gas:         Flame,
    water:       Droplets,
    telecom:     Wifi,
    tv:          Tv2,
    education:   GraduationCap,
    insurance:   ShieldCheck,
    govt:        Landmark,
};

const CATEGORY_COLORS: Record<string, string> = {
    electricity: "bg-amber-50 text-amber-600 border-amber-200",
    gas:         "bg-orange-50 text-orange-600 border-orange-200",
    water:       "bg-blue-50 text-blue-600 border-blue-200",
    telecom:     "bg-violet-50 text-violet-600 border-violet-200",
    tv:          "bg-pink-50 text-pink-600 border-pink-200",
    education:   "bg-sky-50 text-sky-600 border-sky-200",
    insurance:   "bg-emerald-50 text-emerald-700 border-emerald-200",
    govt:        "bg-slate-100 text-slate-600 border-slate-200",
};

// =========================================================
// STEP INDICATOR
// =========================================================

function StepBar({ step }: { step: number }) {
    const steps = ["Category", "Biller", "Details", "Confirm"];
    return (
        <div className="mb-8 flex items-center gap-0">
            {steps.map((label, i) => (
                <div key={label} className="flex items-center">
                    <div className="flex flex-col items-center">
                        <div
                            className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition-all ${
                                i < step
                                    ? "bg-[#006C4E] text-white shadow-sm shadow-[#006C4E]/30"
                                    : i === step
                                    ? "bg-[#000D23] text-white shadow-sm"
                                    : "bg-slate-100 text-slate-400"
                            }`}
                        >
                            {i < step ? <CheckCircle2 size={14} /> : i + 1}
                        </div>
                        <span
                            className={`mt-1 text-[10px] font-semibold ${
                                i === step ? "text-[#000D23]" : i < step ? "text-[#006C4E]" : "text-slate-400"
                            }`}
                        >
                            {label}
                        </span>
                    </div>
                    {i < steps.length - 1 && (
                        <div
                            className={`mb-5 h-0.5 w-10 sm:w-16 transition-all ${
                                i < step ? "bg-[#006C4E]" : "bg-slate-200"
                            }`}
                        />
                    )}
                </div>
            ))}
        </div>
    );
}

// =========================================================
// STEP 0 — CATEGORY PICKER
// =========================================================

function CategoryPicker({
    categories,
    onSelect,
}: {
    categories: Category[];
    onSelect: (cat: Category) => void;
}) {
    return (
        <div>
            <p className="mb-5 text-sm font-semibold text-slate-700">
                What type of bill would you like to pay?
            </p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {categories.map((cat) => {
                    const Icon   = CATEGORY_ICONS[cat.id] ?? Receipt;
                    const colors = CATEGORY_COLORS[cat.id] ?? "bg-slate-50 text-slate-600 border-slate-200";
                    return (
                        <button
                            key={cat.id}
                            type="button"
                            onClick={() => onSelect(cat)}
                            className={`group flex flex-col items-center gap-2.5 rounded-2xl border p-5 text-center transition hover:-translate-y-0.5 hover:shadow-md active:scale-95 ${colors}`}
                        >
                            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/70 shadow-sm transition group-hover:scale-110">
                                <Icon size={22} />
                            </span>
                            <span className="text-xs font-bold leading-tight">{cat.label}</span>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}

// =========================================================
// STEP 1 — BILLER PICKER
// =========================================================

function BillerPicker({
    category,
    onSelect,
    onBack,
}: {
    category: Category;
    onSelect: (b: Biller) => void;
    onBack:   () => void;
}) {
    const Icon   = CATEGORY_ICONS[category.id] ?? Receipt;
    const colors = CATEGORY_COLORS[category.id] ?? "bg-slate-50 text-slate-600 border-slate-200";

    return (
        <div>
            <div className={`mb-5 inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-bold ${colors}`}>
                <Icon size={13} />
                {category.label}
            </div>

            <p className="mb-4 text-sm font-semibold text-slate-700">Select a biller</p>

            <div className="space-y-2">
                {category.billers.map((biller) => (
                    <button
                        key={biller.id}
                        type="button"
                        onClick={() => onSelect(biller)}
                        className="group flex w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-5 py-4 text-left transition hover:border-[#006C4E]/40 hover:bg-[#F8F9FF] hover:shadow-sm active:scale-[.99]"
                    >
                        <div>
                            <p className="text-sm font-semibold text-[#000D23]">{biller.name}</p>
                            <p className="mt-0.5 text-[11px] text-slate-500">{biller.hint}</p>
                        </div>
                        <ChevronRight size={17} className="text-slate-400 transition group-hover:text-[#006C4E]" />
                    </button>
                ))}
            </div>

            <button
                type="button"
                onClick={onBack}
                className="mt-5 flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#000D23]"
            >
                <ArrowLeft size={14} />
                Change category
            </button>
        </div>
    );
}

// =========================================================
// STEP 2 — PAYMENT DETAILS FORM
// =========================================================

function PaymentForm({
    category,
    biller,
    accounts,
    onSubmit,
    onBack,
}: {
    category: Category;
    biller:   Biller;
    accounts: ReturnType<typeof useDashboardQuery>["data"] extends { accounts: infer A } ? A : never[];
    onSubmit: (data: { accountId: string; billAccount: string; amount: number; description: string }) => Promise<void>;
    onBack:   () => void;
}) {
    const [accountId,   setAccountId]   = useState("");
    const [billAccount, setBillAccount] = useState("");
    const [amount,      setAmount]      = useState("");
    const [description, setDescription] = useState("");
    const [busy,        setBusy]        = useState(false);

    const fee         = (parseFloat(amount || "0") * 0.005).toFixed(2);
    const total       = (parseFloat(amount || "0") + parseFloat(fee)).toFixed(2);
    const amountValid = parseFloat(amount) > 0 && parseFloat(amount) <= 500000;

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (!accountId)   { toast.error("Please select an account."); return; }
        if (!billAccount) { toast.error("Please enter the bill account / consumer number."); return; }
        if (!amountValid) { toast.error("Enter a valid payment amount (max ৳5,00,000)."); return; }

        setBusy(true);
        try {
            await onSubmit({ accountId, billAccount, amount: parseFloat(amount), description });
        } finally {
            setBusy(false);
        }
    }

    return (
        <form onSubmit={handleSubmit} noValidate>
            {/* BILLER BADGE */}
            <div className="mb-6 flex items-center gap-3 rounded-xl border border-slate-200 bg-[#F8F9FF] p-4">
                <span className={`flex h-9 w-9 items-center justify-center rounded-lg border text-sm ${CATEGORY_COLORS[category.id] ?? ""}`}>
                    {(() => { const Icon = CATEGORY_ICONS[category.id] ?? Receipt; return <Icon size={18} />; })()}
                </span>
                <div>
                    <p className="text-xs text-slate-500">{category.label}</p>
                    <p className="text-sm font-bold text-[#000D23]">{biller.name}</p>
                </div>
            </div>

            <div className="space-y-4">
                <Field label="Pay from account">
                    <AccountSelect
                        accounts={accounts as Parameters<typeof AccountSelect>[0]["accounts"]}
                        value={accountId}
                        onChange={e => setAccountId(e.target.value)}
                        required
                    />
                </Field>

                <Field label={`Bill account / consumer number`}>
                    <div className="relative">
                        <input
                            type="text"
                            placeholder={biller.hint}
                            value={billAccount}
                            onChange={e => setBillAccount(e.target.value)}
                            maxLength={20}
                            required
                            className="pl-4"
                        />
                    </div>
                    <p className="mt-1 text-[11px] text-slate-400">{biller.hint}</p>
                </Field>

                <Field label="Payment amount (৳)">
                    <div className="relative">
                        <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-sm font-semibold text-slate-500">
                            ৳
                        </span>
                        <input
                            type="number"
                            placeholder="0.00"
                            min="1"
                            max="500000"
                            step="0.01"
                            value={amount}
                            onChange={e => setAmount(e.target.value)}
                            required
                            className="pl-8 font-mono"
                        />
                    </div>
                </Field>

                {parseFloat(amount) > 0 && (
                    <div className="rounded-xl border border-dashed border-slate-200 bg-[#F8F9FF] p-4">
                        <div className="space-y-1.5 text-xs">
                            <div className="flex justify-between text-slate-500">
                                <span>Bill amount</span>
                                <span className="font-mono font-semibold text-slate-700">
                                    ৳{parseFloat(amount || "0").toFixed(2)}
                                </span>
                            </div>
                            <div className="flex justify-between text-slate-500">
                                <span>Convenience fee (0.5%)</span>
                                <span className="font-mono font-semibold text-slate-700">৳{fee}</span>
                            </div>
                            <div className="mt-2 flex justify-between border-t border-slate-200 pt-2 font-bold text-[#000D23]">
                                <span>Total deducted</span>
                                <span className="font-mono text-sm text-[#006C4E]">৳{total}</span>
                            </div>
                        </div>
                    </div>
                )}

                <Field label="Note / reference (optional)">
                    <input
                        type="text"
                        placeholder="e.g. July 2026 bill"
                        value={description}
                        maxLength={200}
                        onChange={e => setDescription(e.target.value)}
                    />
                </Field>
            </div>

            <div className="mt-6 flex gap-3">
                <button
                    type="button"
                    onClick={onBack}
                    className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
                >
                    <ArrowLeft size={13} />
                    Back
                </button>

                <Button
                    type="submit"
                    disabled={busy || !accountId || !billAccount || !amountValid}
                    className="flex-1 h-11 rounded-xl bg-[#006C4E] text-sm font-bold text-white hover:bg-[#00513A]"
                >
                    {busy ? "Processing…" : "Review & pay"}
                </Button>
            </div>
        </form>
    );
}

// =========================================================
// STEP 3 — CONFIRM SCREEN
// =========================================================

function ConfirmScreen({
    category,
    biller,
    billAccount,
    amount,
    description,
    accountLabel,
    onConfirm,
    onBack,
    busy,
}: {
    category:     Category;
    biller:       Biller;
    billAccount:  string;
    amount:       number;
    description:  string;
    accountLabel: string;
    onConfirm:    () => void;
    onBack:       () => void;
    busy:         boolean;
}) {
    const fee   = (amount * 0.005).toFixed(2);
    const total = (amount + parseFloat(fee)).toFixed(2);

    return (
        <div>
            <div className="mb-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800 flex gap-2.5">
                <AlertCircle size={15} className="mt-0.5 shrink-0" />
                <span>
                    Please review the details carefully. Bill payments <strong>cannot be reversed</strong> once confirmed.
                </span>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
                <div className={`flex items-center gap-3 border-b border-slate-100 p-5 ${CATEGORY_COLORS[category.id] ?? ""} bg-opacity-30`}>
                    {(() => { const Icon = CATEGORY_ICONS[category.id] ?? Receipt; return <Icon size={18} />; })()}
                    <div>
                        <p className="text-xs font-semibold opacity-70">{category.label}</p>
                        <p className="text-sm font-bold">{biller.name}</p>
                    </div>
                </div>

                <div className="divide-y divide-slate-100 text-sm">
                    {[
                        ["Pay from",         accountLabel],
                        ["Bill account",     billAccount],
                        ["Bill amount",      `৳${amount.toFixed(2)}`],
                        ["Convenience fee",  `৳${fee}`],
                        ["Total deducted",   `৳${total}`],
                        ...(description ? [["Note", description] as [string, string]] : []),
                    ].map(([label, value]) => (
                        <div key={label} className="flex items-center justify-between gap-4 px-5 py-3.5">
                            <span className="text-xs text-slate-500">{label}</span>
                            <span className={`font-mono text-xs font-semibold ${label === "Total deducted" ? "text-[#006C4E] text-sm" : "text-[#000D23]"}`}>
                                {value}
                            </span>
                        </div>
                    ))}
                </div>
            </div>

            <div className="mt-5 flex gap-3">
                <button
                    type="button"
                    onClick={onBack}
                    disabled={busy}
                    className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                >
                    <ArrowLeft size={13} />
                    Edit
                </button>
                <Button
                    type="button"
                    onClick={onConfirm}
                    disabled={busy}
                    className="flex-1 h-11 rounded-xl bg-[#006C4E] text-sm font-bold text-white hover:bg-[#00513A]"
                >
                    <CreditCard size={16} />
                    {busy ? "Processing payment…" : "Confirm payment"}
                </Button>
            </div>
        </div>
    );
}

// =========================================================
// STEP 4 — SUCCESS SCREEN
// =========================================================

function SuccessScreen({
    result,
    onPayAnother,
}: {
    result:       SuccessResult;
    onPayAnother: () => void;
}) {
    return (
        <div className="flex flex-col items-center py-6 text-center">
            <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-[#DFF7EC] shadow-lg shadow-[#006C4E]/10">
                <CheckCircle2 size={40} className="text-[#006C4E]" />
            </div>

            <h2 className="text-2xl font-bold text-[#000D23]">Payment Successful!</h2>
            <p className="mt-2 text-sm text-slate-500">
                Your {result.biller} bill has been paid.
            </p>

            <div className="mt-6 w-full max-w-sm rounded-2xl border border-slate-200 bg-[#F8F9FF] overflow-hidden text-left">
                <div className="border-b border-slate-200 bg-[#006C4E]/5 px-5 py-3">
                    <p className="text-[10px] font-bold tracking-widest text-[#006C4E] uppercase">Payment receipt</p>
                </div>
                <div className="divide-y divide-slate-100 text-xs">
                    {[
                        ["Reference",    result.reference],
                        ["Biller",       result.biller],
                        ["Bill account", result.billAccount],
                        ["Category",     result.category],
                        ["Amount paid",  `৳${result.amount}`],
                        ["Fee",          `৳${result.fee}`],
                        ["Total charged",`৳${result.totalDeducted}`],
                        ["Date",         new Date(result.createdAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })],
                    ].map(([label, value]) => (
                        <div key={label} className="flex justify-between gap-4 px-5 py-3">
                            <span className="text-slate-500">{label}</span>
                            <span className="font-mono font-semibold text-[#000D23] text-right">{value}</span>
                        </div>
                    ))}
                </div>
            </div>

            <button
                type="button"
                onClick={onPayAnother}
                className="mt-6 inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-[#006C4E] transition hover:bg-[#F8F9FF]"
            >
                <Receipt size={15} />
                Pay another bill
            </button>
        </div>
    );
}

// =========================================================
// RECENT BILL PAYMENTS — sidebar list
// =========================================================

function RecentBills() {
    const examples = [
        { biller: "DESCO",          cat: "electricity", amount: "৳1,250",  date: "Nov 25" },
        { biller: "Grameenphone",   cat: "telecom",     amount: "৳699",    date: "Nov 20" },
        { biller: "Titas Gas",      cat: "gas",         amount: "৳450",    date: "Nov 15" },
        { biller: "BRAC University",cat: "education",   amount: "৳12,000", date: "Oct 30" },
    ];

    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="mb-4 text-xs font-bold uppercase tracking-widest text-slate-400">Recent payments</p>
            <div className="space-y-3">
                {examples.map((item) => {
                    const Icon   = CATEGORY_ICONS[item.cat] ?? Receipt;
                    const colors = CATEGORY_COLORS[item.cat] ?? "";
                    return (
                        <div
                            key={item.biller + item.date}
                            className="flex items-center gap-3"
                        >
                            <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border text-xs ${colors}`}>
                                <Icon size={15} />
                            </span>
                            <div className="min-w-0 flex-1">
                                <p className="truncate text-xs font-semibold text-[#000D23]">{item.biller}</p>
                                <p className="text-[10px] text-slate-400">{item.date}</p>
                            </div>
                            <span className="font-mono text-xs font-bold text-slate-600">{item.amount}</span>
                        </div>
                    );
                })}
            </div>
            <p className="mt-4 text-[10px] text-slate-400">* Example data — connect to real bill history API.</p>
        </div>
    );
}

// =========================================================
// QUICK TIPS
// =========================================================

function QuickTips() {
    return (
        <div className="rounded-2xl border border-[#006C4E]/20 bg-[#DFF7EC]/30 p-5">
            <p className="mb-3 text-xs font-bold text-[#006C4E]">💡 Quick tips</p>
            <ul className="space-y-2 text-[11px] text-slate-600">
                <li className="flex gap-2"><span className="mt-0.5 text-[#006C4E]">•</span>Your consumer / account number is printed on your bill.</li>
                <li className="flex gap-2"><span className="mt-0.5 text-[#006C4E]">•</span>A 0.5% convenience fee applies to all bill payments.</li>
                <li className="flex gap-2"><span className="mt-0.5 text-[#006C4E]">•</span>Processing is instant — your biller receives the payment within 24 hours.</li>
                <li className="flex gap-2"><span className="mt-0.5 text-[#006C4E]">•</span>Keep your payment reference for disputes.</li>
            </ul>
        </div>
    );
}

// =========================================================
// MAIN BILL PAY PAGE
// =========================================================

export default function BillPayPage() {
    const q = useDashboardQuery();

    const [categories, setCategories] = useState<Category[]>([]);
    const [catLoading, setCatLoading] = useState(true);

    const [step,         setStep]        = useState(0);
    const [category,     setCategory]    = useState<Category | null>(null);
    const [biller,       setBiller]      = useState<Biller | null>(null);
    const [formData,     setFormData]    = useState<{
        accountId:   string;
        billAccount: string;
        amount:      number;
        description: string;
    } | null>(null);
    const [confirmBusy,  setConfirmBusy] = useState(false);
    const [result,       setResult]      = useState<SuccessResult | null>(null);

    // Load catalogue
    useEffect(() => {
        fetch("/api/bill-pay")
            .then(r => r.json())
            .then(data => { setCategories(data.categories ?? []); })
            .catch(() => { toast.error("Failed to load bill catalogue."); })
            .finally(() => setCatLoading(false));
    }, []);

    function reset() {
        setStep(0);
        setCategory(null);
        setBiller(null);
        setFormData(null);
        setResult(null);
    }

    async function handleFormSubmit(data: {
        accountId:   string;
        billAccount: string;
        amount:      number;
        description: string;
    }) {
        setFormData(data);
        setStep(3);
    }

    async function handleConfirm() {
        if (!formData || !category || !biller) return;
        setConfirmBusy(true);

        try {
            const response = await fetch("/api/bill-pay", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    accountId:   formData.accountId,
                    categoryId:  category.id,
                    billerId:    biller.id,
                    billAccount: formData.billAccount,
                    amount:      formData.amount,
                    description: formData.description,
                }),
            });

            const data = await response.json().catch(() => null);

            if (!response.ok) {
                throw new Error(data?.error || "Payment failed. Please try again.");
            }

            setResult(data);
            setStep(4);
            toast.success("Bill payment successful!");

        } catch (error) {
            toast.error(errorText(error));
        } finally {
            setConfirmBusy(false);
        }
    }

    // Get account label for confirm screen
    const selectedAccount = q.data?.accounts?.find(a => a.id === formData?.accountId);
    const accountLabel    = selectedAccount
        ? `${selectedAccount.type} ••${selectedAccount.number.slice(-4)} — ${money(selectedAccount.balance)}`
        : formData?.accountId ?? "";

    // Loading state
    if (catLoading || q.isLoading) {
        return <State loading />;
    }

    if (q.isError) {
        return <State error retry={q.refetch} />;
    }

    const accounts = q.data?.accounts ?? [];

    return (
        <>
            <Heading
                title="Bill Payments"
                desc="Pay electricity, gas, water, telecom, education, insurance, and government bills instantly."
            />

            {step === 4 && result ? (
                <SuccessScreen result={result} onPayAnother={reset} />
            ) : (
                <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
                    {/* MAIN CARD */}
                    <Card>
                        {step < 4 && <StepBar step={step} />}

                        {step === 0 && (
                            <CategoryPicker
                                categories={categories}
                                onSelect={cat => { setCategory(cat); setStep(1); }}
                            />
                        )}

                        {step === 1 && category && (
                            <BillerPicker
                                category={category}
                                onSelect={b => { setBiller(b); setStep(2); }}
                                onBack={() => { setCategory(null); setStep(0); }}
                            />
                        )}

                        {step === 2 && category && biller && (
                            <PaymentForm
                                category={category}
                                biller={biller}
                                accounts={accounts as Parameters<typeof PaymentForm>[0]["accounts"]}
                                onSubmit={handleFormSubmit}
                                onBack={() => setStep(1)}
                            />
                        )}

                        {step === 3 && category && biller && formData && (
                            <ConfirmScreen
                                category={category}
                                biller={biller}
                                billAccount={formData.billAccount}
                                amount={formData.amount}
                                description={formData.description}
                                accountLabel={accountLabel}
                                onConfirm={handleConfirm}
                                onBack={() => setStep(2)}
                                busy={confirmBusy}
                            />
                        )}
                    </Card>

                    {/* SIDEBAR */}
                    <div className="space-y-5">
                        <RecentBills />
                        <QuickTips />
                    </div>
                </div>
            )}
        </>
    );
}
