# SpecScribe engineering roadmap

SpecScribe is a synthetic-data portfolio prototype for documenting encounters
and experimenting with evidence retrieval. The application currently has a
manual note editor and a demo transcript. It stores encounter data in this
browser. The referral review workflow and offline retrieval benchmark use
synthetic source excerpts.

## What the repository review found

| Area | Current evidence | Next change |
| --- | --- | --- |
| Automated documentation | The original SOAP route chose canned output by keyword. The current route returns an unavailable status and the editor supports manual notes. | Build an offline draft generator against labeled transcripts. Require a source span or an empty field for each claim. Evaluate negation, speaker attribution, corrections, omissions, and unsupported claims. |
| Lesion and billing workflows | The previous handlers supplied random visual findings and keyword-matched codes. Those handlers now return an unavailable status. Image attachment remains available. | Keep these features out of the first portfolio milestone. Clinical or billing claims need their own datasets, evaluation, and review workflow. |
| Document retrieval | The benchmark ranks evidence within a referral packet and can inspect the source excerpt. It still confuses coverage with authorization on one negative example. | Add a blind holdout with OCR errors, duplicate pages, multiple sources, contradictory updates, and absent evidence. Compare evidence validation and abstention thresholds. Report example-level errors. |
| Speech capture | A live Deepgram path exists. It asks for speaker labels, but the current transcript callback appends plain text. The key issuance route has no app authentication, and recorder failure paths need lifecycle tests. | Require authenticated, rate-limited token issuance before enabling remote transcription. Preserve speaker and time ranges, and test failed startup, reconnects and final-segment flush using synthetic audio. |
| Storage and settings | Runtime reads and writes use browser local storage. The Supabase schema and client do not provide an active authenticated persistence path. Settings allow API values to be entered in the browser. | Move provider secrets to server configuration. Implement scoped access, versioned notes, private storage, deletion, and an audit trail. Verify those controls in a test environment before any real-data evaluation. |
| Release and measurement | The dashboard now shows actual local counts in place of a hard-coded 96% accuracy score and a time-saved estimate. The repo has endpoint, browser and retrieval regression checks. Model quality, actual caller latency, and token spend are unmeasured. | Run a controlled provider/model comparison on synthetic data. Record prompt and dataset versions, reviewer decisions, token use and end-to-end latency. Use the same cases in CI for changes to extraction or retrieval. |

## Referral intake review milestone

The [review screen and held-out evaluation](../evals/referral/INTAKE.md) cover
packet import, four source-linked fields, blank unsupported values, and a
review requirement before export. The extractor works on labeled text. The
next experiment is to evaluate field-specific evidence validation on unlabeled
text and OCR output, while preserving the same review and export constraints.

Keep the portfolio milestone separate from real-data readiness. Before any
real-data pilot, implement identity, scoped persistence, provider and storage
controls, and operational monitoring, and obtain a review appropriate to the
deployment and data.
