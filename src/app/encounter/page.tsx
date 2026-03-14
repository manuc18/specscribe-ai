"use client";

import { useState, useEffect } from "react";
import { Save, FileText, Sparkles, UserPlus, CheckCircle2, Loader2, ArrowLeft } from "lucide-react";
import { AudioRecorder } from "@/components/AudioRecorder";
import { TranscriptViewer } from "@/components/TranscriptViewer";
import { LesionImagePanel, LesionImage } from "@/components/LesionImagePanel";
import { getPatients, Patient, createNewEncounter, saveEncounter, Encounter } from "@/lib/storage";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function EncounterPage() {
    const router = useRouter();
    const [patients, setPatients] = useState<Patient[]>([]);
    const [selectedPatientId, setSelectedPatientId] = useState<string>("");
    const [encounter, setEncounter] = useState<Encounter | null>(null);
    const [isGenerating, setIsGenerating] = useState(false);
    const [isCoding, setIsCoding] = useState(false);
    const [statusMessage, setStatusMessage] = useState("");

    useEffect(() => {
        const p = getPatients();
        setPatients(p);
        if (p.length > 0) {
            setSelectedPatientId(p[0].id);
        }
    }, []);

    const startNewEncounter = () => {
        const patient = patients.find(p => p.id === selectedPatientId);
        if (!patient) return;

        const newEnc = createNewEncounter(patient.id, patient.full_name);
        setEncounter(newEnc);
    };

    const handleTranscriptUpdate = (newText: string) => {
        if (!encounter) return;
        setEncounter(prev => prev ? {
            ...prev,
            transcript: prev.transcript + newText
        } : null);
    };

    const generateSOAP = async () => {
        if (!encounter?.transcript) return;
        setIsGenerating(true);
        setStatusMessage("AI is analyzing transcript...");

        try {
            const res = await fetch("/api/generate-soap", {
                method: "POST",
                body: JSON.stringify({
                    transcript: encounter.transcript,
                    patient_name: encounter.patient_name
                })
            });

            if (!res.ok) throw new Error("Generation failed");
            const data = await res.json();

            setEncounter(prev => prev ? {
                ...prev,
                soap_note: data.soap_note
            } : null);

            setStatusMessage("SOAP note generated successfully");
            setTimeout(() => setStatusMessage(""), 3000);
        } catch (e) {
            setStatusMessage("Error generating SOAP note");
        } finally {
            setIsGenerating(false);
        }
    };

    const suggestCodes = async () => {
        if (!encounter?.soap_note.assessment) return;
        setIsCoding(true);
        setStatusMessage("Suggesting medical codes...");

        try {
            const res = await fetch("/api/suggest-codes", {
                method: "POST",
                body: JSON.stringify({ soap_note: encounter.soap_note })
            });

            if (!res.ok) throw new Error("Coding suggestion failed");
            const data = await res.json();

            setEncounter(prev => prev ? {
                ...prev,
                codes: data.codes.map((c: any) => ({ ...c, status: 'suggested' }))
            } : null);

            setStatusMessage("Medical codes suggested");
            setTimeout(() => setStatusMessage(""), 3000);
        } catch (e) {
            setStatusMessage("Error suggesting codes");
        } finally {
            setIsCoding(false);
        }
    };

    const handleSaveEncounter = (status: Encounter['status'] = 'draft') => {
        if (!encounter) return;
        const finalEnc = { ...encounter, status };
        saveEncounter(finalEnc);
        setStatusMessage(`Encounter saved as ${status}`);
        setTimeout(() => router.push("/"), 1500);
    };

    if (!encounter) {
        return (
            <div className="flex flex-col items-center justify-center h-[calc(100vh-10rem)] space-y-8 animate-in fade-in zoom-in-95">
                <div className="text-center space-y-2">
                    <h1 className="text-4xl font-bold text-white tracking-tight">New Clinical Encounter</h1>
                    <p className="text-muted-foreground">Select a patient to begin recording the consultation.</p>
                </div>

                <div className="bg-card border border-border/50 rounded-3xl p-8 w-full max-w-md shadow-2xl">
                    <div className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Select Patient</label>
                            <select
                                className="w-full bg-secondary/30 border border-border/50 rounded-xl p-4 text-white focus:outline-none focus:ring-2 focus:ring-primary/20"
                                value={selectedPatientId}
                                onChange={(e) => setSelectedPatientId(e.target.value)}
                            >
                                {patients.map(p => (
                                    <option key={p.id} value={p.id}>{p.full_name} ({p.id})</option>
                                ))}
                            </select>
                        </div>
                        <button
                            onClick={startNewEncounter}
                            disabled={!selectedPatientId}
                            className="w-full bg-primary hover:bg-primary/90 text-black font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-primary/20 disabled:opacity-50"
                        >
                            Begin Encounter
                        </button>
                        <Link href="/patients" className="flex items-center justify-center gap-2 text-sm text-primary hover:underline group">
                            <UserPlus size={16} className="group-hover:scale-110 transition-transform" />
                            Enroll New Patient
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="h-[calc(100vh-6rem)] flex flex-col space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <header className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <button onClick={() => setEncounter(null)} className="p-2 rounded-xl bg-card border border-border hover:bg-muted transition-all">
                        <ArrowLeft size={18} />
                    </button>
                    <div>
                        <h1 className="text-2xl font-bold text-white leading-tight">{encounter.patient_name}</h1>
                        <p className="text-xs text-muted-foreground font-mono uppercase tracking-widest">{encounter.patient_id} • New Encounter • {new Date().toLocaleDateString()}</p>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    {statusMessage && (
                        <span className="text-xs font-medium text-primary bg-primary/10 px-3 py-1.5 rounded-full border border-primary/20 flex items-center gap-2 animate-in fade-in slide-in-from-right-4">
                            <CheckCircle2 size={12} /> {statusMessage}
                        </span>
                    )}
                    <button
                        onClick={() => handleSaveEncounter('draft')}
                        className="px-5 py-2.5 bg-secondary/50 text-white rounded-xl text-sm font-bold hover:bg-secondary transition-all"
                    >
                        Save Draft
                    </button>
                    <button
                        onClick={() => handleSaveEncounter('completed')}
                        className="px-5 py-2.5 bg-primary text-black rounded-xl text-sm font-bold hover:bg-primary/90 flex items-center gap-2 transition-all shadow-lg shadow-primary/20"
                    >
                        <Save size={18} />
                        Finalize Note
                    </button>
                </div>
            </header>

            <div className="flex-1 flex flex-col lg:grid lg:grid-cols-12 gap-6 pb-10">
                {/* Left Panel: Audio & Transcript */}
                <section className="flex flex-col gap-4 lg:col-span-3">
                    <AudioRecorder
                        onTranscriptUpdate={handleTranscriptUpdate}
                        onStatusChange={(s) => setStatusMessage(s)}
                    />
                    <div className="h-[300px] lg:h-auto lg:flex-1">
                        <TranscriptViewer transcript={encounter.transcript} />
                    </div>
                </section>

                {/* Center Panel: SOAP Note */}
                <section className="bg-card border border-border/50 rounded-2xl flex flex-col shadow-xl lg:col-span-6 h-fit">
                    <div className="p-4 border-b border-border/50 bg-muted/20 flex justify-between items-center">
                        <span className="font-bold text-white flex items-center gap-2 tracking-tight">
                            <FileText size={18} className="text-primary" />
                            Clinical SOAP Note
                        </span>
                        <button
                            onClick={generateSOAP}
                            disabled={!encounter.transcript || isGenerating}
                            className="text-[10px] md:text-xs flex items-center gap-2 bg-primary/10 text-primary hover:bg-primary/20 border border-primary/20 px-3 py-1.5 rounded-lg font-bold transition-all disabled:opacity-50"
                        >
                            {isGenerating ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                            <span className="hidden xs:inline">Generate with AI</span>
                            <span className="xs:hidden">Generate</span>
                        </button>
                    </div>
                    <div className="p-4 md:p-6 space-y-6 md:space-y-8">
                        <SOAPSection
                            title="Subjective"
                            value={encounter.soap_note.subjective}
                            onChange={(v) => setEncounter({ ...encounter, soap_note: { ...encounter.soap_note, subjective: v } })}
                            placeholder="Patient complaints, history of present illness..."
                        />
                        <SOAPSection
                            title="Objective"
                            value={encounter.soap_note.objective}
                            onChange={(v) => setEncounter({ ...encounter, soap_note: { ...encounter.soap_note, objective: v } })}
                            placeholder="Physical exam findings, dermatological morphology..."
                        />
                        <SOAPSection
                            title="Assessment"
                            value={encounter.soap_note.assessment}
                            onChange={(v) => setEncounter({ ...encounter, soap_note: { ...encounter.soap_note, assessment: v } })}
                            placeholder="Primary and differential diagnoses..."
                        />
                        <SOAPSection
                            title="Plan"
                            value={encounter.soap_note.plan}
                            onChange={(v) => setEncounter({ ...encounter, soap_note: { ...encounter.soap_note, plan: v } })}
                            placeholder="Treatment, prescriptions, follow-up..."
                        />
                    </div>
                </section>

                {/* Right Panel: Images & Codes */}
                <section className="flex flex-col gap-4 lg:col-span-3 h-fit">
                    <LesionImagePanel
                        onImagesChange={(images) => {
                            if (!encounter) return;
                            setEncounter(prev => prev ? {
                                ...prev,
                                lesion_analyses: images.map(img => ({
                                    imageId: img.id,
                                    image_src: img.src,
                                    ...(img.analysisJson || {})
                                } as any))
                            } : null);
                        }}
                    />

                    <div className="bg-card border border-border/50 rounded-2xl p-5 flex-1 flex flex-col">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="font-bold text-white text-xs uppercase tracking-widest">Medical Billing</h3>
                            <button
                                onClick={suggestCodes}
                                disabled={!encounter.soap_note.assessment || isCoding}
                                className="text-[10px] bg-primary/10 text-primary px-2 py-1 rounded border border-primary/20 font-bold hover:bg-primary/20 transition-all disabled:opacity-50"
                            >
                                {isCoding ? "..." : "Suggest"}
                            </button>
                        </div>

                        <div className="space-y-3 flex-1 overflow-y-auto">
                            {encounter.codes.map((code, idx) => (
                                <div key={idx} className="p-3 rounded-xl bg-secondary/30 border border-border/30 group hover:border-primary/50 transition-all">
                                    <div className="flex justify-between items-start mb-1">
                                        <span className="font-bold text-primary font-mono text-sm">{code.code}</span>
                                        <span className="text-[10px] font-bold text-muted-foreground bg-muted/50 px-1.5 py-0.5 rounded">{code.type}</span>
                                    </div>
                                    <p className="text-xs text-white/80 line-clamp-2 leading-relaxed">{code.description}</p>
                                    <div className="mt-2 flex items-center justify-between">
                                        <div className="w-16 h-1 bg-muted rounded-full overflow-hidden">
                                            <div className="h-full bg-primary" style={{ width: `${code.confidence * 100}%` }} />
                                        </div>
                                        <span className="text-[8px] font-bold text-primary">{Math.round(code.confidence * 100)}% Match</span>
                                    </div>
                                </div>
                            ))}
                            {encounter.codes.length === 0 && (
                                <div className="flex-1 flex flex-col items-center justify-center text-center p-4 border border-dashed border-border/50 rounded-xl bg-muted/10">
                                    <p className="text-[10px] text-muted-foreground/60 italic leading-relaxed">
                                        Codes will be suggested based on your Assessment & Plan.
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                </section>
            </div>
        </div>
    );
}

function SOAPSection({ title, placeholder, value, onChange }: {
    title: string,
    placeholder: string,
    value: string,
    onChange: (v: string) => void
}) {
    return (
        <div className="space-y-3">
            <label className="text-[10px] font-bold uppercase tracking-widest text-primary flex items-center gap-2">
                <span className="w-1 h-3 bg-primary rounded-full" />
                {title}
            </label>
            <textarea
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="w-full min-h-[140px] bg-secondary/10 border border-border/30 rounded-2xl p-4 text-sm text-foreground/90 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 focus:bg-secondary/20 transition-all resize-none leading-relaxed placeholder:text-muted-foreground/20"
                placeholder={placeholder}
            />
        </div>
    )
}

