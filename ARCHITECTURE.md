# TokenWise — System Architecture

## 1. Overview

TokenWise is a Next.js application for estimating LLM workload costs and exploring potential cost optimization strategies.

The application separates its user interface, business logic, and server-side integrations to keep cost calculations testable and backend operations isolated from client-side code.

## 2. High-Level Architecture

```mermaid
flowchart TD
    U[User] --> UI[Next.js Dashboard]
    UI --> WF[Workload Form]
    UI --> CE[Cost Engine]
    UI --> MR[Model Recommendations]
    UI --> RP[Cost-aware Model Selection]
    UI --> CS[Commitment Simulator]
    WF --> WP[Rule-based Workload Parser]

    UI --> API[Next.js API Routes]
    API --> DB[(Supabase)]
    API --> RS[Resend Email Service]

    UI --> SR[Shareable Report]
    SR --> DB
```

## 3. Application Structure

### Frontend

The application uses Next.js App Router and React.

Main files:

- `app/page.tsx` — Main TokenWise dashboard.
- `app/layout.tsx` — Root application layout.
- `src/components/WorkloadForm.tsx` — Workload configuration and natural-language intake.
- `src/components/LeadCaptureForm.tsx` — Consultation lead form.
- `app/reports/[id]/page.tsx` — Public shareable report page.

The dashboard collects workload information and displays cost estimates, model alternatives, optimization scenarios, and savings.

### Business Logic

Business logic is maintained in `src/lib/`.

| File | Responsibility |
|---|---|
| `models.ts` | Model catalogue, provider details, tiers, and pricing metadata |
| `cost-engine.ts` | Baseline and optimized cost calculations |
| `recommendations.ts` | Lower-cost model recommendations |
| `routing.ts` | Cost-aware production model selection estimates |
| `commitment.ts` | Hypothetical commitment discount calculations |
| `workload-parser.ts` | Rule-based natural-language workload extraction |
| `supabase.ts` | Server-side Supabase client configuration |

## 4. Cost Calculation Flow

The cost engine receives workload information including:

- Provider and model
- Monthly request count
- Input tokens per request
- Output tokens per request
- Cacheable traffic percentage
- Batch-eligible traffic percentage

The engine calculates estimated monthly input and output token costs using the catalogue's prices per million tokens.

The baseline estimate represents standard model pricing.

The optimized estimate considers applicable cached-input and batch pricing.

When eligible traffic overlaps, the engine uses the cheaper applicable rate rather than stacking both discounts.

Monthly savings are calculated as:

```text
Monthly Savings = Baseline Cost - Optimized Cost
```

Annual savings are calculated as:

```text
Annual Savings = Monthly Savings × 12
```

These calculations are estimates. Actual provider invoices can differ because of billing rules, eligibility requirements, usage patterns, and other pricing conditions.

## 5. Model Recommendations

`src/lib/recommendations.ts` compares the current workload model with eligible alternatives.

The recommendation process:

1. Reads the workload's provider, model, and quality preference.
2. Determines eligible model tiers.
3. Excludes preview models and the current model.
4. Estimates the alternative model cost.
5. Keeps alternatives that are cheaper than the current model.
6. Sorts alternatives by estimated cost.

Recommendations are price- and tier-based. They are not proof of benchmark performance or equivalent output quality.

## 6. Cost-aware Model Selection

`src/lib/routing.ts` evaluates eligible production models and selects the lowest-cost candidate under the configured quality-tier rules.

The result includes:

- Current model
- Selected model
- Current monthly cost
- Estimated selected-model monthly cost
- Estimated monthly and annual savings
- Selection reason

**Important:** This is a planning estimate, not a live routing system. It does not distribute API traffic, split requests across models, or benchmark response quality.

## 7. Commitment Scenario Simulator

`src/lib/commitment.ts` calculates a hypothetical discount on the already-optimized monthly spend.

It reports:

- Current optimized cost
- Hypothetical committed monthly cost
- Additional monthly savings
- Additional annual savings
- Total estimated savings compared with baseline
- Effective savings percentage

The simulator assumes the entire optimized spend qualifies for the selected discount. It does not represent an actual provider commitment offer or contract.

Commitment scenario savings are separate from the standard cost-engine optimization results.

## 8. Natural-language Workload Intake

`src/lib/workload-parser.ts` extracts structured information from a natural-language workload description.

The parser attempts to identify:

- Workload name
- Provider and model
- Request volume
- Input and output tokens
- Task type
- Quality preference
- Cacheable traffic
- Batch-eligible traffic

The current implementation is deterministic and rule-based. It does not call an external LLM API.

Users can review and manually correct parsed fields through the workload form.

## 9. Backend API Architecture

The backend uses Next.js API routes.

| Route | Responsibility |
|---|---|
| `POST /api/leads` | Validate and process consultation lead submissions |
| `POST /api/reports` | Create and persist shareable reports |
| `GET /api/reports/[id]` | Retrieve a report using its identifier |

### Lead Processing

The lead API performs server-side validation and includes request-size limits, a honeypot field, and rate limiting.

Valid lead submissions are stored in Supabase. The API then attempts to send an email notification through Resend.

Email notification failure does not mean the database insert failed; the lead remains stored when insertion succeeds.

### Report Processing

The reports API stores report information in Supabase.

Reports are identified by UUIDs and can be accessed through their public report URLs.

The report page provides Open Graph and Twitter metadata for link previews.

Public report URLs should not contain confidential workload or business information.

## 10. Database and External Services

### Supabase

Supabase provides persistent storage for:

- Shareable reports
- Consultation leads
- Lead rate-limit tracking

The Supabase client is initialized in `src/lib/supabase.ts` and is restricted to server-side usage.

The Supabase secret key must never be exposed to browser code.

### Resend

Resend is used for lead notification emails.

Email delivery is initiated by the lead API after a successful lead insertion.

The sender address and API key are configured through environment variables.

## 11. Environment Configuration

The application uses the following environment variables:

| Variable | Purpose |
|---|---|
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_SECRET_KEY` | Server-side Supabase secret key |
| `LEAD_RATE_LIMIT_SECRET` | Secret used for lead rate-limit hashing |
| `RESEND_API_KEY` | Resend API authentication |
| `RESEND_FROM_EMAIL` | Email sender address |
| `LEAD_NOTIFICATION_EMAIL` | Lead notification recipient |
| `NEXT_PUBLIC_SITE_URL` | Public application URL used for report metadata |

Actual values belong in `.env.local` or the deployment platform's secure environment configuration. Never commit secrets.

## 12. Testing Strategy

Vitest is used to test core business logic.

The current test suite covers:

- Workload parsing
- Cost calculations
- Model recommendations
- Cost-aware model selection
- Commitment scenarios

Run the test suite:

```bash
npm test
```

Run lint checks:

```bash
npm run lint
```

Run a production build:

```bash
npm run build
```

## 13. Known Limitations

- Natural-language intake is rule-based rather than LLM-powered.
- Model recommendations are not benchmark-verified.
- Cost-aware model selection does not route live API traffic.
- Commitment discounts are hypothetical.
- Provider-specific billing conditions are not all represented in the cost engine.
- Production deployment and production security configuration require separate verification.

## 14. Future Architecture Improvements

Potential future improvements include:

- An optional LLM-powered parser with schema validation and manual fallback.
- Provider-specific pricing adapters.
- Benchmark-informed model suitability evaluation.
- Live routing integrations and usage monitoring.
- End-to-end testing and deployment monitoring.
- More detailed audit logs and operational observability.