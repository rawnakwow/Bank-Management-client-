"use client";

import { useState, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { toast } from "sonner";

import {
    ArrowLeftRight,
    CheckCircle2,
    ShieldCheck,
    Download,
    ArrowRight,
    LockKeyhole,
    Wallet,
    Landmark,
    FileText
} from "lucide-react";

import {
    useDashboardQuery,
    useOperationMutation
} from "@/features/dashboard/dashboardApi";

import { useGetCustomersQuery } from "@/features/customers/customersApi";

import {
    useAppSelector,
    useAppDispatch
} from "@/redux/hooks";

import { baseApi } from "@/redux/base-api";
import { privateRequest } from "@/lib/private-request";

import { transferSchema } from "@/schemas/banking";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

import {
    Field,
    Heading,
    State,
    Detail,
    Modal,
    errorText,
    Status
} from "./common";

import {
    money,
    date
} from "@/lib/format";

import { receipt } from "@/lib/pdf";

import type {
    Transaction,
    Account
} from "@/types/bank";


/* =========================================
   ACCOUNT SELECT
========================================= */

export function AccountSelect({
    accounts,
    ...props
}: {
    accounts: Account[];
} & React.ComponentProps<"select">) {
    return (
        <select {...props}>
            <option value="">
                Select account
            </option>

            {accounts.map(x => (
                <option
                    key={x.id}
                    value={x.id}
                >
                    {x.type} ••{x.number.slice(-4)} — {money(x.balance)}
                </option>
            ))}
        </select>
    );
}


/* =========================================
   TRANSFER PAGE
========================================= */

export function TransferPage() {
    const {
        data,
        isLoading,
        isError,
        refetch
    } = useDashboardQuery();

    const current = useAppSelector(
        state => state.accounts.selectedAccountId
    );

    const [mode, setMode] = useState("bank");
    const [step, setStep] = useState(0);

    const [result, setResult] =
        useState<Transaction | null>(null);

    const dispatch = useAppDispatch();

    const [busy, setBusy] = useState(false);

    const submitting = useRef(false);
    const key = useRef("");

    const [confirmed, setConfirmed] = useState(false);

    const {
        register,
        watch,
        setValue,
        trigger,
        getValues,
        reset,
        formState: {
            errors
        },
    } = useForm<
        z.input<typeof transferSchema>,
        unknown,
        z.output<typeof transferSchema>
    >({
        resolver: zodResolver(transferSchema),

        defaultValues: {
            sourceAccountId: current,
            recipientNumber: "",
            amount: "",
            description: "",
            pin: "",
            key: "",
        },
    });

    const values = watch();

    const account = data?.accounts.find(
        item => item.id === values.sourceAccountId
    );

    const amount = values.amount || "0";

    const maxAmount = Math.max(
        0,
        Math.min(
            Number(account?.balance ?? 0),
            Number(account?.singleLimit ?? 0)
        )
    );


    /* REVIEW TRANSFER */

    async function reviewDetails() {
        const valid = await trigger([
            "sourceAccountId",
            "recipientNumber",
            "amount",
            "description"
        ]);

        if (!valid) return;

        key.current = crypto.randomUUID();

        setValue("key", key.current);

        setStep(1);
    }


    /* SUBMIT TRANSFER */

    async function submitTransfer() {
        if (submitting.current) return;

        const valid = await trigger([
            "pin",
            "key"
        ]);

        if (!valid) return;

        submitting.current = true;
        setBusy(true);
        setConfirmed(true);

        try {
            const transaction =
                await privateRequest<Transaction>(
                    "/transactions/transfer",
                    {
                        ...getValues(),
                        key: key.current,
                    }
                );

            dispatch(
                baseApi.util.invalidateTags([
                    "Accounts",
                    "Transactions",
                    "Dashboard"
                ])
            );

            setResult(transaction);

            setValue("pin", "");

            setStep(3);

            toast.success("Transfer completed");

        } catch (error) {
            toast.error(errorText(error));

        } finally {
            setBusy(false);
            submitting.current = false;
        }
    }


    if (!data) {
        return (
            <State
                loading={isLoading}
                error={isError}
                retry={refetch}
            />
        );
    }

    const steps = [
        "Details",
        "Review",
        "PIN verification",
        "Receipt"
    ];


    /* =========================================
       TRANSFER RECEIPT
    ========================================= */

    if (step === 3 && result) {
        return (
            <>
                <Heading
                    title="Transfer receipt"
                    desc="Your simulated transfer has been recorded successfully."
                />

                <Card className="mx-auto max-w-2xl overflow-hidden p-0">

                    <div className="bg-[#DFF7EC] px-6 py-8 text-center sm:px-10">

                        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#97f5cc] text-[#006C4E]">
                            <CheckCircle2 size={30} />
                        </span>

                        <p className="mt-4 text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#006C4E]">
                            Transfer completed
                        </p>

                        <h2 className="mt-2 font-display text-2xl font-bold text-[#000D23]">
                            Transfer successful
                        </h2>

                        <p className="num mt-3 text-3xl font-extrabold tracking-tight text-[#006C4E]">
                            {money(result.amount)}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                            NexaBank demo transaction
                        </p>

                    </div>

                    <div className="p-6 sm:p-8">

                        <Detail
                            items={[
                                [
                                    "Transaction reference",
                                    result.reference
                                ],
                                [
                                    "Status",
                                    <Status
                                        key="status"
                                        value={result.status}
                                    />
                                ],
                                [
                                    "Transfer amount",
                                    money(result.amount)
                                ],
                                [
                                    "Transaction fee",
                                    money(result.fee)
                                ],
                                [
                                    "Recipient account",
                                    values.recipientNumber
                                ],
                                [
                                    "Purpose",
                                    values.description || "—"
                                ],
                                [
                                    "Recorded at",
                                    date(result.createdAt)
                                ],
                            ]}
                        />

                        <div className="mt-6 grid gap-3 sm:grid-cols-2">

                            <Button
                                onClick={() => receipt(result)}
                                className="h-12 bg-[#006C4E] text-white hover:bg-[#00513A]"
                            >
                                <Download size={17} />
                                Download receipt
                            </Button>

                            <Button
                                variant="outline"
                                className="h-12"
                                onClick={() => {
                                    reset({
                                        sourceAccountId: current,
                                        recipientNumber: "",
                                        amount: "",
                                        description: "",
                                        pin: "",
                                        key: ""
                                    });

                                    setStep(0);
                                    setResult(null);
                                    setConfirmed(false);
                                }}
                            >
                                Make another transfer
                            </Button>

                        </div>
                    </div>
                </Card>
            </>
        );
    }


    /* =========================================
       TRANSFER FORM
    ========================================= */

    return (
        <>
            <Heading
                title="Transfer money"
                desc="Send funds between eligible NexaBank accounts. Review the details carefully before confirming."
                action={
                    <span className="inline-flex items-center gap-2 rounded-full bg-[#DFF7EC] px-3 py-2 text-[10px] font-bold text-[#006C4E]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#006C4E]" />
                        Simulated internal transfer
                    </span>
                }
            />

            {/* STEP INDICATOR */}

            <div className="mb-6 grid grid-cols-2 gap-2 rounded-xl border border-slate-200 bg-white p-3 sm:grid-cols-4">

                {steps.map((label, index) => {
                    const complete = step > index;
                    const active = step === index;

                    return (
                        <div
                            key={label}
                            className={`flex items-center gap-2 rounded-lg px-2 py-2.5 sm:px-3 ${
                                active ? "bg-[#DFF7EC]" : ""
                            }`}
                        >
                            <span
                                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                                    complete
                                        ? "bg-[#006C4E] text-white"
                                        : active
                                            ? "bg-[#000D23] text-white"
                                            : "bg-[#EFF4FF] text-slate-500"
                                }`}
                            >
                                {complete
                                    ? <CheckCircle2 size={14} />
                                    : index + 1}
                            </span>

                            <span
                                className={`text-[10px] font-bold sm:text-xs ${
                                    active
                                        ? "text-[#006C4E]"
                                        : complete
                                            ? "text-[#000D23]"
                                            : "text-slate-400"
                                }`}
                            >
                                {label}
                            </span>
                        </div>
                    );
                })}

            </div>


            <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.45fr)_minmax(300px,0.8fr)]">

                {/* LEFT FORM */}

                <Card className="p-5 sm:p-7">

                    <div className="mb-6 flex flex-wrap items-start justify-between gap-3">

                        <div>
                            <p className="eyebrow">
                                {step === 0
                                    ? "Transfer details"
                                    : step === 1
                                        ? "Review information"
                                        : "Security verification"}
                            </p>

                            <h2 className="mt-2 font-display text-xl font-bold text-[#000D23]">
                                {step === 0
                                    ? "Where would you like to send money?"
                                    : step === 1
                                        ? "Review your transfer"
                                        : "Confirm with your transaction PIN"}
                            </h2>
                        </div>

                        <span className="rounded-full bg-[#EFF4FF] px-3 py-1.5 text-[10px] font-bold text-slate-500">
                            Step {step + 1} of 4
                        </span>

                    </div>


                    {/* STEP 1: DETAILS */}

                    {step === 0 && (
                        <div className="space-y-5">

                            <div>
                                <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
                                    Transfer destination
                                </p>

                                <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#F8F9FF] p-1.5">

                                    <button
                                        type="button"
                                        onClick={() => {
                                            setMode("bank");
                                            setValue("recipientNumber", "");
                                        }}
                                        className={`flex min-h-10 items-center justify-center gap-2 rounded-lg px-3 text-xs font-bold ${
                                            mode === "bank"
                                                ? "bg-white text-[#006C4E] shadow-sm"
                                                : "text-slate-500 hover:text-[#000D23]"
                                        }`}
                                    >
                                        <Landmark size={15} />
                                        Within NexaBank
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => {
                                            setMode("own");
                                            setValue("recipientNumber", "");
                                        }}
                                        className={`flex min-h-10 items-center justify-center gap-2 rounded-lg px-3 text-xs font-bold ${
                                            mode === "own"
                                                ? "bg-white text-[#006C4E] shadow-sm"
                                                : "text-slate-500 hover:text-[#000D23]"
                                        }`}
                                    >
                                        <Wallet size={15} />
                                        Own accounts
                                    </button>

                                </div>
                            </div>


                            <div className="rounded-xl border border-slate-200 p-4">

                                <div className="mb-3 flex items-center justify-between gap-3">
                                    <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
                                        Debit source account
                                    </p>

                                    <span className="rounded-full bg-[#FFF5D9] px-2.5 py-1 text-[10px] font-bold text-[#006C4E]">
                                        Your account
                                    </span>
                                </div>

                                <Field
                                    label="From account"
                                    error={errors.sourceAccountId?.message}
                                >
                                    <AccountSelect
                                        accounts={data.accounts}
                                        {...register("sourceAccountId")}
                                    />
                                </Field>

                                {account && (
                                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                                        <span className="text-slate-500">
                                            Available balance
                                        </span>

                                        <strong className="num text-[#000D23]">
                                            {money(account.balance)}
                                        </strong>
                                    </div>
                                )}

                            </div>


                            <div>
                                <div className="mb-2 flex items-center justify-between gap-3">
                                    <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
                                        Beneficiary details
                                    </p>

                                    <span className="text-[10px] text-slate-400">
                                        Account number
                                    </span>
                                </div>

                                <Field
                                    label={
                                        mode === "own"
                                            ? "Select another linked account"
                                            : "Recipient account number"
                                    }
                                    error={errors.recipientNumber?.message}
                                >
                                    {mode === "own" ? (
                                        <select {...register("recipientNumber")}>
                                            <option value="">
                                                Choose another account
                                            </option>

                                            {data.accounts
                                                .filter(
                                                    item =>
                                                        item.id !== values.sourceAccountId
                                                )
                                                .map(item => (
                                                    <option
                                                        key={item.id}
                                                        value={item.number}
                                                    >
                                                        {item.type} ••{item.number.slice(-4)}
                                                    </option>
                                                ))}
                                        </select>
                                    ) : (
                                        <input
                                            inputMode="numeric"
                                            maxLength={10}
                                            placeholder="Enter recipient account number"
                                            {...register("recipientNumber")}
                                        />
                                    )}
                                </Field>
                            </div>


                            <div>
                                <div className="mb-2 flex items-center justify-between gap-3">
                                    <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
                                        Transfer amount
                                    </p>

                                    <span className="text-[10px] text-slate-400">
                                        BDT
                                    </span>
                                </div>

                                <div className="flex min-h-[62px] items-center gap-3 rounded-xl border border-slate-200 bg-[#F8F9FF] px-4 focus-within:border-[#006C4E] focus-within:ring-2 focus-within:ring-[#006C4E]/10">

                                    <span className="text-xl font-bold text-[#006C4E]">
                                        ৳
                                    </span>

                                    <input
                                        aria-label="Transfer amount"
                                        className="min-h-[60px] border-0 bg-transparent px-0 text-2xl font-bold tracking-tight shadow-none focus:border-0 focus:ring-0"
                                        inputMode="decimal"
                                        placeholder="0.00"
                                        {...register("amount")}
                                    />

                                </div>

                                {errors.amount?.message && (
                                    <p className="mt-1.5 text-xs text-red-700">
                                        {errors.amount.message}
                                    </p>
                                )}

                                <div className="mt-2 grid grid-cols-4 gap-2">

                                    {["5000", "10000", "25000"].map(value => (
                                        <button
                                            key={value}
                                            type="button"
                                            onClick={() =>
                                                setValue(
                                                    "amount",
                                                    value,
                                                    {
                                                        shouldValidate: true,
                                                        shouldDirty: true
                                                    }
                                                )
                                            }
                                            className="rounded-lg bg-[#EFF4FF] px-2 py-2 text-[10px] font-bold text-[#365b91] hover:bg-[#E5EEFF]"
                                        >
                                            +৳{Number(value).toLocaleString("en-US")}
                                        </button>
                                    ))}

                                    <button
                                        type="button"
                                        onClick={() =>
                                            setValue(
                                                "amount",
                                                maxAmount
                                                    ? maxAmount.toFixed(2)
                                                    : "",
                                                {
                                                    shouldValidate: true,
                                                    shouldDirty: true
                                                }
                                            )
                                        }
                                        className="rounded-lg bg-[#DFF7EC] px-2 py-2 text-[10px] font-bold text-[#006C4E] hover:bg-[#FFF5D9]"
                                    >
                                        Max limit
                                    </button>

                                </div>

                                {account && (
                                    <p className="mt-2 text-[10px] text-slate-400">
                                        Maximum based on current balance and single-transfer limit:{" "}
                                        {money(String(maxAmount))}
                                    </p>
                                )}
                            </div>


                            <Field label="Purpose / narrative (optional)">
                                <textarea
                                    placeholder="Add a short note about this transfer"
                                    {...register("description")}
                                />
                            </Field>


                            <div className="flex items-start gap-2 rounded-lg bg-[#EFF4FF] p-3 text-[11px] leading-5 text-slate-600">
                                <ShieldCheck
                                    size={16}
                                    className="mt-0.5 shrink-0 text-[#006C4E]"
                                />

                                Transfers are simulated within this NexaBank project. Check the recipient account number and amount before proceeding.
                            </div>


                            <Button
                                className="h-12 w-full bg-[#006C4E] text-sm font-bold text-white hover:bg-[#00513A]"
                                onClick={reviewDetails}
                            >
                                Review transfer
                                <ArrowRight size={17} />
                            </Button>

                        </div>
                    )}


                    {/* STEP 2: REVIEW */}

                    {step === 1 && (
                        <div>

                            <Detail
                                items={[
                                    [
                                        "Source account",
                                        account
                                            ? `${account.type} ••${account.number.slice(-4)}`
                                            : "—"
                                    ],
                                    [
                                        "Recipient account",
                                        values.recipientNumber
                                    ],
                                    [
                                        "Transfer amount",
                                        money(amount)
                                    ],
                                    [
                                        "Transaction fee",
                                        money("0")
                                    ],
                                    [
                                        "Total debit",
                                        money(amount)
                                    ],
                                    [
                                        "Purpose",
                                        values.description || "—"
                                    ],
                                ]}
                            />

                            <div className="my-5 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-900">
                                <ShieldCheck
                                    size={18}
                                    className="mt-0.5 shrink-0"
                                />

                                <p>
                                    Confirm that the source and recipient details are correct. The server checks account status, balance, limits and PIN before recording the transfer.
                                </p>
                            </div>

                            <div className="flex flex-wrap gap-3">

                                <Button
                                    variant="outline"
                                    className="h-11"
                                    onClick={() => setStep(0)}
                                >
                                    Edit details
                                </Button>

                                <Button
                                    className="h-11 bg-[#006C4E] text-white hover:bg-[#00513A]"
                                    onClick={() => setStep(2)}
                                >
                                    Continue to PIN verification
                                    <ArrowRight size={16} />
                                </Button>

                            </div>
                        </div>
                    )}


                    {/* STEP 3: PIN VERIFICATION */}

                    {step === 2 && (
                        <div className="space-y-5">

                            <div className="rounded-xl bg-[#EFF4FF] p-4 text-center">

                                <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#000D23]">
                                    <LockKeyhole size={20} />
                                </span>

                                <p className="mt-3 text-sm font-bold text-[#000D23]">
                                    Transaction PIN verification
                                </p>

                                <p className="mt-1 text-xs leading-5 text-slate-500">
                                    Enter the 4-digit PIN associated with your demo account to authorize this transfer.
                                </p>

                            </div>

                            <Field
                                label="4-digit transaction PIN"
                                error={errors.pin?.message}
                            >
                                <input
                                    type="password"
                                    inputMode="numeric"
                                    maxLength={4}
                                    autoComplete="off"
                                    placeholder="••••"
                                    className="text-center text-xl font-bold tracking-[0.5em]"
                                    {...register("pin")}
                                />
                            </Field>

                            {confirmed && (
                                <p className="rounded-lg bg-amber-50 p-3 text-[11px] leading-5 text-amber-800">
                                    If the previous attempt timed out, retrying uses the same transfer reference key to help prevent duplicate submission.
                                </p>
                            )}

                            <Button
                                className="h-12 w-full bg-[#000D23] text-sm font-bold text-white hover:bg-[#000D23]"
                                disabled={busy}
                                onClick={submitTransfer}
                            >
                                {busy
                                    ? "Processing transfer…"
                                    : "Confirm & authorize transfer"}

                                <ShieldCheck size={17} />
                            </Button>

                            <Button
                                variant="outline"
                                className="w-full"
                                disabled={busy || confirmed}
                                onClick={() => setStep(1)}
                            >
                                Back to review
                            </Button>

                        </div>
                    )}

                </Card>


                {/* RIGHT SIDEBAR */}

                <div className="grid gap-5">

                    <Card className="p-5 sm:p-6">

                        <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">

                            <div className="flex items-center gap-2">
                                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EFF4FF] text-[#000D23]">
                                    <FileText size={18} />
                                </span>

                                <h2 className="text-sm font-bold text-[#000D23]">
                                    Transfer summary
                                </h2>
                            </div>

                            <span className="rounded-full bg-[#FFF5D9] px-2.5 py-1 text-[9px] font-bold text-[#006C4E]">
                                Live preview
                            </span>

                        </div>

                        <div className="py-5">
                            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
                                Total debit amount
                            </p>

                            <p className="num mt-2 text-3xl font-extrabold tracking-tight text-[#000D23]">
                                {money(amount)}
                            </p>
                        </div>

                        <Detail
                            items={[
                                [
                                    "Source account",
                                    account
                                        ? `•••• ${account.number.slice(-4)}`
                                        : "Not selected"
                                ],
                                [
                                    "Available balance",
                                    money(account?.balance ?? "0")
                                ],
                                [
                                    "Single transfer limit",
                                    money(account?.singleLimit ?? "0")
                                ],
                                [
                                    "Transfer fee",
                                    money("0")
                                ],
                                [
                                    "Transfer destination",
                                    mode === "own"
                                        ? "Own account"
                                        : "Within NexaBank"
                                ],
                            ]}
                        />

                        <div className="mt-5 flex items-start gap-3 rounded-xl bg-[#DFF7EC] p-4 text-[11px] leading-5 text-[#006C4E]">
                            <ShieldCheck
                                size={18}
                                className="mt-0.5 shrink-0"
                            />

                            <p>
                                Protected by server-side account checks, transaction limits and PIN verification.
                            </p>
                        </div>

                    </Card>


                    <Card className="p-5">

                        <div className="flex items-center gap-3">
                            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EFF4FF] text-[#000D23]">
                                <Wallet size={19} />
                            </span>

                            <div>
                                <h3 className="text-xs font-bold text-[#000D23]">
                                    Your transfer checklist
                                </h3>

                                <p className="mt-1 text-[10px] text-slate-500">
                                    Before you confirm
                                </p>
                            </div>
                        </div>

                        <ul className="mt-4 space-y-3 text-[11px] text-slate-600">

                            <li className="flex items-center gap-2">
                                <CheckCircle2 size={14} className="text-[#006C4E]" />
                                Choose an active source account
                            </li>

                            <li className="flex items-center gap-2">
                                <CheckCircle2 size={14} className="text-[#006C4E]" />
                                Verify the recipient account number
                            </li>

                            <li className="flex items-center gap-2">
                                <CheckCircle2 size={14} className="text-[#006C4E]" />
                                Stay within the available balance and limit
                            </li>

                            <li className="flex items-center gap-2">
                                <CheckCircle2 size={14} className="text-[#006C4E]" />
                                Confirm using your transaction PIN
                            </li>

                        </ul>

                    </Card>

                </div>
            </div>
        </>
    );
}


/* =========================================
   DEPOSIT / WITHDRAWAL REQUEST FORM
========================================= */

export function RequestForm({
    type
}: {
    type: "DEPOSIT" | "WITHDRAWAL";
}) {
    const query = useDashboardQuery();

    const [operation, { isLoading }] =
        useOperationMutation();

    const [account, setAccount] = useState("");
    const [amount, setAmount] = useState("");
    const [description, setDescription] = useState("");
    const [review, setReview] = useState(false);

    const label =
        type === "DEPOSIT"
            ? "Deposit"
            : "Withdrawal";

    return (
        <>
            <Heading
                title={`${label} request`}
                desc="Submit a simulated banking request for administrator approval."
            />

            {!query.data ? (
                <State
                    loading={query.isLoading}
                    error={query.isError}
                    retry={query.refetch}
                />
            ) : (
                <Card className="max-w-2xl">

                    <form
                        className="space-y-5"
                        onSubmit={e => {
                            e.preventDefault();
                            setReview(true);
                        }}
                    >

                        <Field label="Account">
                            <AccountSelect
                                accounts={query.data.accounts}
                                value={account}
                                onChange={e => setAccount(e.target.value)}
                                required
                            />
                        </Field>

                        <Field label="Amount (BDT)">
                            <input
                                required
                                inputMode="decimal"
                                value={amount}
                                onChange={e => setAmount(e.target.value)}
                                pattern="[0-9]+([.][0-9]{1,2})?"
                            />
                        </Field>

                        <Field label="Description">
                            <textarea
                                value={description}
                                onChange={e => setDescription(e.target.value)}
                            />
                        </Field>

                        <p className="rounded-lg bg-slate-50 p-3 text-sm text-slate-600">
                            The balance changes only after approval. Pending requests do not reserve funds.
                        </p>

                        <Button>
                            Review request
                        </Button>

                    </form>

                </Card>
            )}

            {review && (
                <Modal
                    title={`Confirm ${label.toLowerCase()}`}
                    close={() => {
                        if (!isLoading) {
                            setReview(false);
                        }
                    }}
                >
                    <p className="mb-5">
                        Submit a {label.toLowerCase()} request for{" "}
                        <strong>{money(amount)}</strong>?
                    </p>

                    <Button
                        disabled={isLoading}
                        onClick={async () => {
                            try {
                                await operation({
                                    url: "/requests",
                                    body: {
                                        type,
                                        accountId: account,
                                        amount,
                                        description
                                    }
                                }).unwrap();

                                toast.success(
                                    "Request submitted · Pending approval"
                                );

                                setAmount("");
                                setDescription("");
                                setReview(false);

                            } catch (e) {
                                toast.error(errorText(e));
                            }
                        }}
                    >
                        {isLoading
                            ? "Submitting…"
                            : "Confirm request"}
                    </Button>

                </Modal>
            )}
        </>
    );
}


/* =========================================
   CUSTOMER REGISTRATION FORM
========================================= */

export function CustomerForm({
    close
}: {
    close: () => void;
}) {
    const dispatch = useAppDispatch();

    const [isLoading, setLoading] = useState(false);

    return (
        <form
            className="space-y-4"
            onSubmit={async e => {
                e.preventDefault();

                const body = Object.fromEntries(
                    new FormData(e.currentTarget)
                );

                setLoading(true);

                try {
                    await privateRequest("/customers", body);

                    dispatch(
                        baseApi.util.invalidateTags([
                            "Customers",
                            "Dashboard"
                        ])
                    );

                    toast.success("Customer registered");

                    close();

                } catch (e) {
                    toast.error(errorText(e));

                } finally {
                    setLoading(false);
                }
            }}
        >

            {[
                {
                    name: "name",
                    label: "Full name",
                    type: "text"
                },
                {
                    name: "email",
                    label: "Email",
                    type: "email"
                },
                {
                    name: "phone",
                    label: "Phone",
                    type: "tel"
                },
                {
                    name: "address",
                    label: "Address",
                    type: "text"
                },
                {
                    name: "password",
                    label: "Temporary demo password (8+ characters)",
                    type: "password"
                },
                {
                    name: "pin",
                    label: "Transaction PIN (4 digits)",
                    type: "password"
                },
            ].map(x => (
                <Field
                    key={x.name}
                    label={x.label}
                >
                    <input
                        name={x.name}
                        type={x.type}
                        required={
                            !["phone", "address"].includes(x.name)
                        }
                        minLength={
                            x.name === "password"
                                ? 8
                                : undefined
                        }
                        pattern={
                            x.name === "pin"
                                ? "[0-9]{4}"
                                : undefined
                        }
                        autoComplete={
                            x.type === "password"
                                ? "new-password"
                                : "off"
                        }
                    />
                </Field>
            ))}

            <Button disabled={isLoading}>
                {isLoading
                    ? "Registering…"
                    : "Register customer"}
            </Button>

        </form>
    );
}


/* =========================================
   CREATE BANK ACCOUNT FORM
========================================= */

export function NewAccountForm({
    close
}: {
    close: () => void;
}) {
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);

    const customers = useGetCustomersQuery(
        new URLSearchParams({
            search,
            page: String(page)
        }).toString()
    );

    const [operation, { isLoading }] =
        useOperationMutation();

    return (
        <form
            className="space-y-4"
            onSubmit={async e => {
                e.preventDefault();

                const body = Object.fromEntries(
                    new FormData(e.currentTarget)
                );

                try {
                    await operation({
                        url: "/accounts",
                        body
                    }).unwrap();

                    toast.success("Bank account created");

                    close();

                } catch (e) {
                    toast.error(errorText(e));
                }
            }}
        >

            <Field label="Find customer">
                <input
                    value={search}
                    onChange={e => {
                        setSearch(e.target.value);
                        setPage(1);
                    }}
                    placeholder="Name or email"
                />
            </Field>

            <Field label="Verified customer">
                <select
                    name="ownerId"
                    required
                >
                    <option value="">
                        Select customer
                    </option>

                    {customers.data?.items
                        .filter(
                            x => x.verified && x.status === "ACTIVE"
                        )
                        .map(x => (
                            <option
                                key={x.id}
                                value={x.id}
                            >
                                {x.name} · {x.email}
                            </option>
                        ))}
                </select>
            </Field>

            <div className="flex gap-2">

                <Button
                    type="button"
                    variant="outline"
                    disabled={page <= 1}
                    onClick={() => setPage(page - 1)}
                >
                    Previous
                </Button>

                <Button
                    type="button"
                    variant="outline"
                    disabled={
                        page * 15 >= (customers.data?.total ?? 0)
                    }
                    onClick={() => setPage(page + 1)}
                >
                    Next customers
                </Button>

            </div>

            <Field label="Account type">
                <select name="type">
                    <option>SAVINGS</option>
                    <option>CURRENT</option>
                    <option>BUSINESS</option>
                </select>
            </Field>

            <Field label="Account label">
                <input name="label" />
            </Field>

            <Button disabled={isLoading}>
                {isLoading
                    ? "Creating..."
                    : "Create account"}
            </Button>

        </form>
    );
}


/* =========================================
   LOAN APPLICATION FORM
========================================= */

export function LoanForm({
    close
}: {
    close: () => void;
}) {
    const q = useDashboardQuery();

    const [operation, { isLoading }] =
        useOperationMutation();

    return (
        <form
            className="space-y-4"
            onSubmit={async e => {
                e.preventDefault();

                const body = Object.fromEntries(
                    new FormData(e.currentTarget)
                );

                try {
                    await operation({
                        url: "/loans",
                        body
                    }).unwrap();

                    toast.success(
                        "Loan application submitted"
                    );

                    close();

                } catch (e) {
                    toast.error(errorText(e));
                }
            }}
        >

            <Field label="Disbursement and repayment account">
                <AccountSelect
                    accounts={q.data?.accounts ?? []}
                    name="accountId"
                    required
                />
            </Field>

            <Field label="Loan type">
                <select name="type">
                    <option>Personal</option>
                    <option>Business</option>
                    <option>Education</option>
                </select>
            </Field>

            <Field label="Requested amount (BDT)">
                <input
                    name="amount"
                    required
                    inputMode="decimal"
                />
            </Field>

            <Field label="Duration (months)">
                <input
                    name="duration"
                    type="number"
                    min={1}
                    max={60}
                    required
                />
            </Field>

            <Field label="Monthly income (BDT)">
                <input
                    name="income"
                    required
                    inputMode="decimal"
                />
            </Field>

            <Field label="Employment status">
                <select name="employment">
                    <option>Employed</option>
                    <option>Self-employed</option>
                    <option>Student</option>
                    <option>Other</option>
                </select>
            </Field>

            <Field label="Application description">
                <textarea name="description" />
            </Field>

            <p className="rounded-lg bg-emerald-50 p-3 text-sm text-bank-green">
                Demo loans use 0% interest and equal principal installments, rounded to the nearest poisha.
            </p>

            <Button disabled={isLoading}>
                {isLoading
                    ? "Submitting..."
                    : "Submit application"}
            </Button>

        </form>
    );
}