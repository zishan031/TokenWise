# Model Tiers and Selection Policy

## 1. Purpose

TokenWise groups catalogue models into three internal cost/quality tiers:

- Flagship
- Mid-tier
- Budget

These tiers help users express their quality and cost preferences when comparing models.

Important: These are application-defined classifications. They are not independently verified benchmark rankings, provider quality guarantees, or proof that models in the same tier perform equally well.

## 2. Tier definitions

### Flagship

Intended for workloads where users prioritize higher capability and are less willing to trade quality for lower cost.

Examples in the current catalogue:
- GPT-6.2 Astra
- Claude Fable 5.2
- Gemini 3.1 Pro Preview
- Mistral Large 4
- DeepSeek V4 Pro
- GPT OSS 120B

### Mid-tier

Intended for workloads where users want a balance between estimated cost and capability.

Examples:
- GPT-6.1 Sol
- Claude Sonnet 5.5
- Gemini 3 Flash Preview
- Mistral Small 4
- Qwen 3.8 27B

### Budget

Intended for workloads where minimizing estimated token cost is the primary preference.

Examples:
- GPT-6 Luna
- Claude Haiku 5.5
- Gemini 3.1 Flash-Lite
- Ministral 3 3B
- DeepSeek V4.1 Flash
- GPT OSS 20B

These classifications are maintained manually in `src/lib/models.ts`.

## 3. Quality preference mapping

TokenWise maps the user's selected quality preference to eligible tiers.

| User selection | Eligible tiers |
|---|---|
| Frontier quality | Flagship |
| Good enough | Flagship, mid-tier |
| Cheapest possible | Flagship, mid-tier, budget |

An unknown quality value defaults to flagship and mid-tier eligibility in the current recommendation and routing implementations.

The tier mapping is a selection constraint. It does not establish that a model will meet a particular task's quality requirements.

## 4. Recommendation logic

Implementation: `src/lib/recommendations.ts`

The recommendation engine:

1. Finds the currently selected model.
2. Checks that the selected model belongs to the selected provider.
3. Calculates the current workload's optimized monthly cost.
4. Determines eligible tiers from the user's quality preference.
5. Excludes the currently selected model.
6. Excludes preview models.
7. Calculates the alternative model's cost using the same workload.
8. Shows only alternatives with positive estimated monthly savings.
9. Sorts alternatives from lowest estimated monthly cost to highest.
10. Returns up to three recommendations by default.

The workload's request volume, token counts, task, cache share, and batch share are preserved when calculating alternatives.

The recommendation reason explicitly describes the result as a price-based suggestion rather than a verified quality-equivalence result.

## 5. Cost-aware model selection

Implementation: `src/lib/routing.ts`

The routing planner:

1. Validates the current model and provider.
2. Determines eligible tiers using the quality preference.
3. Calculates the current monthly optimized cost.
4. Considers production models within the eligible tiers.
5. Calculates the estimated cost of each eligible model.
6. Sorts candidates by estimated monthly cost.
7. Selects the lowest-cost candidate.
8. Calculates estimated monthly and annual savings.

The planner can select the same model already in use if it is the lowest-cost eligible option.

Important distinction: This is a model-selection simulation. It does not route live API traffic, split requests, monitor response quality, or change a user's provider configuration.

## 6. Preview model handling

Preview models are present in the catalogue for visibility and comparison.

However:
- The recommendation engine excludes preview models.
- The routing planner excludes preview models.
- Preview model pricing and availability should be rechecked before production use.

This prevents preview entries from being treated as production defaults by these two selection features.

## 7. Benchmarking limitations

The current project does not include an independent benchmark dataset or verified quality measurements for each model.

In particular, it does not currently measure:
- Task-specific accuracy
- Reasoning quality
- Code-generation correctness
- Classification precision or recall
- Summarization quality
- Response latency
- Reliability or error rates
- User satisfaction

The tier names are therefore heuristic labels, not benchmark conclusions.

Two models in the same tier may perform very differently on a particular workload.

A lower estimated price does not necessarily mean a model is a suitable replacement.

## 8. Recommended validation before production use

Before adopting a model recommendation for a real workload:

1. Select representative production inputs.
2. Run the current and alternative models on the same test cases.
3. Define task-specific quality criteria.
4. Compare output correctness and consistency.
5. Measure latency and failure rates.
6. Compare actual provider invoices with estimated costs.
7. Review privacy, retention, and provider requirements.
8. Approve a model only when cost and quality requirements are both satisfied.

A future version could add benchmark scores and task-specific eligibility rules to improve recommendations.

## 9. Source of truth

Model tiers and availability are defined in:

`src/lib/models.ts`

Recommendation logic is defined in:

`src/lib/recommendations.ts`

Cost-aware model selection is defined in:

`src/lib/routing.ts`

Cost calculations are defined in:

`src/lib/cost-engine.ts`

If this document differs from the implementation, the source code determines the current application behavior.
