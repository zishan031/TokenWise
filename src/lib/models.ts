
export type Provider =
  | "OpenAI"
  | "Anthropic"
  | "Google Gemini"
  | "Mistral"
  | "DeepSeek"
  | "Groq";

export type QualityTier = "flagship" | "mid-tier" | "budget";

export type Availability = "production" | "preview";

export type Model = {
  id: string;
  name: string;
  provider: Provider;
  tier: QualityTier;

  // USD per 1 million tokens
  inputPrice: number;
  outputPrice: number;

  // Optional provider-specific prices
  cachedInputPrice?: number;
  batchInputPrice?: number;
  batchOutputPrice?: number;

  // DeepSeek peak/off-peak rates
  offPeakInputPrice?: number;
  offPeakOutputPrice?: number;
  offPeakCachedInputPrice?: number;

  pricingSource: string;
  pricingVerifiedAt: string;
  availability: Availability;
  pricingNote?: string;
};

export const models: Model[] = [
  // OPENAI
  {
    id: "gpt-6.2-astra",
    name: "GPT-6.2 Astra",
    provider: "OpenAI",
    tier: "flagship",
    inputPrice: 8,
    outputPrice: 40,
    cachedInputPrice: 0.4,
    batchInputPrice: 4,
    batchOutputPrice: 20,
    pricingSource: "https://developers.openai.com/api/docs/pricing",
    pricingVerifiedAt: "2026-12-18",
    availability: "production",
  },
  {
    id: "gpt-6.1-sol",
    name: "GPT-6.1 Sol",
    provider: "OpenAI",
    tier: "mid-tier",
    inputPrice: 2,
    outputPrice: 10,
    cachedInputPrice: 0.1,
    batchInputPrice: 1,
    batchOutputPrice: 5,
    pricingSource: "https://developers.openai.com/api/docs/pricing",
    pricingVerifiedAt: "2026-12-18",
    availability: "production",
  },
  {
    id: "gpt-6-luna",
    name: "GPT-6 Luna",
    provider: "OpenAI",
    tier: "budget",
    inputPrice: 0.1,
    outputPrice: 0.5,
    cachedInputPrice: 0.01,
    batchInputPrice: 0.05,
    batchOutputPrice: 0.25,
    pricingSource: "https://developers.openai.com/api/docs/pricing",
    pricingVerifiedAt: "2026-12-18",
    availability: "production",
  },

  // ANTHROPIC
  {
    id: "claude-fable-5-2",
    name: "Claude Fable 5.2",
    provider: "Anthropic",
    tier: "flagship",
    inputPrice: 8,
    outputPrice: 40,
    cachedInputPrice: 0.2,
    batchInputPrice: 4,
    batchOutputPrice: 20,
    pricingSource: "https://platform.claude.com/docs/en/about-claude/pricing",
    pricingVerifiedAt: "2026-12-18",
    availability: "production",
    pricingNote:
      "Cached input represents cache reads. Cache writes have separate pricing.",
  },
  {
    id: "claude-sonnet-5-5",
    name: "Claude Sonnet 5.5",
    provider: "Anthropic",
    tier: "mid-tier",
    inputPrice: 2,
    outputPrice: 10,
    cachedInputPrice: 0.1,
    batchInputPrice: 1,
    batchOutputPrice: 5,
    pricingSource: "https://platform.claude.com/docs/en/about-claude/pricing",
    pricingVerifiedAt: "2026-12-18",
    availability: "production",
    pricingNote:
      "Cached input represents cache reads. Cache writes have separate pricing.",
  },
  {
    id: "claude-haiku-5-5",
    name: "Claude Haiku 5.5",
    provider: "Anthropic",
    tier: "budget",
    inputPrice: 0.1,
    outputPrice: 0.5,
    cachedInputPrice: 0.01,
    batchInputPrice: 0.05,
    batchOutputPrice: 0.25,
    pricingSource: "https://platform.claude.com/docs/en/about-claude/pricing",
    pricingVerifiedAt: "2026-12-18",
    availability: "production",
    pricingNote:
      "Rates shown are for prompts up to 100K tokens. Higher prompt lengths cost more.",
  },

  // GOOGLE GEMINI
  {
    id: "gemini-3.1-pro-preview",
    name: "Gemini 3.1 Pro Preview",
    provider: "Google Gemini",
    tier: "flagship",
    inputPrice: 2,
    outputPrice: 12,
    cachedInputPrice: 0.2,
    batchInputPrice: 1,
    batchOutputPrice: 6,
    pricingSource: "https://ai.google.dev/gemini-api/docs/pricing",
    pricingVerifiedAt: "2026-12-18",
    availability: "preview",
    pricingNote:
      "Rates shown apply to prompts up to 200K tokens. Higher prompt lengths have different rates.",
  },
  {
    id: "gemini-3-flash-preview",
    name: "Gemini 3 Flash Preview",
    provider: "Google Gemini",
    tier: "mid-tier",
    inputPrice: 0.5,
    outputPrice: 3,
    cachedInputPrice: 0.05,
    batchInputPrice: 0.25,
    batchOutputPrice: 1.5,
    pricingSource: "https://ai.google.dev/gemini-api/docs/pricing",
    pricingVerifiedAt: "2026-12-18",
    availability: "preview",
    pricingNote:
      "Preview model. Verify current availability before production use.",
  },
  {
    id: "gemini-3.1-flash-lite",
    name: "Gemini 3.1 Flash-Lite",
    provider: "Google Gemini",
    tier: "budget",
    inputPrice: 0.25,
    outputPrice: 1.5,
    cachedInputPrice: 0.025,
    batchInputPrice: 0.125,
    batchOutputPrice: 0.75,
    pricingSource: "https://ai.google.dev/gemini-api/docs/pricing",
    pricingVerifiedAt: "2026-12-18",
    availability: "preview",
    pricingNote:
      "Preview model. Prices shown are for text, image and video input.",
  },

  // MISTRAL
  {
    id: "mistral-large-4",
    name: "Mistral Large 4",
    provider: "Mistral",
    tier: "flagship",
    inputPrice: 0.7,
    outputPrice: 2.1,
    cachedInputPrice: 0.07,
    pricingSource: "https://docs.mistral.ai/inference/pricing",
    pricingVerifiedAt: "2026-12-18",
    availability: "production",
  },
  {
    id: "mistral-small-4",
    name: "Mistral Small 4",
    provider: "Mistral",
    tier: "mid-tier",
    inputPrice: 0.15,
    outputPrice: 0.6,
    pricingSource: "https://docs.mistral.ai/inference/pricing",
    pricingVerifiedAt: "2026-12-18",
    availability: "production",
  },
  {
    id: "ministral-3-3b",
    name: "Ministral 3 3B",
    provider: "Mistral",
    tier: "budget",
    inputPrice: 0.1,
    outputPrice: 0.1,
    pricingSource: "https://docs.mistral.ai/inference/pricing",
    pricingVerifiedAt: "2026-12-18",
    availability: "production",
  },

  // DEEPSEEK
  {
    id: "deepseek-v4-pro",
    name: "DeepSeek V4 Pro",
    provider: "DeepSeek",
    tier: "flagship",
    inputPrice: 1.32,
    outputPrice: 3.96,
    cachedInputPrice: 0.044,
    offPeakInputPrice: 0.66,
    offPeakOutputPrice: 1.98,
    offPeakCachedInputPrice: 0.022,
    pricingSource: "https://api-docs.deepseek.com/quick_start/pricing/",
    pricingVerifiedAt: "2026-12-18",
    availability: "production",
    pricingNote:
      "Peak: 01:00-04:00 and 06:00-10:00 UTC, Monday-Friday, excluding Chinese public holidays. Other times are off-peak.",
  },
  {
    id: "deepseek-flash",
    name: "DeepSeek V4.1 Flash",
    provider: "DeepSeek",
    tier: "budget",
    inputPrice: 0.3,
    outputPrice: 1.2,
    cachedInputPrice: 0.006,
    offPeakInputPrice: 0.15,
    offPeakOutputPrice: 0.6,
    offPeakCachedInputPrice: 0.003,
    pricingSource: "https://api-docs.deepseek.com/quick_start/pricing/",
    pricingVerifiedAt: "2026-12-18",
    availability: "production",
    pricingNote:
      "Use deepseek-flash as the API model ID. Peak/off-peak prices differ.",
  },

  // GROQ-HOSTED OPEN-WEIGHT MODELS
  {
    id: "openai/gpt-oss-120b",
    name: "GPT OSS 120B",
    provider: "Groq",
    tier: "flagship",
    inputPrice: 0.33,
    outputPrice: 0.71,
    cachedInputPrice: 0.17,
    pricingSource: "https://console.groq.com/docs/model/openai/gpt-oss-120b",
    pricingVerifiedAt: "2026-12-18",
    availability: "production",
  },
  {
    id: "qwen/qwen3.8-27b",
    name: "Qwen 3.8 27B",
    provider: "Groq",
    tier: "mid-tier",
    inputPrice: 0.8,
    outputPrice: 4,
    pricingSource: "https://console.groq.com/docs/model/qwen/qwen3.8-27b",
    pricingVerifiedAt: "2026-12-18",
    availability: "preview",
    pricingNote:
      "Preview model. Not recommended as a production default.",
  },
  {
    id: "openai/gpt-oss-20b",
    name: "GPT OSS 20B",
    provider: "Groq",
    tier: "budget",
    inputPrice: 0.17,
    outputPrice: 0.36,
    cachedInputPrice: 0.09,
    pricingSource: "https://console.groq.com/docs/models",
    pricingVerifiedAt: "2026-12-18",
    availability: "production",
  },
];

export const providers: Provider[] = [
  "OpenAI",
  "Anthropic",
  "Google Gemini",
  "Mistral",
  "DeepSeek",
  "Groq",
];

export function getModelsByProvider(provider: Provider): Model[] {
  return models.filter((model) => model.provider === provider);
}

export function getModelById(id: string): Model | undefined {
  return models.find((model) => model.id === id);
}

export function getModelsByTier(tier: QualityTier): Model[] {
  return models.filter((model) => model.tier === tier);
}
