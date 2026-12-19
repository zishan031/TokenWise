
import { describe, it, expect } from "vitest";
import {
  calculateCosts,
  type WorkloadInput,
} from "../src/lib/cost-engine";

function createWorkload(
  overrides: Partial<WorkloadInput> = {}
): WorkloadInput {
  return {
    id: 1,
    name: "Test workload",
    provider: "Google Gemini",
    model: "gemini-3.1-flash-lite",
    requests: "1",
    inputTokens: "1000000",
    outputTokens: "1000000",
    task: "Chat",
    quality: "Good enough",
    cacheShare: "0",
    batchShare: "0",
    ...overrides,
  };
}

describe("TokenWise cost engine", () => {
  it("calculates baseline input and output costs correctly", () => {
    const result = calculateCosts([createWorkload()]);

    expect(result.totalBaselineCost).toBeCloseTo(1.75);
    expect(result.totalOptimizedCost).toBeCloseTo(1.75);
    expect(result.totalMonthlySavings).toBeCloseTo(0);
  });

  it("reduces input cost when cached pricing is available", () => {
    const result = calculateCosts([
      createWorkload({ cacheShare: "50" }),
    ]);

    expect(result.totalBaselineCost).toBeCloseTo(1.75);
    expect(result.totalOptimizedCost).toBeCloseTo(1.6375);
    expect(result.totalMonthlySavings).toBeCloseTo(0.1125);
  });

  it("reduces cost when batch pricing is available", () => {
    const result = calculateCosts([
      createWorkload({ batchShare: "50" }),
    ]);

    expect(result.totalBaselineCost).toBeCloseTo(1.75);
    expect(result.totalOptimizedCost).toBeCloseTo(1.3125);
    expect(result.totalMonthlySavings).toBeCloseTo(0.4375);
  });

  it("does not double-count overlapping cache and batch discounts", () => {
    const result = calculateCosts([
      createWorkload({
        cacheShare: "50",
        batchShare: "50",
      }),
    ]);

    expect(result.totalBaselineCost).toBeCloseTo(1.75);
    expect(result.totalOptimizedCost).toBeCloseTo(1.23125);
    expect(result.totalMonthlySavings).toBeCloseTo(0.51875);
  });

  it("rejects percentages greater than 100", () => {
    expect(() =>
      calculateCosts([
        createWorkload({ cacheShare: "120" }),
      ])
    ).toThrow("Cache share must be between 0 and 100.");
  });

  it("rejects negative cache percentages", () => {
    expect(() =>
      calculateCosts([
        createWorkload({ cacheShare: "-10" }),
      ])
    ).toThrow("Invalid value for Cache share.");
  });

  it("rejects negative batch percentages", () => {
    expect(() =>
      calculateCosts([
        createWorkload({ batchShare: "-10" }),
      ])
    ).toThrow("Invalid value for Batch share.");
  });

  it("rejects a model that does not match its provider", () => {
    expect(() =>
      calculateCosts([
        createWorkload({ provider: "OpenAI" }),
      ])
    ).toThrow("Selected model does not match the provider");
  });

  it("rejects an unknown model ID", () => {
    expect(() =>
      calculateCosts([
        createWorkload({ model: "unknown-model-id" }),
      ])
    ).toThrow('Model not found for workload "Test workload".');
  });

  it("calculates annual savings correctly", () => {
    const result = calculateCosts([
      createWorkload({ cacheShare: "50" }),
    ]);

    expect(result.totalMonthlySavings).toBeCloseTo(0.1125);
    expect(result.totalAnnualSavings).toBeCloseTo(1.35);
  });

  it("does not apply unavailable cache or batch discounts", () => {
    const result = calculateCosts([
      createWorkload({
        provider: "Mistral",
        model: "mistral-small-4",
        cacheShare: "50",
        batchShare: "50",
      }),
    ]);

    expect(result.totalBaselineCost).toBeCloseTo(0.75);
    expect(result.totalOptimizedCost).toBeCloseTo(0.75);
    expect(result.totalMonthlySavings).toBeCloseTo(0);
  });

  it("aggregates costs correctly across multiple workloads", () => {
    const result = calculateCosts([
      createWorkload(),
      createWorkload({
        id: 2,
        name: "Second workload",
        provider: "Mistral",
        model: "mistral-small-4",
      }),
    ]);

    expect(result.workloads).toHaveLength(2);
    expect(result.totalBaselineCost).toBeCloseTo(2.5);
    expect(result.totalOptimizedCost).toBeCloseTo(2.5);
    expect(result.totalMonthlySavings).toBeCloseTo(0);
  });

  it("rejects fractional input token counts", () => {
    expect(() =>
      calculateCosts([
        createWorkload({ inputTokens: "100.5" }),
      ])
    ).toThrow("Input tokens must be a whole number.");
  });

  it("rejects fractional output token counts", () => {
    expect(() =>
      calculateCosts([
        createWorkload({ outputTokens: "50.5" }),
      ])
    ).toThrow("Output tokens must be a whole number.");
  });

  it("rejects zero monthly requests", () => {
    expect(() =>
      calculateCosts([
        createWorkload({ requests: "0" }),
      ])
    ).toThrow("Requests must be a positive whole number.");
  });

  it("rejects negative token counts", () => {
    expect(() =>
      calculateCosts([
        createWorkload({ inputTokens: "-100" }),
      ])
    ).toThrow("Invalid value for Input tokens.");
  });
});
