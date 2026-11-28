
"use client";

import { useState, useRef } from "react";
import { toast } from "sonner";
import {
    Plus,
    Search,
    Download,
    Flag,
    ArrowUpRight
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

import { useGetAccountsQuery } from "@/features/accounts/accountsApi";
import { useGetCustomersQuery } from "@/features/customers/customersApi";
import { useGetTransactionsQuery } from "@/features/transactions/transactionsApi";
import { useGetRequestsQuery } from "@/features/requests/requestsApi";
import { useGetLoansQuery } from "@/features/loans/loansApi";

import { useOperationMutation } from "@/features/dashboard/dashboardApi";

import {
    useAppSelector,
    useAppDispatch
} from "@/redux/hooks";

import {
    setValue as transactionSearch
} from "@/features/transactions/transactionsSlice";

import {
    setValue as selectLoan
} from "@/features/loans/loansSlice";

import { money, date } from "@/lib/format";
import { receipt } from "@/lib/pdf";
import { baseApi } from "@/redux/base-api";
import { privateRequest } from "@/lib/private-request";

import type {
    Account,
    Person,
    Transaction,
    BankRequest,
    Loan
} from "@/types/bank";

import type { Portal } from "@/lib/navigation";

import {
    Heading,
    Table,
    Status,
    Modal,
    Detail,
    Pagination,
    Field,
    State,
    errorText
} from "./common";

import {
    CustomerForm,
    NewAccountForm,
    LoanForm
} from "./forms";


// ==========================================
// QUERY PARAMETER HELPER
// ==========================================

const params = (
    q: Record<string, string | number>
) =>
    new URLSearchParams(
        Object.entries(q).map(([k, v]) => [
            k,
            String(v)
        ])
    ).toString();


// ==========================================
// SEARCH BOX
// ==========================================

function SearchBox({
    value,
    onChange,
    placeholder = "Search records"
}: {
    value: string;
    onChange: (v: string) => void;
    placeholder?: string;
}) {
    return (
        <div className="relative max-w-sm flex-1">
            <Search
                className="absolute left-3 top-3.5 text-slate-400"
                size={18}
            />

            <input
                aria-label={placeholder}
                className="pl-10"
                value={value}
                onChange={e => onChange(e.target.value)}
                placeholder={placeholder}
            />
        </div>
    );
}


// ==========================================
// APPROVAL / REJECTION COMPONENT
// ==========================================

function Decision({
    url,
    label,
    onDone
}: {
    url: string;
    label: string;
    onDone: () => void;
}) {
    const [reason, setReason] = useState("");

    const [decision, setDecision] = useState<
        "APPROVE" | "REJECT" | null
    >(null);

    const [operation, { isLoading }] =
        useOperationMutation();

    return (
        <div className="mt-5 space-y-3 border-t border-slate-200 pt-5">

            <Field label="Decision reason (required for rejection)">
                <textarea
                    value={reason}
                    onChange={e => setReason(e.target.value)}
                />
            </Field>

            {decision ? (

                <div className="rounded-xl bg-amber-50 p-4">

                    <p className="mb-3 text-sm">
                        Confirm {decision.toLowerCase()} of this {label}?

                        {decision === "APPROVE"
                            ? " This may change the account balance."
                            : " No funds will be moved."}
                    </p>

                    <div className="flex gap-3">

                        <Button
                            variant="outline"
                            disabled={isLoading}
                            onClick={() => setDecision(null)}
                        >
                            Cancel
                        </Button>

                        <Button
                            variant={
                                decision === "REJECT"
                                    ? "destructive"
                                    : "default"
                            }
                            disabled={isLoading}
                            onClick={async () => {
                                try {
                                    await operation({
                                        url,
                                        method: "PATCH",
                                        body: {
                                            decision,
                                            reason
                                        }
                                    }).unwrap();

                                    toast.success("Decision recorded");

                                    onDone();

                                } catch (e) {
                                    toast.error(errorText(e));
                                }
                            }}
                        >
                            {isLoading
                                ? "Processing…"
                                : "Confirm decision"}
                        </Button>

                    </div>
                </div>

            ) : (

                <div className="flex gap-3">

                    <Button
                        variant="destructive"
                        disabled={!reason.trim()}
                        onClick={() => setDecision("REJECT")}
                    >
                        Reject
                    </Button>

                    <Button
                        onClick={() => setDecision("APPROVE")}
                    >
                        Approve
                    </Button>

                </div>
            )}

        </div>
    );
}


// ==========================================
// ACCOUNTS MANAGEMENT
// ==========================================

export function Accounts({
    portal
}: {
    portal: Portal;
}) {
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);

    const [item, setItem] = useState<Account | null>(null);
    const [create, setCreate] = useState(false);

    const q = useGetAccountsQuery(
        params({
            page,
            search
        })
    );

    const [operation, { isLoading }] =
        useOperationMutation();

    const customer = portal === "customer";

    return (
        <>
            <Heading
                title={
                    customer
                        ? "My accounts"
                        : "Bank accounts"
                }
                desc="View account details, balances and status."
                action={
                    !customer && (
                        <Button onClick={() => setCreate(true)}>
                            <Plus size={18} />
                            Create account
                        </Button>
                    )
                }
            />

            <div className="mb-5">
                <SearchBox
                    value={search}
                    onChange={v => {
                        setSearch(v);
                        setPage(1);
                    }}
                    placeholder="Search account or customer"
                />
            </div>

            <State
                loading={q.isLoading}
                error={q.isError}
                empty={!!q.data && !q.data.items.length}
                retry={q.refetch}
            />

            {!!q.data?.items.length && (

                customer ? (

                    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">

                        {q.data.items.map(x => (

                            <div
                                className="rounded-2xl bg-bank-navy p-6 text-white"
                                key={x.id}
                            >
                                <div className="flex items-center justify-between">

                                    <p className="text-sm text-slate-300">
                                        {x.type} account
                                    </p>

                                    <Status value={x.status} />

                                </div>

                                <p className="num my-5 text-3xl font-semibold">
                                    {money(x.balance)}
                                </p>

                                <p className="mb-5 text-slate-300">
                                    •••• {x.number.slice(-4)}
                                </p>

                                <Button
                                    variant="outline"
                                    className="w-full"
                                    onClick={() => setItem(x)}
                                >
                                    View details
                                    <ArrowUpRight size={16} />
                                </Button>

                            </div>

                        ))}

                    </div>

                ) : (

                    <Table
                        headers={[
                            "Account",
                            "Customer",
                            "Type",
                            "Balance",
                            "Status",
                            "Action"
                        ]}
                        rows={q.data.items.map(x => [
                            x.number,
                            x.owner?.name,
                            x.type,
                            money(x.balance),

                            <Status
                                key="status"
                                value={x.status}
                            />,

                            <Button
                                key="view"
                                variant="outline"
                                onClick={() => setItem(x)}
                            >
                                View
                            </Button>
                        ])}
                    />

                )
            )}

            {q.data && (
                <Pagination
                    page={page}
                    total={q.data.total}
                    change={setPage}
                />
            )}

            {create && (
                <Modal
                    title="Create bank account"
                    close={() => setCreate(false)}
                >
                    <NewAccountForm
                        close={() => setCreate(false)}
                    />
                </Modal>
            )}

            {item && (
                <Modal
                    title="Account details"
                    close={() => setItem(null)}
                >
                    <Detail
                        items={[
                            ["Account number", item.number],
                            ["Account type", item.type],
                            ["Balance", money(item.balance)],
                            [
                                "Status",
                                <Status
                                    key="status"
                                    value={item.status}
                                />
                            ],
                            [
                                "Daily transfer limit",
                                money(item.dailyLimit)
                            ],
                            [
                                "Single transfer limit",
                                money(item.singleLimit)
                            ],
                            [
                                "Minimum balance",
                                money(item.minimumBalance)
                            ],
                            ["Opened", date(item.createdAt)]
                        ]}
                    />

                    {portal === "admin" && (
                        <form
                            className="mt-5 space-y-4 border-t border-slate-200 pt-5"
                            onSubmit={async (e) => {
                                e.preventDefault();

                                const body = Object.fromEntries(
                                    new FormData(e.currentTarget)
                                );

                                if (
                                    !window.confirm(
                                        "Save account status and limits?"
                                    )
                                ) {
                                    return;
                                }

                                try {
                                    await operation({
                                        url: `/accounts/${item.id}`,
                                        method: "PATCH",
                                        body
                                    }).unwrap();

                                    toast.success("Account updated");

                                    setItem(null);

                                } catch (e) {
                                    toast.error(errorText(e));
                                }
                            }}
                        >
                            <Field label="Account status">
                                <select
                                    name="status"
                                    defaultValue={item.status}
                                >
                                    <option>ACTIVE</option>
                                    <option>FROZEN</option>
                                </select>
                            </Field>

                            <Field label="Account label">
                                <input
                                    name="label"
                                    defaultValue={item.label ?? ""}
                                />
                            </Field>

                            <div className="grid gap-3 sm:grid-cols-2">
                                {[
                                    {
                                        name: "dailyLimit",
                                        label: "Daily limit",
                                        value: item.dailyLimit
                                    },
                                    {
                                        name: "singleLimit",
                                        label: "Single limit",
                                        value: item.singleLimit
                                    },
                                    {
                                        name: "minimumBalance",
                                        label: "Minimum balance",
                                        value: item.minimumBalance
                                    }
                                ].map(x => (
                                    <Field
                                        key={x.name}
                                        label={x.label}
                                    >
                                        <input
                                            name={x.name}
                                            defaultValue={x.value}
                                            required
                                            inputMode="decimal"
                                        />
                                    </Field>
                                ))}
                            </div>

                            <Button disabled={isLoading}>
                                Save changes
                            </Button>
                        </form>
                    )}
                </Modal>
            )}
        </>
    );
}


