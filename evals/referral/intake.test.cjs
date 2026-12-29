const assert = require("node:assert/strict");
const test = require("node:test");
const holdout = require("./intake-holdout.json");
const { createReviewedExport, extractReferral, parseReferralPacket, REFERRAL_FIELDS } = require("../../src/lib/referral-review.ts");

test("held-out packets surface failures and verify exact evidence", () => {
    let matched = 0;
    let present = 0;
    let correctlyBlank = 0;
    let expectedBlank = 0;

    for (const { expected, ...fixture } of holdout) {
        const packet = parseReferralPacket(JSON.stringify(fixture));
        const draft = extractReferral(packet);
        for (const { key } of REFERRAL_FIELDS) {
            const label = `${packet.id}/${key}`;
            const field = draft[key];
            const truth = expected[key];

            if (truth.value === null) expectedBlank++;
            else present++;

            if (truth.expectedMiss) {
                assert.equal(field.value, null, `${label}: update the report if extraction improves`);
                console.log(`Miss ${label}: ${truth.expectedMiss}`);
                continue;
            }

            assert.equal(field.value, truth.value, label);
            assert.equal(field.status, truth.status ?? "supported", label);
            assert.deepEqual(field.sources.map(source => source.documentId), truth.sources ?? [], label);
            for (const evidence of field.sources) {
                const document = packet.documents.find(({ id }) => id === evidence.documentId);
                assert.equal(evidence.source, document.source, label);
                assert.equal(evidence.excerpt, document.text.split(/\r\n|\n|\r/)[evidence.line - 1].trim(), label);
            }
            if (truth.value === null) correctlyBlank++;
            else matched++;
        }
    }

    console.log(`${holdout.length} packets, ${matched}/${present} supported fields recovered, ${correctlyBlank}/${expectedBlank} unsupported fields left blank.`);
});

test("export requires a valid review decision for every field", () => {
    const packet = holdout.find(({ id }) => id === "active-conflict");
    const draft = extractReferral(packet);
    const decisions = { service: "blank", payer: "blank", authorization: "blank", callback: "blank" };

    assert.equal(createReviewedExport(packet, draft, {}), null);
    assert.equal(createReviewedExport(packet, draft, { ...decisions, payer: undefined }), null);
    assert.equal(createReviewedExport(packet, draft, { ...decisions, authorization: "accept" }), null);

    const reviewed = createReviewedExport(packet, draft, decisions);
    assert.equal(reviewed.packetId, packet.id);
    assert.equal(reviewed.fields.length, 4);
    assert.ok(reviewed.fields.every(field => field.value === null && field.sources.length === 0));
});

test("packet import validates shape and rejects duplicate IDs", () => {
    const { expected, ...packet } = holdout[0];
    assert.throws(() => parseReferralPacket("{"), SyntaxError);
    assert.throws(() => parseReferralPacket(JSON.stringify({ ...packet, documents: [] })), /source documents/);
    assert.throws(() => parseReferralPacket(JSON.stringify({ ...packet, documents: [packet.documents[0], packet.documents[0]] })), /unique/);
    assert.throws(() => parseReferralPacket(" ".repeat(128 * 1024 + 1)), /128 KiB/);
});
