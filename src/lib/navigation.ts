import {
    LayoutDashboard,
    Wallet,
    ArrowLeftRight,
    History,
    ArrowDownUp,
    Landmark,
    Users,
    ShieldCheck,
    Receipt
} from "lucide-react";

const shared = [
    {
        label: "Overview",
        section: "dashboard",
        icon: LayoutDashboard
    }
];

// Exactly 12 primary screens across public,
// customer, admin and staff areas.
//
// Detailed workflows live in tabs and dialogs
// inside the two management centers.

export const nav = {
    customer: [
        ...shared,

        {
            label: "My accounts",
            section: "accounts",
            icon: Wallet
        },

        {
            label: "Fund transfer",
            section: "transfer",
            icon: ArrowLeftRight
        },

        {
            label: "Transactions",
            section: "transactions",
            icon: History
        },

        {
            label: "Deposit & withdrawal",
            section: "requests",
            icon: ArrowDownUp
        },

        {
            label: "Loans",
            section: "loans",
            icon: Landmark
        },

        {
            label: "Bill payments",
            section: "bill-pay",
            icon: Receipt
        }
    ],

    admin: [
        ...shared,

        {
            label: "Management center",
            section: "operations",
            icon: ShieldCheck
        }
    ],

    staff: [
        ...shared,

        {
            label: "Operations center",
            section: "operations",
            icon: Users
        }
    ]
};

export type Portal = keyof typeof nav;