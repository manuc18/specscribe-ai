# SOAP drafting regression checks

The encounter screen previously accepted a demo template as a generated note. The
endpoint selected that template by keyword, so a clinician saying "We did not
discuss a treatment plan" could still get a note stating that a treatment plan
was discussed. A reference to a circular sign could even trigger the fungal
template. The Anthropic branch was a stub.

The encounter screen now directs users to enter the note manually. The endpoint
returns HTTP 503 for valid transcripts and HTTP 400 for invalid requests.
Neither response supplies a note.

## Reproduce

From the repository root, start the app with `npm ci` and `npm run dev`, then run
the following command in another terminal. The check uses Python's standard
library and synthetic transcripts. It requires no API keys or patient data.

```sh
python3 evals/soap_regression.py --base-url http://localhost:3000
```

| Check | Baseline | After |
| --- | ---: | ---: |
| Valid synthetic transcripts withheld when no generator is implemented | 0/6 | 6/6 |
| Malformed or incomplete requests rejected with HTTP 400 and no note | 1/5 | 5/5 |
| Total passing cases | 1/11 | 11/11 |

For a baseline comparison, run the same script against a local instance at
commit `b338a65`. These checks measure the behavior of the SOAP endpoint when a
generator is unavailable. If a generator is implemented, keep the unavailable
path testable and add separate evaluations for unsupported claims, missing
facts, negation, speaker attribution, and draft quality.

## Manual SOAP browser regression

Run from the repo root in a clean checkout without live service configuration.
Playwright starts and stops Next on 127.0.0.1 port 3197. Leave that port free.
The test uses a fresh Chromium context, a built-in demo patient, local font CSS
and same-origin browser requests. It saves through **Save Draft**, opens the
dashboard link and reloads the saved encounter to check each SOAP section.

```sh
export npm_config_cache="$PWD/.next/cache/npm"
npm ci --no-audit --no-fund
PW_CHANNEL=chrome npm run test:soap
```

For Playwright Chromium, omit PW_CHANNEL. If needed, install the headless shell
locally before running the test.

```sh
export PLAYWRIGHT_BROWSERS_PATH="$PWD/.next/cache/pw"
./node_modules/.bin/playwright install chromium --only-shell
npm run test:soap
```

If macOS denies Chromium multi-process startup in an isolated runner, use
`PW_SINGLE_PROCESS=1 npm run test:soap` with the headless shell above. This
disables GPU acceleration and runs Chromium in one process for this local test.

If single-process Chromium exits between tests, run each regression in a
separate invocation with the same browser configuration.

```sh
PW_SINGLE_PROCESS=1 npm run test:soap -- --grep "manual SOAP sections"
PW_SINGLE_PROCESS=1 npm run test:soap -- --grep "sample analyses"
```
