import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
    const deepgramApiKey = process.env.DEEPGRAM_API_KEY;

    if (!deepgramApiKey) {
        return NextResponse.json(
            { error: "Deepgram API key not configured. Set DEEPGRAM_API_KEY in your .env.local file." },
            { status: 500 }
        );
    }

    // Basic validation: Deepgram keys typically start with certain prefixes
    if (deepgramApiKey === "dg-xxx" || deepgramApiKey.length < 10) {
        return NextResponse.json(
            { error: "Deepgram API key appears to be a placeholder. Please set a valid key in .env.local" },
            { status: 500 }
        );
    }

    // MVP: Return the API key directly to the client.
    // In production, we should generate an ephemeral key (which requires Project ID).
    return NextResponse.json({ key: deepgramApiKey });
}
