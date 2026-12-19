
import { describe, it, expect } from "vitest";
import { getModelRecommendations } from "../src/lib/recommendations";
import type { WorkloadInput } from "../src/lib/cost-engine";

const sampleWorkload: WorkloadInput = {
  id: 1,
  name: "Customer support bot",
  provider: "OpenAI",
  model: "gpt-6.2-astra",
  requests: "10000",
  inputTokens: "1000",
  outputTokens: "500",
  task: "Chat",
  quality: "Cheapest possible",
  cacheShare: "0",
  batchShare: "0",
};

describe("Model recommendations", () => {
  it("returns cheaper alternatives", () => {
    const results = getModelRecommendations(sampleWorkload);

    expect(results.length).toBeGreaterThan(0);

    for (const result of results) {
      expect(result.monthlySavings).toBeGreaterThan(0);
      expect(result.recommendedMonthlyCost).toBeLessThan(
        result.currentMonthlyCost
      );
    }
  });

  it("does not recommend the currently selected model", () => {
    const results = getModelRecommendations(sampleWorkload);

    expect(
      results.some(
        (result) => result.model.id === sampleWorkload.model
      )
    ).toBe(false);
  });

  it("excludes preview models", () => {
    const results = getModelRecommendations(sampleWorkload);

    expect(
      results.every(
        (result) => result.model.availability === "production"
      )
    ).toBe(true);
  });

  it("respects the frontier quality tier", () => {
    const workload = {
      ...sampleWorkload,
      quality: "Frontier quality",
    };

    const results = getModelRecommendations(workload);

    expect(
      results.every((result) => result.model.tier === "flagship")
    ).toBe(true);
  });

  it("respects the good enough quality tier", () => {
    const workload = {
      ...sampleWorkload,
      quality: "Good enough",
    };

    const results = getModelRecommendations(workload);

    expect(
      results.every(
        (result) =>
          result.model.tier === "flagship" ||
          result.model.tier === "mid-tier"
      )
    ).toBe(true);
  });

  it("limits the number of recommendations", () => {
    const results = getModelRecommendations(sampleWorkload, 2);

    expect(results.length).toBeLessThanOrEqual(2);
  });

  it("sorts recommendations by lowest estimated cost", () => {
    const results = getModelRecommendations(sampleWorkload);

    for (let i = 1; i < results.length; i++) {
      expect(
        results[i].recommendedMonthlyCost
      ).toBeGreaterThanOrEqual(
        results[i - 1].recommendedMonthlyCost
      );
    }
  });
});
