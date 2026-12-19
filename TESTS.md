# TokenWise - Test Documentation

## 1. Overview

TokenWise uses Vitest for automated unit testing.

The current test suite contains **42 tests across 5 test files**. It covers cost calculations, model recommendations, cost-aware model selection, commitment savings calculations and rule-based workload parsing.

## 2. Test Environment

| Item | Configuration |
|---|---|
| Test framework | Vitest 4.1.12 |
| Language | TypeScript |
| Runtime | Node.js |
| Test directory | `tests/` |
| Test files | 5 |
| Total tests | 42 |

## 3. Test Files and Coverage

### 3.1 `cost-engine.test.ts` - 16 tests

Tests the deterministic workload cost calculation engine.

Coverage:
- Correct baseline input and output cost calculations.
- Cached input pricing.
- Batch pricing.
- Preventing double-counting of overlapping cache and batch discounts.
- Percentage validation.
- Negative cache and batch percentage rejection.
- Provider and model mismatch validation.
- Unknown model ID rejection.
- Annual savings calculation.
- Handling unavailable cache and batch discounts.
- Aggregation across multiple workloads.
- Fractional token count validation.
- Zero monthly request rejection.
- Negative token count rejection.

### 3.2 `commitment.test.ts` - 8 tests

Tests the hypothetical commitment discount simulator.

Coverage:
- Additional savings with a 20% commitment discount.
- Zero discount behaviour.
- 100% hypothetical discount.
- Total savings compared with baseline cost.
- Negative discount rejection.
- Discount above 100% rejection.
- Empty workload rejection.
- Invalid workload data rejection through the cost engine.

### 3.3 `recommendations.test.ts` - 7 tests

Tests model recommendation logic.

Coverage:
- Finding cheaper alternatives.
- Excluding the currently selected model.
- Excluding preview models.
- Frontier quality-tier restrictions.
- Good Enough quality-tier restrictions.
- Limiting the number of recommendations.
- Sorting recommendations by estimated cost.

### 3.4 `routing.test.ts` - 6 tests

Tests cost-aware model selection.

Coverage:
- Returning a production model.
- Respecting Frontier quality requirements.
- Respecting Good Enough quality requirements.
- Selecting the lowest-cost eligible production model.
- Calculating savings using the existing cost engine.
- Rejecting provider and model mismatches.

### 3.5 `workload-parser.test.ts` - 5 tests

Tests the rule-based natural-language workload parser.

Coverage:
- Extracting provider, model and workload details.
- Detecting workload task type.
- Detecting quality requirements.
- Reporting missing required fields.
- Handling empty descriptions.

**Important limitation:** These tests cover deterministic, rule-based parsing. They do not test an LLM API response, structured LLM output, or schema validation of LLM-generated data.

## 4. Running Tests

Run the complete test suite:

```powershell
npm test
```

Run tests in watch mode:

```powershell
npx vitest
```

Run a specific test file:

```powershell
npx vitest run tests/cost-engine.test.ts
```

## 5. Latest Test Results

**Verification date:** 19 December 2026

Command:

```powershell
npm test
```

Result:

```text
Test Files  5 passed (5)
Tests       42 passed (42)
```

| Test File | Tests | Status |
|---|---:|---|
| `cost-engine.test.ts` | 16 | Passed |
| `commitment.test.ts` | 8 | Passed |
| `recommendations.test.ts` | 7 | Passed |
| `routing.test.ts` | 6 | Passed |
| `workload-parser.test.ts` | 5 | Passed |
| **Total** | **42** | **Passed** |

## 6. Additional Verification

The following local checks were also reported as successful on 19 December 2026.

| Check | Command | Result |
|---|---|---|
| ESLint | `npm run lint` | Passed |
| Automated tests | `npm test` | 42 passed |
| Production compilation | `npm run build` | Passed |

## 7. Known Testing Gaps

The current automated test suite does not establish:

- Correctness of actual LLM-generated structured output.
- LLM response schema validation.
- End-to-end behaviour against a deployed production environment.
- Real-world model quality equivalence.
- Production-scale performance.
- Cross-browser compatibility.

These areas require additional implementation and verification.

## 8. Testing Principles

- Test deterministic cost calculations independently of the UI.
- Validate invalid inputs and boundary conditions.
- Prevent overlapping discounts from being counted twice.
- Reuse the cost engine for recommendation and selection estimates.
- Record only test results that have actually been executed.
