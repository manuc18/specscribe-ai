import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
    let body: unknown;
    try {
        body = await req.json();
    } catch {
        return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
    }

    const transcript = (body as { transcript?: unknown } | null)?.transcript;
    if (typeof transcript !== "string" || !transcript.trim()) {
        return NextResponse.json({ error: "A non-empty transcript is required." }, { status: 400 });
    }

    // The generator is not implemented. A demo template is not a transcript-derived note.
    return NextResponse.json(
        { error: "Automated SOAP drafting is unavailable. Enter the note manually." },
        { status: 503 }
    );
}
