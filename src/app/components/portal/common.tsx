"use client";

import { useEffect, useRef } from "react";
import {
    X,
    AlertCircle,
    Inbox
} from "lucide-react";

import { Button } from "@/components/ui/button";

export function Heading({
    title,
    desc,
    action
}: {
    title: string;
    desc: string;
    action?: React.ReactNode;
}) {
    return (
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
                <p className="eyebrow">
                    NexaBank workspace
                </p>

                <h1 className="mt-2 text-3xl font-semibold tracking-tight md:text-4xl">
                    {title}
                </h1>

                <p className="mt-2 text-slate-500">
                    {desc}
                </p>
            </div>

            {action}
        </div>
    );
}

export function Status({
    value
}: {
    value: string;
}) {
    const success = [
        "ACTIVE",
        "COMPLETED",
        "APPROVED",
        "VERIFIED",
        "PAID",
        "REPAID",
        "SETTLED"
    ].includes(value);

    const pending = [
        "PENDING",
        "UNDER_REVIEW"
    ].includes(value);

    const error = [
        "FAILED",
        "REJECTED",
        "BLOCKED"
    ].includes(value);

    return (
        <span
            className={`inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-bold ${
                success
                    ? "bg-[#F7F0D7] text-[#047857]"
                    : pending
                        ? "bg-amber-50 text-amber-800"
                        : error
                            ? "bg-red-50 text-red-700"
                            : "bg-[#F7F3E9] text-slate-700"
            }`}
        >
            {value
                .replaceAll("_", " ")
                .toLowerCase()
                .replace(/^./, s => s.toUpperCase())}
        </span>
    );
}

export function State({
    loading,
    error,
    empty,
    retry
}: {
    loading?: boolean;
    error?: boolean;
    empty?: boolean;
    retry?: () => void;
}) {
    if (loading) {
        return (
            <div
                role="status"
                className="panel space-y-3 p-6"
            >
                {[1, 2, 3].map(i => (
                    <div
                        key={i}
                        className="h-12 animate-pulse rounded-lg bg-slate-100"
                    />
                ))}

                <span className="sr-only">
                    Loading
                </span>
            </div>
        );
    }

    if (error) {
        return (
            <div
                role="alert"
                className="panel flex flex-col items-center gap-3 p-10 text-slate-600"
            >
                <AlertCircle className="text-red-700" />

                Unable to load data.

                {retry && (
                    <Button
                        variant="outline"
                        onClick={retry}
                    >
                        Retry
                    </Button>
                )}
            </div>
        );
    }

    if (empty) {
        return (
            <div className="panel flex flex-col items-center gap-3 p-10 text-slate-500">
                <Inbox />
                No records found.
            </div>
        );
    }

    return null;
}

export function Modal({
    title,
    close,
    children
}: {
    title: string;
    close: () => void;
    children: React.ReactNode;
}) {
    const ref = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        const d = ref.current;

        d?.showModal();

        return () => {
            d?.close();
        };
    }, []);

    return (
        <dialog
            ref={ref}
            onCancel={e => {
                e.preventDefault();
                close();
            }}
            className="fixed inset-0 m-auto max-h-[90vh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-0 shadow-2xl"
        >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white p-5">
                <h2 className="text-xl font-semibold">
                    {title}
                </h2>

                <button
                    aria-label="Close dialog"
                    onClick={close}
                >
                    <X />
                </button>
            </div>

            <div className="p-5 md:p-6">
                {children}
            </div>
        </dialog>
    );
}

export function Field({
    label,
    children,
    error
}: {
    label: string;
    children: React.ReactNode;
    error?: string;
}) {
    return (
        <label className="block space-y-2">
            <span>{label}</span>

            {children}

            {error && (
                <span className="block text-xs text-red-700">
                    {error}
                </span>
            )}
        </label>
    );
}

export function Detail({
    items
}: {
    items: [string, React.ReactNode][];
}) {
    return (
        <dl className="divide-y divide-slate-100">
            {items.map(([label, value]) => (
                <div
                    key={label}
                    className="flex flex-wrap items-center justify-between gap-2 py-3"
                >
                    <dt className="text-sm text-slate-500">
                        {label}
                    </dt>

                    <dd className="max-w-full break-all text-sm font-semibold">
                        {value ?? "—"}
                    </dd>
                </div>
            ))}
        </dl>
    );
}

export function Table({
    headers,
    rows
}: {
    headers: string[];
    rows: React.ReactNode[][];
}) {
    return (
        <div className="panel overflow-x-auto">
            <table>
                <thead>
                    <tr>
                        {headers.map(x => (
                            <th
                                key={x}
                                scope="col"
                            >
                                {x}
                            </th>
                        ))}
                    </tr>
                </thead>

                <tbody>
                    {rows.map((r, i) => (
                        <tr key={i}>
                            {r.map((c, j) => (
                                <td key={j}>
                                    {c}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export function Pagination({
    page,
    total,
    change
}: {
    page: number;
    total: number;
    change: (v: number) => void;
}) {
    return (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-500">
            <span>
                {total} records · Page {page} of{" "}
                {Math.max(1, Math.ceil(total / 15))}
            </span>

            <div className="flex gap-2">
                <Button
                    variant="outline"
                    disabled={page <= 1}
                    onClick={() => change(page - 1)}
                >
                    Previous
                </Button>

                <Button
                    variant="outline"
                    disabled={page * 15 >= total}
                    onClick={() => change(page + 1)}
                >
                    Next
                </Button>
            </div>
        </div>
    );
}

export function errorText(e: unknown) {
    return (
        (e as {
            data?: {
                message?: string;
            };
        })?.data?.message ??
        (e instanceof Error
            ? e.message
            : "Request failed. Check your connection and try again.")
    );
}