// ==========================================
// CUSTOMER MANAGEMENT
// ==========================================

export function Customers({
    portal
}: {
    portal: Portal;
}) {
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);

    const [item, setItem] = useState<Person | null>(null);
    const [create, setCreate] = useState(false);

    const q = useGetCustomersQuery(
        params({
            page,
            search
        })
    );

    const [operation, { isLoading }] =
        useOperationMutation();

    const [loadingDetail, setLoadingDetail] =
        useState(false);

    async function open(x: Person) {
        setLoadingDetail(true);

        try {
            const res = await fetch(
                `/api/customers/${x.id}`,
                {
                    cache: "no-store"
                }
            );

            if (!res.ok) {
                throw new Error("Unable to load customer");
            }

            setItem(await res.json());

        } catch (e) {
            toast.error(errorText(e));

        } finally {
            setLoadingDetail(false);
        }
    }

    return (
        <>
            <Heading
                title="Customers"
                desc="Manage customer registration and verification."
                action={
                    <Button onClick={() => setCreate(true)}>
                        <Plus size={18} />
                        Register customer
                    </Button>
                }
            />

            <div className="mb-5">
                <SearchBox
                    value={search}
                    onChange={v => {
                        setSearch(v);
                        setPage(1);
                    }}
                    placeholder="Search name, email or ID"
                />
            </div>

            <State
                loading={q.isLoading}
                error={q.isError}
                empty={!!q.data && !q.data.items.length}
                retry={q.refetch}
            />

            {!!q.data?.items.length && (
                <Table
                    headers={[
                        "Customer",
                        "Email",
                        "Verification",
                        "Status",
                        "Action"
                    ]}
                    rows={q.data.items.map(x => [
                        x.name,
                        x.email,

                        <Status
                            key="verify"
                            value={x.verified ? "VERIFIED" : "PENDING"}
                        />,

                        <Status
                            key="status"
                            value={x.status}
                        />,

                        <Button
                            key="view"
                            variant="outline"
                            disabled={loadingDetail}
                            onClick={() => open(x)}
                        >
                            View
                        </Button>
                    ])}
                />
            )}

            {q.data && (
                <Pagination
                    page={page}
                    total={q.data.total}
                    change={setPage}
                />
            )}

            {create && (
                <Modal
                    title="Register customer"
                    close={() => setCreate(false)}
                >
                    <CustomerForm
                        close={() => setCreate(false)}
                    />
                </Modal>
            )}

            {item && (
                <Modal
                    title={item.name}
                    close={() => setItem(null)}
                >
                    <Detail
                        items={[
                            ["Customer ID", item.id],
                            ["Email", item.email],
                            ["Phone", item.phone],
                            ["Address", item.address],
                            [
                                "Verification",
                                item.verified
                                    ? "Verified"
                                    : "Pending"
                            ],
                            [
                                "Status",
                                <Status
                                    key="status"
                                    value={item.status}
                                />
                            ]
                        ]}
                    />

                    <h3 className="mb-2 mt-5 font-semibold">
                        Accounts
                    </h3>

                    {item.accounts?.length ? (
                        <Table
                            headers={[
                                "Number",
                                "Type",
                                "Balance"
                            ]}
                            rows={item.accounts.map(x => [
                                x.number,
                                x.type,
                                money(x.balance)
                            ])}
                        />
                    ) : (
                        <p className="text-sm text-slate-500">
                            No bank accounts yet.
                        </p>
                    )}

                    <h3 className="mb-2 mt-5 font-semibold">
                        Recent transaction history
                    </h3>

                    {item.history?.length ? (
                        <Table
                            headers={[
                                "Type",
                                "Date",
                                "Amount",
                                "Status"
                            ]}
                            rows={item.history.map(t => [
                                t.type,
                                date(t.createdAt),
                                money(t.amount),

                                <Status
                                    key="status"
                                    value={t.status}
                                />
                            ])}
                        />
                    ) : (
                        <p className="text-sm text-slate-500">
                            No recorded transactions.
                        </p>
                    )}

                    <div className="mt-5 space-y-3">

                        <Button
                            disabled={isLoading || item.verified}
                            onClick={async () => {
                                if (
                                    !window.confirm(
                                        "Confirm customer information has been checked?"
                                    )
                                ) {
                                    return;
                                }

                                try {
                                    await operation({
                                        url: `/customers/${item.id}`,
                                        method: "PATCH",
                                        body: {
                                            verified: true
                                        }
                                    }).unwrap();

                                    toast.success("Customer verified");

                                    setItem(null);

                                } catch (e) {
                                    toast.error(errorText(e));
                                }
                            }}
                        >
                            Verify customer
                        </Button>

                        {portal === "admin" && (
                            <form
                                className="flex items-end gap-2"
                                onSubmit={async (e) => {
                                    e.preventDefault();

                                    const body = Object.fromEntries(
                                        new FormData(e.currentTarget)
                                    );

                                    if (
                                        !window.confirm(
                                            "Change customer access status?"
                                        )
                                    ) {
                                        return;
                                    }

                                    try {
                                        await operation({
                                            url: `/customers/${item.id}`,
                                            method: "PATCH",
                                            body
                                        }).unwrap();

                                        toast.success("Customer updated");

                                        setItem(null);

                                    } catch (e) {
                                        toast.error(errorText(e));
                                    }
                                }}
                            >
                                <Field label="Customer status">
                                    <select
                                        name="status"
                                        defaultValue={item.status}
                                    >
                                        <option>ACTIVE</option>
                                        <option>INACTIVE</option>
                                        <option>BLOCKED</option>
                                    </select>
                                </Field>

                                <Button disabled={isLoading}>
                                    Save
                                </Button>
                            </form>
                        )}

                    </div>
                </Modal>
            )}
        </>
    );
}


