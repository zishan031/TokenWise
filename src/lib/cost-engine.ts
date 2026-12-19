
import { getModelById } from "./models";

export type WorkloadInput = {
  id: number;
  name: string;
  provider: string;
  model: string;
  requests: string;
  inputTokens: string;
  outputTokens: string;
  task: string;
  quality: string;
  cacheShare: string;
  batchShare: string;
};

export type WorkloadCostResult = {
  id: number;
  name: string;
  model: string;
  requestsPerMonth: number;
  baselineCost: number;
  optimizedCost: number;
  monthlySavings: number;
  annualSavings: number;
  savingsPercentage: number;
  baselineInputCost: number;
  baselineOutputCost: number;
  optimizedInputCost: number;
  optimizedOutputCost: number;
};

export type CostSummary = {
  workloads: WorkloadCostResult[];
  totalBaselineCost: number;
  totalOptimizedCost: number;
  totalMonthlySavings: number;
  totalAnnualSavings: number;
  totalSavingsPercentage: number;
};

const TOKENS_PER_MILLION = 1_000_000;

function parseNumber(value: string, field: string): number {
  const parsed = Number(value);

  if (!Number.isFinite(parsed) || parsed < 0) {
    throw new Error(`Invalid value for ${field}.`);
  }

  return parsed;
}

function parseWholeNumber(value: string, field: string): number {
  const parsed = parseNumber(value, field);

  if (!Number.isInteger(parsed)) {
    throw new Error(`${field} must be a whole number.`);
  }

  return parsed;
}

function validatePercentage(value: string, field: string): number {
  const parsed = parseNumber(value, field);

  if (parsed > 100) {
    throw new Error(`${field} must be between 0 and 100.`);
  }

  return parsed / 100;
}

function costForTokens(tokens: number, pricePerMillion: number): number {
  return (tokens / TOKENS_PER_MILLION) * pricePerMillion;
}

function calculateWorkloadCost(
  workload: WorkloadInput
): WorkloadCostResult {
  const model = getModelById(workload.model);

  if (!model) {
    throw new Error(`Model not found for workload "${workload.name}".`);
  }

  if (model.provider !== workload.provider) {
    throw new Error(
      `Selected model does not match the provider for "${workload.name}".`
    );
  }

  const requests = parseWholeNumber(workload.requests, "Requests");

  const inputPerRequest = parseWholeNumber(
    workload.inputTokens,
    "Input tokens"
  );

  const outputPerRequest = parseWholeNumber(
    workload.outputTokens,
    "Output tokens"
  );

  if (requests < 1) {
    throw new Error("Requests must be a positive whole number.");
  }

  const cacheShare = validatePercentage(
    workload.cacheShare,
    "Cache share"
  );

  const batchShare = validatePercentage(
    workload.batchShare,
    "Batch share"
  );

  const totalInputTokens = requests * inputPerRequest;
  const totalOutputTokens = requests * outputPerRequest;

  // Standard cost without any optimization.
  const baselineInputCost = costForTokens(
    totalInputTokens,
    model.inputPrice
  );

  const baselineOutputCost = costForTokens(
    totalOutputTokens,
    model.outputPrice
  );

  const baselineCost = baselineInputCost + baselineOutputCost;

  /*
   * We assume cacheable traffic and batch-eligible traffic
   * are independently distributed.
   *
   * For overlapping cached + batch input tokens, we use
   * the cheaper available rate, not both discounts stacked.
   */

  const batchInputPrice = model.batchInputPrice ?? model.inputPrice;

  const batchOutputPrice =
    model.batchOutputPrice ?? model.outputPrice;

  const cachedInputPrice =
    model.cachedInputPrice ?? model.inputPrice;

  const batchInputTokens = totalInputTokens * batchShare;
  const normalInputTokens = totalInputTokens * (1 - batchShare);

  const cachedBatchTokens = batchInputTokens * cacheShare;
  const uncachedBatchTokens = batchInputTokens * (1 - cacheShare);

  const cachedNormalTokens = normalInputTokens * cacheShare;
  const uncachedNormalTokens = normalInputTokens * (1 - cacheShare);

  const overlapInputPrice =
    model.cachedInputPrice !== undefined &&
    model.batchInputPrice !== undefined
      ? Math.min(model.cachedInputPrice, model.batchInputPrice)
      : model.cachedInputPrice !== undefined
        ? model.cachedInputPrice
        : model.batchInputPrice ?? model.inputPrice;

  const optimizedInputCost =
    costForTokens(uncachedBatchTokens, batchInputPrice) +
    costForTokens(cachedBatchTokens, overlapInputPrice) +
    costForTokens(cachedNormalTokens, cachedInputPrice) +
    costForTokens(uncachedNormalTokens, model.inputPrice);

  // Batch pricing applies to eligible requests' output tokens.
  const batchOutputTokens = totalOutputTokens * batchShare;
  const normalOutputTokens = totalOutputTokens * (1 - batchShare);

  const optimizedOutputCost =
    costForTokens(batchOutputTokens, batchOutputPrice) +
    costForTokens(normalOutputTokens, model.outputPrice);

  const optimizedCost = optimizedInputCost + optimizedOutputCost;

  const monthlySavings = Math.max(0, baselineCost - optimizedCost);
  const annualSavings = monthlySavings * 12;

  const savingsPercentage =
    baselineCost > 0
      ? (monthlySavings / baselineCost) * 100
      : 0;

  return {
    id: workload.id,
    name: workload.name,
    model: model.name,
    requestsPerMonth: requests,
    baselineCost,
    optimizedCost,
    monthlySavings,
    annualSavings,
    savingsPercentage,
    baselineInputCost,
    baselineOutputCost,
    optimizedInputCost,
    optimizedOutputCost,
  };
}

export function calculateCosts(
  workloads: WorkloadInput[]
): CostSummary {
  if (workloads.length === 0) {
    throw new Error("Add at least one workload before calculating costs.");
  }

  const results = workloads.map(calculateWorkloadCost);

  const totalBaselineCost = results.reduce(
    (total, item) => total + item.baselineCost,
    0
  );

  const totalOptimizedCost = results.reduce(
    (total, item) => total + item.optimizedCost,
    0
  );

  const totalMonthlySavings = Math.max(
    0,
    totalBaselineCost - totalOptimizedCost
  );

  const totalAnnualSavings = totalMonthlySavings * 12;

  const totalSavingsPercentage =
    totalBaselineCost > 0
      ? (totalMonthlySavings / totalBaselineCost) * 100
      : 0;

  return {
    workloads: results,
    totalBaselineCost,
    totalOptimizedCost,
    totalMonthlySavings,
    totalAnnualSavings,
    totalSavingsPercentage,
  };
}
