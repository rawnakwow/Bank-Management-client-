import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { z } from "zod";
import Decimal from "decimal.js";

// =========================================================
// BILL CATEGORIES & BILLERS
// =========================================================

export const BILL_CATEGORIES = [
    {
        id: "electricity",
        label: "Electricity",
        billers: [
            { id: "desco", name: "DESCO", accountPattern: /^\d{10,14}$/, hint: "10–14 digit consumer number" },
            { id: "dpdc", name: "DPDC", accountPattern: /^\d{10,14}$/, hint: "10–14 digit consumer number" },
            { id: "wzpdcl", name: "WZPDCL", accountPattern: /^\d{9,13}$/, hint: "9–13 digit meter number" },
        ],
    },
    {
        id: "gas",
        label: "Gas",
        billers: [
            { id: "titas", name: "Titas Gas", accountPattern: /^\d{7,12}$/, hint: "7–12 digit account number" },
            { id: "bakhrabad", name: "Bakhrabad Gas", accountPattern: /^\d{7,12}$/, hint: "7–12 digit account number" },
        ],
    },
    {
        id: "water",
        label: "Water & WASA",
        billers: [
            { id: "dwasa", name: "DWASA (Dhaka)", accountPattern: /^\d{6,12}$/, hint: "6–12 digit bill account" },
            { id: "cwasa", name: "CWASA (Chittagong)", accountPattern: /^\d{6,12}$/, hint: "6–12 digit bill account" },
        ],
    },
    {
        id: "telecom",
        label: "Telecom & Internet",
        billers: [
            { id: "grameenphone", name: "Grameenphone", accountPattern: /^01[3-9]\d{8}$/, hint: "11-digit GP mobile number" },
            { id: "robi", name: "Robi", accountPattern: /^01[3-9]\d{8}$/, hint: "11-digit Robi mobile number" },
            { id: "banglalink", name: "Banglalink", accountPattern: /^01[3-9]\d{8}$/, hint: "11-digit BL mobile number" },
            { id: "bdcom", name: "BDCOM Internet", accountPattern: /^\d{6,12}$/, hint: "6–12 digit subscriber ID" },
        ],
    },
    {
        id: "tv",
        label: "Cable & TV",
        billers: [
            { id: "sky_tv", name: "SKY TV", accountPattern: /^\d{6,12}$/, hint: "6–12 digit subscriber number" },
            { id: "maasranga", name: "Maasranga TV", accountPattern: /^\d{6,12}$/, hint: "6–12 digit subscriber number" },
        ],
    },
    {
        id: "education",
        label: "Education",
        billers: [
            { id: "brac_univ", name: "BRAC University", accountPattern: /^\d{8,10}$/, hint: "8–10 digit student ID" },
            { id: "du", name: "University of Dhaka", accountPattern: /^\d{8,10}$/, hint: "8–10 digit student ID" },
            { id: "buet", name: "BUET", accountPattern: /^\d{7,10}$/, hint: "7–10 digit student number" },
        ],
    },
    {
        id: "insurance",
        label: "Insurance",
        billers: [
            { id: "metlife", name: "MetLife", accountPattern: /^\d{8,14}$/, hint: "8–14 digit policy number" },
            { id: "delta_life", name: "Delta Life", accountPattern: /^\d{8,14}$/, hint: "8–14 digit policy number" },
        ],
    },
    {
        id: "govt",
        label: "Government & Tax",
        billers: [
            { id: "nbr", name: "NBR Income Tax", accountPattern: /^\d{10,12}$/, hint: "10–12 digit TIN number" },
            { id: "city_tax", name: "City Corporation Tax", accountPattern: /^\d{8,12}$/, hint: "Holding number" },
        ],
    },
];

// =========================================================
// VALIDATION SCHEMA
// =========================================================

