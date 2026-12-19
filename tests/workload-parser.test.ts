import { describe, expect, it } from "vitest";
import { parseWorkloadDescription } from "../src/lib/workload-parser";

describe("parseWorkloadDescription", () => {
  it("extracts provider, model and workload details", () => {
    const result = parseWorkloadDescription(
      "A customer support chatbot using OpenAI GPT-6.1 Sol with 10,000 requests per month, 1,000 input tokens per request and 500 output tokens per request."
    );

    expect(result.data.provider).toBe("OpenAI");
    expect(result.data.model).toBe("gpt-6.1-sol");
    expect(result.data.requests).toBe(10000);
    expect(result.data.inputTokens).toBe(1000);
    expect(result.data.outputTokens).toBe(500);
  });

  it("detects the workload task", () => {
    const result = parseWorkloadDescription(
      "A summarization workload with 10,000 requests per month."
    );

    expect(result.data.task).toBe("Summarization");
  });

  it("detects quality requirements", () => {
    const result = parseWorkloadDescription(
      "I need the cheapest possible option for 10,000 requests per month."
    );

    expect(result.data.quality).toBe("Cheapest possible");
  });

  it("reports missing required fields", () => {
    const result = parseWorkloadDescription(
      "A chatbot with 10,000 requests per month."
    );

    expect(result.missingFields).toContain("provider");
    expect(result.missingFields).toContain("model");
    expect(result.missingFields).toContain("inputTokens");
    expect(result.missingFields).toContain("outputTokens");
  });

  it("handles an empty description", () => {
    const result = parseWorkloadDescription("");

    expect(result.missingFields.length).toBeGreaterThan(0);
    expect(result.warnings).toContain("Enter a workload description.");
  });
});