// ==========================================
// TRANSACTIONS
// ==========================================

export function Transactions({
    portal,
    flagged = false
}: {
    portal: Portal;
    flagged?: boolean;
}) {
    const search = useAppSelector(
        s => s.transactions.search
    );

    const dispatch = useAppDispatch();

    const [page, setPage] = useState(1);
    const [type, setType] = useState("");
    const [status, setStatus] = useState("");
    const [from, setFrom] = useState("");
    const [to, setTo] = useState("");

    const [item, setItem] = useState<Transaction | null>(null);
    const [reason, setReason] = useState("");

    const [operation, { isLoading }] =
        useOperationMutation();

    const q = useGetTransactionsQuery(
        params({
            page,
            search,
            type,
            status,
            from,
            to,
            flagged: flagged ? "true" : ""
        })
    );

    return (
        <>
            <Heading
                title={flagged ? "Flagged activity" : "Transactions"}
                desc="Search and review your banking transaction records."
            />

            <div className="panel mb-5 flex flex-wrap items-end gap-3 p-4">

                <SearchBox
                    value={search}
                    onChange={v => {
                        dispatch(transactionSearch(v));
                        setPage(1);
                    }}
                    placeholder="Search transaction reference"
                />

                <div>
                    <label className="text-xs">
                        Type
                    </label>

                    <select
                        value={type}
                        onChange={e => {
                            setType(e.target.value);
                            setPage(1);
                        }}
                    >
                        <option value="">All types</option>

                        {[
                            "DEPOSIT",
                            "WITHDRAWAL",
                            "TRANSFER",
                            "LOAN_DISBURSEMENT",
                            "LOAN_REPAYMENT"
                        ].map(x => (
                            <option key={x}>{x}</option>
                        ))}
                    </select>
                </div>

                <div>
                    <label className="text-xs">
                        Status
                    </label>

                    <select
                        value={status}
                        onChange={e => {
                            setStatus(e.target.value);
                            setPage(1);
                        }}
                    >
                        <option value="">All statuses</option>

                        {[
                            "PENDING",
                            "COMPLETED",
                            "FAILED",
                            "REVERSED"
                        ].map(x => (
                            <option key={x}>{x}</option>
                        ))}
                    </select>
                </div>

                <div>
                    <label className="text-xs">
                        From
                    </label>

                    <input
                        aria-label="From date"
                        type="date"
                        value={from}
                        onChange={e => {
                            setFrom(e.target.value);
                            setPage(1);
                        }}
                    />
                </div>

                <div>
                    <label className="text-xs">
                        To
                    </label>

                    <input
                        aria-label="To date"
                        type="date"
                        value={to}
                        onChange={e => {
                            setTo(e.target.value);
                            setPage(1);
                        }}
                    />
                </div>

            </div>

            <State
                loading={q.isLoading}
                error={q.isError}
                empty={!!q.data && !q.data.items.length}
                retry={q.refetch}
            />

            {!!q.data?.items.length && (
                <Table
                    headers={[
                        "Reference",
                        "Type",
                        "Date",
                        "Amount",
                        "Status",
                        "Action"
                    ]}
                    rows={q.data.items.map(x => [
                        <span
                            key="ref"
                            title={x.reference}
                        >
                            {x.reference.slice(0, 17)}…
                        </span>,

                        x.type.replaceAll("_", " "),
                        date(x.createdAt),
                        money(x.amount),

                        <Status
                            key="status"
                            value={x.status}
                        />,

                        <Button
                            key="view"
                            variant="outline"
                            onClick={() => {
                                setItem(x);
                                setReason("");
                            }}
                        >
                            Details
                        </Button>
                    ])}
                />
            )}

            {q.data && (
                <Pagination
                    page={page}
                    total={q.data.total}
                    change={setPage}
                />
            )}

            {item && (
                <Modal
                    title="Transaction details"
                    close={() => setItem(null)}
                >
                    <Detail
                        items={[
                            ["Reference", item.reference],
                            ["Type", item.type],
                            ["Date", date(item.createdAt)],
                            ["Sender", item.sender?.number],
                            ["Receiver", item.receiver?.number],
                            ["Amount", money(item.amount)],
                            ["Fee", money(item.fee)],
                            ["Description", item.description],
                            [
                                "Status",
                                <Status
                                    key="status"
                                    value={item.status}
                                />
                            ]
                        ]}
                    />

                    <Button
                        className="mt-4"
                        onClick={() => receipt(item)}
                    >
                        <Download size={16} />
                        Receipt PDF
                    </Button>

                    {portal !== "customer" && (
                        <div className="mt-5 space-y-3 border-t pt-5">

                            <p className="text-sm font-semibold">
                                {item.flagged
                                    ? `Flagged: ${item.flagReason}`
                                    : "Flag for administrator review"}
                            </p>

                            <Field label="Reason">
                                <textarea
                                    value={reason}
                                    onChange={e => setReason(e.target.value)}
                                />
                            </Field>

                            <Button
                                variant="outline"
                                disabled={
                                    isLoading ||
                                    reason.trim().length < 3
                                }
                                onClick={async () => {
                                    try {
                                        await operation({
                                            url: `/transactions/${item.id}/flag`,
                                            method: "PATCH",
                                            body: {
                                                reason
                                            }
                                        }).unwrap();

                                        toast.success("Transaction flagged");

                                        setItem(null);

                                    } catch (e) {
                                        toast.error(errorText(e));
                                    }
                                }}
                            >
                                <Flag size={16} />
                                Flag transaction
                            </Button>

                        </div>
                    )}
                </Modal>
            )}
        </>
    );
}


