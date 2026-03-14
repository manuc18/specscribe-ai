// Local storage abstraction for demo mode
// When Supabase is not configured, we use localStorage for persistence

export interface Patient {
    id: string;
    full_name: string;
    date_of_birth: string;
    gender: string;
    medical_history: string;
    created_at: string;
}

export interface SOAPNote {
    subjective: string;
    objective: string;
    assessment: string;
    plan: string;
}

export interface MedicalCode {
    code: string;
    description: string;
    type: 'ICD-10' | 'CPT';
    confidence: number;
    status: 'suggested' | 'accepted' | 'rejected';
}

export interface LesionAnalysis {
    imageId: string;
    image_src?: string;
    lesion_type: string;
    morphology: string;
    abcde_criteria: {
        asymmetry: string;
        border: string;
        color: string;
        diameter: string;
        evolution: string;
    };
    body_site: string;
    differential_diagnosis: string[];
    concern_level: string;
}

export interface Encounter {
    id: string;
    patient_id: string;
    patient_name: string;
    created_at: string;
    status: 'draft' | 'review' | 'completed';
    transcript: string;
    soap_note: SOAPNote;
    codes: MedicalCode[];
    lesion_analyses: LesionAnalysis[];
    duration_seconds: number;
}

const STORAGE_KEYS = {
    PATIENTS: 'specscribe_patients',
    ENCOUNTERS: 'specscribe_encounters',
    SETTINGS: 'specscribe_settings',
} as const;

// ── PATIENTS ──────────────────────────────────────────────────────────────

const DEMO_PATIENTS: Patient[] = [
    {
        id: 'p-001',
        full_name: 'Rahul Mehta',
        date_of_birth: '1988-03-15',
        gender: 'Male',
        medical_history: 'History of acne vulgaris, no known allergies. Previous treatment with benzoyl peroxide.',
        created_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
        id: 'p-002',
        full_name: 'Priya Sharma',
        date_of_birth: '1995-07-22',
        gender: 'Female',
        medical_history: 'Atopic dermatitis since childhood. Currently on emollients.',
        created_at: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
        id: 'p-003',
        full_name: 'Amit Patel',
        date_of_birth: '1972-11-08',
        gender: 'Male',
        medical_history: 'Type 2 diabetes mellitus. Psoriasis diagnosed 5 years ago. On metformin 500mg BD.',
        created_at: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
        id: 'p-004',
        full_name: 'Ananya Reddy',
        date_of_birth: '2001-01-30',
        gender: 'Female',
        medical_history: 'No significant past medical history. First dermatology visit.',
        created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
        id: 'p-005',
        full_name: 'Vikram Singh',
        date_of_birth: '1965-09-12',
        gender: 'Male',
        medical_history: 'Hypertension, on amlodipine 5mg OD. Multiple seborrheic keratoses. Previous excision of basal cell carcinoma on nose (2022).',
        created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    },
];

export function getPatients(): Patient[] {
    if (typeof window === 'undefined') return DEMO_PATIENTS;
    const stored = localStorage.getItem(STORAGE_KEYS.PATIENTS);
    if (!stored) {
        localStorage.setItem(STORAGE_KEYS.PATIENTS, JSON.stringify(DEMO_PATIENTS));
        return DEMO_PATIENTS;
    }
    return JSON.parse(stored);
}

export function getPatient(id: string): Patient | undefined {
    return getPatients().find(p => p.id === id);
}

export function addPatient(patient: Omit<Patient, 'id' | 'created_at'>): Patient {
    const patients = getPatients();
    const newPatient: Patient = {
        ...patient,
        id: `p-${String(patients.length + 1).padStart(3, '0')}`,
        created_at: new Date().toISOString(),
    };
    patients.push(newPatient);
    localStorage.setItem(STORAGE_KEYS.PATIENTS, JSON.stringify(patients));
    return newPatient;
}

export function updatePatient(id: string, updates: Partial<Patient>): Patient | undefined {
    const patients = getPatients();
    const index = patients.findIndex(p => p.id === id);
    if (index === -1) return undefined;
    patients[index] = { ...patients[index], ...updates };
    localStorage.setItem(STORAGE_KEYS.PATIENTS, JSON.stringify(patients));
    return patients[index];
}

export function deletePatient(id: string): boolean {
    const patients = getPatients();
    const filtered = patients.filter(p => p.id !== id);
    if (filtered.length === patients.length) return false;
    localStorage.setItem(STORAGE_KEYS.PATIENTS, JSON.stringify(filtered));
    return true;
}

// ── ENCOUNTERS ────────────────────────────────────────────────────────────

export function getEncounters(): Encounter[] {
    if (typeof window === 'undefined') return [];
    const stored = localStorage.getItem(STORAGE_KEYS.ENCOUNTERS);
    return stored ? JSON.parse(stored) : [];
}

export function getEncounter(id: string): Encounter | undefined {
    return getEncounters().find(e => e.id === id);
}

export function getEncountersByPatient(patientId: string): Encounter[] {
    return getEncounters().filter(e => e.patient_id === patientId);
}

export function saveEncounter(encounter: Encounter): void {
    const encounters = getEncounters();
    const index = encounters.findIndex(e => e.id === encounter.id);
    if (index >= 0) {
        encounters[index] = encounter;
    } else {
        encounters.push(encounter);
    }
    localStorage.setItem(STORAGE_KEYS.ENCOUNTERS, JSON.stringify(encounters));
}

