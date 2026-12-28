"""Rank evidence within a single synthetic referral packet."""
from collections import Counter
from math import log1p
import re

VARIANTS = ("overlap", "bm25", "context-bm25")
STOP_WORDS = set("a an and at by for from in is of on the to was when with".split())
ALIASES = (
    ("prior authorization", "authorization", "preapproval", "precertification"),
    ("phone", "telephone", "callback"),
    ("order", "request"),
)


def tokens(text):
    return re.findall(r"[a-z]+[a-z0-9]*|[0-9]+", text.lower())


def rank(documents, query, variant):
    if variant not in VARIANTS:
        raise ValueError(f"Unknown retrieval variant: {variant}")
    if variant == "context-bm25":
        documents = [document for document in documents if not document.get("superseded", False)]
    if not documents:
        return []

    query_tokens = tokens(query)
    expanded = set(query_tokens) - STOP_WORDS
    if variant == "context-bm25":
        normalized = " " + " ".join(query_tokens) + " "
        for aliases in ALIASES:
            if any(f" {alias} " in normalized for alias in aliases):
                expanded.update(term for alias in aliases for term in tokens(alias))

    counts = [Counter(tokens(document["text"])) for document in documents]
    document_frequency = Counter(term for counts_in_document in counts for term in counts_in_document)
    average_length = sum(term_counts.total() for term_counts in counts) / len(counts)
    scores = []
    for document, term_counts in zip(documents, counts):
        matched = expanded & term_counts.keys()
        if not matched:
            continue
        if variant == "overlap":
            score = len(matched)
        else:
            length = term_counts.total()
            normalization = 1.2 * (0.25 + 0.75 * length / average_length)
            score = 0.0
            for term in sorted(matched):
                frequency = document_frequency[term]
                idf = log1p((len(documents) - frequency + 0.5) / (frequency + 0.5))
                count = term_counts[term]
                score += idf * count * 2.2 / (count + normalization)
        scores.append((score, document))
    return sorted(scores, key=lambda item: (-item[0], item[1]["id"]))