// ==========================================
// DEPOSIT / WITHDRAWAL REQUESTS
// ==========================================

export function Requests({
    portal
}: {
    portal: Portal;
}) {
    const [page, setPage] = useState(1);
    const [type, setType] = useState("");
    const [status, setStatus] = useState("");

    const [item, setItem] = useState<BankRequest | null>(null);

    const q = useGetRequestsQuery(
        params({
            page,
            type,
            status
        })
    );

    return (
        <>
            <Heading
                title={
                    portal === "admin"
                        ? "Request approvals"
                        : "Banking requests"
                }
                desc="Track deposit and withdrawal requests and decisions."
            />

            <div className="mb-5 flex flex-wrap gap-3">

                <div>
                    <select
                        aria-label="Filter request type"
                        value={type}
                        onChange={e => {
                            setType(e.target.value);
                            setPage(1);
                        }}
                    >
                        <option value="">All requests</option>
                        <option>DEPOSIT</option>
                        <option>WITHDRAWAL</option>
                    </select>
                </div>

                <div>
                    <select
                        aria-label="Filter status"
                        value={status}
                        onChange={e => {
                            setStatus(e.target.value);
                            setPage(1);
                        }}
                    >
                        <option value="">All statuses</option>
                        <option>PENDING</option>
                    </select>
                </div>

            </div>

            <State
                loading={q.isLoading}
                error={q.isError}
                empty={!!q.data && !q.data.items.length}
                retry={q.refetch}
            />

            {!!q.data?.items.length && (
                <Table
                    headers={[
                        "Type",
                        "Account",
                        "Amount",
                        "Date",
                        "Status",
                        "Action"
                    ]}
                    rows={q.data.items.map(x => [
                        x.type,
                        x.account.number,
                        money(x.amount),
                        date(x.createdAt),

                        <Status
                            key="status"
                            value={x.status}
                        />,

                        <Button
                            key="view"
                            variant="outline"
                            onClick={() => setItem(x)}
                        >
                            View
                        </Button>
                    ])}
                />
            )}

            {q.data && (
                <Pagination
                    page={page}
                    total={q.data.total}
                    change={setPage}
                />
            )}

            {item && (
                <Modal
                    title="Banking request"
                    close={() => setItem(null)}
                >
                    <Detail
                        items={[
                            ["Request ID", item.id],
                            ["Type", item.type],
                            ["Account", item.account.number],
                            ["Amount", money(item.amount)],
                            ["Description", item.description],
                            ["Date", date(item.createdAt)],
                            [
                                "Status",
                                <Status
                                    key="status"
                                    value={item.status}
                                />
                            ],
                            ["Decision reason", item.decisionReason]
                        ]}
                    />

                    {portal === "admin" &&
                        item.status === "PENDING" && (
                            <Decision
                                url={`/requests/${item.id}`}
                                label="request"
                                onDone={() => setItem(null)}
                            />
                        )}
                </Modal>
            )}
        </>
    );
}


