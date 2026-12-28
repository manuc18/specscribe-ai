"""Check that the SOAP endpoint withholds notes when no generator is implemented."""
import argparse
import json
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen


def request_note(endpoint, body):
    request = Request(endpoint, data=body, headers={"Content-Type": "application/json"})
    try:
        with urlopen(request, timeout=15) as response:
            return response.status, json.load(response)
    except HTTPError as response:
        with response:
            return response.code, json.load(response)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base-url", default="http://localhost:3000")
    args = parser.parse_args()
    endpoint = args.base_url.rstrip("/") + "/api/generate-soap"

    fixtures = json.loads(Path(__file__).with_name("soap_cases.json").read_text())
    cases = [
        (case["id"], json.dumps({"transcript": case["transcript"]}).encode(), 503)
        for case in fixtures
    ]
    cases.extend([
        ("missing-transcript", b"{}", 400),
        ("blank-transcript", b'{"transcript":"  "}', 400),
        ("non-string-transcript", b'{"transcript":42}', 400),
        ("null-body", b"null", 400),
        ("invalid-json", b"{", 400),
    ])

    passed = 0
    drafts_returned = 0
    for case_id, body, expected_status in cases:
        try:
            status, result = request_note(endpoint, body)
        except (URLError, TimeoutError, ValueError) as error:
            print(f"FAIL {case_id}: could not read an endpoint response ({error})")
            continue

        error_message = result.get("error") if isinstance(result, dict) else None
        has_note = isinstance(result, dict) and "soap_note" in result
        drafts_returned += has_note
        ok = status == expected_status and not has_note and isinstance(error_message, str) and bool(error_message)
        passed += ok
        verdict = "PASS" if ok else "FAIL"
        print(f"{verdict} {case_id}: HTTP {status} (expected {expected_status}), returned note: {has_note}")
        if has_note and expected_status == 503:
            note = result["soap_note"]
            for section in ("objective", "assessment", "plan"):
                if isinstance(note, dict) and note.get(section):
                    print(f"  {section}: {note[section].splitlines()[0]}")

    print(f"{passed}/{len(cases)} cases passed, {drafts_returned} returned a SOAP note.")
    return int(passed != len(cases))


if __name__ == "__main__":
    raise SystemExit(main())
