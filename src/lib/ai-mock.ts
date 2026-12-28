// Synthetic utterances for the demo recorder.

const DEMO_TRANSCRIPTS = [
    "So what brings you in today? ",
    "I've been having these red bumps on my face, mainly around my jawline. ",
    "They're painful and some of them are really big. ",
    "How long has this been going on? ",
    "About three months now. I tried some over the counter creams but nothing is working. ",
    "Let me take a closer look. I can see inflammatory papules and a couple of nodules along the mandibular area. ",
    "There's also some post-inflammatory hyperpigmentation on your cheeks from previous lesions. ",
    "Any family history of acne? ",
    "Yes, my brother had severe acne as a teenager. ",
    "Okay, so this looks like moderate inflammatory acne vulgaris. ",
    "I'd like to start you on Doxycycline 100mg once daily, and we'll add Tretinoin 0.05% cream at bedtime. ",
    "Make sure to use sunscreen daily since the Tretinoin will make your skin more sensitive to the sun. ",
    "Let's follow up in six weeks to see how you're responding. ",
];

export function getDemoTranscriptChunks(): string[] {
    return DEMO_TRANSCRIPTS;
}
