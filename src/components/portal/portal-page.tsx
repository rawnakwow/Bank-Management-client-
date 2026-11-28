"use client";

import { useState } from "react";

import { useSearchParams } from "next/navigation";

import type { Portal } from "@/lib/navigation";

import Dashboard from "./dashboard";

import {
    Accounts,
    Customers,
    Transactions,
    Requests,
    Loans
} from "./records";

import {
    TransferPage,
    RequestForm,
    AccountSelect
} from "./forms";

import BillPayPage from "./bill-pay";

import {
    useDashboardQuery,
    useMeQuery
} from "@/features/dashboard/dashboardApi";

import {
    Heading,
    State,
    Field,
    Table,
    Detail,
    errorText
} from "./common";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

import { csv } from "@/lib/pdf";

import {
    date,
    money
} from "@/lib/format";

import { Download } from "lucide-react";

import { toast } from "sonner";

// STATEMENT ENTRY TYPE

type StatementEntry = {
    direction: string;
    amount: string;

    transaction: {
        reference: string;
        type: string;
        createdAt: string;
        description: string;
    };
};

// SECTION TABS

function SectionTabs({
    items,
    value,
    onChange
}: {
    items: {
        id: string;
        label: string;
    }[];

    value: string;

    onChange: (id: string) => void;
}) {
    return (
        <div
            className="mb-6 flex flex-wrap gap-2"
            role="tablist"
            aria-label="Page sections"
        >
            {items.map(item => (
                <Button
                    key={item.id}
                    type="button"
                    variant={
                        value === item.id
                            ? "default"
                            : "outline"
                    }
                    aria-pressed={value === item.id}
                    onClick={() => onChange(item.id)}
                >
                    {item.label}
                </Button>
            ))}
        </div>
    );
}

// ACCOUNT STATEMENTS

function Statements() {
    const q = useDashboardQuery();

    const [account, setAccount] = useState("");
    const [from, setFrom] = useState("");
    const [to, setTo] = useState("");

    const [rows, setRows] =
        useState<StatementEntry[] | null>(null);

    const [busy, setBusy] = useState(false);

    return (
        <>
            <Heading
                title="Account statements"
                desc="Export authorized transaction entries for one of your accounts."
            />

            <Card className="mb-5">

                <form
                    className="grid items-end gap-4 lg:grid-cols-4"
                    onSubmit={async event => {
                        event.preventDefault();

                        if (!account) {
                            return;
                        }

                        setBusy(true);
                        setRows(null);

                        try {
                            const query = new URLSearchParams({
                                from,
                                to
                            });

                            const response = await fetch(
                                `/api/accounts/${account}/statement?${query}`,
                                {
                                    cache: "no-store"
                                }
                            );

                            if (!response.ok) {
                                throw new Error(
                                    "Unable to load statement"
                                );
                            }

                            setRows(await response.json());

                        } catch (error) {
                            toast.error(errorText(error));

                        } finally {
                            setBusy(false);
                        }
                    }}
                >
                    <Field label="Account">
                        <AccountSelect
                            accounts={q.data?.accounts ?? []}
                            value={account}
                            onChange={event => {
                                setAccount(event.target.value);
                                setRows(null);
                            }}
                            required
                        />
                    </Field>

                    <Field label="From">
                        <input
                            type="date"
                            value={from}
                            onChange={event => {
                                setFrom(event.target.value);
                                setRows(null);
                            }}
                        />
                    </Field>

                    <Field label="To">
                        <input
                            type="date"
                            value={to}
                            onChange={event => {
                                setTo(event.target.value);
                                setRows(null);
                            }}
                        />
                    </Field>

                    <Button
                        type="submit"
                        disabled={
                            busy ||
                            q.isLoading ||
                            !account
                        }
                    >
                        {busy
                            ? "Loading…"
                            : "View statement"}
                    </Button>

                </form>

            </Card>

            {/* STATEMENT RESULTS */}

            {rows && (
                <>
                    <Button
                        className="mb-4"
                        variant="outline"
                        onClick={() =>
                            csv(
                                "nexabank-statement.csv",
                                [
                                    [
                                        "Reference",
                                        "Date",
                                        "Type",
                                        "Direction",
                                        "Amount (BDT)",
                                        "Description"
                                    ],

                                    ...rows.map(row => [
                                        row.transaction.reference,
                                        row.transaction.createdAt,
                                        row.transaction.type,
                                        row.direction,
                                        row.amount,
                                        row.transaction.description
                                    ])
                                ]
                            )
                        }
                    >
                        <Download size={17} />
                        Download CSV
                    </Button>

                    {rows.length ? (
                        <Table
                            headers={[
                                "Reference",
                                "Date",
                                "Type",
                                "Direction",
                                "Amount"
                            ]}
                            rows={rows.map(row => [
                                row.transaction.reference,
                                date(row.transaction.createdAt),
                                row.transaction.type,
                                row.direction,
                                money(row.amount)
                            ])}
                        />
                    ) : (
                        <State empty />
                    )}
                </>
            )}
        </>
    );
}

// CUSTOMER PROFILE

function Profile() {
    const q = useMeQuery();

    return (
        <>
            <Heading
                title="Profile"
                desc="Your account identity and access information."
            />

            {q.data ? (
                <Card className="max-w-xl">

                    <Detail
                        items={[
                            [
                                "Name",
                                q.data.name
                            ],
                            [
                                "Email",
                                q.data.email
                            ],
                            [
                                "Role",
                                q.data.role
                            ],
                            [
                                "Status",
                                q.data.status
                            ]
                        ]}
                    />

                    <p className="mt-5 text-sm text-slate-500">
                        Contact the demo administrator for account
                        access changes.
                    </p>

                </Card>
            ) : (
                <State
                    loading={q.isLoading}
                    error={q.isError}
                    retry={q.refetch}
                />
            )}
        </>
    );
}

