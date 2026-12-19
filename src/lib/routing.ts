
import {
  models,
  type Model,
  type QualityTier,
} from "./models";

import {
  calculateCosts,
  type WorkloadInput,
} from "./cost-engine";

export type RoutingPlan = {
  workloadId: number;
  workloadName: string;
  task: string;
  quality: string;
  selectedModel: Model;
  currentModel: Model;
  currentMonthlyCost: number;
  routedMonthlyCost: number;
  monthlySavings: number;
  annualSavings: number;
  reason: string;
};

function getEligibleTiers(quality: string): QualityTier[] {
  switch (quality) {
    case "Frontier quality":
      return ["flagship"];

    case "Good enough":
      return ["flagship", "mid-tier"];

    case "Cheapest possible":
      return ["flagship", "mid-tier", "budget"];

    default:
      return ["flagship", "mid-tier"];
  }
}

function calculateWorkloadCost(
  workload: WorkloadInput
): number {
  const result = calculateCosts([workload]);
  return result.workloads[0].optimizedCost;
}

export function getRoutingPlan(
  workload: WorkloadInput
): RoutingPlan {
  const currentModel = models.find(
    (model) => model.id === workload.model
  );

  if (!currentModel) {
    throw new Error("Current model was not found.");
  }

  if (currentModel.provider !== workload.provider) {
    throw new Error("Current model and provider do not match.");
  }

  const eligibleTiers = getEligibleTiers(workload.quality);

  const currentMonthlyCost = calculateWorkloadCost(workload);

  const eligibleModels = models.filter(
    (model) =>
      model.availability === "production" &&
      eligibleTiers.includes(model.tier)
  );

  if (eligibleModels.length === 0) {
    throw new Error("No eligible production models were found.");
  }

  const rankedModels = eligibleModels
    .map((model) => {
      const alternativeWorkload: WorkloadInput = {
        ...workload,
        provider: model.provider,
        model: model.id,
      };

      return {
        model,
        monthlyCost: calculateWorkloadCost(alternativeWorkload),
      };
    })
    .sort((a, b) => a.monthlyCost - b.monthlyCost);

  const selected = rankedModels[0];

  const monthlySavings =
    currentMonthlyCost - selected.monthlyCost;

  return {
    workloadId: workload.id,
    workloadName: workload.name,
    task: workload.task,
    quality: workload.quality,
    selectedModel: selected.model,
    currentModel,
    currentMonthlyCost,
    routedMonthlyCost: selected.monthlyCost,
    monthlySavings,
    annualSavings: monthlySavings * 12,
    reason:
      `Selected the lowest-cost production model within the ` +
      `${workload.quality} tier policy for this ${workload.task} workload. ` +
      `This is a price-based heuristic, not a verified quality benchmark.`,
  };
}
