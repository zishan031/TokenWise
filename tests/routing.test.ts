
import { describe, it, expect } from "vitest";
import { getRoutingPlan } from "../src/lib/routing";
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

describe("Cost-aware routing", () => {
  it("returns a production model", () => {
    const result = getRoutingPlan(sampleWorkload);

    expect(result.selectedModel.availability).toBe("production");
  });

  it("respects frontier quality requirements", () => {
    const result = getRoutingPlan({
      ...sampleWorkload,
      quality: "Frontier quality",
    });

    expect(result.selectedModel.tier).toBe("flagship");
  });

  it("respects good enough quality requirements", () => {
    const result = getRoutingPlan({
      ...sampleWorkload,
      quality: "Good enough",
    });

    expect(["flagship", "mid-tier"]).toContain(
      result.selectedModel.tier
    );
  });

  it("selects the lowest-cost eligible production model", () => {
    const result = getRoutingPlan(sampleWorkload);

    expect(result.selectedModel.id).toBe("ministral-3-3b");
  });

  it("calculates savings using the existing cost engine", () => {
    const result = getRoutingPlan(sampleWorkload);

    expect(result.monthlySavings).toBeCloseTo(
      result.currentMonthlyCost - result.routedMonthlyCost
    );

    expect(result.annualSavings).toBeCloseTo(
      result.monthlySavings * 12
    );
  });

  it("rejects a provider and model mismatch", () => {
    expect(() =>
      getRoutingPlan({
        ...sampleWorkload,
        provider: "Anthropic",
      })
    ).toThrow("Current model and provider do not match.");
  });
});
