
"use client";

import { useEffect, useState } from "react";
import {
  providers,
  getModelsByProvider,
  getModelById,
  type Provider,
} from "../lib/models";
import { parseWorkloadDescription } from "../lib/workload-parser";

type Workload = {
  id: number;
  name: string;
  provider: Provider;
  model: string;
  requests: string;
  inputTokens: string;
  outputTokens: string;
  task: string;
  quality: string;
  cacheShare: string;
  batchShare: string;
};

const fieldClass =
  "mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

const createWorkload = (id: number): Workload => {
  const defaultModel = getModelsByProvider("OpenAI")[0];

  return {
    id,
    name: "",
    provider: "OpenAI",
    model: defaultModel?.id ?? "",
    requests: "10000",
    inputTokens: "1000",
    outputTokens: "500",
    task: "Chat",
    quality: "Good enough",
    cacheShare: "0",
    batchShare: "0",
  };
};

function normalizeWorkload(
  item: Record<string, unknown>,
  index: number
): Workload {
  const provider = providers.includes(item.provider as Provider)
    ? (item.provider as Provider)
    : "OpenAI";

  const availableModels = getModelsByProvider(provider);
  const savedModel = String(item.model ?? "");

  const matchingModel = availableModels.find(
    (model) => model.id === savedModel
  );

  const selectedModel = matchingModel ?? availableModels[0];

  return {
    id: Number(item.id) || index + 1,
    name: String(item.name ?? ""),
    provider,
    model: selectedModel?.id ?? "",
    requests: String(item.requests ?? "10000"),
    inputTokens: String(item.inputTokens ?? "1000"),
    outputTokens: String(item.outputTokens ?? "500"),
    task: String(item.task ?? "Chat"),
    quality: String(item.quality ?? "Good enough"),
    cacheShare: String(item.cacheShare ?? "0"),
    batchShare: String(item.batchShare ?? "0"),
  };
}

