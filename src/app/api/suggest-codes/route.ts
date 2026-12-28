import { NextResponse } from "next/server";

export async function POST() {
    return NextResponse.json({ error: "Billing code suggestions are unavailable." }, { status: 503 });
}
