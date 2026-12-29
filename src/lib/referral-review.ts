export const REFERRAL_FIELDS = [
    { key: "service", label: "Requested service" },
    { key: "payer", label: "Payer" },
    { key: "authorization", label: "Prior authorization status" },
    { key: "callback", label: "Callback phone" },
] as const;

export type ReferralField = typeof REFERRAL_FIELDS[number]["key"];
type Document = { id: string; source: string; text: string; superseded?: boolean };
export type ReferralPacket = { id: string; label: string; documents: Document[] };
type Evidence = { documentId: string; source: string; line: number; excerpt: string };
type Candidate = { value: string | null; evidence: Evidence };
type FieldDraft = { value: string; sources: Evidence[]; status: "supported" } | {
    value: null;
    sources: Evidence[];
    status: "missing" | "unclear" | "conflict";
};
export type ReferralDraft = Record<ReferralField, FieldDraft>;
export type ReviewDecisions = Partial<Record<ReferralField, "accept" | "blank">>;

const FIELD_LABELS = new Map<string, ReferralField>([
    ["requested service", "service"], ["service requested", "service"], ["ordered service", "service"],
    ["payer", "payer"], ["insurance carrier", "payer"], ["insurance plan", "payer"], ["health plan", "payer"],
    ["prior authorization", "authorization"], ["prior authorization status", "authorization"],
    ["authorization status", "authorization"], ["preapproval status", "authorization"],
    ["precertification status", "authorization"],
    ["callback phone", "callback"], ["callback phone number", "callback"], ["callback number", "callback"],
    ["scheduling phone", "callback"], ["scheduling telephone", "callback"],
]);
const AUTHORIZATION_STATUSES = new Map(Object.entries({
    approved: "Approved",
    authorized: "Approved",
    denied: "Denied",
    pending: "Pending",
    "under review": "Pending",
    "not required": "Not required",
    required: "Required",
}));
const EMPTY_VALUES = /^(?:n\s*\/?\s*a|none|unknown|not (?:available|provided|documented)|\[?(?:blank|illegible|unreadable)\]?)$/i;
export const MAX_PACKET_BYTES = 128 * 1024;

function isRecord(value: unknown): value is Record<string, unknown> {
    return value !== null && typeof value === "object" && !Array.isArray(value);
}

function nonempty(value: unknown, maxLength: number): value is string {
    return typeof value === "string" && value.length <= maxLength && value.trim().length > 0;
}

export function parseReferralPacket(json: string): ReferralPacket {
    if (new TextEncoder().encode(json).length > MAX_PACKET_BYTES) {
        throw new Error("Choose a packet smaller than 128 KiB.");
    }
    const packet: unknown = JSON.parse(json);
    if (!isRecord(packet) || !nonempty(packet.id, 80) || !nonempty(packet.label, 120)
        || !Array.isArray(packet.documents) || packet.documents.length < 1 || packet.documents.length > 20) {
        throw new Error("Include a packet ID, label, and 1 to 20 source documents.");
    }
    const ids = new Set<string>();
    const documents: Document[] = [];
    for (const document of packet.documents) {
        if (!isRecord(document) || !nonempty(document.id, 80) || !nonempty(document.source, 160)
            || !nonempty(document.text, 24000)
            || (document.superseded !== undefined && typeof document.superseded !== "boolean")) {
            throw new Error("Each document needs an ID, source name, and text. Superseded must be true or false when supplied.");
        }
        if (ids.has(document.id)) {
            throw new Error("Source document IDs must be unique within a packet.");
        }
        ids.add(document.id);
        documents.push({ id: document.id, source: document.source, text: document.text, superseded: document.superseded });
    }
    return { id: packet.id, label: packet.label, documents };
}

function lookupField(label: string) {
    const normalized = label.toLowerCase().replace(/[-\s]+/g, " ").trim()
        .replace(/\bserv1ce\b/g, "service")
        .replace(/\bauthorizat[i1]on\b/g, "authorization")
        .replace(/\bca[il1]{2}back\b/g, "callback");
    return FIELD_LABELS.get(normalized);
}

function extractValue(field: ReferralField, text: string): string | null {
    if (field === "authorization") {
        const key = text.toLowerCase().replace(/[.!]$/, "").replace(/\s+/g, " ");
        return AUTHORIZATION_STATUSES.get(key) ?? null;
    }
    if (field === "callback") {
        if (!/^(?:\+?1[ .-]?)?(?:\([2-9]\d{2}\)|[2-9]\d{2})[ .-]?[2-9]\d{2}[ .-]?\d{4}$/.test(text)) {
            return null;
        }
        return "+1" + text.replace(/\D/g, "").slice(-10);
    }
    const hasLetters = text.toLowerCase() !== text.toUpperCase();
    return text.length <= 120 && hasLetters && !/\?|\s(?:or|versus)\s/i.test(text) ? text : null;
}

export function extractReferral(packet: ReferralPacket): ReferralDraft {
    const candidates: Record<ReferralField, Candidate[]> = { service: [], payer: [], authorization: [], callback: [] };
    for (const document of packet.documents) {
        if (document.superseded) continue;
        const lines = document.text.split(/\r\n|\n|\r/);
        for (let index = 0; index < lines.length; index++) {
            const line = lines[index];
            const match = /^\s*([^:：=]{1,48})[:：=]\s*(.*?)\s*$/.exec(line);
            if (!match) continue;
            const field = lookupField(match[1]);
            if (!field || !match[2] || EMPTY_VALUES.test(match[2])) continue;
            candidates[field].push({
                value: extractValue(field, match[2]),
                evidence: { documentId: document.id, source: document.source, line: index + 1, excerpt: line.trim() },
            });
        }
    }

    const draft = {} as ReferralDraft;
    for (const { key } of REFERRAL_FIELDS) {
        const entries = candidates[key];
        const sources = entries.map(({ evidence }) => evidence);
        const values = new Set(entries.flatMap(({ value }) => value === null ? [] : [value.toLowerCase()]));
        const firstValue = entries[0]?.value;
        if (values.size > 1) {
            draft[key] = { value: null, sources, status: "conflict" };
        } else if (entries.some(({ value }) => value === null)) {
            draft[key] = { value: null, sources, status: "unclear" };
        } else if (firstValue) {
            draft[key] = { value: firstValue, sources, status: "supported" };
        } else {
            draft[key] = { value: null, sources, status: "missing" };
        }
    }
    return draft;
}

export function createReviewedExport(packet: ReferralPacket, draft: ReferralDraft, decisions: ReviewDecisions) {
    const fields = [];
    for (const { key } of REFERRAL_FIELDS) {
        const field = draft[key];
        const decision = decisions[key];
        if (decision === "accept" && field.status === "supported") {
            fields.push({ field: key, value: field.value, sources: field.sources, review: "accepted" });
        } else if (decision === "blank") {
            fields.push({ field: key, value: null, sources: [], review: "left_blank", draftStatus: field.status });
        } else {
            return null;
        }
    }
    return { schemaVersion: 1, packetId: packet.id, fields };
}