export function deleteEncounter(id: string): boolean {
    const encounters = getEncounters();
    const filtered = encounters.filter(e => e.id !== id);
    if (filtered.length === encounters.length) return false;
    localStorage.setItem(STORAGE_KEYS.ENCOUNTERS, JSON.stringify(filtered));
    return true;
}

export function createNewEncounter(patientId: string, patientName: string): Encounter {
    return {
        id: `enc-${Date.now()}`,
        patient_id: patientId,
        patient_name: patientName,
        created_at: new Date().toISOString(),
        status: 'draft',
        transcript: '',
        soap_note: { subjective: '', objective: '', assessment: '', plan: '' },
        codes: [],
        lesion_analyses: [],
        duration_seconds: 0,
    };
}

// ── DASHBOARD STATS ───────────────────────────────────────────────────────

export function getDashboardStats() {
    const encounters = getEncounters();
    const patients = getPatients();
    const today = new Date().toDateString();

    const todaysEncounters = encounters.filter(
        e => new Date(e.created_at).toDateString() === today
    );

    const completedToday = todaysEncounters.filter(e => e.status === 'completed').length;
    const pendingReview = encounters.filter(e => e.status === 'review').length;
    const totalDuration = todaysEncounters.reduce((sum, e) => sum + (e.duration_seconds || 0), 0);
    const timeSavedMinutes = Math.round(totalDuration * 0.6 / 60); // estimate 60% time saved

    return {
        patientsToday: todaysEncounters.length,
        totalPatients: patients.length,
        encountersToday: todaysEncounters.length,
        completedToday,
        pendingReview,
        totalEncounters: encounters.length,
        timeSavedMinutes,
        drafts: encounters.filter(e => e.status === 'draft').length,
    };
}

export function getEncounterById(id: string): Encounter | null {
    const encounters = getEncounters();
    return encounters.find(e => e.id === id) || null;
}

export function seedDemoData() {
    const demoPatients: Patient[] = [
        { id: "P-1001", full_name: "Sarah Jenkins", date_of_birth: "1985-06-12", gender: "Female", medical_history: "History of mild eczema, hay fever.", created_at: new Date().toISOString() },
        { id: "P-1002", full_name: "Robert Chen", date_of_birth: "1992-11-23", gender: "Male", medical_history: "No significant history.", created_at: new Date().toISOString() },
        { id: "P-1003", full_name: "Elena Rodriguez", date_of_birth: "1978-04-05", gender: "Female", medical_history: "Psoriasis diagnosed 2015, on biologics.", created_at: new Date().toISOString() },
        { id: "P-1004", full_name: "Marcus Thorne", date_of_birth: "2005-09-30", gender: "Male", medical_history: "Chronic cystic acne.", created_at: new Date().toISOString() },
        { id: "P-1005", full_name: "Linda Wu", date_of_birth: "1962-01-15", gender: "Female", medical_history: "History of SCC excised 2021.", created_at: new Date().toISOString() },
    ];

    const demoEncounters: Encounter[] = [
        {
            id: crypto.randomUUID(),
            patient_id: "P-1001",
            patient_name: "Sarah Jenkins",
            created_at: new Date(Date.now() - 86400000).toISOString(),
            status: 'completed',
            transcript: "Doctor: Hi Sarah, how's the rash? Patient: It's itchy and red on my arms.",
            duration_seconds: 420,
            soap_note: {
                subjective: "Patient presents with a 2-week history of itchy, erythematous rash on bilateral antecubital fossae.",
                objective: "Erythematous, ill-defined patches with mild lichenification. No signs of infection.",
                assessment: "Atopic dermatitis flare.",
                plan: "Apply Triamcinolone 0.1% ointment BID. Use liberal emollients."
            },
            codes: [
                { code: "L20.9", description: "Atopic dermatitis, unspecified", type: 'ICD-10', confidence: 0.98, status: 'accepted' }
            ],
            lesion_analyses: []
        },
        {
            id: crypto.randomUUID(),
            patient_id: "P-1004",
            patient_name: "Marcus Thorne",
            created_at: new Date(Date.now() - 172800000).toISOString(),
            status: 'completed',
            transcript: "Doctor: Welcome back Marcus. Any improvement with the new wash? Patient: My face is less oily but I still get deep cysts.",
            duration_seconds: 600,
            soap_note: {
                subjective: "Follow-up for cystic acne. Reports improvement in oiliness but persistent inflammatory nodules.",
                objective: "Multiple inflammatory papules and 3 deeper cysts on mandibular line. Minimal scarring noted.",
                assessment: "Inflammatory acne vulgaris, moderate to severe.",
                plan: "Start Doxycycline 100mg BID. Continue Tretinoin at night."
            },
            codes: [
                { code: "L70.0", description: "Acne vulgaris", type: 'ICD-10', confidence: 0.99, status: 'accepted' }
            ],
            lesion_analyses: []
        }
    ];

    localStorage.setItem(STORAGE_KEYS.PATIENTS, JSON.stringify(demoPatients));
    localStorage.setItem(STORAGE_KEYS.ENCOUNTERS, JSON.stringify(demoEncounters));
}

export function getPatientById(id: string): Patient | null {
    const patients = getPatients();
    return patients.find(p => p.id === id) || null;
}
