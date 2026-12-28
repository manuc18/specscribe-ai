"""Regression checks for referral packet evidence boundaries."""
import unittest

from evaluate import K, load_packets, metrics
from retrieval import rank


class RetrievalTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.packets = {packet["id"]: packet for packet in load_packets()}

    def ranked_ids(self, packet_id, query, variant="context-bm25"):
        docs = self.packets[packet_id]["documents"]
        return [doc["id"] for _, doc in rank(docs, query, variant)]

    def test_latest_authorization_is_first_without_superseded_evidence(self):
        query = "Current prior authorization requirement"
        baseline = self.ranked_ids("derm-intake", query, "bm25")
        self.assertEqual(baseline[0], "portal-0")
        improved = self.ranked_ids("derm-intake", query)
        self.assertEqual(improved[0], "portal-1")
        self.assertNotIn("portal-0", improved)

    def test_missing_current_evidence_abstains_when_only_hit_is_superseded(self):
        self.assertEqual(
            self.ranked_ids("specialist-intake", "Confirmed appointment date and time"),
            [],
        )

    def test_scores_count_rank_and_missed_evidence(self):
        expected_precision = 1 / K
        precision, recall, mrr, ndcg = metrics(["other", "fax"], {"fax", "portal"})
        self.assertAlmostEqual(precision, expected_precision)
        self.assertEqual(recall, 0.5)
        self.assertEqual(mrr, 0.5)
        self.assertAlmostEqual(ndcg, 0.3868528072)


if __name__ == "__main__":
    unittest.main()
