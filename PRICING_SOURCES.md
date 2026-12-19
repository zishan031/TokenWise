# Pricing Sources and Model Catalogue

Last catalogue verification date recorded in code: 2026-12-18

## 1. Purpose

This document records the pricing references used by TokenWise.

All prices in the model catalogue are expressed in USD per 1 million tokens. The application uses these values for deterministic cost estimates.

The catalogue stores:
- Standard input-token price
- Standard output-token price
- Cached input-token price, when available
- Batch input and output prices, when available
- DeepSeek off-peak prices, when available
- Provider pricing documentation URL
- Catalogue verification date
- Model availability status

Prices are static application data. TokenWise does not fetch live provider prices.

## 2. Official pricing references

| Provider | Official pricing documentation |
|---|---|
| OpenAI | https://developers.openai.com/api/docs/pricing |
| Anthropic | https://platform.claude.com/docs/en/about-claude/pricing |
| Google Gemini | https://ai.google.dev/gemini-api/docs/pricing |
| Mistral | https://docs.mistral.ai/inference/pricing |
| DeepSeek | https://api-docs.deepseek.com/quick_start/pricing/ |
| Groq | https://console.groq.com/docs/models |

Individual model entries may link to a provider-specific model page instead of its general pricing page.

## 3. Catalogue pricing

All values below are USD per 1 million tokens.

| Provider | Model | Input | Output | Cached input | Batch input | Batch output | Status |
|---|---|---:|---:|---:|---:|---:|---|
| OpenAI | GPT-6.2 Astra | 8.00 | 40.00 | 0.40 | 4.00 | 20.00 | Production |
| OpenAI | GPT-6.1 Sol | 2.00 | 10.00 | 0.10 | 1.00 | 5.00 | Production |
| OpenAI | GPT-6 Luna | 0.10 | 0.50 | 0.01 | 0.05 | 0.25 | Production |
| Anthropic | Claude Fable 5.2 | 8.00 | 40.00 | 0.20 | 4.00 | 20.00 | Production |
| Anthropic | Claude Sonnet 5.5 | 2.00 | 10.00 | 0.10 | 1.00 | 5.00 | Production |
| Anthropic | Claude Haiku 5.5 | 0.10 | 0.50 | 0.01 | 0.05 | 0.25 | Production |
| Google Gemini | Gemini 3.1 Pro Preview | 2.00 | 12.00 | 0.20 | 1.00 | 6.00 | Preview |
| Google Gemini | Gemini 3 Flash Preview | 0.50 | 3.00 | 0.05 | 0.25 | 1.50 | Preview |
| Google Gemini | Gemini 3.1 Flash-Lite | 0.25 | 1.50 | 0.025 | 0.125 | 0.75 | Preview |
| Mistral | Mistral Large 4 | 0.70 | 2.10 | 0.07 | - | - | Production |
| Mistral | Mistral Small 4 | 0.15 | 0.60 | - | - | - | Production |
| Mistral | Ministral 3 3B | 0.10 | 0.10 | - | - | - | Production |
| DeepSeek | DeepSeek V4 Pro | 1.32 | 3.96 | 0.044 | - | - | Production |
| DeepSeek | DeepSeek V4.1 Flash | 0.30 | 1.20 | 0.006 | - | - | Production |
| Groq | GPT OSS 120B | 0.33 | 0.71 | 0.17 | - | - | Production |
| Groq | Qwen 3.8 27B | 0.80 | 4.00 | - | - | - | Preview |
| Groq | GPT OSS 20B | 0.17 | 0.36 | 0.09 | - | - | Production |

A dash means the catalogue does not define that price. It does not mean the provider necessarily offers no such feature.

## 4. Provider-specific pricing notes

### OpenAI

Source:
https://developers.openai.com/api/docs/pricing

The catalogue defines standard input/output prices, cached input prices, and batch input/output prices for all three entries.

### Anthropic

Source:
https://platform.claude.com/docs/en/about-claude/pricing

Important catalogue notes:
- Cached input represents cache reads.
- Cache writes have separate pricing and are not represented by the cached input field.
- Claude Haiku 5.5 rates in the catalogue apply to prompts up to 100K tokens. Higher prompt lengths may have different rates.

### Google Gemini

Source:
https://ai.google.dev/gemini-api/docs/pricing

