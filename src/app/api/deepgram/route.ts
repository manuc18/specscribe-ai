import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
    const deepgramApiKey = process.env.DEEPGRAM_API_KEY;

    if (!deepgramApiKey || deepgramApiKey === "dg-xxx" || deepgramApiKey.length < 10) {
        return NextResponse.json(
            { error: "Deepgram API key not configured or placeholder." },
            { status: 500 }
        );
    }

    try {
        // Securely generate a temporary key for the client
        const { createClient } = await import("@deepgram/sdk");
        const deepgram = createClient(deepgramApiKey);

        // Fetch the first project ID associated with this key
        const { result: projectsResult, error: projectsError } = await deepgram.manage.getProjects();
        
        if (projectsError || !projectsResult || projectsResult.projects.length === 0) {
            throw new Error("Could not fetch Deepgram projects. Check API key permissions.");
        }

        const projectId = projectsResult.projects[0].project_id;

        // Create a temporary key that expires in 10 minutes, restricted to the project
        const { result: keyResult, error: keyError } = await deepgram.manage.createProjectKey(projectId, {
            comment: "specscribe-client-temp",
            scopes: ["usage:write"],
            tags: ["specscribe-ai"],
            expiration_date: new Date(Date.now() + 10 * 60 * 1000).toISOString()
        });

        if (keyError || !keyResult) {
            throw new Error("Failed to generate temporary Deepgram key.");
        }

        // Return the temporary, short-lived key to the client!
        return NextResponse.json({ key: keyResult.key });

    } catch (e) {
        console.error("Deepgram Token Error:", e);
        return NextResponse.json(
            { error: "Internal server error generating transcription token." },
            { status: 500 }
        );
    }
}