// CUSTOMER ACCOUNTS PAGE

function CustomerAccountsPage() {
    const searchParams = useSearchParams();

    const requestedTab = searchParams.get("tab");

    const initialTab = [
        "accounts",
        "statements",
        "profile"
    ].includes(requestedTab ?? "")
        ? requestedTab!
        : "accounts";

    const [tab, setTab] = useState(initialTab);

    return (
        <>
            <SectionTabs
                items={[
                    {
                        id: "accounts",
                        label: "My accounts"
                    },
                    {
                        id: "statements",
                        label: "Statements & CSV export"
                    },
                    {
                        id: "profile",
                        label: "Profile"
                    }
                ]}
                value={tab}
                onChange={setTab}
            />

            {tab === "accounts" ? (
                <Accounts portal="customer" />
            ) : tab === "statements" ? (
                <Statements />
            ) : (
                <Profile />
            )}
        </>
    );
}

// CUSTOMER REQUESTS PAGE

function CustomerRequestsPage() {
    const searchParams = useSearchParams();

    const requestedTab = searchParams.get("tab");

    const initialTab = [
        "deposit",
        "withdraw",
        "history"
    ].includes(requestedTab ?? "")
        ? requestedTab!
        : "deposit";

    const [tab, setTab] = useState(initialTab);

    return (
        <>
            <SectionTabs
                items={[
                    {
                        id: "deposit",
                        label: "Deposit request"
                    },
                    {
                        id: "withdraw",
                        label: "Withdrawal request"
                    },
                    {
                        id: "history",
                        label: "Request history"
                    }
                ]}
                value={tab}
                onChange={setTab}
            />

            {tab === "deposit" ? (
                <RequestForm type="DEPOSIT" />
            ) : tab === "withdraw" ? (
                <RequestForm type="WITHDRAWAL" />
            ) : (
                <Requests portal="customer" />
            )}
        </>
    );
}

// ADMIN / STAFF OPERATIONS CENTER

function OperationsCenter({
    portal
}: {
    portal: "admin" | "staff";
}) {
    const adminTabs = [
        {
            id: "customers",
            label: "Customers"
        },
        {
            id: "accounts",
            label: "Bank accounts"
        },
        {
            id: "transactions",
            label: "Transactions"
        },
        {
            id: "approvals",
            label: "Deposit / withdrawal approvals"
        },
        {
            id: "loans",
            label: "Loan management"
        },
        {
            id: "flagged",
            label: "Flagged activity"
        }
    ];

    const staffTabs = [
        {
            id: "customers",
            label: "Customer operations"
        },
        {
            id: "accounts",
            label: "Bank accounts"
        },
        {
            id: "transactions",
            label: "Transaction review"
        },
        {
            id: "requests",
            label: "Request review"
        },
        {
            id: "loans",
            label: "Loan assistance"
        }
    ];

    const tabs =
        portal === "admin"
            ? adminTabs
            : staffTabs;

    const searchParams = useSearchParams();

    const requestedTab = searchParams.get("tab");

    const initialTab = tabs.some(
        item => item.id === requestedTab
    )
        ? requestedTab!
        : tabs[0].id;

    const [tab, setTab] = useState(initialTab);

    return (
        <>
            <Heading
                title={
                    portal === "admin"
                        ? "Management center"
                        : "Operations center"
                }
                desc={
                    portal === "admin"
                        ? "Manage customers, accounts, financial requests, transactions and loans."
                        : "Register customers, create accounts and review transactions and loan applications."
                }
            />

            <SectionTabs
                items={tabs}
                value={tab}
                onChange={setTab}
            />

            {tab === "customers" ? (
                <Customers portal={portal} />
            ) : tab === "accounts" ? (
                <Accounts portal={portal} />
            ) : tab === "transactions" ? (
                <Transactions portal={portal} />
            ) : tab === "approvals" || tab === "requests" ? (
                <Requests portal={portal} />
            ) : tab === "loans" ? (
                <Loans portal={portal} />
            ) : tab === "flagged" ? (
                <Transactions
                    portal="admin"
                    flagged
                />
            ) : null}
        </>
    );
}

// MAIN PORTAL PAGE

export default function PortalPage({
    portal,
    section
}: {
    portal: Portal;
    section: string;
}) {
    switch (section) {
        case "dashboard":
            return (
                <Dashboard portal={portal} />
            );

        case "accounts":
            return portal === "customer" ? (
                <CustomerAccountsPage />
            ) : (
                <Accounts portal={portal} />
            );

        case "transfer":
            return portal === "customer" ? (
                <TransferPage />
            ) : (
                <State empty />
            );

        case "transactions":
            return (
                <Transactions portal={portal} />
            );

        case "requests":
            return portal === "customer" ? (
                <CustomerRequestsPage />
            ) : (
                <Requests portal={portal} />
            );

        case "loans":
            return (
                <Loans portal={portal} />
            );

        case "operations":
            return portal === "customer" ? (
                <State empty />
            ) : (
                <OperationsCenter portal={portal} />
            );

        case "bill-pay":
            return portal === "customer" ? (
                <BillPayPage />
            ) : (
                <State empty />
            );

        default:
            return <State empty />;
    }
}