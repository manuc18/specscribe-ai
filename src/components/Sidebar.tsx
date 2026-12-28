"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { LayoutDashboard, Users, PlusCircle, Settings, Stethoscope, ClipboardList, Menu, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const links = [
    { name: "Dashboard", href: "/", icon: LayoutDashboard },
    { name: "Patients", href: "/patients", icon: Users },
    { name: "New Encounter", href: "/encounter", icon: PlusCircle },
    { name: "Referral Review", href: "/referrals", icon: ClipboardList },
    { name: "Settings", href: "/settings", icon: Settings },
];

export function Sidebar() {
    const pathname = usePathname();
    const [profile, setProfile] = useState({ full_name: "Dr. Chaudhary", clinic_name: "Derma Clinic" });
    const [isOpen, setIsOpen] = useState(false);

    useEffect(() => {
        const { getSettings } = require("@/lib/settings-storage");
        const settings = getSettings();
        setProfile(settings.profile);
    }, []);

    // Close sidebar when clicking a link on mobile
    useEffect(() => {
        setIsOpen(false);
    }, [pathname]);

    return (
        <>
            {/* Mobile Header */}
            <header className="lg:hidden fixed top-0 left-0 right-0 h-14 bg-card border-b border-border z-[60] flex items-center justify-between px-4">
                <div className="flex items-center gap-2">
                    <div className="bg-primary/20 p-1.5 rounded-lg text-primary">
                        <Stethoscope size={18} />
                    </div>
                    <h1 className="text-base font-bold tracking-tight text-white uppercase">SpecScribe</h1>
                </div>
                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className="p-2 rounded-lg bg-secondary/50 text-foreground hover:text-primary transition-all"
                    aria-label="Toggle Menu"
                >
                    {isOpen ? <X size={20} /> : <Menu size={20} />}
                </button>
            </header>

            {/* Backdrop for mobile */}
            {isOpen && (
                <div
                    className="lg:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-[50]"
                    onClick={() => setIsOpen(false)}
                />
            )}

            <aside className={cn(
                "w-64 h-screen bg-card border-r border-border fixed left-0 top-0 flex flex-col z-[55] transition-transform duration-300 ease-in-out lg:translate-x-0",
                isOpen ? "translate-x-0" : "-translate-x-full"
            )}>
                <div className="flex items-center gap-2 p-6 border-b border-border/50">
                    <div className="bg-primary/20 p-2 rounded-lg text-primary">
                        <Stethoscope size={24} />
                    </div>
                    <h1 className="text-xl font-bold tracking-tight text-white">SpecScribe AI</h1>
                </div>

                <nav className="flex-1 px-4 py-6 space-y-2">
                    {links.map((link) => {
                        const isActive = pathname === link.href;
                        return (
                            <Link
                                key={link.href}
                                href={link.href}
                                className={cn(
                                    "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all group",
                                    isActive
                                        ? "bg-primary/10 text-primary"
                                        : "text-muted-foreground hover:bg-muted hover:text-white"
                                )}
                            >
                                <link.icon
                                    className={cn(
                                        "w-5 h-5 transition-colors",
                                        isActive ? "text-primary" : "text-muted-foreground group-hover:text-white"
                                    )}
                                />
                                {link.name}
                            </Link>
                        );
                    })}
                </nav>

                <div className="p-4 border-t border-border/50">
                    <div className="flex items-center gap-3 p-2 rounded-lg bg-secondary/50">
                        <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-xs font-bold text-primary">
                            {profile.full_name.split(' ').map((n: string) => n[0]).join('')}
                        </div>
                        <div className="flex-1 overflow-hidden">
                            <p className="text-sm font-medium truncate">{profile.full_name}</p>
                            <p className="text-xs text-muted-foreground truncate">{profile.clinic_name}</p>
                        </div>
                    </div>
                </div>
            </aside>
        </>);
}
