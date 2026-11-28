import { NextResponse } from "next/server";

export async function POST() {
    return NextResponse.json(
        { message: "Security OTP send endpoint is not configured yet." },
        { status: 501 }
    );
}
