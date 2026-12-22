# A one-minute transcript walkthrough

After dependency installation, run through the flow in under a minute. No
customer data, provider keys, or connectors are needed.

**0:00 — Input.** Open the [synthetic transcript](../backend-ts/sample-data/demo-discovery-transcript.txt).
At 08:00 the buyer asks for a workshop outline and a sample 90-day plan;
at 09:15 the demo seller accepts the follow-up.

**0:15 — Run.** From `backend-ts`:

```bash
MOCK_LLM=true npm run --silent demo:transcript
```

**0:30 — Inspect the result.** `transcriptSummary` gives the business context;
`nextSteps` contains the two seller follow-ups; `pursuitBrief` has 16 fields.
Unanswered fields read `[Not enough information]`. The output is marked
`mock-fixture`.

**0:45 — Verify the failure case.** The automated smoke check sends an incomplete
transcript and expects a nonzero exit with no fabricated action items:

```bash
npm run test:transcript-demo
```

The fixture verifies the application path and output contract, not model quality.
