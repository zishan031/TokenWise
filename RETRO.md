# TokenWise — Project Retrospective

## 1. What went well?

The project progressed from an initial Next.js dashboard into a working LLM cost estimation MVP.

The main achievements were:

- Built a multi-workload cost analysis interface.
- Created a model catalogue covering six provider categories.
- Implemented a deterministic cost calculation engine.
- Added model alternatives and cost-aware model selection estimates.
- Added caching, batch-processing, and hypothetical commitment scenarios.
- Implemented deterministic natural-language workload parsing.
- Added Supabase-backed shareable reports.
- Implemented lead capture with server-side validation and rate limiting.
- Integrated Resend email notifications.
- Added automated tests and a GitHub Actions workflow.

The successful production build and green GitHub Actions run provided useful evidence that the application could be built and tested consistently.

## 2. What did not go well?

Some requirements were not completed within the development period.

The main gaps are:

- The natural-language parser uses regular expressions and keyword matching instead of an actual LLM API.
- LLM-generated JSON validation has not been implemented.
- Customer discovery interviews have not yet been conducted.
- Product analytics are documented but not implemented.
- The model catalogue is static and requires ongoing price verification.
- The cost engine does not currently model DeepSeek off-peak pricing.
- The commitment simulator uses a hypothetical discount rather than verified provider-specific commitment terms.
- Deployment and production-domain validation remain outstanding.

These gaps show the difference between a functioning MVP and a production-ready optimization platform.

## 3. What were the most important technical lessons?

### Deterministic calculations

Cost calculations should be separated from UI components.

Keeping the cost engine in its own module made it easier to test calculations independently and catch problems such as invalid percentages and overlapping optimization discounts.

### Input validation

User-provided values should not be trusted automatically.

The project uses server-side validation for lead submissions and validation rules for cost calculations and workload parsing.

### Database security

Public report access and private lead information require different access patterns.

Supabase service-role credentials must remain on the server and must never be exposed to browser code.

### Testing and automation

Automated tests helped verify calculation behavior. GitHub Actions provided a repeatable way to run linting, tests, and production builds after code changes.

### Honest product claims

Estimated savings are not guaranteed savings.

Model-price comparisons cannot establish output-quality equivalence. Recommendations should be benchmarked using real application workloads before production adoption.

## 4. What would I do differently?

If starting again, I would:

1. Convert the assignment requirements into a checklist before implementation.
2. Define the data model and cost-engine assumptions before building the dashboard.
3. Verify provider pricing and eligibility rules earlier.
4. Implement structured LLM output validation before describing the intake feature as AI-powered.
5. Conduct customer interviews before finalizing product positioning.
6. Add analytics instrumentation earlier.
7. Deploy a working version sooner so production issues can be discovered earlier.
8. Reserve more time for documentation, screenshots, and final submission checks.

## 5. How did the natural-language intake approach evolve?

The current implementation uses a deterministic parser in `src/lib/workload-parser.ts`.

It extracts workload details using regular expressions, keyword matching, and the model catalogue.

It was not developed through a sequence of tested LLM prompts. No LLM prompt experiments or LLM-generated JSON validation results are claimed.

A future version should compare structured LLM extraction against the current deterministic parser using a fixed set of representative workload descriptions.

That evaluation should measure extraction accuracy, missing-field detection, invalid-value rejection, and consistency.

## 6. What would I prioritize next?

My next priorities would be:

1. Implement server-side LLM-powered workload extraction with strict schema validation.
2. Add automated tests for malformed and invalid LLM output.
3. Conduct at least three genuine customer discovery interviews.
4. Verify the model catalogue against official pricing sources.
5. Improve provider-specific caching, batch, and commitment assumptions.
6. Deploy the application and verify report previews using a real domain.
7. Add product analytics and measure actual usage.
8. Collect feedback and improve the product based on evidence.

## 7. Final reflection

Building TokenWise helped me understand that an application is more than its interface.

A reliable product also needs correct calculations, validated inputs, secure backend operations, meaningful tests, clear documentation, and evidence that it solves a real user problem.

The current MVP demonstrates a working foundation, but customer validation, actual LLM-powered intake, production deployment, and provider-specific pricing accuracy remain important areas for improvement.