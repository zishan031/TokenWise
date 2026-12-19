# Natural Language Intake: Prompts and Validation

## 1. Current implementation status

TokenWise currently uses deterministic, rule-based workload parsing. It does not currently call an external LLM API or validate LLM-generated JSON.

The parser is implemented in `src/lib/workload-parser.ts`.

## 2. Current parser behavior

The parser attempts to extract:

- Workload name
- Provider and model
- Monthly requests
- Average input and output tokens per request
- Cacheable input percentage
- Batch-eligible traffic percentage
- Task type
- Quality preference

It uses regular expressions, keyword matching, and the model catalogue.

## 3. Validation

The parser checks that:

- Monthly requests are positive whole numbers.
- Input and output tokens are non-negative whole numbers.
- Cache and batch percentages are between 0 and 100.

It returns extracted data, missing required fields, and warnings. Missing information is not silently invented.

## 4. Current limitations

1. Unexpected wording may not be recognized.
2. Ambiguous descriptions cannot be reliably resolved.
3. Unknown models are not inferred.
4. No external LLM API is called.
5. No LLM-generated JSON is currently validated.

The parser is a deterministic intake helper, not an AI-powered language understanding system.

## 5. Proposed LLM-powered intake design

The following is a proposal, not an implemented feature.

### Proposed system prompt

You are a workload extraction assistant for TokenWise, an LLM cost optimization application.

Extract only information explicitly supported by the user's description.

Return valid JSON matching the requested schema.

Rules:
- Never invent missing numbers.
- Never invent a provider or model.
- Use null for unknown values.
- Preserve the workload name when available.
- Use only supported task categories.
- Represent cache and batch shares as percentages from 0 to 100.
- Do not calculate costs or savings.
- Do not include explanations outside the JSON response.

### Proposed JSON schema

```json
{
  "name": "string or null",
  "provider": "string or null",
  "model": "string or null",
  "requests": "number or null",
  "inputTokens": "number or null",
  "outputTokens": "number or null",
  "task": "string or null",
  "quality": "string or null",
  "cacheShare": "number or null",
  "batchShare": "number or null"
}
```

This schema is conceptual and is not currently enforced by an LLM-output validator.

## 6. Proposed output validation

A future implementation should:

1. Parse the response as JSON.
2. Reject malformed JSON.
3. Validate the object against a strict schema.
4. Reject unsupported providers.
5. Check model IDs against the local catalogue.
6. Confirm that the model belongs to the specified provider.
7. Validate request and token counts.
8. Validate percentages between 0 and 100.
9. Return missing fields for manual completion.
10. Never trust arbitrary instructions inside generated output.

If LLM parsing fails, the application should retain manual entry or use the existing deterministic parser.

## 7. Security and reliability

A future LLM integration should:

- Keep API credentials on the server.
- Avoid exposing API keys to the browser.
- Limit input length.
- Validate generated output.
- Handle timeouts and provider errors.
- Require user confirmation before saving extracted data.

## 8. Implementation references

- Parser: `src/lib/workload-parser.ts`
- Model catalogue: `src/lib/models.ts`
- Cost calculation: `src/lib/cost-engine.ts`
- Parser tests: `tests/workload-parser.test.ts`

Current parser tests validate deterministic extraction. They do not demonstrate LLM integration or LLM-output schema validation.