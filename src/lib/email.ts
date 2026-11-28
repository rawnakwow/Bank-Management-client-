import "server-only";

import nodemailer from "nodemailer";

// ==========================================
// GMAIL SMTP CONFIGURATION
// ==========================================

export function createTransporter() {
    const user = process.env.GMAIL_USER;
    const password = process.env.GMAIL_APP_PASSWORD;

    if (!user || !password) {
        throw new Error(
            "Gmail SMTP configuration is missing."
        );
    }

    return nodemailer.createTransport({
        host: "smtp.gmail.com",
        port: 465,
        secure: true,
        auth: {
            user,
            pass: password.replace(/\s/g, ""),
        },
    });
}

// ==========================================
// BANKING ACTION LABELS
// ==========================================

const actionLabels: Record<string, string> = {
    TRANSFER: "Fund Transfer",
    WITHDRAWAL_REQUEST: "Withdrawal Request",
    LOAN_REPAYMENT: "Loan Repayment",
};

// ==========================================
// SEND LOGIN OTP EMAIL
// ==========================================

export async function sendLoginOtpEmail(
    recipient: string,
    code: string
) {
    if (!recipient || !/^\d{6}$/.test(code)) {
        throw new Error("Invalid email or OTP.");
    }

    const user = process.env.GMAIL_USER;

    if (!user) {
        throw new Error("GMAIL_USER is missing.");
    }

    const transporter = createTransporter();

    const mailOptions = {
        from: `"NexaBank Security" <${user}>`,
        to: recipient,
        subject: "NexaBank | Login Verification Code",
        text: `
Dear NexaBank Customer,

Your login verification code is:

${code}

Your OTP expires in 5 minutes.

Security Notice:
Never share this verification code with anyone.

If you did not request this verification, please contact NexaBank support.

Regards,
NexaBank Security Team
        `,
        html: `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0;padding:30px 15px;background:#f1f5f9;font-family:Arial,sans-serif;">
<div style="max-width:520px;margin:auto;background:#ffffff;border-radius:18px;overflow:hidden;border:1px solid #e2e8f0;">
    <div style="padding:28px;background:#071a32;color:#ffffff;">
        <h1 style="margin:0;font-size:27px;">NexaBank</h1>
        <p style="margin:8px 0 0;color:#8ce9c5;font-size:11px;letter-spacing:2px;">
            SECURE DIGITAL BANKING
        </p>
    </div>
    <div style="padding:30px;">
        <p style="color:#059669;font-size:12px;font-weight:bold;letter-spacing:1.5px;">
            LOGIN VERIFICATION
        </p>
        <h2 style="color:#10233f;font-size:24px;">
            Complete your sign-in
        </h2>
        <p style="color:#475569;margin-top:20px;font-size:14px;">
            Your six-digit verification code:
        </p>
        <div style="padding:24px 10px;margin:15px 0;text-align:center;background:#ecfdf5;border:1px solid #a7f3d0;border-radius:12px;color:#047857;font-size:34px;font-weight:bold;letter-spacing:9px;">
            ${code}
        </div>
        <p style="color:#64748b;font-size:13px;line-height:1.7;">
            This code expires in <strong>5 minutes</strong>.
        </p>
        <div style="padding:15px;background:#fff7ed;border-radius:10px;color:#9a3412;font-size:12px;line-height:1.6;">
            <strong>Security Warning</strong><br>
            Never share your OTP, password or transaction PIN with anyone.
        </div>
    </div>
    <div style="padding:20px;background:#f8fafc;text-align:center;color:#94a3b8;font-size:11px;">
        © 2026 NexaBank. All rights reserved.<br>
        Secure Banking • Trusted Transactions
    </div>
</div>
</body>
</html>
        `,
    };

    return await transporter.sendMail(mailOptions);
}

// ==========================================
// SEND SECURITY OTP EMAIL
// ==========================================

export async function sendSecurityOtpEmail(
    recipient: string,
    code: string,
    action: string
) {
    if (!recipient || !/^\d{6}$/.test(code)) {
        throw new Error("Invalid email or OTP.");
    }

    const user = process.env.GMAIL_USER;

    if (!user) {
        throw new Error("GMAIL_USER is missing.");
    }

    const transporter = createTransporter();

    const actionLabel =
        actionLabels[action] ??
        "Sensitive Banking Operation";

    const mailOptions = {
        from: `"NexaBank Security" <${user}>`,
        to: recipient,
        subject: "NexaBank | Security Verification Code",
        text: `
Dear NexaBank Customer,

Your security verification code is:

${code}

Banking Operation: ${actionLabel}

Your OTP expires in 5 minutes.

Security Notice:
Never share this verification code with anyone.

If you did not request this verification,
please contact NexaBank support.

Regards,
NexaBank Security Team
        `,
        html: `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0;padding:30px 15px;background:#f1f5f9;font-family:Arial,sans-serif;">
<div style="max-width:520px;margin:auto;background:#ffffff;border-radius:18px;overflow:hidden;border:1px solid #e2e8f0;">
    <div style="padding:28px;background:#071a32;color:#ffffff;">
        <h1 style="margin:0;font-size:27px;">NexaBank</h1>
        <p style="margin:8px 0 0;color:#8ce9c5;font-size:11px;letter-spacing:2px;">
            SECURE DIGITAL BANKING
        </p>
    </div>
    <div style="padding:30px;">
        <p style="color:#059669;font-size:12px;font-weight:bold;letter-spacing:1.5px;">
            SECURITY VERIFICATION
        </p>
        <h2 style="color:#10233f;font-size:24px;">
            Verify your banking operation
        </h2>
        <p style="color:#64748b;line-height:1.7;font-size:14px;">
            A security verification request was initiated for the following operation:
        </p>
        <div style="padding:14px;background:#f0fdf4;border-radius:10px;color:#047857;font-weight:bold;">
            ${actionLabel}
        </div>
        <p style="color:#475569;margin-top:25px;font-size:14px;">
            Your six-digit verification code:
        </p>
        <div style="padding:24px 10px;margin:15px 0;text-align:center;background:#ecfdf5;border:1px solid #a7f3d0;border-radius:12px;color:#047857;font-size:34px;font-weight:bold;letter-spacing:9px;">
            ${code}
        </div>
        <p style="color:#64748b;font-size:13px;line-height:1.7;">
            This code expires in <strong>5 minutes</strong>.
        </p>
        <div style="padding:15px;background:#fff7ed;border-radius:10px;color:#9a3412;font-size:12px;line-height:1.6;">
            <strong>Security Warning</strong><br>
            Never share your OTP, password or transaction PIN with anyone.
        </div>
        <p style="margin-top:25px;color:#64748b;font-size:13px;line-height:1.6;">
            If you did not initiate this operation, please contact NexaBank support.
        </p>
    </div>
    <div style="padding:20px;background:#f8fafc;text-align:center;color:#94a3b8;font-size:11px;">
        © 2026 NexaBank. All rights reserved.<br>
        Secure Banking • Trusted Transactions
    </div>
</div>
</body>
</html>
        `,
    };

    return await transporter.sendMail(mailOptions);
}
