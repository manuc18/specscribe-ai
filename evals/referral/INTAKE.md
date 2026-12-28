# Referral intake review

Run the SpecScribe demo and open **Referral Review** in the sidebar, or navigate
to `/referrals`. Choose a built-in packet or import a synthetic JSON packet.
Source lines stay in this browser session. The prototype makes no provider calls
and stores no imported packet in browser storage.

```json
{
  "id": "demo-001",
  "label": "Example referral",
  "documents": [
    {
      "id": "fax-1",
      "source": "Referral fax, page 1",
      "text": "Requested service: Dermatology consultation\nPayer: Example Silver Plan\nCallback phone: (202) 555-0147"
    },
    {
      "id": "payer-1",
      "source": "Payer portal response",
      "text": "Prior authorization status: Not required"
    }
  ]
}
```

Give each source a unique ID within the packet. Set `"superseded": true` for
older documents known to have been replaced. The app shows those documents
in the source list and excludes them from draft extraction. Source labels and
version flags are supplied with the packet. The app does not infer precedence
from upload order.

The extractor reads explicitly labeled text for requested service, payer,
authorization status, and a US callback number. It preserves the matching
source and original line, normalizing selected authorization values and phone
format. Missing, ambiguous, or conflicting fields stay empty. Conflicting and
unclear sources are visible for inspection. To export, accept a supported
source or explicitly leave each of the four fields blank. Accepted values
retain citations. Blank export values are JSON `null`. Switching packets resets
the review.

## Held-out results

Run `npm run test:referral` to reproduce the field-level evaluation, or
`npm run test:e2e -- referral-review.spec.ts` for the browser workflow (see
[Playwright setup](../README.md)). The ten synthetic packets in this evaluation
are separate from the demo and from the earlier retrieval benchmark. The cases
cover OCR-like label errors, duplicated evidence, superseded sources, conflicting
responses, and missing evidence. They were authored for this repo and are
neither independently collected nor representative of clinical use.

| Measure | Result |
| --- | ---: |
| Unsupported fields left blank | 20/20 |
| Supported fields recovered with the labeled source IDs and exact excerpts | 17/20 |
| Incorrect, nonblank fields | 0/40 |

The three misses were an authorization label with errors outside the supported
OCR substitutions, plus authorization and callback values expressed in free
text. This evaluation runs on supplied text excerpts. It does not measure OCR
accuracy or free-text model performance.
