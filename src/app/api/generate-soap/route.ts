import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

// Mock SOAP note generation (when Anthropic key is not configured)
const SOAP_TEMPLATES: Record<string, object> = {
    acne: {
        subjective: "Patient presents for follow-up of acne vulgaris. Reports partial improvement with current regimen but complains of persistent painful inflammatory lesions along the jawline and chin. Denies any new medications or dietary changes. Reports occasional stress which worsens breakouts. No systemic symptoms.",
        objective: "Face: Multiple erythematous inflammatory papules (8-10) and 2 tender nodules concentrated on the mandibular ridgeline bilaterally. Scattered open and closed comedones on forehead and nasolabial folds. Post-inflammatory hyperpigmentation on bilateral cheeks. No pustules or cystic lesions noted today. Trunk clear.",
        assessment: "1. Moderate inflammatory acne vulgaris (L70.0) - partially responsive to current therapy\n2. Post-inflammatory hyperpigmentation secondary to acne",
        plan: "1. Continue Doxycycline 100mg PO daily x 4 more weeks\n2. Start Tretinoin 0.05% cream, apply to face at bedtime — counsel on purging phase and sun sensitivity\n3. Continue gentle non-comedogenic cleanser BID\n4. SPF 30+ sunscreen daily\n5. Follow up in 6 weeks to assess response"
    },
    eczema: {
        subjective: "Patient presents with worsening pruritic rash on bilateral antecubital fossae and neck for past 2 weeks. Reports frequent scratching especially at night disrupting sleep. Currently using only emollients. History of childhood atopic dermatitis.",
        objective: "Bilateral antecubital fossae: Erythematous, ill-defined patches with lichenification and scattered excoriations. Fine desquamation noted. Neck: Erythematous patch with mild lichenification on posterior aspect. No vesicles, weeping, or secondary infection.",
        assessment: "1. Atopic dermatitis, moderate flare (L20.9)\n2. Lichenification secondary to chronic scratching",
        plan: "1. Triamcinolone acetonide 0.1% ointment BID to affected areas x 2 weeks\n2. Continue liberal emollient application immediately after bathing\n3. Hydroxyzine 25mg PO at bedtime PRN pruritus\n4. Lukewarm showers, avoid harsh soaps\n5. Follow up in 2-3 weeks"
    },
    psoriasis: {
        subjective: "Patient with known plaque psoriasis presents for routine follow-up. Reports worsening of plaques on elbows and knees over the past month. Scalp involvement causing visible flaking. Joint stiffness in fingers noted in mornings lasting ~30 mins.",
        objective: "Bilateral elbows: Well-demarcated, erythematous plaques with thick silvery-white scale, 4-6 cm. Bilateral knees: Similar plaques, 3-4 cm. Scalp: Diffuse erythematous plaques with adherent scale. Nail exam: Pitting on 4/10 fingernails. PASI score estimated: 8.2 (moderate).",
        assessment: "1. Moderate plaque psoriasis (L40.0) with scalp involvement\n2. Nail psoriasis\n3. Possible early psoriatic arthritis — needs rheumatology workup",
        plan: "1. Calcipotriol/Betamethasone combination ointment BID x 4 weeks\n2. Clobetasol 0.05% shampoo for scalp\n3. Blood work: CBC, CMP, LFTs for systemic therapy prep\n4. Refer to Rheumatology\n5. Follow up in 4 weeks with labs"
    },
    fungal: {
        subjective: "Patient presents with a pruritic, expanding circular rash on the right forearm for 1 week. Reports close contact with a pet cat that recently had a similar lesion.",
        objective: "Right forearm: Solitary, annular plaque ~3 cm with active, erythematous, scaling border and central clearing. No vesicles or pustules. KOH preparation: positive for septate hyphae.",
        assessment: "1. Tinea corporis (B35.4), likely zoophilic origin",
        plan: "1. Luliconazole 1% cream BID x 2 weeks\n2. If no improvement, consider oral Terbinafine 250mg daily\n3. Advise pet veterinary evaluation\n4. Follow up in 2 weeks"
    },
    general: {
        subjective: "Patient presents for dermatological evaluation. Relevant symptoms and history as discussed during the encounter.",
        objective: "Skin examination performed. Clinical findings documented during the consultation.",
        assessment: "1. Clinical assessment based on examination findings — see transcript for details",
        plan: "1. Treatment plan as discussed with patient\n2. Follow up as indicated"
    }
};

function classifyTranscript(transcript: string): string {
    const lower = transcript.toLowerCase();
    if (lower.includes('acne') || lower.includes('pimple') || lower.includes('breakout') || lower.includes('papule')) return 'acne';
    if (lower.includes('eczema') || lower.includes('atopic') || lower.includes('itchy') || lower.includes('pruritic') || lower.includes('scratch')) return 'eczema';
    if (lower.includes('psoriasis') || lower.includes('plaque') || lower.includes('silvery') || lower.includes('scale')) return 'psoriasis';
    if (lower.includes('fungal') || lower.includes('ringworm') || lower.includes('tinea') || lower.includes('circular')) return 'fungal';
    return 'general';
}

async function generateSOAPNote(transcript: string): Promise<any> { // Changed object to any to allow modification of subjective
    const category = classifyTranscript(transcript);
    return { ...SOAP_TEMPLATES[category] || SOAP_TEMPLATES.general }; // Return a copy to avoid modifying the template directly
}

export async function POST(req: NextRequest) {
    try {
        const { transcript, patient_name } = await req.json();

        if (!transcript) {
            return NextResponse.json({ error: "Transcript is required" }, { status: 400 });
        }

        const anthropicKey = process.env.ANTHROPIC_API_KEY;

        // If we have a real API key, we could call Anthropic here
        if (anthropicKey && anthropicKey !== 'sk-ant-xxx' && anthropicKey.length > 20) {
            // Real AI integration would go here
        }

        // Demo Mode: Use mock templates
        const soap_note = await generateSOAPNote(transcript);

        // Add patient context if available
        if (patient_name) {
            soap_note.subjective = `Patient ${patient_name} presented for evaluation. ` + soap_note.subjective;
        }

        return NextResponse.json({
            soap_note,
            mode: 'demo',
            message: 'Generated using demo templates. Connect Anthropic API key for AI-powered generation.'
        });

    } catch (error) {
        console.error("SOAP generation error:", error);
        return NextResponse.json(
            { error: "Failed to generate SOAP note" },
            { status: 500 }
        );
    }
}
