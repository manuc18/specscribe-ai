export interface DoctorProfile {
    full_name: string;
    specialty: string;
    clinic_name: string;
    email: string;
    license_number: string;
}

export interface ApiSettings {
    deepgram_key: string;
    anthropic_key: string;
    openai_key: string;
    supabase_url: string;
    supabase_key: string;
}

export interface UserSettings {
    profile: DoctorProfile;
    api: ApiSettings;
    is_demo_mode: boolean;
}

const SETTINGS_KEY = 'specscribe_settings';

const DEFAULT_SETTINGS: UserSettings = {
    profile: {
        full_name: 'Dr. Chaudhary',
        specialty: 'Dermatology',
        clinic_name: 'Derma Clinic',
        email: 'dr.chaudhary@example.com',
        license_number: 'MC-123456',
    },
    api: {
        deepgram_key: '',
        anthropic_key: '',
        openai_key: '',
        supabase_url: '',
        supabase_key: '',
    },
    is_demo_mode: true,
};

export function getSettings(): UserSettings {
    if (typeof window === 'undefined') return DEFAULT_SETTINGS;
    const stored = localStorage.getItem(SETTINGS_KEY);
    return stored ? JSON.parse(stored) : DEFAULT_SETTINGS;
}

export function saveSettings(settings: UserSettings): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export function updateProfile(profile: Partial<DoctorProfile>): UserSettings {
    const settings = getSettings();
    settings.profile = { ...settings.profile, ...profile };
    saveSettings(settings);
    return settings;
}

export function updateApiSettings(api: Partial<ApiSettings>): UserSettings {
    const settings = getSettings();
    settings.api = { ...settings.api, ...api };
    saveSettings(settings);
    return settings;
}

export function setDemoMode(isDemo: boolean): UserSettings {
    const settings = getSettings();
    settings.is_demo_mode = isDemo;
    saveSettings(settings);
    return settings;
}
