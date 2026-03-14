// AI Mock responses for demo mode (when API keys are not configured)
// These provide realistic-looking AI outputs so the full flow can be demonstrated

import type { SOAPNote, MedicalCode, LesionAnalysis } from './storage';

// Simulated delay to feel realistic
function delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// ── SOAP NOTE GENERATION ──────────────────────────────────────────────────

const SOAP_TEMPLATES: Record<string, SOAPNote> = {
    acne: {
        subjective: "Patient presents for follow-up of acne vulgaris. Reports partial improvement with current regimen but complains of persistent painful inflammatory lesions along the jawline and chin. Denies any new medications or dietary changes. Reports occasional stress at work which worsens breakouts. No systemic symptoms.",
        objective: "Face: Multiple erythematous inflammatory papules (8-10) and 2 tender nodules concentrated on the mandibular ridgeline bilaterally. Scattered open and closed comedones on forehead and nasolabial folds. Post-inflammatory hyperpigmentation on bilateral cheeks. No pustules or cystic lesions noted today. Trunk clear.",
        assessment: "1. Moderate inflammatory acne vulgaris (L70.0) - partially responsive to current therapy\n2. Post-inflammatory hyperpigmentation secondary to acne",
        plan: "1. Continue Doxycycline 100mg PO daily x 4 more weeks\n2. Start Tretinoin 0.05% cream, apply to face at bedtime (HS) — counsel on purging phase and sun sensitivity\n3. Continue gentle non-comedogenic cleanser BID\n4. Add SPF 30+ sunscreen daily (mandatory with retinoid)\n5. Follow up in 6 weeks to assess response\n6. If inadequate improvement, consider switching to isotretinoin — discuss risks/benefits at next visit"
    },
    eczema: {
        subjective: "Patient presents with worsening pruritic rash on bilateral antecubital fossae and neck for past 2 weeks. Reports frequent scratching especially at night disrupting sleep. Currently using only emollients. History of childhood atopic dermatitis. Denies new soaps, detergents, or contact exposures. No fever.",
        objective: "Bilateral antecubital fossae: Erythematous, ill-defined patches with lichenification and scattered excoriations. Fine desquamation noted. Neck: Erythematous patch with mild lichenification on posterior aspect. No vesicles, weeping, or secondary infection. Remainder of skin exam unremarkable. Nails: No pitting.",
        assessment: "1. Atopic dermatitis, moderate flare (L20.9)\n2. Lichenification secondary to chronic scratching",
        plan: "1. Triamcinolone acetonide 0.1% ointment BID to affected areas x 2 weeks, then taper to daily\n2. Continue liberal emollient application (Cetaphil/Vanicream) immediately after bathing\n3. Hydroxyzine 25mg PO at bedtime PRN pruritus for 2 weeks\n4. Lukewarm showers, avoid hot water and harsh soaps\n5. Follow up in 2-3 weeks; if not improved, consider Dupixumab referral"
    },
    psoriasis: {
        subjective: "Patient with known plaque psoriasis presents for routine follow-up. Reports worsening of plaques on elbows and knees over the past month. Scalp involvement causing visible flaking and social embarrassment. Joint stiffness in fingers noted in mornings lasting ~30 mins. Currently on topical steroids intermittently.",
        objective: "Bilateral elbows: Well-demarcated, erythematous plaques with thick silvery-white scale, 4-6 cm in diameter. Bilateral knees: Similar plaques, 3-4 cm. Scalp: Diffuse erythematous plaques with adherent scale extending 1 cm beyond hairline. Auspitz sign positive. Nail exam: Pitting on 4/10 fingernails, oil spots on 2 nails. PASI score estimated: 8.2 (moderate).",
        assessment: "1. Moderate plaque psoriasis (L40.0) with scalp involvement\n2. Nail psoriasis\n3. Possible early psoriatic arthritis — needs rheumatology workup",
        plan: "1. Calcipotriol/Betamethasone dipropionate combination ointment to body plaques BID x 4 weeks\n2. Clobetasol 0.05% shampoo for scalp, 15 min application then rinse, alternate days\n3. Blood work: CBC, CMP, LFTs in preparation for systemic therapy discussion\n4. Refer to Rheumatology for joint symptom evaluation\n5. Discuss biologic therapy (e.g., secukinumab, adalimumab) at next visit if topicals insufficient\n6. Follow up in 4 weeks with labs"
    },
    fungal: {
        subjective: "Patient presents with a pruritic, expanding circular rash on the right forearm for 1 week. Reports close contact with a pet cat that recently had a similar lesion. Denies any prior skin conditions. No fever or systemic symptoms.",
        objective: "Right forearm (dorsal aspect): Solitary, well-defined annular plaque approximately 3 cm in diameter with an active, erythematous, scaling border and central clearing. No vesicles or pustules. No satellite lesions. KOH preparation: positive for septate, branching hyphae.",
        assessment: "1. Tinea corporis (B35.4), likely zoophilic (M. canis suspected)\n2. Rule out granuloma annulare (less likely given KOH positivity)",
        plan: "1. Luliconazole 1% cream, apply BID to lesion and 2 cm beyond border x 2 weeks\n2. If no improvement in 2 weeks, consider oral Terbinafine 250mg daily x 2 weeks\n3. Advise pet veterinary evaluation\n4. Hand hygiene after animal contact\n5. Follow up in 2 weeks; return sooner if spreading"
    },
    general: {
        subjective: "Patient presents for evaluation of a skin concern. Reports symptoms as described during the encounter. Relevant history has been noted.",
        objective: "Skin examination performed. Findings documented as discussed during the encounter. [Further details to be completed upon review of transcript]",
        assessment: "1. Differential diagnosis under consideration based on clinical findings\n2. [To be completed upon full transcript review]",
        plan: "1. Treatment plan discussed with patient\n2. Prescriptions as indicated during encounter\n3. Follow up as discussed\n4. Return sooner if symptoms worsen"
    }
};

