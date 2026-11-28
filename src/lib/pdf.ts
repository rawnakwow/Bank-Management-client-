import { jsPDF } from "jspdf";

import type { Transaction } from "@/types/bank";

import { date } from "./format";

export function receipt(t: Transaction) {
    const doc = new jsPDF();

    doc.setFontSize(24);
    doc.setTextColor(16, 35, 63);

    doc.text("NexaBank", 20, 25);

    doc.setFontSize(12);

    doc.text(
        "SIMULATED TRANSACTION RECEIPT",
        20,
        36
    );

    doc.setDrawColor(203, 213, 225);
    doc.line(20, 43, 190, 43);

    const values = [
        [
            "Reference",
            t.reference
        ],
        [
            "Type",
            t.type
        ],
        [
            "Status",
            t.status
        ],
        [
            "Date",
            date(t.createdAt)
        ],
        [
            "Amount",
            `BDT ${t.amount}`
        ],
        [
            "Fee",
            `BDT ${t.fee ?? 0}`
        ],
        [
            "Sender",
            t.sender?.number ?? "--"
        ],
        [
            "Receiver",
            t.receiver?.number ?? "--"
        ]
    ];

    let y = 55;

    for (const [label, value] of values) {
        doc.setTextColor(100, 116, 139);
        doc.text(label, 20, y);

        doc.setTextColor(16, 35, 63);
        doc.text(value, 72, y);

        y += 12;
    }

    doc.setFontSize(10);

    doc.text(
        "Educational simulation. Not a real banking document.",
        20,
        y + 10
    );

    doc.save(`${t.reference}.pdf`);
}

export function csv(
    filename: string,
    rows: unknown[][]
) {
    const text = rows
        .map((row) =>
            row
                .map((x) => {
                    let s = String(x ?? "");

                    if (/^[=+@\-]/.test(s)) {
                        s = "'" + s;
                    }

                    return (
                        '"' +
                        s.replaceAll('"', '""') +
                        '"'
                    );
                })
                .join(",")
        )
        .join("\r\n");

    const url = URL.createObjectURL(
        new Blob(
            [text],
            {
                type: "text/csv;charset=utf-8"
            }
        )
    );

    const a = document.createElement("a");

    a.href = url;
    a.download = filename;
    a.click();

    URL.revokeObjectURL(url);
}