// ==========================================
// LOAN MANAGEMENT
// ==========================================

export function Loans({
    portal
}: {
    portal: Portal;
}) {
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState("");

    const [item, setItem] = useState<Loan | null>(null);
    const [create, setCreate] = useState(false);

    const [note, setNote] = useState("");
    const [pin, setPin] = useState("");

    const [reviewRepay, setReviewRepay] = useState(false);
    const [pendingRepay, setPendingRepay] = useState(false);
    const [repayLoading, setRepayLoading] = useState(false);

    const repayKey = useRef("");
    const busy = useRef(false);

    const [operation, { isLoading }] =
        useOperationMutation();

    const dispatch = useAppDispatch();

    const q = useGetLoansQuery(
        params({
            page,
            search
        })
    );

    async function open(x: Loan) {
        try {
            const response = await fetch(
                `/api/loans/${x.id}`,
                {
                    cache: "no-store"
                }
            );

            if (!response.ok) {
                throw new Error("Unable to load loan");
            }

            setItem(await response.json());

            dispatch(selectLoan(x.id));

            setPin("");
            setNote("");
            setReviewRepay(false);
            setPendingRepay(false);

            repayKey.current = "";

        } catch (e) {
            toast.error(errorText(e));
        }
    }

    return (
        <>
            <Heading
                title={
                    portal === "customer"
                        ? "My loans"
                        : portal === "staff"
                            ? "Loan assistance"
                            : "Loan management"
                }
                desc="Track applications, decisions and repayment schedules."
                action={
                    portal === "customer" && (
                        <Button onClick={() => setCreate(true)}>
                            <Plus size={18} />
                            Apply for loan
                        </Button>
                    )
                }
            />

            <div className="mb-5">
                <SearchBox
                    value={search}
                    onChange={v => {
                        setSearch(v);
                        setPage(1);
                    }}
                    placeholder="Search loan type or ID"
                />
            </div>

            <State
                loading={q.isLoading}
                error={q.isError}
                empty={!!q.data && !q.data.items.length}
                retry={q.refetch}
            />

            {!!q.data?.items.length && (
                <Table
                    headers={[
                        "Loan type",
                        "Customer",
                        "Requested amount",
                        "Outstanding",
                        "Status",
                        "Action"
                    ]}
                    rows={q.data.items.map(x => [
                        x.type,
                        x.customer.name,
                        money(x.amount),
                        money(x.outstanding),

                        <Status
                            key="status"
                            value={x.status}
                        />,

                        <Button
                            key="view"
                            variant="outline"
                            onClick={() => open(x)}
                        >
                            View
                        </Button>
                    ])}
                />
            )}

            {q.data && (
                <Pagination
                    page={page}
                    total={q.data.total}
                    change={setPage}
                />
            )}

            {create && (
                <Modal
                    title="Loan application"
                    close={() => setCreate(false)}
                >
                    <LoanForm
                        close={() => setCreate(false)}
                    />
                </Modal>
            )}

            {item && (
                <Modal
                    title={`${item.type} loan`}
                    close={() => {
                        if (!isLoading && !repayLoading) {
                            setItem(null);
                            dispatch(selectLoan(""));
                        }
                    }}
                >
                    <Detail
                        items={[
                            ["Loan ID", item.id],
                            ["Customer", item.customer.name],
                            ["Account", item.account.number],
                            ["Requested", money(item.amount)],
                            ["Outstanding", money(item.outstanding)],
                            ["Duration", `${item.duration} months`],
                            ["Income", money(item.income)],
                            ["Employment", item.employment],
                            ["Description", item.description],
                            [
                                "Status",
                                <Status
                                    key="status"
                                    value={item.status}
                                />
                            ],
                            ["Decision reason", item.decisionReason]
                        ]}
                    />

                    {item.installments.length > 0 && (
                        <>
                            <h3 className="my-4 font-semibold">
                                Repayment schedule
                            </h3>

                            <Table
                                headers={[
                                    "No.",
                                    "Due date",
                                    "Amount",
                                    "Payment"
                                ]}
                                rows={item.installments.map(x => [
                                    x.number,
                                    date(x.dueAt),
                                    money(x.amount),
                                    x.paidAt
                                        ? `Paid ${date(x.paidAt)}`
                                        : "Unpaid"
                                ])}
                            />
                        </>
                    )}

                    {portal !== "customer" && item.notes?.length ? (
                        <div className="mt-5">
                            <h3 className="font-semibold">
                                Staff notes
                            </h3>

                            {item.notes.map(x => (
                                <p
                                    key={x.id}
                                    className="my-2 rounded-lg bg-slate-50 p-3 text-sm"
                                >
                                    {x.text}

                                    <small className="block text-slate-500">
                                        {date(x.createdAt)}
                                    </small>
                                </p>
                            ))}
                        </div>
                    ) : null}

                    {portal === "staff" &&
                        [
                            "PENDING",
                            "UNDER_REVIEW"
                        ].includes(item.status) && (
                            <div className="mt-5 space-y-3">

                                <Field label="Internal review notes">
                                    <textarea
                                        value={note}
                                        onChange={e => setNote(e.target.value)}
                                    />
                                </Field>

                                <Button
                                    disabled={isLoading || !note.trim()}
                                    onClick={async () => {
                                        try {
                                            await operation({
                                                url: `/loans/${item.id}/review`,
                                                method: "PATCH",
                                                body: {
                                                    text: note
                                                }
                                            }).unwrap();

                                            toast.success(
                                                "Forwarded for admin approval"
                                            );

                                            setItem(null);

                                        } catch (e) {
                                            toast.error(errorText(e));
                                        }
                                    }}
                                >
                                    Forward for admin approval
                                </Button>

                            </div>
                        )}

                    {portal === "admin" &&
                        [
                            "PENDING",
                            "UNDER_REVIEW"
                        ].includes(item.status) && (
                            <Decision
                                url={`/loans/${item.id}`}
                                label="loan"
                                onDone={() => setItem(null)}
                            />
                        )}

                    {portal === "customer" &&
                        item.status === "ACTIVE" && (
                            <div className="mt-5 space-y-3">

                                {!reviewRepay ? (

                                    <Button
                                        onClick={() => {
                                            repayKey.current =
                                                crypto.randomUUID();

                                            setReviewRepay(true);
                                        }}
                                    >
                                        Repay next installment
                                    </Button>

                                ) : (

                                    <>
                                        <p>
                                            Pay{" "}
                                            <strong>
                                                {money(
                                                    item.installments.find(
                                                        x => !x.paidAt
                                                    )?.amount
                                                )}
                                            </strong>{" "}
                                            from your linked account?
                                        </p>

                                        <Field label="Transaction PIN">
                                            <input
                                                type="password"
                                                inputMode="numeric"
                                                maxLength={4}
                                                value={pin}
                                                onChange={e =>
                                                    setPin(e.target.value)
                                                }
                                            />
                                        </Field>

                                        <Button
                                            disabled={
                                                isLoading ||
                                                repayLoading ||
                                                !/^\d{4}$/.test(pin)
                                            }
                                            onClick={async () => {
                                                if (busy.current) {
                                                    return;
                                                }

                                                busy.current = true;
                                                setPendingRepay(true);
                                                setRepayLoading(true);

                                                try {
                                                    await privateRequest(
                                                        `/loans/${item.id}/repay`,
                                                        {
                                                            pin,
                                                            key: repayKey.current
                                                        }
                                                    );

                                                    dispatch(
                                                        baseApi.util.invalidateTags([
                                                            "Loans",
                                                            "Accounts",
                                                            "Transactions",
                                                            "Dashboard"
                                                        ])
                                                    );

                                                    toast.success(
                                                        "Installment paid"
                                                    );

                                                    setItem(null);

                                                } catch (e) {
                                                    toast.error(errorText(e));

                                                } finally {
                                                    busy.current = false;
                                                    setRepayLoading(false);
                                                }
                                            }}
                                        >
                                            {repayLoading
                                                ? "Processing…"
                                                : "Confirm repayment"}
                                        </Button>

                                        <Button
                                            variant="outline"
                                            disabled={
                                                isLoading ||
                                                pendingRepay
                                            }
                                            onClick={() =>
                                                setReviewRepay(false)
                                            }
                                        >
                                            Cancel
                                        </Button>
                                    </>
                                )}

                            </div>
                        )}

                </Modal>
            )}
        </>
    );
}
