# TokenWise — LLM Cost Optimizer

TokenWise is a web application that helps teams estimate their Large Language Model (LLM) spending, compare model costs, and identify potential savings through model selection, prompt caching, batch processing, and hypothetical committed-capacity discounts.

This project was built as a web development internship assignment for Meterline.

## Features

- **Multi-provider model catalogue:** Compare models from OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, and Groq.
- **Workload management:** Configure multiple workloads with request volume, input/output tokens, task type, quality preference, cacheable traffic, and batch-eligible traffic.
- **Cost estimation:** Calculate estimated monthly and annual costs using listed model prices.
- **Model recommendations:** Compare eligible production models and identify lower-cost alternatives.
- **Cost-aware model selection:** Estimate costs using the lowest-priced eligible production model for a workload.
- **Optimization estimates:** Account for cacheable and batch-eligible traffic without stacking overlapping discounts.
- **Commitment scenario simulator:** Explore hypothetical additional savings from a configurable commitment discount.
- **Natural-language workload intake:** Parse workload descriptions into structured fields using a deterministic rule-based parser, with manual editing available.
- **Shareable reports:** Generate report URLs with social preview metadata.
- **Lead capture:** Save consultation requests in Supabase and send email notifications through Resend.
- **Input validation and rate limiting:** Validate lead submissions, apply a honeypot field, and enforce submission limits.

## Tech Stack

| Technology | Purpose |
|---|---|
| Next.js 16 | Application framework |
| React 19 | User interface |
| TypeScript | Type safety |
| Tailwind CSS 4 | Styling |
| Supabase | Database and report/lead storage |
| Resend | Lead notification emails |
| Vitest | Unit testing |

## Screenshots

_Add application screenshots here._


### Dashboard
![TokenWise Dashboard](public/screenshots/dashboard.png)

### Cost Optimization
![Cost Optimization Results](public/screenshots/cost-optimization.png)

### Shared Cost Report
![Shared Cost Report](public/screenshots/shared-report.png)

Recommended screenshots:
- Main cost optimizer dashboard
- Workload configuration form
- Cost comparison and optimization results

## Demo

- **Live application:** Not deployed yet.
- **Demo video:** Not available yet.

These links will be updated when a public deployment and demonstration are available.

## Getting Started

### Prerequisites

- Node.js
- npm
- Git
- A Supabase project
- A Resend account for email notifications

### 1. Clone the repository

```bash
git clone https://github.com/zishan031/TokenWise.git
cd TokenWise
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env.local` file in the project root.

Add the following variables:

```env
SUPABASE_URL=
SUPABASE_SECRET_KEY=

LEAD_RATE_LIMIT_SECRET=

RESEND_API_KEY=
RESEND_FROM_EMAIL=
LEAD_NOTIFICATION_EMAIL=

NEXT_PUBLIC_SITE_URL=
```

Fill in the values using your own Supabase, Resend, and deployment configuration.

