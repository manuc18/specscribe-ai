"use client";

import { useEffect, useState } from "react";
import {
  Users,
  FileText,
  Clock,
  Plus,
  ArrowRight,
  ChevronRight,
  Calendar,
  ArrowUpRight,
  User
} from "lucide-react";
import { cn } from "@/lib/utils";
import { getDashboardStats, getEncounters, Encounter } from "@/lib/storage";
import Link from "next/link";

export default function Dashboard() {
  const [stats, setStats] = useState<ReturnType<typeof getDashboardStats> | null>(null);
  const [recentEncounters, setRecentEncounters] = useState<Encounter[]>([]);

  useEffect(() => {
    // Basic local setup on first load
    setStats(getDashboardStats());
    const all = getEncounters();
    setRecentEncounters(all.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()).slice(0, 5));
  }, []);

  if (!stats) return null;

  return (
    <div className="space-y-8 pb-10">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white mb-2">Dashboard</h1>
          <p className="text-muted-foreground">Synthetic-data demo. Encounters are stored in this browser.</p>
        </div>
        <Link
          href="/encounter"
          className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-black px-6 py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-primary/20"
        >
          New Encounter <ArrowRight size={18} />
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Patients Today"
          value={stats.patientsToday.toString()}
          icon={Users}
          trend={`${stats.totalPatients} total recorded`}
          trendUp={true}
        />
        <StatsCard
          title="Total Encounters"
          value={stats.totalEncounters.toString()}
          icon={FileText}
          trend={`${stats.pendingReview} pending review`}
          trendUp={stats.pendingReview > 0}
        />
        <StatsCard
          title="Draft Notes"
          value={stats.drafts.toString()}
          icon={Clock}
          trend="Saved in this browser"
          trendUp={false}
        />
        <StatsCard
          title="Finalized Today"
          value={stats.completedToday.toString()}
          icon={FileText}
          trend="Completed encounters"
          trendUp={false}
        />
      </div>

      {/* Recent Activity */}
      <div className="bg-card border border-border/50 rounded-3xl overflow-hidden shadow-xl">
        <div className="p-6 border-b border-border/50 flex justify-between items-center bg-muted/20">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Clock size={20} className="text-primary" />
            Recent Encounters
          </h2>
          <Link href="/patients" className="text-xs font-bold text-primary hover:underline flex items-center gap-1 group">
            View All <ArrowUpRight size={14} className="group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>
        <div className="divide-y divide-border/30">
          {recentEncounters.map((e) => (
            <Link
              key={e.id}
              href={`/encounter/${e.id}`}
              className="grid grid-cols-12 gap-2 md:gap-4 p-4 md:p-5 items-center hover:bg-primary/5 transition-all group"
            >
              <div className="col-span-12 xs:col-span-5 sm:col-span-4">
                <p className="font-bold text-white group-hover:text-primary transition-colors truncate">{e.patient_name}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <p className="text-[10px] text-muted-foreground font-mono uppercase tracking-widest truncate">{e.patient_id}</p>
                  <span className="xs:hidden text-[10px] text-muted-foreground/40">•</span>
                  <span className="xs:hidden text-[10px] text-muted-foreground">{new Date(e.created_at).toLocaleDateString()}</span>
                </div>
              </div>
              <div className="hidden xs:block col-span-3 sm:col-span-2 text-xs md:text-sm text-foreground/70">
                {new Date(e.created_at).toLocaleDateString()}
              </div>
              <div className="col-span-8 xs:col-span-4 sm:col-span-3">
                <span className={cn(
                  "text-[9px] md:text-[10px] font-bold uppercase tracking-widest px-2 md:px-2.5 py-0.5 md:py-1 rounded-full border whitespace-nowrap",
                  e.status === 'completed'
                    ? "bg-green-500/10 text-green-500 border-green-500/20"
                    : "bg-yellow-500/10 text-yellow-500 border-yellow-500/20"
                )}>
                  {e.status}
                </span>
              </div>
              <div className="col-span-4 sm:col-span-3 text-right">
                <button className="bg-muted hover:bg-primary hover:text-black p-1.5 md:p-2 rounded-xl transition-all">
                  <ChevronRight size={14} className="md:w-4 md:h-4" />
                </button>
              </div>
            </Link>
          ))}
          {recentEncounters.length === 0 && (
            <div className="p-20 text-center space-y-4">
              <div className="mx-auto w-12 h-12 bg-muted/30 rounded-full flex items-center justify-center text-muted-foreground/30">
                <User size={24} />
              </div>
              <p className="text-muted-foreground italic">No recent encounters found. Start a new one to see it here.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface StatsCardProps {
  title: string;
  value: string;
  icon: React.ElementType;
  trend: string;
  trendUp: boolean;
}

function StatsCard({ title, value, icon: Icon, trend, trendUp }: StatsCardProps) {
  return (
    <div className="p-6 rounded-2xl bg-gradient-to-br from-card to-card/50 border border-border/50 hover:border-primary/30 transition-all group overflow-hidden relative">
      <div className="absolute top-0 right-0 p-8 -mr-4 -mt-4 text-primary/5 group-hover:text-primary/10 transition-colors">
        <Icon size={80} />
      </div>
      <div className="flex items-center justify-between mb-4 relative z-10">
        <p className="text-sm font-medium text-muted-foreground">{title}</p>
        <div className="p-2 rounded-xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-black transition-all">
          <Icon size={18} />
        </div>
      </div>
      <div className="relative z-10">
        <p className="text-4xl font-bold text-white tracking-tight">{value}</p>
        <p className={cn("text-xs mt-2 font-medium flex items-center gap-1", trendUp ? "text-primary" : "text-muted-foreground")}>
          {trend}
        </p>
      </div>
    </div>
  );
}

function EncounterRow({ encounter }: { encounter: Encounter }) {
  const diagnosis = encounter.soap_note.assessment || "Pending Assessment";
  const date = new Date(encounter.created_at).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });

  return (
    <div className="grid grid-cols-12 gap-4 p-4 items-center hover:bg-primary/5 transition-colors group">
      <div className="col-span-3">
        <p className="text-sm font-semibold text-white group-hover:text-primary transition-colors">{encounter.patient_name}</p>
        <p className="text-[10px] uppercase font-bold tracking-tighter text-muted-foreground">ID: {encounter.patient_id}</p>
      </div>
      <div className="col-span-2 text-sm text-foreground/80">{date}</div>
      <div className="col-span-4 text-sm text-foreground/60 truncate italic">
        {diagnosis.split('\n')[0]}
      </div>
      <div className="col-span-2">
        <span className={cn(
          "px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border",
          encounter.status === "completed" ? "bg-green-500/10 text-green-500 border-green-500/20" :
            encounter.status === "review" ? "bg-yellow-500/10 text-yellow-500 border-yellow-500/20" :
              "bg-primary/10 text-primary border-primary/20"
        )}>
          {encounter.status}
        </span>
      </div>
      <div className="col-span-1 text-right">
        <button className="p-2 rounded-lg text-muted-foreground hover:bg-primary hover:text-black transition-all">
          <ArrowRight size={14} />
        </button>
      </div>
    </div>
  );
}

