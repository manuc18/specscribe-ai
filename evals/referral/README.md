# Referral evidence retrieval benchmark

When intake staff ask whether a referral requires authorization, the relevant
evidence should come from the current payer response in that referral's packet.
Old determinations can contradict the current one. Coverage evidence can also
look relevant to a keyword search while providing no authorization evidence.

This experiment uses five hand-authored synthetic referral packets and 17
labeled queries. The packets include fax excerpts, portal responses, checklists,
and scheduling notes. Each query lists acceptable evidence IDs or an empty list
when evidence is absent. Search is confined to the requested packet. To see why a
result was returned, the inspection command prints the source and raw excerpt.

```sh
python3 -B evals/referral/evaluate.py
python3 -B evals/referral/evaluate.py --packet derm-intake --query "Current prior authorization requirement"
python3 -B -m unittest discover -s evals/referral
```

## Results

| Variant | Precision@3 | Recall@3 | MRR@3 | nDCG@3 | Abstained on missing evidence |
| --- | ---: | ---: | ---: | ---: | ---: |
| Token overlap | 0.33 | 0.91 | 0.91 | 0.91 | 4/6 |
| BM25 | 0.33 | 0.91 | 0.86 | 0.88 | 4/6 |
| BM25 with aliases and superseded-source filtering | 0.36 | 1.00 | 1.00 | 1.00 | 5/6 |

Rank metrics are averaged over the 11 queries with labeled evidence.
Precision@3 uses three as the denominator. Missing-evidence queries are scored
separately. An abstention means retrieval returned zero passages.

- On `derm-intake/latest-authorization`, standard BM25 ranks an obsolete result
  first and misses the current response, which uses the term “preapproval.”
  The adjusted version returns the current response first.
- On `equipment-intake/replacement-order`, standard BM25 ranks the superseded
  order above the replacement. Filtering explicitly superseded source records
  removes the old order.
- On `imaging-intake/unverified-authorization`, the adjusted version retrieves
  a coverage passage from the right packet although that passage cannot answer
  the authorization question. This is a failure and remains visible in the
  report.

The aliases and source rules were designed alongside these fixtures, and
superseded sources are labeled in the input. These results characterize a
small development set. The search returns evidence candidates and has no
claim validation or provider integration. For the next experiment, label a
separate holdout with mislabeled or missing version metadata, then compare
source filtering and alias expansion independently. Require a directly
supporting excerpt before drafting an intake status.
