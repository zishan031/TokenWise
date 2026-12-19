
import {
  models,
  type Model,
  type QualityTier,
} from "./models";

import {
  calculateCosts,
  type WorkloadInput,
} from "./cost-engine";

export type ModelRecommendation = {
  model: Model;
  currentMonthlyCost: number;
  recommendedMonthlyCost: number;
  monthlySavings: number;
  annualSavings: number;
  savingsPercentage: number;
  reason: string;
};

function getMinimumEligibleTier(quality: string): QualityTier[] {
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

export function getModelRecommendations(
  workload: WorkloadInput,
  limit = 3
): ModelRecommendation[] {
  const currentModel = models.find(
    (model) => model.id === workload.model
  );

  if (!currentModel) {
    throw new Error("Current model was not found.");
  }

  if (currentModel.provider !== workload.provider) {
    throw new Error("Current model and provider do not match.");
  }

  // Calculate the current workload's optimized monthly cost.
  const currentResult = calculateCosts([workload]);
  const currentMonthlyCost =
    currentResult.workloads[0].optimizedCost;

  const eligibleTiers = getMinimumEligibleTier(
    workload.quality
  );

  const recommendations = models
    .filter((candidate) => {
      // Do not recommend the model already in use.
      if (candidate.id === currentModel.id) return false;

      // Avoid preview models in production recommendations.
      if (candidate.availability !== "production") return false;

      // Apply the selected quality-tier heuristic.
      if (!eligibleTiers.includes(candidate.tier)) return false;

      return true;
    })
    .map((candidate) => {
      // Keep the workload identical and change only its model.
      const alternativeWorkload: WorkloadInput = {
        ...workload,
        provider: candidate.provider,
        model: candidate.id,
      };

      // Reuse the existing cost engine so cache and batch
      // assumptions remain consistent.
      const alternativeResult = calculateCosts([
        alternativeWorkload,
      ]);

      const recommendedMonthlyCost =
        alternativeResult.workloads[0].optimizedCost;

      const monthlySavings =
        currentMonthlyCost - recommendedMonthlyCost;

      const savingsPercentage =
        currentMonthlyCost > 0
          ? (monthlySavings / currentMonthlyCost) * 100
          : 0;

      return {
        model: candidate,
        currentMonthlyCost,
        recommendedMonthlyCost,
        monthlySavings,
        annualSavings: monthlySavings * 12,
        savingsPercentage,
        reason:
          `Lower estimated cost for ${workload.task}. ` +
          `This is a price-based suggestion, not a verified ` +
          `quality-equivalence result.`,
      };
    })
    // Only show alternatives that actually cost less.
    .filter((item) => item.monthlySavings > 0)
    .sort(
      (a, b) =>
        a.recommendedMonthlyCost - b.recommendedMonthlyCost
    )
    .slice(0, Math.max(0, limit));

  return recommendations;
}
