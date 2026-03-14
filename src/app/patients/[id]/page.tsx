"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Calendar, User, FileText, Activity, Clock, ChevronRight } from "lucide-react";
import { getPatientById, getEncounters, Patient, Encounter } from "@/lib/storage";
import Link from "next/link";
import { cn } from "@/lib/utils";

export default function PatientProfilePage() {
    const params = useParams();
    const router = useRouter();
    const [patient, setPatient] = useState<Patient | null>(null);
    const [history, setHistory] = useState<Encounter[]>([]);

    useEffect(() => {
        if (params.id) {
            const p = getPatientById(params.id as string);
            if (p) {
                setPatient(p);
                const encounters = getEncounters();
                setHistory(encounters.filter(e => e.patient_id === p.id));
            }
        }
    }, [params.id]);

    if (!patient) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px]">
                <p className="text-muted-foreground">Patient not found.</p>
                <button onClick={() => router.back()} className="text-primary mt-4 flex items-center gap-2">
                    <ArrowLeft size={16} /> Go back
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-6 md:space-y-8 pb-20 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3 md:gap-4">
                    <button onClick={() => router.back()} className="p-2 md:p-2.5 rounded-xl bg-card border border-border/50 hover:bg-muted transition-all">
                        <ArrowLeft size={18} className="md:w-5 md:h-5" />
                    </button>
                    <div>
                        <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight">{patient.full_name}</h1>
                        <p className="text-[10px] text-muted-foreground font-mono uppercase tracking-widest mt-0.5">ID: {patient.id}</p>
                    </div>
                </div>
                <Link
                    href="/encounter"
                    className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-black px-6 py-2.5 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-primary/20"
                >
                    <Activity size={18} /> New Encounter
                </Link>
            </header>

            <div className="flex flex-col lg:grid lg:grid-cols-12 gap-6 md:gap-8">
                {/* Profile Card */}
                <aside className="lg:col-span-4 space-y-6">
                    <div className="bg-card border border-border/50 rounded-3xl p-6 shadow-xl space-y-6">
                        <div className="flex items-center justify-center pt-4 pb-2">
                            <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center text-primary text-4xl font-bold border-2 border-primary/20">
                                {patient.full_name.split(' ').map(n => n[0]).join('')}
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-[10px] font-bold uppercase text-muted-foreground">DOB</label>
                                    <p className="text-sm text-white font-medium">{patient.date_of_birth}</p>
                                </div>
                                <div>
                                    <label className="text-[10px] font-bold uppercase text-muted-foreground">Gender</label>
                                    <p className="text-sm text-white font-medium">{patient.gender}</p>
                                </div>
                            </div>

                            <div>
                                <label className="text-[10px] font-bold uppercase text-muted-foreground">Medical History</label>
                                <p className="text-sm text-foreground/80 leading-relaxed mt-1 italic italic">
                                    "{patient.medical_history || "No history recorded."}"
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-primary/5 border border-primary/20 rounded-2xl p-6">
                        <h3 className="text-xs font-bold uppercase tracking-widest text-primary mb-2">Patient Stats</h3>
                        <div className="flex items-center justify-between py-2">
                            <span className="text-xs text-muted-foreground">Total Encounters</span>
                            <span className="text-lg font-bold text-white">{history.length}</span>
                        </div>
                        <div className="flex items-center justify-between py-2 border-t border-primary/10">
                            <span className="text-xs text-muted-foreground">Last Visit</span>
                            <span className="text-xs font-bold text-white">
                                {history.length > 0
                                    ? new Date(Math.max(...history.map(e => new Date(e.created_at).getTime()))).toLocaleDateString()
                                    : 'None'}
                            </span>
                        </div>
                    </div>
                </aside>

                {/* Encounter History */}
                <main className="lg:col-span-8 flex flex-col gap-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-bold text-white flex items-center gap-2">
                            <Clock size={20} className="text-primary" />
                            Clinical History
                        </h2>
                    </div>

                    <div className="space-y-4">
                        {history.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()).map((enc) => (
                            <Link
                                key={enc.id}
                                href={`/encounter/${enc.id}`}
                                className="block bg-card border border-border/50 rounded-2xl p-5 hover:bg-primary/5 transition-all group border-l-4 border-l-primary/30"
                            >
                                <div className="flex items-center justify-between">
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-3">
                                            <span className="text-lg font-bold text-white group-hover:text-primary transition-colors">
                                                {new Date(enc.created_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                                            </span>
                                            <span className={cn(
                                                "text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full border",
                                                enc.status === 'completed'
                                                    ? "bg-green-500/10 text-green-500 border-green-500/20"
                                                    : "bg-yellow-500/10 text-yellow-500 border-yellow-500/20"
                                            )}>
                                                {enc.status}
                                            </span>
                                        </div>
                                        <p className="text-sm text-muted-foreground line-clamp-1 italic">
                                            {enc.soap_note?.assessment || "No assessment summary available."}
                                        </p>
                                    </div>
                                    <ChevronRight size={20} className="text-muted-foreground group-hover:text-primary transition-colors" />
                                </div>
                            </Link>
                        ))}

                        {history.length === 0 && (
                            <div className="text-center py-20 bg-card/20 border border-dashed border-border/50 rounded-3xl">
                                <FileText size={48} className="mx-auto text-muted-foreground/20 mb-4" />
                                <p className="text-muted-foreground italic">No historical encounters found for this patient.</p>
                                <Link href="/encounter" className="text-primary text-sm font-bold hover:underline mt-2 inline-block">
                                    Start the first encounter now
                                </Link>
                            </div>
                        )}
                    </div>
                </main>
            </div>
        </div>
    );
}