Important catalogue notes:
- Gemini 3.1 Pro Preview rates apply to prompts up to 200K tokens.
- Higher prompt lengths may have different rates.
- Gemini 3 Flash Preview and Gemini 3.1 Flash-Lite are marked as preview models.
- The Flash-Lite catalogue note describes text, image, and video input pricing.

The current calculator does not model every modality or prompt-length pricing threshold.

### Mistral

Source:
https://docs.mistral.ai/inference/pricing

The catalogue defines standard input/output prices for three entries.

A cached input price is recorded only for Mistral Large 4. Batch prices are not defined in the current catalogue.

### DeepSeek

Source:
https://api-docs.deepseek.com/quick_start/pricing/

The catalogue defines peak and off-peak rates.

| Model | Peak input | Peak output | Peak cached input | Off-peak input | Off-peak output | Off-peak cached input |
|---|---:|---:|---:|---:|---:|---:|
| DeepSeek V4 Pro | 1.32 | 3.96 | 0.044 | 0.66 | 1.98 | 0.022 |
| DeepSeek V4.1 Flash | 0.30 | 1.20 | 0.006 | 0.15 | 0.60 | 0.003 |

The catalogue records these peak periods:
- 01:00-04:00 UTC
- 06:00-10:00 UTC
- Monday-Friday, excluding Chinese public holidays

Other times are recorded as off-peak.

Important implementation limitation: the current cost engine uses the standard catalogue prices. It does not automatically determine whether a workload runs during peak or off-peak hours. Therefore, the calculated DeepSeek estimate uses the peak rates rather than automatically applying off-peak discounts.

### Groq

Source:
https://console.groq.com/docs/models

The catalogue includes hosted open-weight model entries:
- GPT OSS 120B
- Qwen 3.8 27B
- GPT OSS 20B

Qwen 3.8 27B is marked as a preview model. The other two entries are marked as production.

The catalogue includes cached input prices for GPT OSS 120B and GPT OSS 20B. It does not define batch prices for these entries.

## 5. Pricing calculation assumptions

TokenWise uses the following basic calculation:

Standard input cost:

`input tokens x input price / 1,000,000`

Standard output cost:

`output tokens x output price / 1,000,000`

Baseline cost:

`standard input cost + standard output cost`

The calculator then estimates possible savings from eligible cached and batch traffic using the pricing fields available in the catalogue.

Important assumptions:
- The workload token counts are monthly estimates supplied by the user.
- Prices are static and may become outdated.
- Provider-specific eligibility rules may affect actual discounts.
- Cached and batch discounts are not automatically stacked on the same tokens.
- Where eligible traffic overlaps, the current implementation selects the cheaper applicable rate rather than combining both discounts.
- Actual billing may differ due to provider rules, request patterns, minimums, additional fees, or pricing changes.

## 6. Data limitations

The current catalogue is not a complete representation of every provider pricing condition.

Known limitations include:

1. No automatic live pricing synchronization.
2. No currency conversion or tax calculation.
3. No automatic DeepSeek peak/off-peak scheduling.
4. No complete handling of all context-length pricing thresholds.
5. No complete representation of multimodal token pricing.
6. No cache-write cost calculation.
7. No batch pricing where the catalogue does not define it.
8. No guarantee that a model marked production or preview remains available at the time a user deploys it.
9. No guarantee that a model's display name or API identifier matches a currently available public provider model.

The model names, identifiers, prices, and availability labels must be checked against the provider's current documentation before production use.

## 7. Verification and maintenance

Each model entry contains a `pricingVerifiedAt` field.

The current catalogue records `2026-12-18` for its entries. This is the date recorded by the application, not proof of an independent audit.

Before changing a model's price:
1. Open the official provider pricing documentation.
2. Confirm the exact model and API identifier.
3. Check standard input and output rates.
4. Check cached and batch rates, where applicable.
5. Check context-length and modality-specific conditions.
6. Update `src/lib/models.ts`.
7. Update the verification date.
8. Add or update relevant automated tests.
9. Review this document so it matches the implementation.

## 8. Source of truth in the application

The model catalogue is maintained in:

`src/lib/models.ts`

The deterministic pricing calculations are implemented in:

`src/lib/cost-engine.ts`

This document describes the catalogue and its assumptions. If this document and the application code disagree, the application code determines the current calculator behavior.