**Security:**
- Never commit `.env.local` or expose secret keys in client-side code.
- Keep the Supabase secret key and Resend API key on the server.
- Use a strong, private value for `LEAD_RATE_LIMIT_SECRET`.
- Configure `NEXT_PUBLIC_SITE_URL` with the deployed application's public URL when deploying.

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm start` | Start the production server |
| `npm run lint` | Run ESLint |
| `npm test` | Run the Vitest test suite |

## Project Structure

```text
tokenwise/
â”œâ”€â”€ .github/
â”‚   â””â”€â”€ workflows/
â”‚       â””â”€â”€ ci.yml
â”œâ”€â”€ app/
â”‚   â”œâ”€â”€ api/
â”‚   â”‚   â”œâ”€â”€ leads/
â”‚   â”‚   â””â”€â”€ reports/
â”‚   â”œâ”€â”€ reports/
â”‚   â”‚   â””â”€â”€ [id]/
â”‚   â”œâ”€â”€ page.tsx
â”‚   â””â”€â”€ layout.tsx
â”œâ”€â”€ src/
â”‚   â”œâ”€â”€ components/
â”‚   â””â”€â”€ lib/
â”‚       â”œâ”€â”€ commitment.ts
â”‚       â”œâ”€â”€ cost-engine.ts
â”‚       â”œâ”€â”€ models.ts
â”‚       â”œâ”€â”€ recommendations.ts
â”‚       â”œâ”€â”€ routing.ts
â”‚       â”œâ”€â”€ supabase.ts
â”‚       â””â”€â”€ workload-parser.ts
â”œâ”€â”€ tests/
â”œâ”€â”€ public/
â”œâ”€â”€ package.json
â””â”€â”€ README.md
```

Some supporting configuration and files are omitted from this overview.

## Cost Calculation

TokenWise estimates monthly costs using:

- Monthly request volume
- Average input tokens per request
- Average output tokens per request
- Model input and output prices
- Cacheable input traffic
- Batch-eligible traffic

Token prices are represented in USD per million tokens.

The calculator compares baseline pricing with eligible optimized pricing. When cached and batch-eligible traffic overlap, it uses the cheaper applicable rate rather than stacking both discounts.

Annual estimates are calculated by multiplying estimated monthly amounts by 12.

### Important assumptions

These results are estimates, not guaranteed provider invoices.

- Actual usage and provider billing may differ.
- Cache eligibility and batch pricing depend on provider-specific requirements.
- The current calculator does not model every provider-specific pricing condition.
- DeepSeek off-peak pricing is not dynamically applied; the current estimate uses peak rates.
- Gemini pricing thresholds and other special conditions may affect actual costs.
- Model recommendations are based on catalogue pricing and configured quality tiers, not independent benchmark testing or verified quality equivalence.

## Model Recommendations and Routing

TokenWise compares eligible production models according to the selected quality tier and estimated cost.

The cost-aware model selection feature chooses the lowest-cost eligible production model for a workload.

It is a planning estimate. It does not:

- Route live production API requests.
- Split traffic between multiple models.
- Benchmark model responses.
- Guarantee equivalent output quality.

## Commitment Scenario Simulator

The commitment simulator applies a hypothetical discount to the already-optimized workload spend.

It displays additional estimated savings and the resulting effective savings percentage.

This is a scenario-planning tool, not an actual provider commitment offer. Real committed-use arrangements may have eligibility requirements, minimum spending commitments, contract terms, and provider-specific pricing.

## Natural-Language Intake

Users can describe a workload in natural language and TokenWise attempts to extract structured workload details.

The current implementation uses a deterministic, rule-based parser. It does not call an external LLM API. Users can review and edit parsed fields manually.

## Reports and Lead Capture

### Shareable reports

Reports are stored in Supabase and can be accessed through their generated report URLs.

Report pages include Open Graph and Twitter metadata for link previews.

Anyone with a public report URL may be able to view that report. Do not include confidential business information in shared reports.

### Lead capture

Lead submissions are validated by the server and stored in Supabase. Email notifications are sent through Resend when email configuration is available.

The lead endpoint includes input limits, a honeypot field, and rate limiting.

For production, configure trusted proxy IP handling and verify a domain with Resend before using a production sender address.

## Testing

Run the test suite:

```bash
npm test
```

Run the production build:

```bash
npm run build
```

Run lint checks:

```bash
npm run lint
```

The currently verified local test suite contains 42 passing tests across five test files. Test results should be reverified against the final submitted commit.

## Continuous Integration

GitHub Actions is configured to run:

- ESLint
- Vitest
- Next.js production build

The workflow runs on pushes and pull requests to the configured branches.

## Current Limitations

- Natural-language parsing is rule-based, not LLM-powered.
- Model recommendations do not establish benchmark-verified quality equivalence.
- Cost-aware selection is not live API traffic routing.
- Commitment discounts are hypothetical and do not represent actual provider contracts.
- Some provider-specific pricing rules are not yet modeled dynamically.
- Production deployment and production environment configuration must be verified separately.

## Future Improvements

- Add optional LLM-powered workload extraction with schema validation and manual fallback.
- Expand provider-specific pricing and billing rules.
- Add benchmark-informed model suitability recommendations.
- Introduce real traffic routing and usage monitoring.
- Add more integration and end-to-end tests.
- Improve deployment monitoring and operational security.

## License

This project was created for an internship assignment. Add a license before redistributing it as an open-source project.
