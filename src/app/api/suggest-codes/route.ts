import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const CODE_TEMPLATES: Record<string, any[]> = {
    acne: [
        { code: 'L70.0', description: 'Acne vulgaris', type: 'ICD-10', confidence: 0.98 },
        { code: '99214', description: 'Office visit, established, moderate complexity', type: 'CPT', confidence: 0.95 },
    ],
    eczema: [
        { code: 'L20.9', description: 'Atopic dermatitis, unspecified', type: 'ICD-10', confidence: 0.96 },
        { code: '99213', description: 'Office visit, established, low complexity', type: 'CPT', confidence: 0.92 },
    ],
    psoriasis: [
        { code: 'L40.0', description: 'Psoriasis vulgaris', type: 'ICD-10', confidence: 0.97 },
        { code: '99214', description: 'Office visit, established, moderate complexity', type: 'CPT', confidence: 0.94 },
    ],
    fungal: [
        { code: 'B35.4', description: 'Tinea corporis', type: 'ICD-10', confidence: 0.95 },
        { code: '99203', description: 'Office visit, new, low-moderate complexity', type: 'CPT', confidence: 0.91 },
    ],
    general: [
        { code: 'L98.9', description: 'Disorder of skin, unspecified', type: 'ICD-10', confidence: 0.85 },
        { code: '99213', description: 'Office visit, established, low complexity', type: 'CPT', confidence: 0.88 },
    ],
};

function classifyNote(noteText: string): string {
    const lower = noteText.toLowerCase();
    if (lower.includes('acne')) return 'acne';
    if (lower.includes('eczema') || lower.includes('dermatitis')) return 'eczema';
    if (lower.includes('psoriasis')) return 'psoriasis';
    if (lower.includes('tinea') || lower.includes('fungal')) return 'fungal';
    return 'general';
}

export async function POST(request: NextRequest) {
    try {
        const { soap_note } = await request.json();

        if (!soap_note) {
            return NextResponse.json({ error: "SOAP note required" }, { status: 400 });
        }

        const combinedText = `${soap_note.subjective} ${soap_note.objective} ${soap_note.assessment} ${soap_note.plan}`;
        const category = classifyNote(combinedText);
        const codes = CODE_TEMPLATES[category];

        return NextResponse.json({
            codes,
            mode: 'demo'
        });

    } catch (error) {
        return NextResponse.json({ error: "Failed to suggest codes" }, { status: 500 });
    }
}
