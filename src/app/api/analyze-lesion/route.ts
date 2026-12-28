import { NextResponse } from "next/server";

export async function POST() {
    return NextResponse.json({ error: "Image analysis is unavailable." }, { status: 503 });
}
