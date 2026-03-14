import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const MOCK_ANALYSES = [
    {
        lesion_type: 'Papule / Nodule',
        morphology: 'Erythematous, dome-shaped papule with smooth surface. Approximately 5mm in diameter. Well-circumscribed borders. No ulceration or crusting observed.',
        abcde_criteria: {
            asymmetry: 'Symmetric',
            border: 'Regular, well-defined',
            color: 'Uniform erythematous (pink-red)',
            diameter: '< 6mm',
            evolution: 'Cannot assess from single image',
        },
        body_site: 'Face / Upper extremity',
        differential_diagnosis: ['Acne vulgaris (inflammatory papule)', 'Insect bite reaction', 'Folliculitis'],
        concern_level: 'Benign',
    },
    {
        lesion_type: 'Plaque',
        morphology: 'Well-demarcated, erythematous plaque with silvery-white scale. Approximately 3x4 cm. Borders are sharply defined. Surface demonstrates micaceous scaling.',
        abcde_criteria: {
            asymmetry: 'Symmetric',
            border: 'Regular, well-defined',
            color: 'Erythematous base with white-silver scale',
            diameter: '> 6mm (approximately 3-4cm)',
            evolution: 'Cannot assess from single image',
        },
        body_site: 'Extensor surface',
        differential_diagnosis: ['Plaque psoriasis', 'Nummular eczema', 'Tinea corporis'],
        concern_level: 'Benign',
    },
    {
        lesion_type: 'Macule',
        morphology: 'Irregularly pigmented macule with variegated shades of brown and black. Asymmetric shape with notched, ill-defined borders. Approximately 8mm in diameter.',
        abcde_criteria: {
            asymmetry: 'Asymmetric',
            border: 'Irregular / Scalloped',
            color: 'Variegated (dark brown, black, tan)',
            diameter: '> 6mm',
            evolution: 'Reported growth by patient',
        },
        body_site: 'Back / Trunk',
        differential_diagnosis: ['Atypical Nevus', 'Malignant Melanoma', 'Pigmented Basal Cell Carcinoma'],
        concern_level: 'Suspicious - Biopsy recommended',
    }
];

export async function POST(request: NextRequest) {
    try {
        const { image } = await request.json();

        if (!image) {
            return NextResponse.json({ error: "Image data required" }, { status: 400 });
        }

        const openaiKey = process.env.OPENAI_API_KEY;

        // Check if we have a real OpenAI key for GPT-4o Vision
        if (openaiKey && openaiKey !== 'sk-xxx' && openaiKey.length > 20) {
            // TODO: Use OpenAI API for real vision analysis
        }

        // Demo mode: Return a random mock analysis
        const analysis = MOCK_ANALYSES[Math.floor(Math.random() * MOCK_ANALYSES.length)];

        return NextResponse.json({
            analysis,
            mode: 'demo'
        });

    } catch (error) {
        return NextResponse.json({ error: "Failed to analyze lesion" }, { status: 500 });
    }
}
