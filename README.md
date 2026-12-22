# Sales Intelligence Framework

Portfolio project demonstrating how to build **AI-native sales intelligence** end to end: multi-step agent workflows, CRM/calendar connectors, transcript analysis, RFP research, and workshop prep — with a **local-first** stack (Express + React + PostgreSQL) and **direct LLM calls** instead of heavy RAG infrastructure.

Repository: [github.com/abolmasov/sales-intelligence-framework](https://github.com/abolmasov/sales-intelligence-framework)

## Try the transcript analysis without API keys

[![Offline demo check](https://github.com/abolmasov/sales-intelligence-framework/actions/workflows/ci.yml/badge.svg)](https://github.com/abolmasov/sales-intelligence-framework/actions/workflows/ci.yml)

A fictional buyer asks for a workshop outline and a 90-day plan. The demo runs the project's transcript-analysis service against that [synthetic discovery call](backend-ts/sample-data/demo-discovery-transcript.txt) and prints a structured summary, action items, and pursuit brief.

From a checkout, use Node.js 22+ and run:

```bash
cd backend-ts
npm ci --ignore-scripts
MOCK_LLM=true npm run --silent demo:transcript
```

PowerShell: set `$env:MOCK_LLM = 'true'` on its own line, then run `npm run --silent demo:transcript`. No database, Docker, or API credentials are needed for this command.

**Sample output (excerpt):**

```json
{
  "mode": "mock-fixture",
  "transcriptSummary": "Meridian wants a phased service-desk AI roadmap to reduce manual routing and improve knowledge-base use. Casey requested a workshop outline and a sample 90-day pilot plan.",
  "nextSteps": [
    "Demo Seller: send a workshop outline.",
    "Demo Seller: send a sample 90-day pilot plan."
  ]
}
```

A [58-second video](docs/sales-intelligence-offline-walkthrough.mp4) and [written walkthrough](docs/transcript-demo-walkthrough.md) show the input, command, result, and behavior when the transcript is incomplete. The offline path uses a deterministic fixture for this sample, not live model inference or arbitrary transcript analysis. The smoke test runs the same entry point with API keys unset: `npm run test:transcript-demo`.

| What you want to try | What it needs |
|---|---|
| Synthetic transcript demo above | Node.js and installed dependencies only |
| Full web app and seeded examples | Node.js and PostgreSQL; see setup below |
| Live analysis of your own transcript | OpenAI configuration and the app's authenticated analysis flow |
| Calendar, CRM, web enrichment, or internal retrieval | Credentials and configuration for the selected integration (Microsoft Graph, Salesforce, Tavily, or the internal search service) |


---

## Problem & product thesis

Enterprise sellers lose hours before every call: scattered research, stale CRM notes, and generic talk tracks. This project shows a **vertical AI application** that:

- Turns **meeting transcripts** into structured insights, action items, and pursuit artifacts
- Runs **pre-call research** pipelines (web + optional internal knowledge APIs)
- Orchestrates **agent jobs** (transcript analysis, proposals, workshop prep, bulk analysis)
- Keeps humans in the loop with explicit job status and editable outputs

**Thesis:** For many B2B workflows, a well-designed prompt + PostgreSQL + background jobs beats a complex vector/RAG platform — faster to ship, easier to operate, and cheaper at small scale.

---

## Architecture

```mermaid
flowchart TB
  subgraph Client
    UI[React UI]
  end

  subgraph Backend
    API[Express API]
    Agents[Agent routes / job orchestration]
    Svc[Domain services]
    OAI[OpenAI service\nMOCK_LLM optional]
  end

  subgraph Data
    PG[(PostgreSQL)]
    Prisma[Prisma ORM]
  end

  subgraph Optional
    Tavily[Tavily web search]
    MS[Microsoft Graph OAuth]
    SF[Salesforce OAuth]
    IntKB[Internal knowledge API]
  end

  UI --> API
  API --> Agents
  Agents --> Svc
  Svc --> Prisma
  Prisma --> PG
  Svc --> OAI
  Svc -.-> Tavily
  Svc -.-> MS
  Svc -.-> SF
  Svc -.-> IntKB
```

---

## Agent workflows (high level)

| Agent | Trigger | Output |
|--------|---------|--------|
| Transcript analysis | Meeting with transcript | Structured JSON insights, opportunities, follow-ups |
| Pre-call research | Calendar meeting | Company brief, discovery questions, fit signals |
| Proposal / PPTX jobs | Meeting or workspace | Long-running jobs with status polling |
| Workshop prep | Workspace + client context | Surveys, Miro/PPTX prep artifacts |
| Bulk analysis | Deal or account | Batch jobs across meetings |
| Discovery chat | Natural language query | Grounded answers with optional tool use |

Jobs are persisted in PostgreSQL; the UI polls `/api/agents/runs/:jobId/status`.

---

## Connectors

| Connector | Required? | Purpose |
|-----------|------------|---------|
| OpenAI | Recommended (or `MOCK_LLM=true`) | LLM completions, structured JSON, Whisper |
| PostgreSQL | Yes (local Docker) | All app state |
| Tavily | Optional | Web research enrichment |
| Microsoft Graph | Optional | OAuth login, calendar, mail |
| Salesforce | Optional | Opportunity sync |
| Internal knowledge API | Optional | Case study / KM search (`SALES_INTELLIGENCE_*`) |

All secrets stay in `.env` files (placeholders only in repo).

---

## Quickstart (under 10 minutes)

**Prerequisites:** Node 20+, Docker, npm.

```bash
git clone https://github.com/abolmasov/sales-intelligence-framework.git
cd sales-intelligence-framework

# 1) Database
docker compose up -d postgres

# 2) Backend
cd backend-ts
cp .env.example .env    # See the table above for the scope of offline mode
npm ci
npx prisma generate
npx prisma migrate deploy
npm run db:seed
npm run dev             # http://localhost:3001

# 3) Frontend (new terminal)
cd ../frontend
cp .env.example .env
npm ci
npm start               # http://localhost:3000
```

**Environment highlights** (`backend-ts/.env`):

| Variable | Notes |
|----------|--------|
| `URL` / `DATABASE_URL` | Postgres URL (matches `docker-compose.yml`) |
| `MOCK_LLM=true` | Deterministic responses on supported demo paths; other optional connectors are configured separately |
| `OPENAI_API_KEY` | Required when `MOCK_LLM` is false |
| `JWT_SECRET` | Session signing for local dev |
| `TAVILY_API_KEY` | Optional research |
| `MS_*` | Optional Microsoft login |

One-command setup from repo root (after Docker is running):

```bash
npm run setup:backend && npm run setup:frontend
```

---

## Explore the seeded web app

1. Run seed (`npm run db:seed`) — creates fictional accounts **NovaPay**, **Helios**, **Meridian** and a sample transcript.
2. Open the app → **Meetings** / calendar views → select the past **Meridian** meeting.
3. Open the existing seeded analysis. In mock mode, run the **Transcript analysis** agent only with the bundled synthetic transcript.
4. Review generated action items and pursuit-oriented fields — all from `backend-ts/sample-data/demo-discovery-transcript.txt`.

No real customer names or employer-specific data are included in sample files.

---

## Testing strategy

- **Backend:** Vitest + Supertest with Prisma and external services mocked (`backend-ts/src/test/mocks.ts`, per-route mocks).
- **CI:** Lint, TypeScript `--noEmit`, unit/route tests, frontend production build, and an independent no-key transcript demo smoke job.
- **Local:** `cd backend-ts && npm test` with `MOCK_LLM=true`.

Tests do **not** call OpenAI or live Microsoft APIs.

---

## Design decisions

1. **Direct LLM calls for transcript synthesis.** A meeting transcript and its immediate deal context fit in a request, so this step does not need a standing embeddings index. Optional retrieval is for cross-deal proof points, not a prerequisite for the fixture. The trade-off: long or multi-meeting histories need segmentation and targeted retrieval, and a JSON-shaped response alone does not establish factual grounding.
2. **Job table + polling** for long workflows instead of requiring SQS/Lambda for local demos.
3. **Optional connectors** behind env flags so the core UX runs with Postgres + mock LLM only.
4. **Shared TypeScript types** in `shared/` for workspace/analysis shapes used by UI and API.

---

## Cost analysis (typical demo / small team)

| Component | Approx. monthly |
|-----------|-----------------|
| OpenAI (light dev usage) | $30–80 |
| Tavily (optional) | $0–20 |
| Postgres (local Docker) | $0 |
| Hosted DB (optional Neon/Supabase) | $0–25 |
| **Offline transcript demo** | **$0 in API or hosted database fees** |
| **Illustrative live tier, all paid options enabled** | **$30–125** |

Compare to enterprise sales intelligence SaaS at five–six figures ACV — this repo is meant to show **build patterns**, not replicate every enterprise feature.

---

## What a multi-tenant deployment still needs

This is a local-first portfolio implementation, not a multi-tenant SaaS. Before hosting it for multiple companies:

1. Scope meetings, deals, jobs, files, and retrieval to a tenant identity verified on every request; test cross-tenant denial in API and worker paths.
2. Separate connector credentials per tenant, define transcript retention and deletion, and redact logs and traces.
3. Add tenant quotas, audit logs, and queue retry/idempotency controls; run live model and integration evaluations before making reliability claims.

## Roadmap

- [ ] Stronger offline fixture mode for pre-call research (no Tavily)
- [ ] Unified “demo day” script in UI (guided tour)
- [ ] Reduce Recharts shim surface (`frontend/src/utils/rechartsShim.tsx`) when upstream typings catch up
- [ ] Optional SQLite profile for zero-Docker experiments
- [ ] Expanded eval harness for prompt regression tests

---

## License

MIT — Copyright (c) 2026 Roman Abolmasov. See [LICENSE](LICENSE).