const billPaySchema = z.object({
    accountId:    z.string().min(1),
    categoryId:   z.string().min(1),
    billerId:     z.string().min(1),
    billAccount:  z.string().min(1).max(20),
    amount:       z.number().positive().max(500000),
    description:  z.string().max(200).default(""),
});

// =========================================================
// GET  /api/bill-pay  — return category & biller catalogue
// =========================================================

export async function GET() {
    const session = await auth();
    if (!session?.user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    return NextResponse.json({ categories: BILL_CATEGORIES });
}

// =========================================================
// POST /api/bill-pay  — process a bill payment
// =========================================================

export async function POST(req: NextRequest) {
    const session = await auth();
    if (!session?.user?.id) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json().catch(() => null);
    const parsed = billPaySchema.safeParse(body);

    if (!parsed.success) {
        return NextResponse.json(
            { error: "Invalid request", details: parsed.error.flatten() },
            { status: 400 }
        );
    }

    const { accountId, categoryId, billerId, billAccount, amount, description } = parsed.data;

    // Validate category & biller exist
    const category = BILL_CATEGORIES.find(c => c.id === categoryId);
    const biller   = category?.billers.find(b => b.id === billerId);
    if (!category || !biller) {
        return NextResponse.json({ error: "Unknown biller" }, { status: 400 });
    }

    // Validate bill account format
    if (!biller.accountPattern.test(billAccount)) {
        return NextResponse.json(
            { error: `Invalid bill account format for ${biller.name}. ${biller.hint}.` },
            { status: 400 }
        );
    }

    const payAmount = new Decimal(amount);
    const fee       = payAmount.mul(0.005).toDecimalPlaces(2); // 0.5% convenience fee

    try {
        const result = await db.$transaction(async (tx) => {
            // Lock and fetch account
            const account = await tx.bankAccount.findFirst({
                where: { id: accountId, ownerId: session.user!.id, status: "ACTIVE" },
            });

            if (!account) {
                throw new Error("Account not found or inactive.");
            }

            const balance  = new Decimal(account.balance.toString());
            const totalOut = payAmount.plus(fee);

            if (balance.lt(totalOut)) {
                throw new Error(
                    `Insufficient balance. Required: ৳${totalOut.toFixed(2)} (including ৳${fee.toFixed(2)} fee).`
                );
            }

            // Check single-transaction limit
            const singleLimit = new Decimal(account.singleLimit.toString());
            if (payAmount.gt(singleLimit)) {
                throw new Error(`Amount exceeds your single-transaction limit of ৳${singleLimit.toFixed(2)}.`);
            }

            // Debit the account
            await tx.bankAccount.update({
                where: { id: accountId },
                data:  { balance: { decrement: totalOut.toNumber() } },
            });

            // Record a Transaction
            const ref = `BILL-${Date.now()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
            const transaction = await tx.transaction.create({
                data: {
                    reference:    ref,
                    actorId:      session.user!.id,
                    senderId:     accountId,
                    type:         "WITHDRAWAL",
                    status:       "COMPLETED",
                    amount:       payAmount.toNumber(),
                    fee:          fee.toNumber(),
                    description:  description ||
                        `Bill payment · ${biller.name} · Acc: ${billAccount}`,
                },
            });

            // Create a ledger entry
            await tx.transactionEntry.create({
                data: {
                    transactionId: transaction.id,
                    accountId,
                    direction: "DEBIT",
                    amount: totalOut.toNumber(),
                },
            });

            return { transaction, fee: fee.toFixed(2), totalDeducted: totalOut.toFixed(2) };
        });

        return NextResponse.json({
            success:      true,
            reference:    result.transaction.reference,
            amount:       amount.toFixed(2),
            fee:          result.fee,
            totalDeducted: result.totalDeducted,
            biller:       biller.name,
            billAccount,
            category:     category.label,
            createdAt:    result.transaction.createdAt,
        });

    } catch (error) {
        const msg = error instanceof Error ? error.message : "Payment failed. Please try again.";
        return NextResponse.json({ error: msg }, { status: 422 });
    }
}
