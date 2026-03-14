"use client";

import { useEffect, useState } from "react";
import { Plus, Search, User, Calendar, MoreVertical, ExternalLink } from "lucide-react";
import { getPatients, Patient, addPatient } from "@/lib/storage";
import { cn } from "@/lib/utils";
import Link from "next/link";

export default function PatientsPage() {
    const [patients, setPatients] = useState<Patient[]>([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);

    // New patient form state
    const [newPatient, setNewPatient] = useState({
        full_name: "",
        date_of_birth: "",
        gender: "Male",
        medical_history: ""
    });

    useEffect(() => {
        setPatients(getPatients());
    }, []);

    const filteredPatients = patients.filter(p =>
        p.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.id.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleAddPatient = (e: React.FormEvent) => {
        e.preventDefault();
        const added = addPatient(newPatient);
        setPatients(prev => [...prev, added]);
        setIsAddModalOpen(false);
        setNewPatient({ full_name: "", date_of_birth: "", gender: "Male", medical_history: "" });
    };

    return (
        <div className="space-y-8 pb-10">
            <header className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-white mb-2">Patients</h1>
                    <p className="text-muted-foreground">Manage and view patient medical history.</p>
                </div>
                <button
                    onClick={() => setIsAddModalOpen(true)}
                    className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-black px-6 py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-primary/20"
                >
                    <Plus size={20} /> New Patient
                </button>
            </header>

            <div className="flex items-center gap-4 bg-card/30 border border-border/50 rounded-2xl p-2 pl-4">
                <Search size={18} className="text-muted-foreground" />
                <input
                    type="text"
                    placeholder="Search by name or ID..."
                    className="bg-transparent border-none focus:ring-0 text-sm flex-1 text-white placeholder:text-muted-foreground/50"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
            </div>

            <div className="rounded-2xl border border-border/50 bg-card/20 backdrop-blur-sm overflow-hidden overflow-x-auto">
                <div className="min-w-[400px] sm:min-w-full">
                    <div className="grid grid-cols-12 gap-4 p-4 text-[10px] font-bold uppercase tracking-widest text-muted-foreground bg-muted/20 border-b border-border/50">
                        <div className="hidden md:col-span-1 md:block">ID</div>
                        <div className="col-span-6 md:col-span-3">Full Name</div>
                        <div className="hidden sm:col-span-2 sm:block">DOB</div>
                        <div className="hidden md:col-span-1 md:block">Gender</div>
                        <div className="col-span-4 hidden sm:block">Medical History Highlights</div>
                        <div className="col-span-6 sm:col-span-1 text-right">Actions</div>
                    </div>

                    <div className="divide-y divide-border/30">
                        {filteredPatients.map((p) => (
                            <div key={p.id} className="group hover:bg-primary/5 transition-colors relative">
                                <Link href={`/patients/${p.id}`} className="grid grid-cols-12 gap-4 p-4 items-center">
                                    <div className="hidden md:col-span-1 md:block text-[10px] font-mono text-muted-foreground">{p.id}</div>
                                    <div className="col-span-6 md:col-span-3">
                                        <p className="font-semibold text-white group-hover:text-primary transition-colors truncate">{p.full_name}</p>
                                        <p className="sm:hidden text-[10px] text-muted-foreground/60 mt-0.5">{p.date_of_birth} • {p.gender}</p>
                                    </div>
                                    <div className="hidden sm:col-span-2 sm:block text-sm text-foreground/70">{p.date_of_birth}</div>
                                    <div className="hidden md:col-span-1 md:block text-sm text-foreground/70">{p.gender}</div>
                                    <div className="col-span-4 hidden sm:block text-xs text-muted-foreground line-clamp-1 italic">
                                        {p.medical_history || "No history recorded"}
                                    </div>
                                    <div className="col-span-6 sm:col-span-1 text-right flex justify-end gap-1 relative z-10" onClick={e => e.stopPropagation()}>
                                        <button className="p-2 rounded-lg text-muted-foreground hover:bg-primary hover:text-black transition-all">
                                            <ExternalLink size={14} />
                                        </button>
                                    </div>
                                </Link>
                            </div>
                        ))}
                        {filteredPatients.length === 0 && (
                            <div className="p-20 text-center text-muted-foreground italic">
                                No patients found matching your search.
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Add Patient Modal */}
            {isAddModalOpen && (
                <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-card border border-border/50 rounded-3xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 fill-mode-both duration-200 shadow-2xl">
                        <div className="p-6 border-b border-border/50 flex justify-between items-center">
                            <h2 className="text-xl font-bold flex items-center gap-2">
                                <User className="text-primary" /> New Patient Record
                            </h2>
                            <button onClick={() => setIsAddModalOpen(false)} className="text-muted-foreground hover:text-white transition-colors">
                                <Plus className="rotate-45" size={24} />
                            </button>
                        </div>
                        <form onSubmit={handleAddPatient} className="p-6 space-y-4">
                            <div className="space-y-1.5">
                                <label className="text-[10px] font-bold uppercase text-muted-foreground pr-1">Full Name</label>
                                <input
                                    required
                                    className="w-full bg-secondary/30 border border-border/50 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-primary/20"
                                    value={newPatient.full_name}
                                    onChange={v => setNewPatient({ ...newPatient, full_name: v.target.value })}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-bold uppercase text-muted-foreground pr-1">Date of Birth</label>
                                    <input
                                        required
                                        type="date"
                                        className="w-full bg-secondary/30 border border-border/50 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-primary/20"
                                        value={newPatient.date_of_birth}
                                        onChange={v => setNewPatient({ ...newPatient, date_of_birth: v.target.value })}
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-bold uppercase text-muted-foreground pr-1">Gender</label>
                                    <select
                                        className="w-full bg-secondary/30 border border-border/50 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-primary/20"
                                        value={newPatient.gender}
                                        onChange={v => setNewPatient({ ...newPatient, gender: v.target.value })}
                                    >
                                        <option value="Male">Male</option>
                                        <option value="Female">Female</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-[10px] font-bold uppercase text-muted-foreground pr-1">Relevant Medical History</label>
                                <textarea
                                    rows={3}
                                    placeholder="Summary of existing conditions, allergies..."
                                    className="w-full bg-secondary/30 border border-border/50 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none"
                                    value={newPatient.medical_history}
                                    onChange={v => setNewPatient({ ...newPatient, medical_history: v.target.value })}
                                />
                            </div>
                            <div className="pt-4 flex gap-3">
                                <button
                                    type="button"
                                    onClick={() => setIsAddModalOpen(false)}
                                    className="flex-1 bg-muted hover:bg-muted/80 text-white font-bold py-3 rounded-xl transition-all"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 bg-primary hover:bg-primary/90 text-black font-bold py-3 rounded-xl transition-all shadow-lg shadow-primary/20"
                                >
                                    Create Record
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

