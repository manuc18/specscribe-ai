"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Calendar, User, FileText, CheckCircle2, Tag, Image as ImageIcon } from "lucide-react";
import { getEncounterById, Encounter } from "@/lib/storage";
import Link from "next/link";

export default function ReviewEncounterPage() {
    const params = useParams();
    const router = useRouter();
    const [encounter, setEncounter] = useState<Encounter | null>(null);

    useEffect(() => {
        if (params.id) {
            const enc = getEncounterById(params.id as string);
            if (enc) {
                setEncounter(enc);
            }
        }
    }, [params.id]);

    if (!encounter) {
        return (
            <div className="flex flex-col items-center justify-center h-96 space-y-4">
                <FileText size={48} className="text-muted-foreground/20" />
                <p className="text-muted-foreground font-medium">Encounter not found.</p>
                <Link href="/" className="text-primary hover:underline text-sm font-bold">Return to Dashboard</Link>
            </div>
        );
    }

    return (
        <div className="max-w-5xl mx-auto space-y-8 pb-20 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <header className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <button onClick={() => router.back()} className="p-2.5 rounded-xl bg-card border border-border/50 hover:bg-muted transition-all">
                        <ArrowLeft size={20} />
                    </button>
                    <div>
                        <h1 className="text-3xl font-bold text-white tracking-tight">{encounter.patient_name}</h1>
                        <div className="flex items-center gap-3 mt-1">
                            <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-medium bg-muted/30 px-2 py-1 rounded-md">
                                <Calendar size={12} className="text-primary" />
                                {new Date(encounter.created_at).toLocaleDateString()}
                            </div>
                            <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-medium bg-muted/30 px-2 py-1 rounded-md">
                                <User size={12} className="text-primary" />
                                {encounter.patient_id}
                            </div>
                            <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full border ${encounter.status === 'completed' ? 'bg-green-500/10 text-green-500 border-green-500/20' : 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20'
                                }`}>
                                {encounter.status}
                            </span>
                        </div>
                    </div>
                </div>
            </header>

            <div className="grid grid-cols-12 gap-8">
                {/* Main Content */}
                <div className="col-span-8 space-y-8">
                    {/* SOAP Sections */}
                    <div className="bg-card border border-border/50 rounded-3xl overflow-hidden shadow-xl">
                        <div className="p-5 border-b border-border/50 bg-muted/20 flex items-center gap-2">
                            <FileText size={18} className="text-primary" />
                            <h2 className="font-bold text-white uppercase tracking-widest text-xs">Clinical SOAP Note</h2>
                        </div>
                        <div className="p-8 space-y-10">
                            <ReadOnlySection title="Subjective" content={encounter.soap_note.subjective} />
                            <ReadOnlySection title="Objective" content={encounter.soap_note.objective} />
                            <ReadOnlySection title="Assessment" content={encounter.soap_note.assessment} />
                            <ReadOnlySection title="Plan" content={encounter.soap_note.plan} />
                        </div>
                    </div>

                    {/* Transcript */}
                    <div className="bg-card border border-border/50 rounded-3xl overflow-hidden shadow-xl">
                        <div className="p-5 border-b border-border/50 bg-muted/20 flex items-center gap-2">
                            <h2 className="font-bold text-white uppercase tracking-widest text-xs">Full Transcript</h2>
                        </div>
                        <div className="p-8 bg-black/20">
                            <p className="text-sm text-foreground/70 leading-relaxed font-serif whitespace-pre-wrap italic">
                                "{encounter.transcript || "No transcript recorded for this encounter."}"
                            </p>
                        </div>
                    </div>
                </div>

                {/* Sidebar */}
                <div className="col-span-4 space-y-8">
                    {/* Coding */}
                    <div className="bg-card border border-border/50 rounded-3xl overflow-hidden shadow-xl">
                        <div className="p-5 border-b border-border/50 bg-muted/20 flex items-center gap-2">
                            <Tag size={18} className="text-primary" />
                            <h2 className="font-bold text-white uppercase tracking-widest text-xs">Medical Codes</h2>
                        </div>
                        <div className="p-5 space-y-3">
                            {encounter.codes.map((code, idx) => (
                                <div key={idx} className="p-4 rounded-2xl bg-secondary/30 border border-border/30">
                                    <div className="flex justify-between font-mono font-bold text-primary text-sm mb-1">
                                        <span>{code.code}</span>
                                        <span className="text-[10px] text-muted-foreground">{code.type}</span>
                                    </div>
                                    <p className="text-xs text-white/90 leading-tight">{code.description}</p>
                                </div>
                            ))}
                            {encounter.codes.length === 0 && (
                                <p className="text-xs text-muted-foreground p-4 text-center border border-dashed border-border/30 rounded-xl">No codes assigned.</p>
                            )}
                        </div>
                    </div>

                    {/* Images */}
                    <div className="bg-card border border-border/50 rounded-3xl overflow-hidden shadow-xl">
                        <div className="p-5 border-b border-border/50 bg-muted/20 flex items-center gap-2">
                            <ImageIcon size={18} className="text-primary" />
                            <h2 className="font-bold text-white uppercase tracking-widest text-xs">Clinical Images</h2>
                        </div>
                        <div className="p-5">
                            {encounter.lesion_analyses && encounter.lesion_analyses.length > 0 ? (
                                <div className="grid grid-cols-2 gap-3">
                                    {encounter.lesion_analyses.map((analysis, idx) => (
                                        <div key={idx} className="space-y-2 group">
                                            <div className="aspect-square rounded-2xl overflow-hidden border border-border/30 bg-black/40">
                                                <img
                                                    src={analysis.image_src}
                                                    alt="Lesion"
                                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                                />
                                            </div>
                                            {analysis.lesion_type && (
                                                <div className="px-2">
                                                    <p className="text-[10px] font-bold text-white truncate">{analysis.lesion_type}</p>
                                                    <p className="text-[8px] text-muted-foreground uppercase">{analysis.concern_level}</p>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-10">
                                    <div className="mb-3 flex justify-center opacity-20"><ImageIcon size={48} /></div>
                                    <p className="text-xs text-muted-foreground italic">No clinical images attached to this encounter.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function ReadOnlySection({ title, content }: { title: string, content: string }) {
    return (
        <div className="space-y-3">
            <h3 className="text-[10px] font-bold uppercase tracking-widest text-primary flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-primary rounded-full shadow-[0_0_8px_rgba(var(--primary),0.5)]" />
                {title}
            </h3>
            <div className="bg-secondary/10 rounded-2xl p-5 border border-border/20">
                <p className="text-sm text-foreground/90 leading-relaxed whitespace-pre-wrap">
                    {content || <span className="text-muted-foreground/30 italic">No entry.</span>}
                </p>
            </div>
        </div>
    );
}
