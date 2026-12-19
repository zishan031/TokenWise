# Product Metrics and Measurement Plan

## 1. Purpose

This document defines the product metrics TokenWise should use to evaluate adoption, engagement, usefulness, and business potential.

TokenWise is currently an MVP. The metrics below are proposed measurement definitions, not claims of actual user activity or business performance.

## 2. North-star metric

### Weekly meaningful workload analyses

Definition:

The number of unique users who complete at least one workload cost analysis during a seven-day period.

A meaningful analysis should contain valid workload inputs and produce a cost summary.

Why it matters:

This measures whether users reach the product's primary value: understanding estimated LLM workload costs.

This metric is proposed and is not currently instrumented.

## 3. Activation metrics

Track the percentage of new users who:

1. Open the application.
2. Add or describe a workload.
3. Complete a valid workload analysis.
4. View model alternatives or optimization scenarios.
5. Generate a shareable report.

Activation rate:

Users completing a meaningful analysis / New users × 100.

The current application does not yet have verified analytics instrumentation for this funnel.

## 4. Engagement metrics

Potential engagement metrics:

- Workloads analyzed per user.
- Cost reports generated.
- Model alternatives viewed.
- Optimization scenarios explored.
- Return visits within seven days.
- Reports shared with others.

These metrics can help determine whether users find the product useful beyond a single visit.

## 5. Product quality metrics

### Cost calculation reliability

Measure:
- Automated test pass rate.
- Calculation failures.
- Invalid input rejection.
- Differences between expected and calculated results.

### Pricing freshness

Measure:
- Percentage of catalogue entries with documented pricing sources.
- Days since last price verification.
- Number of models with unverified or outdated pricing.

### Report reliability

Measure:
- Report creation success rate.
- Report retrieval success rate.
- Invalid report-link requests.

## 6. Lead funnel metrics

Potential lead metrics:

- Lead form views.
- Lead form submissions.
- Valid leads received.
- Invalid submissions rejected.
- Rate-limited submissions.
- Email notification delivery failures.

Lead conversion rate:

Valid leads / Unique visitors × 100.

The application currently has lead capture and server-side validation, but a complete analytics funnel has not been implemented.

## 7. Business metrics

If TokenWise introduces paid plans in the future, measure:

- Monthly recurring revenue.
- Annual recurring revenue.
- Free-to-paid conversion rate.
- Average revenue per paying customer.
- Customer acquisition cost.
- Customer lifetime value.
- Monthly churn.
- Gross margin.

No actual subscription revenue or customer retention data is currently available.

## 8. Event tracking plan

Potential events:

| Event | When it should fire |
|---|---|
| `page_view` | Application page is viewed |
| `workload_added` | A workload is added |
| `analysis_completed` | A valid cost analysis completes |
| `alternative_viewed` | A model alternative is viewed |
| `commitment_simulated` | Commitment scenario is changed |
| `report_created` | A shareable report is created |
| `lead_submitted` | A valid lead is submitted |

These are proposed event names. They should not be treated as currently tracked analytics events.

## 9. Privacy considerations

- Avoid collecting unnecessary personal information.
- Do not include API keys or provider credentials in analytics.
- Do not send confidential workload descriptions to analytics services.
- Use aggregated metrics where possible.
- Disclose analytics collection to users.
- Follow applicable privacy and data-retention requirements.

## 10. Initial measurement priorities

The first measurement priorities should be:

1. Successful workload analyses.
2. Report creation and retrieval.
3. Valid lead submissions.
4. Calculation and application errors.
5. Repeat usage.

These provide a practical starting point before investing in more complex analytics.

## 11. Current measurement status

TokenWise does not currently have a verified product analytics system tracking the proposed north-star, activation, or engagement metrics.

The metrics in this document are a measurement plan, not measured results.

## 12. Future review

After analytics instrumentation and initial user testing:

- Review activation and completion rates.
- Identify where users abandon the workflow.
- Compare repeat usage across user segments.
- Review qualitative feedback alongside usage data.
- Prioritize improvements based on observed behavior.