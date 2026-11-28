export type Role =
    | "ADMIN"
    | "STAFF"
    | "CUSTOMER";

export type Person = {
    id: string;
    name: string;
    email: string;
    role: Role;
    status: string;
    verified: boolean;
    phone?: string;
    address?: string;
    createdAt?: string;
    accounts?: Account[];
    history?: Transaction[];
};

export type Account = {
    id: string;
    number: string;
    type: string;
    balance: string;
    status: string;
    ownerId: string;
    owner?: Person;
    label?: string;
    dailyLimit: string;
    singleLimit: string;
    minimumBalance: string;
    createdAt: string;
};

export type Transaction = {
    id: string;
    reference: string;
    type: string;
    status: string;
    amount: string;
    fee: string;
    description: string;
    createdAt: string;
    sender?: {
        id: string;
        number: string;
        ownerId: string;
    };
    receiver?: {
        id: string;
        number: string;
        ownerId: string;
    };
    flagged: boolean;
    flagReason?: string;
};

export type BankRequest = {
    id: string;
    accountId: string;
    account: Account;
    type: string;
    amount: string;
    description: string;
    status: string;
    createdAt: string;
    decisionReason?: string;
};

export type Installment = {
    id: string;
    number: number;
    dueAt: string;
    amount: string;
    paidAt?: string;
    transactionId?: string;
};

export type Loan = {
    id: string;
    customerId: string;
    customer: Person;
    accountId: string;
    account: {
        number: string;
    };
    type: string;
    amount: string;
    duration: number;
    income: string;
    employment: string;
    description: string;
    status: string;
    outstanding: string;
    createdAt: string;
    installments: Installment[];
    notes?: {
        id: string;
        text: string;
        createdAt: string;
    }[];
    decisionReason?: string;
};

export type Page<T> = {
    items: T[];
    total: number;
    page: number;
};

export type Dashboard = {
    accounts: Account[];
    totalCustomers: number;
    balance: string;
    deposit: string;
    withdrawal: string;
    transactionCount: number;
    pendingRequests: number;
    recent: Transaction[];

    months: {
        month: string;
        deposit: number;
        withdrawal: number;
        spending: number;
        volume: number;
        count: number;
    }[];

    distribution: {
        name: string;
        value: number;
    }[];

    loans: {
        name: string;
        value: number;
    }[];

    types: {
        name: string;
        value: number;
    }[];

    newCustomers: number;
    createdAccounts: number;
    verificationPending: number;
    flaggedCount: number;
    pendingTransactions: number;
};