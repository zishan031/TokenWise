
import {
  models,
  providers,
  type Provider,
} from "./models";

export type ParsedWorkload = {
  name?: string;
  provider?: Provider;
  model?: string;
  requests?: number;
  inputTokens?: number;
  outputTokens?: number;
  task?: string;
  quality?: string;
  cacheShare?: number;
  batchShare?: number;
};

export type ParseResult = {
  data: ParsedWorkload;
  missingFields: string[];
  warnings: string[];
};

function extractNumber(
  text: string,
  patterns: RegExp[]
): number | undefined {
  for (const pattern of patterns) {
    const match = text.match(pattern);

    if (match?.[1]) {
      const value = Number(match[1].replace(/,/g, ""));

      if (Number.isFinite(value) && value >= 0) {
        return value;
      }
    }
  }

  return undefined;
}

function extractWorkloadName(description: string): string | undefined {
  // Explicit names take priority.
  const explicitMatch = description.match(
    /(?:called|named)\s+["']?([^,.\n"']{2,80})["']?/i
  );

  if (explicitMatch?.[1]) {
    return explicitMatch[1]
      .trim()
      .replace(/\s+/g, " ");
  }

  // Try to identify a workload from common sentence structures.
  const patterns = [
    /(?:i|we)\s+(?:run|operate|built|build|use|have)\s+(?:an?|the)\s+(.{2,80}?)(?=\s+(?:using|with|that handles|handling|which handles|for)\b|[,.!?]|$)/i,

    /(?:our|my)\s+(.{2,80}?)(?=\s+(?:uses|using|handles|processes|supports)\b|[,.!?]|$)/i,
  ];

  for (const pattern of patterns) {
    const match = description.match(pattern);

    if (match?.[1]) {
      const name = match[1]
        .trim()
        .replace(/\s+/g, " ")
        .replace(/^(?:an?|the)\s+/i, "");

      if (name.length >= 2 && name.length <= 80) {
        return name.replace(
          /\b\w/g,
          (character) => character.toUpperCase()
        );
      }
    }
  }

  // Fallback: recognize common workload names directly.
  const knownNames = [
    "customer support chatbot",
    "customer service chatbot",
    "AI coding assistant",
    "coding assistant",
    "document summarization service",
    "summarization service",
    "translation service",
    "recommendation engine",
    "fraud detection system",
    "sentiment analysis system",
    "RAG chatbot",
    "AI chatbot",
    "chatbot",
  ];

  const lowerDescription = description.toLowerCase();

  const matchedName = knownNames.find((name) =>
    lowerDescription.includes(name.toLowerCase())
  );

  if (matchedName) {
    return matchedName.replace(
      /\b\w/g,
      (character) => character.toUpperCase()
    );
  }

  return undefined;
}

export function parseWorkloadDescription(
  description: string
): ParseResult {
  const text = description.trim().toLowerCase();

  const data: ParsedWorkload = {};
  const warnings: string[] = [];

  if (!text) {
    return {
      data,
      missingFields: [
        "name",
        "provider",
        "model",
        "requests",
        "inputTokens",
        "outputTokens",
      ],
      warnings: ["Enter a workload description."],
    };
  }

  // Extract provider only when explicitly mentioned.
  const provider = providers.find((item) =>
    text.includes(item.toLowerCase())
  );

  if (provider) {
    data.provider = provider;
  }

  // Match a model only when its actual catalogue name or ID is mentioned.
  const matchingModel = models.find(
    (item) =>
      text.includes(item.name.toLowerCase()) ||
      text.includes(item.id.toLowerCase())
  );

  if (matchingModel) {
    data.provider = matchingModel.provider;
    data.model = matchingModel.id;
  }

  // Extract requests per month.
  data.requests = extractNumber(text, [
    /([\d,]+)\s*(?:requests|queries|calls)\s*(?:per|a|each)\s*month/,
    /(?:monthly|per month)\s*(?:requests|queries|calls)[^\d]*([\d,]+)/,
    /([\d,]+)\s*(?:monthly requests|monthly queries|monthly calls)/,
  ]);

  // Extract average input tokens per request.
  data.inputTokens = extractNumber(text, [
    /([\d,]+)\s*(?:input tokens|input token)\s*(?:per|for each|\/)\s*request/,
    /(?:input tokens|input token)[^\d]*([\d,]+)/,
  ]);

  // Extract average output tokens per request.
  data.outputTokens = extractNumber(text, [
    /([\d,]+)\s*(?:output tokens|output token)\s*(?:per|for each|\/)\s*request/,
    /(?:output tokens|output token)[^\d]*([\d,]+)/,
  ]);

  // Extract caching percentage.
  data.cacheShare = extractNumber(text, [
    /([\d.]+)\s*%\s*(?:of\s*)?(?:input|prompts?)[^.!?]*\b(?:cached|repeated|cacheable)/,
    /(?:cache|caching)[^\d]*([\d.]+)\s*%/,
  ]);

  // Extract batch-eligible percentage.
  data.batchShare = extractNumber(text, [
    /([\d.]+)\s*%\s*(?:of\s*)?(?:requests|traffic)[^.!?]*\bbatch/,
    /(?:batch|batch processing)[^\d]*([\d.]+)\s*%/,
  ]);

  // Identify task type from explicit keywords.
  if (/\b(classification|extraction)\b/.test(text)) {
    data.task = "Classification / Extraction";
  } else if (/\b(summarization|summarize|summarising)\b/.test(text)) {
    data.task = "Summarization";
  } else if (/\b(code generation|coding assistant)\b/.test(text)) {
    data.task = "Code generation";
  } else if (/\b(rag|retrieval augmented|question answering)\b/.test(text)) {
    data.task = "RAG / Q&A";
  } else if (/\b(agentic|ai agent|agents)\b/.test(text)) {
    data.task = "Agentic";
  } else if (/\b(chat|customer support|chatbot)\b/.test(text)) {
    data.task = "Chat";
  }

  // Identify quality only when explicitly mentioned.
  if (/\b(frontier|highest quality|maximum quality)\b/.test(text)) {
    data.quality = "Frontier quality";
  } else if (/\b(cheapest|lowest cost|minimum cost)\b/.test(text)) {
    data.quality = "Cheapest possible";
  } else if (/\b(good enough|balanced quality)\b/.test(text)) {
    data.quality = "Good enough";
  }

  // Extract workload name.
  data.name = extractWorkloadName(description);

  // Validate extracted values.
  if (
    data.requests !== undefined &&
    (!Number.isInteger(data.requests) || data.requests < 1)
  ) {
    delete data.requests;
    warnings.push("Monthly requests must be a positive whole number.");
  }

  for (const field of ["inputTokens", "outputTokens"] as const) {
    if (
      data[field] !== undefined &&
      (!Number.isInteger(data[field]) || data[field]! < 0)
    ) {
      delete data[field];
      warnings.push(`${field} must be a non-negative whole number.`);
    }
  }

  for (const field of ["cacheShare", "batchShare"] as const) {
    if (
      data[field] !== undefined &&
      (data[field]! < 0 || data[field]! > 100)
    ) {
      delete data[field];
      warnings.push(`${field} must be between 0 and 100.`);
    }
  }

  const requiredFields: (keyof ParsedWorkload)[] = [
    "name",
    "provider",
    "model",
    "requests",
    "inputTokens",
    "outputTokens",
  ];

  const missingFields = requiredFields.filter(
    (field) => data[field] === undefined
  );

  return {
    data,
    missingFields,
    warnings,
  };
}
