"use client";

import { useEffect, useState } from "react";
import { Save, User, Key, Globe, CheckCircle2, AlertCircle, Database, Sparkles } from "lucide-react";
import { getSettings, saveSettings, UserSettings } from "@/lib/settings-storage";
import { seedDemoData } from "@/lib/storage";
import { cn } from "@/lib/utils";

export default function SettingsPage() {
    const [settings, setSettings] = useState<UserSettings | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');

    useEffect(() => {
        setSettings(getSettings());
    }, []);

    const handleSave = () => {
        if (!settings) return;
        setIsSaving(true);
        setSaveStatus('idle');

        try {
            saveSettings(settings);
            setSaveStatus('success');
            setTimeout(() => setSaveStatus('idle'), 3000);
        } catch (e) {
            setSaveStatus('error');
        } finally {
            setIsSaving(false);
        }
    };

    if (!settings) return null;

    return (
        <div className="max-w-4xl space-y-8 pb-20">
            <header className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-white mb-2">Settings</h1>
                    <p className="text-muted-foreground">Configure your clinical environment and AI integrations.</p>
                </div>
                <button
                    onClick={handleSave}
                    disabled={isSaving}
                    className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-black px-6 py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-primary/20 disabled:opacity-50"
                >
                    {isSaving ? "Saving..." : <><Save size={18} /> Save Changes</>}
                </button>
            </header>

            {saveStatus === 'success' && (
                <div className="bg-green-500/10 border border-green-500/20 text-green-500 p-4 rounded-xl flex items-center gap-3 animate-in fade-in slide-in-from-top-4">
                    <CheckCircle2 size={20} />
                    <p className="text-sm font-medium">Settings saved successfully!</p>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-8">
                {/* Profile Section */}
                <div className="md:col-span-1 md:border-r md:border-border/50 md:pr-8">
                    <div className="flex items-center gap-2 text-primary mb-4">
                        <User size={20} />
                        <h2 className="font-bold uppercase tracking-widest text-xs">Doctor Profile</h2>
                    </div>
                    <p className="text-xs text-muted-foreground mb-6">These details will appear on your generated SOAP notes and EHR summaries.</p>

                    <div className="space-y-4">
                        <SettingField
                            label="Full Name"
                            value={settings.profile.full_name}
                            onChange={(v) => setSettings({ ...settings, profile: { ...settings.profile, full_name: v } })}
                        />
                        <SettingField
                            label="Specialty"
                            value={settings.profile.specialty}
                            onChange={(v) => setSettings({ ...settings, profile: { ...settings.profile, specialty: v } })}
                        />
                        <SettingField
                            label="Clinic Name"
                            value={settings.profile.clinic_name}
                            onChange={(v) => setSettings({ ...settings, profile: { ...settings.profile, clinic_name: v } })}
                        />
                        <SettingField
                            label="Email Address"
                            value={settings.profile.email}
                            onChange={(v) => setSettings({ ...settings, profile: { ...settings.profile, email: v } })}
                        />
                    </div>
                </div>

                {/* API Section */}
                <div className="md:col-span-2 space-y-8">
                    <section>
                        <div className="flex items-center gap-3 mb-6">
                            <div className="flex items-center gap-2 text-primary">
                                <Key size={20} />
                                <h2 className="font-bold uppercase tracking-widest text-xs">AI API Configuration</h2>
                            </div>
                            <div className={cn(
                                "text-[10px] px-2 py-0.5 rounded-full font-bold uppercase",
                                settings.is_demo_mode ? "bg-primary/10 text-primary border border-primary/20" : "bg-green-500/10 text-green-500 border border-green-500/20"
                            )}>
                                {settings.is_demo_mode ? "Demo Mode" : "Live Mode"}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <SettingField
                                label="Deepgram API Key"
                                type="password"
                                placeholder="dg_xxxxxxxxxxxxxxxx"
                                value={settings.api.deepgram_key}
                                onChange={(v) => setSettings({ ...settings, api: { ...settings.api, deepgram_key: v } })}
                            />
                            <SettingField
                                label="Anthropic Key"
                                type="password"
                                placeholder="sk-ant-xxxxxxxxxxxxxxxx"
                                value={settings.api.anthropic_key}
                                onChange={(v) => setSettings({ ...settings, api: { ...settings.api, anthropic_key: v } })}
                            />
                        </div>
                    </section>

                    <section className="bg-secondary/20 border border-border/50 rounded-2xl p-6">
                        <div className="flex items-start gap-4">
                            <div className="p-3 bg-primary/10 rounded-xl text-primary">
                                <Globe size={24} />
                            </div>
                            <div className="flex-1">
                                <div className="flex items-center justify-between mb-2">
                                    <h3 className="font-bold text-white">Demo Mode</h3>
                                    <button
                                        onClick={() => setSettings({ ...settings, is_demo_mode: !settings.is_demo_mode })}
                                        className={cn(
                                            "w-12 h-6 rounded-full transition-all relative",
                                            settings.is_demo_mode ? "bg-primary" : "bg-muted"
                                        )}
                                    >
                                        <div className={cn(
                                            "absolute top-1 w-4 h-4 rounded-full bg-black transition-all",
                                            settings.is_demo_mode ? "left-7" : "left-1"
                                        )} />
                                    </button>
                                </div>
                                <p className="text-sm text-muted-foreground">
                                    When enabled, the application uses mock data and simulated AI responses.
                                    Disable this only after you have configured valid API keys for Deepgram and Anthropic.
                                </p>
                            </div>
                        </div>
                    </section>

                    {/* Infrastructure */}
                    <section>
                        <div className="flex items-center gap-2 text-primary mb-4">
                            <AlertCircle size={20} />
                            <h2 className="font-bold uppercase tracking-widest text-xs">Backend Infrastructure</h2>
                        </div>
                        <div className="space-y-4">
                            <SettingField
                                label="Supabase Project URL"
                                placeholder="https://xyz.supabase.co"
                                value={settings.api.supabase_url}
                                onChange={(v) => setSettings({ ...settings, api: { ...settings.api, supabase_url: v } })}
                            />
                            <SettingField
                                label="Supabase Anon Key"
                                type="password"
                                placeholder="eyJhbG..."
                                value={settings.api.supabase_key}
                                onChange={(v) => setSettings({ ...settings, api: { ...settings.api, supabase_key: v } })}
                            />
                        </div>
                    </section>

                    {/* Demo Tools */}
                    <section className="pt-8 border-t border-border/20">
                        <div className="bg-primary/5 border border-primary/20 rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                            <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                    <Sparkles size={16} className="text-primary" />
                                    <h3 className="font-bold text-white">Seed Demo Data</h3>
                                </div>
                                <p className="text-sm text-muted-foreground/60">Instantly populate with sample patients and encounters for your video demo.</p>
                            </div>
                            <button
                                onClick={() => {
                                    seedDemoData();
                                    alert("Demo data seeded! The page will now reload.");
                                    window.location.reload();
                                }}
                                className="w-full sm:w-auto bg-primary/20 hover:bg-primary text-primary hover:text-black px-6 py-2.5 rounded-xl font-bold transition-all border border-primary/30"
                            >
                                Seed Data
                            </button>
                        </div>
                    </section>

                    {/* Reset Data Section */}
                    <section className="pt-8 border-t border-red-500/20">
                        <div className="bg-red-500/5 border border-red-500/20 rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                            <div className="space-y-1">
                                <h3 className="font-bold text-red-400">Clear Application Data</h3>
                                <p className="text-sm text-red-500/60">This will permanently delete all local patients, encounters, and settings.</p>
                            </div>
                            <button
                                onClick={() => {
                                    if (confirm("Are you absolutely sure? This will delete all your local clinical data and reset settings. This action cannot be undone.")) {
                                        localStorage.clear();
                                        window.location.reload();
                                    }
                                }}
                                className="w-full sm:w-auto bg-red-500/20 hover:bg-red-500 text-red-400 hover:text-white px-6 py-2.5 rounded-xl font-bold transition-all border border-red-500/30"
                            >
                                Reset Everything
                            </button>
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
}

function SettingField({ label, value, onChange, type = "text", placeholder }: {
    label: string,
    value: string,
    onChange: (v: string) => void,
    type?: string,
    placeholder?: string
}) {
    return (
        <div className="space-y-1.5">
            <label className="text-[10px] font-bold uppercase text-muted-foreground tracking-wider">{label}</label>
            <input
                type={type}
                placeholder={placeholder}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="w-full bg-card/50 border border-border/50 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all placeholder:text-muted-foreground/30"
            />
        </div>
    );
}

