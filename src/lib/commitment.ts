
import {
  calculateCosts,
  type WorkloadInput,
} from "./cost-engine";

export type CommitmentScenario = {
  discountPercentage: number;
};

export type CommitmentResult = {
  currentOptimizedCost: number;
  commitmentDiscountPercentage: number;
  committedMonthlyCost: number;
  additionalMonthlySavings: number;
  additionalAnnualSavings: number;
  totalMonthlySavings: number;
  totalAnnualSavings: number;
  effectiveSavingsPercentage: number;
};

const MAX_COMMITMENT_DISCOUNT = 100;

export function calculateCommitmentScenario(
  workloads: WorkloadInput[],
  scenario: CommitmentScenario
): CommitmentResult {
  if (!Array.isArray(workloads) || workloads.length === 0) {
    throw new Error("At least one workload is required.");
  }

  const discount = scenario.discountPercentage;

  if (
    !Number.isFinite(discount) ||
    discount < 0 ||
    discount > MAX_COMMITMENT_DISCOUNT
  ) {
    throw new Error(
      "Commitment discount must be between 0 and 100."
    );
  }

  // Start with the existing optimized cost.
  // Cache and batch discounts are already included here.
  const summary = calculateCosts(workloads);

  const currentOptimizedCost = summary.totalOptimizedCost;

  // Apply the hypothetical commitment discount only once.
  const committedMonthlyCost =
    currentOptimizedCost * (1 - discount / 100);

  const additionalMonthlySavings =
    currentOptimizedCost - committedMonthlyCost;

  const additionalAnnualSavings =
    additionalMonthlySavings * 12;

  const totalMonthlySavings =
    summary.totalBaselineCost - committedMonthlyCost;

  const totalAnnualSavings =
    totalMonthlySavings * 12;

  const effectiveSavingsPercentage =
    summary.totalBaselineCost > 0
      ? (totalMonthlySavings / summary.totalBaselineCost) * 100
      : 0;

  return {
    currentOptimizedCost,
    commitmentDiscountPercentage: discount,
    committedMonthlyCost,
    additionalMonthlySavings,
    additionalAnnualSavings,
    totalMonthlySavings,
    totalAnnualSavings,
    effectiveSavingsPercentage,
  };
}
