# TokenWise — Development Log

This document records the implementation progress, technical decisions, testing, and known limitations of TokenWise.

## Project Goal

Build a web application that helps teams understand LLM workload costs, compare model pricing, and estimate potential savings from optimization strategies.

The project was developed as part of a web development internship assignment for Meterline.

## Development Milestones

### 1. Project Setup

- Initialized the project using Next.js.
- Configured React, TypeScript, and Tailwind CSS.
- Established the App Router project structure.
- Set up Git and the local development environment.

### 2. Model Catalogue

- Created a centralized model catalogue in `src/lib/models.ts`.
- Organized models by provider and quality tier.
- Added pricing metadata for supported providers.
- Included pricing source and verification metadata in the catalogue.

**Decision:** Keep model information separate from cost calculations so pricing data can be maintained independently.

### 3. Cost Engine

- Implemented deterministic monthly cost calculations.
- Added input and output token pricing.
- Added cached-input and batch-pricing support where catalogue rates are available.
- Added workload validation.
- Implemented monthly and annual savings calculations.
- Added tests for cost calculations and overlapping optimization discounts.

**Decision:** Avoid stacking cache and batch discounts when traffic overlaps. Use the cheaper applicable rate instead.

### 4. Model Recommendations

- Implemented cost comparisons between current models and eligible alternatives.
- Added quality-tier filtering.
- Excluded preview models from production recommendations.
- Added estimated savings and recommendation explanations.

**Decision:** Present recommendations as pricing estimates, not proof of equivalent model quality.

### 5. Cost-aware Model Selection

- Implemented production-model eligibility filtering.
- Added estimated cost comparison between the current model and alternative models.
- Selected the lowest-cost eligible model under the configured tier rules.
- Added unit tests for selection behavior.

**Limitation:** This feature does not perform live API traffic routing or benchmark model quality.

### 6. Commitment Scenario Simulator

- Added a separate commitment discount calculation module.
- Added validation for discount percentages.
- Displayed additional monthly and annual savings.
- Added tests for zero, normal, and maximum discount scenarios.

**Decision:** Keep hypothetical commitment savings separate from standard optimization totals.

### 7. Natural-language Workload Intake

- Implemented a rule-based parser in `src/lib/workload-parser.ts`.
- Added extraction for model, provider, workload name, request volume, token counts, task type, quality preference, cacheable traffic, and batch-eligible traffic.
- Integrated the parser with the workload form.
- Preserved manual editing as a fallback.

**Limitation:** The current parser does not use an external LLM API.

### 8. Persistent Reports

- Implemented report creation and retrieval API routes.
- Integrated report storage with Supabase.
- Added public report pages.
- Added Open Graph and Twitter metadata for report sharing.
- Tested report metadata generation locally.

**Security consideration:** Public report URLs should not contain confidential workload information.

### 9. Lead Capture

- Implemented the lead capture form.
- Added server-side input validation.
- Added request-size limits and a honeypot field.
- Implemented database-backed rate limiting.
- Stored valid submissions in Supabase.
- Integrated Resend email notifications.

**Testing:** Verified successful submissions, invalid inputs, honeypot behavior, rate limiting, database insertion, and email delivery in the development environment.

### 10. Testing and Build Validation

The project uses Vitest for unit testing and ESLint for code checks.

Latest verified local results:

| Check | Result |
|---|---|
| ESLint | Passed |
| Vitest | 42 tests passed |
| Production build | Passed |
| TypeScript build validation | Passed |

A non-blocking Vite configuration warning remains during test execution and should be reviewed separately.

## Important Engineering Decisions

1. Keep pricing data centralized in the model catalogue.
2. Keep cost calculations deterministic and independently testable.
3. Validate user-provided workload and lead data.
4. Avoid stacking overlapping optimization discounts.
5. Separate hypothetical commitment savings from standard cost calculations.
6. Keep secret credentials in server-side environment variables.
7. Clearly communicate assumptions and limitations in cost recommendations.

## Current Limitations

- Natural-language intake is rule-based, not LLM-powered.
- Model quality equivalence is not benchmark-verified.
- Cost-aware model selection does not route live traffic.
- Commitment discounts are hypothetical.
- Not all provider-specific pricing conditions are dynamically modeled.
- Production deployment and production environment configuration still require verification.

## Remaining Work

- Complete the remaining required project documentation.
- Add and verify continuous integration.
- Audit pricing assumptions and documentation.
- Deploy the application and verify production environment configuration.
- Perform final security and end-to-end checks.
- Complete the public repository and assignment submission.

## Development Integrity

This log describes implemented functionality and verified local checks. New work, deployment results, user feedback, and production validation should be added only after they actually occur.