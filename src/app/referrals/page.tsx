"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { Download, FileText, Upload } from "lucide-react";
import { DEMO_REFERRALS } from "@/lib/referral-demo";
import {
    createReviewedExport,
    extractReferral,
    parseReferralPacket,
    MAX_PACKET_BYTES,
    REFERRAL_FIELDS,
    type ReferralPacket,
    type ReviewDecisions,
} from "@/lib/referral-review";

const FIELD_STATUS = {
    supported: "Source found",
    missing: "No supporting source found",
    unclear: "Source value is unclear",
    conflict: "Current sources disagree",
};

export default function ReferralsPage() {
    const [selection, setSelection] = useState(DEMO_REFERRALS[0].id);
    const [packet, setPacket] = useState(DEMO_REFERRALS[0]);
    const [decisions, setDecisions] = useState<ReviewDecisions>({});
    const [error, setError] = useState("");
    const importVersion = useRef(0);
    const draft = extractReferral(packet);
    const reviewedExport = createReviewedExport(packet, draft, decisions);
    const reviewedCount = REFERRAL_FIELDS.filter(({ key }) => decisions[key]).length;

    function loadPacket(nextPacket: ReferralPacket, nextSelection: string) {
        setPacket(nextPacket);
        setSelection(nextSelection);
        setDecisions({});
        setError("");
    }

    function selectDemo(event: ChangeEvent<HTMLSelectElement>) {
        const demo = DEMO_REFERRALS.find(({ id }) => id === event.target.value);
        if (!demo) return;
        importVersion.current++;
        loadPacket(demo, demo.id);
    }

    async function importPacket(event: ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];
        event.target.value = "";
        if (!file) return;

        const version = ++importVersion.current;
        try {
            if (file.size > MAX_PACKET_BYTES) throw new Error("Choose a packet smaller than 128 KiB.");
            const nextPacket = parseReferralPacket(await file.text());
            if (version === importVersion.current) loadPacket(nextPacket, "import");
        } catch (error) {
            if (version !== importVersion.current) return;
            setError(error instanceof SyntaxError ? "The file is not valid JSON." :
                error instanceof Error ? error.message : "Could not read the packet.");
        }
    }

    function exportReview() {
        if (!reviewedExport) return;
        const data = new Blob([JSON.stringify(reviewedExport, null, 2) + "\n"], { type: "application/json" });
        const url = URL.createObjectURL(data);
        const link = document.createElement("a");
        link.href = url;
        link.download = `specscribe-${packet.id.replace(/[^a-z0-9_-]/gi, "_")}-review.json`;
        link.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    return (
        <div className="mx-auto max-w-6xl space-y-6 pb-10">
            <header>
                <h1 className="text-3xl font-bold tracking-tight text-white">Referral intake review</h1>
                <p className="mt-2 text-sm text-muted-foreground">Review each draft field against its source before exporting. Use synthetic packets only.</p>
            </header>
            <div className="rounded-2xl border border-border/50 bg-card p-4">
                <div className="flex flex-wrap items-end gap-4">
                    <div className="min-w-0 grow sm:max-w-sm">
                        <label htmlFor="packet" className="mb-2 block text-sm font-medium text-white">Packet</label>
                        <select id="packet" value={selection} onChange={selectDemo} className="w-full rounded-lg border border-border bg-secondary p-2.5 text-sm">
                            {DEMO_REFERRALS.map(demo => <option key={demo.id} value={demo.id}>{demo.label}</option>)}
                            {selection === "import" && <option value="import">{packet.label} (imported)</option>}
                        </select>
                    </div>
                    <label className="relative flex cursor-pointer items-center gap-2 rounded-lg border border-border px-3 py-2.5 text-sm font-medium hover:bg-secondary focus-within:ring-2 focus-within:ring-primary">
                        <Upload size={16} aria-hidden="true" />
                        Import synthetic JSON
                        <input type="file" accept=".json,application/json" onChange={importPacket} className="sr-only" />
                    </label>
                </div>
                {error && <p role="alert" className="mt-3 text-sm text-red-300">{error}</p>}
            </div>

            <div className="grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
                <section aria-labelledby="review-heading" className="min-w-0 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <h2 id="review-heading" className="text-lg font-semibold text-white">Extracted fields</h2>
                        <p role="status" className="text-sm text-muted-foreground">{reviewedCount} of {REFERRAL_FIELDS.length} reviewed</p>
                    </div>
                    {REFERRAL_FIELDS.map(({ key, label }) => {
                        const field = draft[key];
                        return (
                            <fieldset key={key} className="min-w-0 rounded-2xl border border-border/50 bg-card px-4 pb-4 pt-2">
                                <legend className="px-1 text-sm font-semibold text-white">{label}</legend>
                                <label htmlFor={`draft-${key}`} className="sr-only">{label} draft</label>
                                <input id={`draft-${key}`} value={field.value ?? ""} readOnly className="w-full rounded-lg border border-border/50 bg-background px-3 py-2 text-sm text-white" />
                                <p className={`mt-2 text-xs ${field.status === "supported" ? "text-primary" : "text-amber-300"}`}>{FIELD_STATUS[field.status]}</p>
                                {field.sources.length > 0 && (
                                    <ul aria-label={`${label} sources`} className="mt-3 space-y-2">
                                        {field.sources.map(source => (
                                            <li key={`${source.documentId}:${source.line}`} className="rounded-lg border border-border/50 bg-secondary/30 px-3 py-2 text-sm">
                                                <p className="font-medium text-white [overflow-wrap:anywhere]">{source.source} · line {source.line}</p>
                                                <blockquote className="mt-1 whitespace-pre-wrap text-muted-foreground [overflow-wrap:anywhere]">{source.excerpt}</blockquote>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                                <div className="mt-3 flex flex-wrap gap-4 text-sm">
                                    {field.status === "supported" && (
                                        <label className="flex items-center gap-2">
                                            <input type="radio" className="accent-primary" name={`review-${key}`} checked={decisions[key] === "accept"} onChange={() => setDecisions(previous => ({ ...previous, [key]: "accept" }))} />
                                            Accept source
                                        </label>
                                    )}
                                    <label className="flex items-center gap-2">
                                        <input type="radio" className="accent-primary" name={`review-${key}`} checked={decisions[key] === "blank"} onChange={() => setDecisions(previous => ({ ...previous, [key]: "blank" }))} />
                                        Leave blank
                                    </label>
                                </div>
                            </fieldset>
                        );
                    })}
                    <button type="button" disabled={!reviewedExport} onClick={exportReview} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-black disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto">
                        <Download size={16} aria-hidden="true" />
                        Export reviewed JSON
                    </button>
                </section>

                <section aria-labelledby="sources-heading" className="min-w-0 space-y-3">
                    <h2 id="sources-heading" className="flex items-center gap-2 text-lg font-semibold text-white"><FileText size={18} aria-hidden="true" /> Packet sources</h2>
                    {packet.documents.map(source => (
                        <details key={source.id} className="rounded-xl border border-border/50 bg-card p-3.5">
                            <summary className="cursor-pointer text-sm font-medium text-white [overflow-wrap:anywhere]">
                                {source.source}
                                {source.superseded && <span className="ml-2 text-xs text-muted-foreground">Superseded</span>}
                            </summary>
                            <pre className="mt-3 whitespace-pre-wrap text-xs leading-relaxed text-muted-foreground [overflow-wrap:anywhere]">{source.text}</pre>
                        </details>
                    ))}
                </section>
            </div>
        </div>
    );
}
