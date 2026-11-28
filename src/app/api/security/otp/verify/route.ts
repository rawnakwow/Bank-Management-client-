import { NextResponse } from "next/server";

export async function POST() {
    return NextResponse.json(
        { message: "Security OTP verify endpoint is not configured yet." },
        { status: 501 }
    );
}
