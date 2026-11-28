
import "server-only";
import nodemailer from "nodemailer";

function createTransporter() {
    const user = process.env.GMAIL_USER;
    const password = process.env.GMAIL_APP_PASSWORD;

    if (!user || !password) {
        throw new Error("Gmail SMTP configuration is missing.");
    }

    return nodemailer.createTransport({
        host: "smtp.gmail.com",
        port: 465,
        secure: true,
        auth: {
            user,
            pass: password.replace(/\s/g, "")
        }
    });
}

const actionLabels: Record<string, string> = {
    TRANSFER: "Fund Transfer",
    WITHDRAWAL_REQUEST: "Withdrawal Request",
    LOAN_REPAYMENT: "Loan Repayment"
};

export async function sendSecurityOtpEmail(
    recipient: string,
    code: string,
    action: string
) {
    if (!recipient || !/^\d{6}$/.test(code)) {
        throw new Error("Invalid recipient or OTP.");
    }

    const user = process.env.GMAIL_USER!;

    const transporter = createTransporter();

    const actionLabel =
        actionLabels[action] ??
        "Sensitive Banking Operation";

    const mailOptions = {
        from: {
            name: "NexaBank Security",
            address: user
        },

        to: recipient,

        subject: "NexaBank - Security Verification Code",

        text: `
NexaBank Security Verification

Your OTP is: ${code}

Operation: ${actionLabel}

This code expires in 5 minutes.

Never share this code with anyone.
        `,

        html: `
<!DOCTYPE html>
<html>
<body style="
    margin:0;
    padding:30px;
    background:#f1f5f9;
    font-family:Arial,sans-serif;
">
<div style="
    max-width:520px;
    margin:auto;
    background:white;
    border-radius:16px;
    overflow:hidden;
">
    <div style="
        padding:28px;
        background:#071a32;
        color:white;
    ">
        <h1>NexaBank</h1>
        <p style="color:#8ce9c5">
            SECURE DIGITAL BANKING
        </p>
    </div>

    <div style="padding:30px">
        <p style="color:#059669;font-weight:bold">
            SECURITY VERIFICATION
        </p>

        <h2>Verify your banking operation</h2>

        <p>
            Operation: <strong>${actionLabel}</strong>
        </p>

        <p>Your six-digit verification code:</p>

        <div style="
            padding:24px;
            text-align:center;
            background:#ecfdf5;
            color:#047857;
            font-size:34px;
            font-weight:bold;
            letter-spacing:9px;
            border-radius:12px;
        ">
            ${code}
        </div>

        <p>
            Your verification code expires in
            <strong>5 minutes</strong>.
        </p>

        <p style="
            padding:15px;
            background:#fff7ed;
            color:#9a3412;
            border-radius:8px;
        ">
            Never share your OTP, password or
            transaction PIN with anyone.
        </p>
    </div>

    <div style="
        padding:20px;
        background:#f8fafc;
        text-align:center;
        color:#94a3b8;
        font-size:12px;
    ">
        © 2026 NexaBank. All rights reserved.
    </div>
</div>
</body>
</html>
        `
    };

    return await transporter.sendMail(mailOptions);
}
