import { z } from "zod";

export const amount = z
    .string()
    .regex(
        /^(?:0|[1-9]\d{0,11})(?:\.\d{1,2})?$/,
        "Enter an amount with up to two decimals"
    )
    .refine(
        (v) => /[1-9]/.test(v),
        "Amount must be positive"
    );

const pin = z.string().regex(
    /^\d{4}$/,
    "Enter four digits"
);

const id = z.string().min(1).max(100);

const description = z.string().max(500).default("");

export const loginSchema = z.object({
    email: z.email(),
    password: z.string().min(1).max(128)
});

export const transferSchema = z.object({
    sourceAccountId: id,
    recipientNumber: z.string().regex(/^\d{10}$/),
    amount,
    description,
    pin,
    key: z.uuid()
});

export const requestSchema = z.object({
    accountId: id,
    type: z.enum(["DEPOSIT", "WITHDRAWAL"]),
    amount,
    description
});

export const decisionSchema = z.object({
    decision: z.enum(["APPROVE", "REJECT"]),
    reason: z.string().max(500).default("")
});

export const customerSchema = z.object({
    name: z.string().min(2).max(100),
    email: z.email(),
    password: z.string().min(8).max(72),
    pin,
    phone: z.string().max(40).default(""),
    address: z.string().max(300).default("")
});

export const accountSchema = z.object({
    ownerId: id,
    type: z.enum(["SAVINGS", "CURRENT", "BUSINESS"]),
    label: z.string().max(80).default("")
});

export const accountUpdateSchema = z.object({
    status: z.enum(["ACTIVE", "FROZEN"]).optional(),
    label: z.string().max(80).optional(),
    dailyLimit: amount.optional(),
    singleLimit: amount.optional(),
    minimumBalance: z
        .union([amount, z.literal("0")])
        .optional()
});

export const loanSchema = z.object({
    accountId: id,
    type: z.enum(["Personal", "Business", "Education"]),
    amount,
    duration: z.coerce.number().int().min(1).max(60),
    income: amount,
    employment: z.enum([
        "Employed",
        "Self-employed",
        "Student",
        "Other"
    ]),
    description
});

export const noteSchema = z.object({
    text: z.string().min(1).max(1000)
});

export const repaySchema = z.object({
    pin,
    key: z.uuid()
});