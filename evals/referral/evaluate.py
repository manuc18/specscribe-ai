"""Evaluate source retrieval or inspect ranked evidence in a synthetic packet."""
import argparse
import json
from math import log2
from pathlib import Path
from statistics import mean

from retrieval import VARIANTS, rank

K = 3


def load_packets():
    packets = json.loads(Path(__file__).with_name("packets.json").read_text())
    for packet in packets:
        documents = packet["documents"]
        ids = {document["id"] for document in documents}
        if len(ids) != len(documents):
            raise ValueError(f"Duplicate evidence ID in {packet['id']}")
        for query in packet["queries"]:
            if not set(query["relevant"]) <= ids:
                raise ValueError(f"Unknown evidence ID in {packet['id']}/{query['id']}")
    return packets


def metrics(retrieved, relevant):
    hits = [document_id in relevant for document_id in retrieved]
    gain = sum(1 / log2(position + 2) for position, hit in enumerate(hits) if hit)
    ideal_gain = sum(1 / log2(position + 2) for position in range(min(K, len(relevant))))
    first_hit = next((position + 1 for position, hit in enumerate(hits) if hit), None)
    return sum(hits) / K, sum(hits) / len(relevant), 1 / first_hit if first_hit else 0, gain / ideal_gain


def evaluate(packets):
    print("Variant           P@3   R@3   MRR@3 nDCG@3  Missing-evidence abstentions")
    for variant in VARIANTS:
        rows = []
        abstained = 0
        missing = 0
        failures = []
        for packet in packets:
            for query in packet["queries"]:
                retrieved = [doc["id"] for _, doc in rank(packet["documents"], query["text"], variant)[:K]]
                relevant = set(query["relevant"])
                case = f"{packet['id']}/{query['id']}"
                if relevant:
                    rows.append(metrics(retrieved, relevant))
                    if not retrieved or retrieved[0] not in relevant or relevant - set(retrieved):
                        failures.append(f"{case}: expected {sorted(relevant)}, retrieved {retrieved}")
                else:
                    missing += 1
                    abstained += not retrieved
                    if retrieved:
                        failures.append(f"{case}: evidence absent, retrieved {retrieved}")
        precision, recall, mrr, ndcg = map(mean, zip(*rows))
        print(f"{variant:17} {precision:.2f}  {recall:.2f}  {mrr:.2f}   {ndcg:.2f}        {abstained}/{missing}")
        for failure in failures:
            print(f"  {failure}")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--packet")
    parser.add_argument("--query")
    parser.add_argument("--variant", choices=VARIANTS, default="context-bm25")
    args = parser.parse_args()
    packets = load_packets()
    if args.packet is None and args.query is None:
        evaluate(packets)
        return
    if not args.packet or not args.query:
        parser.error("--packet and --query are required together")
    packet = next((packet for packet in packets if packet["id"] == args.packet), None)
    if packet is None:
        parser.error(f"unknown packet: {args.packet}")
    results = rank(packet["documents"], args.query, args.variant)[:K]
    if not results:
        print("No matching evidence in this packet.")
    for score, document in results:
        print(f"{document['id']} ({document['source']}, score {score:.2f})\n  {document['text']}")


if __name__ == "__main__":
    main()