export async function generateSOAPNote(transcript: string): Promise<SOAPNote> {
    await delay(1500); // Simulate AI processing

    const lower = transcript.toLowerCase();
    if (lower.includes('acne') || lower.includes('pimple') || lower.includes('breakout')) {
        return SOAP_TEMPLATES.acne;
    }
    if (lower.includes('eczema') || lower.includes('atopic') || lower.includes('itchy') || lower.includes('pruritic')) {
        return SOAP_TEMPLATES.eczema;
    }
    if (lower.includes('psoriasis') || lower.includes('plaque') || lower.includes('silvery')) {
        return SOAP_TEMPLATES.psoriasis;
    }
    if (lower.includes('fungal') || lower.includes('ringworm') || lower.includes('tinea') || lower.includes('circle')) {
        return SOAP_TEMPLATES.fungal;
    }
    return SOAP_TEMPLATES.general;
}

// ── MEDICAL CODE SUGGESTION ───────────────────────────────────────────────

const CODE_TEMPLATES: Record<string, MedicalCode[]> = {
    acne: [
        { code: 'L70.0', description: 'Acne vulgaris', type: 'ICD-10', confidence: 0.97, status: 'suggested' },
        { code: 'L81.1', description: 'Chloasma (post-inflammatory hyperpigmentation)', type: 'ICD-10', confidence: 0.82, status: 'suggested' },
        { code: '99214', description: 'Office visit, established, moderate complexity', type: 'CPT', confidence: 0.94, status: 'suggested' },
    ],
    eczema: [
        { code: 'L20.9', description: 'Atopic dermatitis, unspecified', type: 'ICD-10', confidence: 0.95, status: 'suggested' },
        { code: 'L28.0', description: 'Lichen simplex chronicus (lichenification)', type: 'ICD-10', confidence: 0.78, status: 'suggested' },
        { code: '99213', description: 'Office visit, established, low complexity', type: 'CPT', confidence: 0.91, status: 'suggested' },
    ],
    psoriasis: [
        { code: 'L40.0', description: 'Psoriasis vulgaris', type: 'ICD-10', confidence: 0.96, status: 'suggested' },
        { code: 'L40.50', description: 'Arthropathic psoriasis, unspecified', type: 'ICD-10', confidence: 0.68, status: 'suggested' },
        { code: '99214', description: 'Office visit, established, moderate complexity', type: 'CPT', confidence: 0.93, status: 'suggested' },
    ],
    fungal: [
        { code: 'B35.4', description: 'Tinea corporis', type: 'ICD-10', confidence: 0.95, status: 'suggested' },
        { code: '87220', description: 'KOH prep, tissue exam for fungi', type: 'CPT', confidence: 0.97, status: 'suggested' },
        { code: '99203', description: 'Office visit, new patient, low-moderate complexity', type: 'CPT', confidence: 0.90, status: 'suggested' },
    ],
    general: [
        { code: 'L98.9', description: 'Disorder of skin, unspecified', type: 'ICD-10', confidence: 0.70, status: 'suggested' },
        { code: '99213', description: 'Office visit, established, low complexity', type: 'CPT', confidence: 0.85, status: 'suggested' },
    ],
};

export async function suggestMedicalCodes(soapNote: SOAPNote): Promise<MedicalCode[]> {
    await delay(1000);

    const combined = `${soapNote.subjective} ${soapNote.objective} ${soapNote.assessment} ${soapNote.plan}`.toLowerCase();
    if (combined.includes('acne') || combined.includes('l70')) return CODE_TEMPLATES.acne;
    if (combined.includes('atopic') || combined.includes('eczema') || combined.includes('dermatitis')) return CODE_TEMPLATES.eczema;
    if (combined.includes('psoriasis') || combined.includes('l40')) return CODE_TEMPLATES.psoriasis;
    if (combined.includes('tinea') || combined.includes('fungal') || combined.includes('ringworm')) return CODE_TEMPLATES.fungal;
    return CODE_TEMPLATES.general;
}

// ── LESION IMAGE ANALYSIS ─────────────────────────────────────────────────

export async function analyzeLesionImage(_imageBase64: string): Promise<Omit<LesionAnalysis, 'imageId'>> {
    await delay(2000); // Simulate image analysis

    // Return a realistic-looking analysis
    const analyses = [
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
    ];

    return analyses[Math.floor(Math.random() * analyses.length)];
}

// ── DEMO TRANSCRIPT SIMULATION ────────────────────────────────────────────

const DEMO_TRANSCRIPTS = [
    "So what brings you in today? ",
    "I've been having these red bumps on my face, mainly around my jawline. ",
    "They're painful and some of them are really big. ",
    "How long has this been going on? ",
    "About three months now. I tried some over the counter creams but nothing is working. ",
    "Let me take a closer look. I can see inflammatory papules and a couple of nodules along the mandibular area. ",
    "There's also some post-inflammatory hyperpigmentation on your cheeks from previous lesions. ",
    "Any family history of acne? ",
    "Yes, my brother had severe acne as a teenager. ",
    "Okay, so this looks like moderate inflammatory acne vulgaris. ",
    "I'd like to start you on Doxycycline 100mg once daily, and we'll add Tretinoin 0.05% cream at bedtime. ",
    "Make sure to use sunscreen daily since the Tretinoin will make your skin more sensitive to the sun. ",
    "Let's follow up in six weeks to see how you're responding. ",
];

export function getDemoTranscriptChunks(): string[] {
    return DEMO_TRANSCRIPTS;
}
