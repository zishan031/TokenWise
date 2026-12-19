
import { describe, expect, it } from "vitest";
import { calculateCommitmentScenario } from "../src/lib/commitment";
import type { WorkloadInput } from "../src/lib/cost-engine";

const workload: WorkloadInput = {
  id: 1,
  name: "Test workload",
  provider: "OpenAI",
  model: "gpt-6.1-sol",
  requests: "10000",
  inputTokens: "1000",
  outputTokens: "500",
  task: "Chat",
  quality: "Good enough",
  cacheShare: "0",
  batchShare: "0",
};

describe("Commitment scenario", () => {
  it("calculates additional savings with a 20% commitment discount", () => {
    const result = calculateCommitmentScenario(
      [workload],
      { discountPercentage: 20 }
    );

    expect(result.currentOptimizedCost).toBeCloseTo(70);
    expect(result.committedMonthlyCost).toBeCloseTo(56);
    expect(result.additionalMonthlySavings).toBeCloseTo(14);
    expect(result.additionalAnnualSavings).toBeCloseTo(168);
  });

  it("returns unchanged cost for a zero discount", () => {
    const result = calculateCommitmentScenario(
      [workload],
      { discountPercentage: 0 }
    );

    expect(result.committedMonthlyCost).toBeCloseTo(70);
    expect(result.additionalMonthlySavings).toBeCloseTo(0);
  });

  it("supports a 100% hypothetical discount", () => {
    const result = calculateCommitmentScenario(
      [workload],
      { discountPercentage: 100 }
    );

    expect(result.committedMonthlyCost).toBeCloseTo(0);
    expect(result.additionalMonthlySavings).toBeCloseTo(70);
  });

  it("calculates total savings against baseline cost", () => {
    const result = calculateCommitmentScenario(
      [workload],
      { discountPercentage: 20 }
    );

    expect(result.totalMonthlySavings).toBeCloseTo(
      result.currentOptimizedCost * 0.2
    );
    expect(result.totalAnnualSavings).toBeCloseTo(
      result.totalMonthlySavings * 12
    );
  });

  it("rejects negative discounts", () => {
    expect(() =>
      calculateCommitmentScenario(
        [workload],
        { discountPercentage: -1 }
      )
    ).toThrow();
  });

  it("rejects discounts above 100%", () => {
    expect(() =>
      calculateCommitmentScenario(
        [workload],
        { discountPercentage: 101 }
      )
    ).toThrow();
  });

  it("rejects an empty workload list", () => {
    expect(() =>
      calculateCommitmentScenario(
        [],
        { discountPercentage: 20 }
      )
    ).toThrow();
  });

  it("rejects invalid workload data through the cost engine", () => {
    const invalidWorkload = {
      ...workload,
      requests: "-10",
    };

    expect(() =>
      calculateCommitmentScenario(
        [invalidWorkload],
        { discountPercentage: 20 }
      )
    ).toThrow();
  });
});