export default function WorkloadForm() {
  const [workloads, setWorkloads] = useState<Workload[]>([
    createWorkload(1),
  ]);

  const [hydrated, setHydrated] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"error" | "success">(
    "success"
  );

  // Natural-language parser state
  const [description, setDescription] = useState("");
  const [parseFeedback, setParseFeedback] = useState("");
  const [parseWarnings, setParseWarnings] = useState<string[]>([]);

  // Parse a natural-language workload description.
  function handleParseDescription() {
    const result = parseWorkloadDescription(description);

    setParseWarnings(result.warnings);

    if (!description.trim()) {
      setParseFeedback("Please enter a workload description.");
      return;
    }

    const current =
      workloads.find((workload) => !workload.name.trim()) ??
      workloads[0];

    if (!current) return;

    const parsed = result.data;
    const nextProvider = parsed.provider ?? current.provider;

    const nextModel =
      parsed.model ??
      (parsed.provider && parsed.provider !== current.provider
        ? getModelsByProvider(nextProvider)[0]?.id ?? ""
        : current.model);

    const updated: Workload = {
      ...current,
      name: parsed.name ?? current.name,
      provider: nextProvider,
      model: nextModel,
      requests:
        parsed.requests !== undefined
          ? String(parsed.requests)
          : current.requests,
      inputTokens:
        parsed.inputTokens !== undefined
          ? String(parsed.inputTokens)
          : current.inputTokens,
      outputTokens:
        parsed.outputTokens !== undefined
          ? String(parsed.outputTokens)
          : current.outputTokens,
      task: parsed.task ?? current.task,
      quality: parsed.quality ?? current.quality,
      cacheShare:
        parsed.cacheShare !== undefined
          ? String(parsed.cacheShare)
          : current.cacheShare,
      batchShare:
        parsed.batchShare !== undefined
          ? String(parsed.batchShare)
          : current.batchShare,
    };

    setWorkloads((items) =>
      items.map((item) => (item.id === current.id ? updated : item))
    );

    setMessage("");

    if (result.missingFields.length > 0) {
      setParseFeedback(
        `Parsed available details. Please review and complete: ${result.missingFields.join(", ")}.`
      );
    } else {
      setParseFeedback(
        "Description parsed. Review the populated fields before saving."
      );
    }
  }

  // Restore saved workloads after the initial effect execution.
  useEffect(() => {
    let cancelled = false;

    queueMicrotask(() => {
      if (cancelled) return;

      try {
        const saved = localStorage.getItem("tokenwise-workloads");

        if (saved) {
          const parsed: unknown = JSON.parse(saved);

          if (Array.isArray(parsed) && parsed.length > 0) {
            const restored = parsed.map((item, index) =>
              normalizeWorkload(
                item as Record<string, unknown>,
                index
              )
            );

            setWorkloads(restored);
          }
        }
      } catch {
        console.error("Could not restore saved workloads.");
      }

      setHydrated(true);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  // Save workloads whenever they change, after restoration.
  useEffect(() => {
    if (!hydrated) return;

    try {
      localStorage.setItem(
        "tokenwise-workloads",
        JSON.stringify(workloads)
      );
    } catch {
      console.error("Could not save workloads.");
    }
  }, [workloads, hydrated]);

  function updateWorkload(
    id: number,
    field: keyof Workload,
    value: string
  ) {
    setWorkloads((current) =>
      current.map((workload) =>
        workload.id === id
          ? { ...workload, [field]: value }
          : workload
      )
    );

    setMessage("");
  }

  function changeProvider(id: number, value: string) {
    if (!providers.includes(value as Provider)) return;

    const provider = value as Provider;
    const firstModel = getModelsByProvider(provider)[0];

    setWorkloads((current) =>
      current.map((workload) =>
        workload.id === id
          ? {
              ...workload,
              provider,
              model: firstModel?.id ?? "",
            }
          : workload
      )
    );

    setMessage("");
  }

  function addWorkload() {
    const nextId =
      Math.max(0, ...workloads.map((workload) => workload.id)) + 1;

    setWorkloads((current) => [
      ...current,
      createWorkload(nextId),
    ]);

    setMessage("");
  }

  function removeWorkload(id: number) {
    setWorkloads((current) =>
      current.filter((workload) => workload.id !== id)
    );

    setMessage("");
  }

  function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    const invalid = workloads.some((workload) => {
      const requests = Number(workload.requests);
      const inputTokens = Number(workload.inputTokens);
      const outputTokens = Number(workload.outputTokens);
      const cacheShare = Number(workload.cacheShare);
      const batchShare = Number(workload.batchShare);

      const model = getModelById(workload.model);

      return (
        !workload.name.trim() ||
        !model ||
        model.provider !== workload.provider ||
        !Number.isFinite(requests) ||
        !Number.isInteger(requests) ||
        requests < 1 ||
        !Number.isFinite(inputTokens) ||
        !Number.isInteger(inputTokens) ||
        inputTokens < 0 ||
        !Number.isFinite(outputTokens) ||
        !Number.isInteger(outputTokens) ||
        outputTokens < 0 ||
        !Number.isFinite(cacheShare) ||
        cacheShare < 0 ||
        cacheShare > 100 ||
        !Number.isFinite(batchShare) ||
        batchShare < 0 ||
        batchShare > 100
      );
    });

    if (invalid) {
      setMessageType("error");
      setMessage(
        "Please check all fields. Usage must be valid and percentages must be between 0 and 100."
      );
      return;
    }

    try {
      localStorage.setItem(
        "tokenwise-workloads",
        JSON.stringify(workloads)
      );

      setMessageType("success");
      setMessage(
        `${workloads.length} workload(s) saved successfully.`
      );
    } catch {
      setMessageType("error");
      setMessage("Could not save workloads. Please try again.");
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-indigo-100 bg-indigo-50 p-5">
        <h3 className="font-bold text-indigo-950">
          Define your LLM workload
        </h3>

        <p className="mt-2 text-sm leading-6 text-indigo-800">
          Enter how your application uses AI models. TokenWise will
          estimate current costs and compare optimization options.
        </p>
      </div>

      {/* Natural-language workload input */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="font-bold text-slate-900">
          Describe your workload in plain English
        </h3>

        <p className="mt-2 text-sm leading-6 text-slate-600">
          Describe your application, model, monthly requests, and average
          input/output tokens. TokenWise will extract the details it recognizes.
        </p>

        <textarea
          className={`${fieldClass} min-h-32`}
          placeholder="Example: I run a customer support chatbot using OpenAI GPT-6.1 Sol. It handles 10,000 requests per month, with 1,000 input tokens and 500 output tokens per request."
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          rows={4}
        />

        <button
          type="button"
          onClick={handleParseDescription}
          className="mt-3 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Parse description
        </button>

        {parseFeedback && (
          <p role="status" className="mt-3 text-sm text-indigo-700">
            {parseFeedback}
          </p>
        )}

        {parseWarnings.length > 0 && (
          <ul className="mt-2 list-disc pl-5 text-sm text-amber-700">
            {parseWarnings.map((warning, index) => (
              <li key={index}>{warning}</li>
            ))}
          </ul>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {workloads.map((workload, index) => {
          const availableModels = getModelsByProvider(workload.provider);
          const selectedModel = getModelById(workload.model);

          return (
            <div
              key={workload.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-6"
            >
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                    Workload {index + 1}
                  </p>

                  <h3 className="mt-1 text-lg font-bold">
                    Workload details
                  </h3>
                </div>

                {workloads.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeWorkload(workload.id)}
                    className="rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                  >
                    Remove
                  </button>
                )}
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                <label className="text-sm font-medium text-slate-700">
                  Workload name
                  <input
                    className={fieldClass}
                    placeholder="e.g. Customer support bot"
                    value={workload.name}
                    onChange={(event) =>
                      updateWorkload(
                        workload.id,
                        "name",
                        event.target.value
                      )
                    }
                    required
                  />
                </label>

                <label className="text-sm font-medium text-slate-700">
                  AI provider
                  <select
                    className={fieldClass}
                    value={workload.provider}
                    onChange={(event) =>
                      changeProvider(workload.id, event.target.value)
                    }
                  >
                    {providers.map((provider) => (
                      <option key={provider} value={provider}>
                        {provider}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="text-sm font-medium text-slate-700 md:col-span-2">
                  Model
                  <select
                    className={fieldClass}
                    value={workload.model}
                    onChange={(event) =>
                      updateWorkload(
                        workload.id,
                        "model",
                        event.target.value
                      )
                    }
                    required
                  >
                    {availableModels.map((model) => (
                      <option key={model.id} value={model.id}>
                        {model.name} — {model.tier}
                        {model.availability === "preview"
                          ? " (Preview)"
                          : ""}
                      </option>
                    ))}
                  </select>

                  {selectedModel && (
                    <span className="mt-2 block text-xs font-normal text-slate-500">
                      API ID: {selectedModel.id}
                      {" · "}
                      Input: ${selectedModel.inputPrice}/1M tokens
                      {" · "}
                      Output: ${selectedModel.outputPrice}/1M tokens
                    </span>
                  )}
                </label>

                <label className="text-sm font-medium text-slate-700">
                  Requests per month
                  <input
                    className={fieldClass}
                    type="number"
                    min="1"
                    step="1"
                    value={workload.requests}
                    onChange={(event) =>
                      updateWorkload(
                        workload.id,
                        "requests",
                        event.target.value
                      )
                    }
                    required
                  />
                </label>

                <label className="text-sm font-medium text-slate-700">
                  Average input tokens per request
                  <input
                    className={fieldClass}
                    type="number"
                    min="0"
                    step="1"
                    value={workload.inputTokens}
                    onChange={(event) =>
                      updateWorkload(
                        workload.id,
                        "inputTokens",
                        event.target.value
                      )
                    }
                    required
                  />
                </label>

                <label className="text-sm font-medium text-slate-700">
                  Average output tokens per request
                  <input
                    className={fieldClass}
                    type="number"
                    min="0"
                    step="1"
                    value={workload.outputTokens}
                    onChange={(event) =>
                      updateWorkload(
                        workload.id,
                        "outputTokens",
                        event.target.value
                      )
                    }
                    required
                  />
                </label>

                <label className="text-sm font-medium text-slate-700">
                  Task type
                  <select
                    className={fieldClass}
                    value={workload.task}
                    onChange={(event) =>
                      updateWorkload(
                        workload.id,
                        "task",
                        event.target.value
                      )
                    }
                  >
                    {[
                      "Chat",
                      "Classification / Extraction",
                      "Summarization",
                      "Code generation",
                      "RAG / Q&A",
                      "Agentic",
                    ].map((task) => (
                      <option key={task}>{task}</option>
                    ))}
                  </select>
                </label>

                <label className="text-sm font-medium text-slate-700">
                  Quality requirement
                  <select
                    className={fieldClass}
                    value={workload.quality}
                    onChange={(event) =>
                      updateWorkload(
                        workload.id,
                        "quality",
                        event.target.value
                      )
                    }
                  >
                    <option>Frontier quality</option>
                    <option>Good enough</option>
                    <option>Cheapest possible</option>
                  </select>
                </label>

                <label className="text-sm font-medium text-slate-700">
                  Repeated prompt prefix share (%)
                  <input
                    className={fieldClass}
                    type="number"
                    min="0"
                    max="100"
                    step="1"
                    value={workload.cacheShare}
                    onChange={(event) =>
                      updateWorkload(
                        workload.id,
                        "cacheShare",
                        event.target.value
                      )
                    }
                    required
                  />
                  <span className="mt-1 block text-xs font-normal text-slate-500">
                    Percentage of input tokens that repeat across requests.
                  </span>
                </label>

                <label className="text-sm font-medium text-slate-700">
                  Batch-eligible requests (%)
                  <input
                    className={fieldClass}
                    type="number"
                    min="0"
                    max="100"
                    step="1"
                    value={workload.batchShare}
                    onChange={(event) =>
                      updateWorkload(
                        workload.id,
                        "batchShare",
                        event.target.value
                      )
                    }
                    required
                  />
                  <span className="mt-1 block text-xs font-normal text-slate-500">
                    Percentage of requests that can tolerate batch processing.
                  </span>
                </label>
              </div>
            </div>
          );
        })}

        <button
          type="button"
          onClick={addWorkload}
          className="w-full rounded-xl border-2 border-dashed border-slate-300 bg-white px-4 py-4 text-sm font-semibold text-indigo-600 hover:border-indigo-400 hover:bg-indigo-50"
        >
          + Add another workload
        </button>

        {message && (
          <div
            role="status"
            className={`rounded-xl border p-4 text-sm ${
              messageType === "error"
                ? "border-red-200 bg-red-50 text-red-700"
                : "border-indigo-100 bg-indigo-50 text-indigo-800"
            }`}
          >
            {message}
          </div>
        )}

        <button
          type="submit"
          className="w-full rounded-xl bg-indigo-600 px-5 py-4 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
        >
          Save workload details →
        </button>
      </form>
    </div>
  );
}
