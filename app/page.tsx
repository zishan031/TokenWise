"use client";

import { useEffect, useMemo, useState } from "react";
import WorkloadForm from "../src/components/WorkloadForm";
import LeadCaptureForm from "../src/components/LeadCaptureForm";
import {
  calculateCosts,
  type WorkloadInput,
  type CostSummary,
} from "../src/lib/cost-engine";
import { getModelRecommendations } from "../src/lib/recommendations";
import { getRoutingPlan } from "../src/lib/routing";
import { calculateCommitmentScenario } from "../src/lib/commitment";

const navigation = [
  "Overview",
  "Workloads",
  "Cost Analysis",
  "Reports",
  "Settings",
];

const providerColors: Record<string, string> = {
  openai: "bg-emerald-500",
  anthropic: "bg-orange-400",
  google: "bg-blue-500",
  gemini: "bg-blue-500",
  mistral: "bg-amber-500",
  deepseek: "bg-violet-500",
  groq: "bg-pink-500",
  together: "bg-cyan-500",
};

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

function getProviderName(provider: string): string {
  const names: Record<string, string> = {
    openai: "OpenAI",
    anthropic: "Anthropic",
    google: "Google Gemini",
    gemini: "Google Gemini",
    mistral: "Mistral",
    deepseek: "DeepSeek",
    groq: "Groq",
    together: "Together AI",
  };

  return (
    names[provider.toLowerCase()] ??
    provider.charAt(0).toUpperCase() + provider.slice(1)
  );
}

function getProviderColor(provider: string): string {
  return providerColors[provider.toLowerCase()] ?? "bg-slate-500";
}

function downloadCSV(summary: CostSummary) {
  const headers = [
    "Workload",
    "Model",
    "Requests per month",
    "Baseline monthly cost (USD)",
    "Optimized monthly cost (USD)",
    "Monthly savings (USD)",
    "Annual savings (USD)",
    "Savings percentage",
  ];

  const rows = summary.workloads.map((item) => [
    item.name,
    item.model,
    item.requestsPerMonth,
    item.baselineCost.toFixed(6),
    item.optimizedCost.toFixed(6),
    item.monthlySavings.toFixed(6),
    item.annualSavings.toFixed(6),
    item.savingsPercentage.toFixed(2),
  ]);

  const csv = [headers, ...rows]
    .map((row) =>
      row
        .map((value) => `"${String(value).replace(/"/g, '""')}"`)
        .join(",")
    )
    .join("\n");

  const blob = new Blob([csv], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "tokenwise-cost-report.csv";
  document.body.appendChild(link);
  link.click();
  link.remove();

  // Delay revoking the URL to allow the browser to start the download.
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function Home() {
  const [active, setActive] = useState("Overview");
  const [workloads, setWorkloads] = useState<WorkloadInput[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [storageError, setStorageError] = useState("");

  const [workspaceName, setWorkspaceName] = useState("Demo Workspace");
  const [workspaceInput, setWorkspaceInput] = useState("Demo Workspace");
  const [saveMessage, setSaveMessage] = useState("");

  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [shareUrl, setShareUrl] = useState("");
  const [reportMessage, setReportMessage] = useState("");
  const [commitmentDiscount, setCommitmentDiscount] = useState(20);

  // Load saved workloads and workspace settings.
  useEffect(() => {
    let cancelled = false;

    const loadWorkloads = () => {
      try {
        const saved = localStorage.getItem("tokenwise-workloads");

        if (!saved) {
          setWorkloads([]);
          setStorageError("");
          return;
        }

        const parsed: unknown = JSON.parse(saved);

        if (!Array.isArray(parsed)) {
          throw new Error("Saved workload data has an invalid format.");
        }

        setWorkloads(parsed as WorkloadInput[]);
        setStorageError("");
      } catch (error) {
        setStorageError(
          error instanceof Error
            ? error.message
            : "Could not read saved workloads."
        );
        setWorkloads([]);
      }
    };

    queueMicrotask(() => {
      if (cancelled) return;

      const savedWorkspace = localStorage.getItem(
        "tokenwise-workspace-name"
      );

      if (savedWorkspace) {
        setWorkspaceName(savedWorkspace);
        setWorkspaceInput(savedWorkspace);
      }

      loadWorkloads();
      setIsLoaded(true);
    });

    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === "tokenwise-workloads") {
        loadWorkloads();
      }

      if (event.key === "tokenwise-workspace-name") {
        const name = event.newValue || "Demo Workspace";
        setWorkspaceName(name);
        setWorkspaceInput(name);
      }
    };

    window.addEventListener("storage", handleStorageChange);

    return () => {
      cancelled = true;
      window.removeEventListener("storage", handleStorageChange);
    };
  }, [active]);

  // Calculate costs from saved workload inputs.
  const costSummary = useMemo<CostSummary | null>(() => {
    if (!isLoaded || workloads.length === 0) {
      return null;
    }

    try {
      return calculateCosts(workloads);
    } catch {
      return null;
    }
  }, [workloads, isLoaded]);

  // Calculate a hypothetical committed-capacity pricing scenario.
  const commitmentSummary = useMemo(() => {
    if (!isLoaded || workloads.length === 0) {
      return null;
    }

    try {
      return calculateCommitmentScenario(workloads, {
        discountPercentage: commitmentDiscount,
      });
    } catch {
      return null;
    }
  }, [workloads, isLoaded, commitmentDiscount]);

  const calculationError =
    isLoaded && workloads.length > 0 && !costSummary;

  // Generate cheaper model alternatives for each workload.
  const recommendationGroups = useMemo(() => {
    if (!costSummary) return [];

    return workloads.map((workload) => {
      try {
        return {
          id: workload.id,
          name: workload.name,
          recommendations: getModelRecommendations(workload, 3),
        };
      } catch {
        return {
          id: workload.id,
          name: workload.name,
          recommendations: [],
        };
      }
    });
  }, [costSummary, workloads]);

  // Generate a cost-aware routing plan for each workload.
  const routingGroups = useMemo(() => {
    if (!costSummary) return [];

    return workloads.map((workload) => {
      try {
        return {
          id: workload.id,
          name: workload.name,
          plan: getRoutingPlan(workload),
        };
      } catch {
        return {
          id: workload.id,
          name: workload.name,
          plan: null,
        };
      }
    });
  }, [costSummary, workloads]);

  // Group baseline costs by provider.
  const providerBreakdown = useMemo(() => {
    if (!costSummary) return [];

    const grouped: Record<string, number> = {};

    costSummary.workloads.forEach((result) => {
      const originalWorkload = workloads.find(
        (item) => item.id === result.id
      );

      if (!originalWorkload) return;

      const provider = originalWorkload.provider;

      grouped[provider] =
        (grouped[provider] ?? 0) + result.baselineCost;
    });

    const total = costSummary.totalBaselineCost;

    return Object.entries(grouped)
      .map(([provider, spend]) => ({
        name: getProviderName(provider),
        spend,
        percent: total > 0 ? (spend / total) * 100 : 0,
        color: getProviderColor(provider),
      }))
      .sort((a, b) => b.spend - a.spend);
  }, [costSummary, workloads]);

  const stats = [
    {
      label: "Monthly API Spend",
      value: formatCurrency(costSummary?.totalBaselineCost ?? 0),
      description: "Estimated baseline monthly cost",
      icon: "â†—",
    },
    {
      label: "Potential Savings",
      value: formatCurrency(costSummary?.totalMonthlySavings ?? 0),
      description: `${(
        costSummary?.totalSavingsPercentage ?? 0
      ).toFixed(1)}% estimated reduction`,
      icon: "âœ¦",
    },
    {
      label: "Optimized Monthly Cost",
      value: formatCurrency(costSummary?.totalOptimizedCost ?? 0),
      description: "After configured optimizations",
      icon: "â†“",
    },
    {
      label: "Active Workloads",
      value: String(workloads.length),
      description: `Across ${providerBreakdown.length} providers`,
      icon: "â–¦",
    },
  ];

  function saveWorkspace() {
    const cleanedName = workspaceInput.trim();

    if (!cleanedName) {
      setSaveMessage("Workspace name cannot be empty.");
      return;
    }

    localStorage.setItem("tokenwise-workspace-name", cleanedName);
    setWorkspaceName(cleanedName);
    setWorkspaceInput(cleanedName);
    setSaveMessage("Workspace name saved successfully.");
  }

  async function generateShareableReport() {
    if (!costSummary || costSummary.workloads.length === 0) {
      setReportMessage(
        "Add at least one valid workload before generating a report."
      );
      return;
    }

    setIsGeneratingReport(true);
    setReportMessage("");
    setShareUrl("");

    try {
      const response = await fetch("/api/reports", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: `${workspaceName} Cost Report`,
          workspaceName,
          reportData: {
            generatedAt: new Date().toISOString(),
            workloads,
            costSummary,
          },
        }),
      });

      const result = await response.json();

      if (!response.ok || typeof result.id !== "string") {
        throw new Error(
          result.error || "Could not generate the shareable report."
        );
      }

      const url = `${window.location.origin}/reports/${result.id}`;

      setShareUrl(url);
      setReportMessage("Shareable report generated successfully.");
    } catch (error) {
      setReportMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong while generating the report."
      );
    } finally {
      setIsGeneratingReport(false);
    }
  }

  function clearWorkloads() {
    const confirmed = window.confirm(
      "Are you sure you want to delete all saved workloads? This action cannot be undone."
    );

    if (!confirmed) return;

    localStorage.removeItem("tokenwise-workloads");
    setWorkloads([]);
    setStorageError("");
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 md:flex">
      {/* Sidebar */}
      <aside className="w-full bg-slate-950 p-6 text-white md:min-h-screen md:w-64 md:shrink-0">
        <div className="mb-10 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500 text-xl font-bold">
            T
          </div>

          <div>
            <h1 className="text-xl font-bold tracking-tight">
              TokenWise
            </h1>
            <p className="text-xs text-slate-400">
              LLM Cost Optimizer
            </p>
          </div>
        </div>

        <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-slate-500">
          Workspace
        </p>

        <nav className="space-y-2">
          {navigation.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setActive(item)}
              className={`w-full rounded-xl px-4 py-3 text-left text-sm transition ${
                active === item
                  ? "bg-indigo-600 font-semibold text-white"
                  : "text-slate-300 hover:bg-slate-800"
              }`}
            >
              <span>
                {item === "Overview"
                  ? "â–¦"
                  : item === "Workloads"
                    ? "âŒ˜"
                    : item === "Cost Analysis"
                      ? "â—ˆ"
                      : item === "Reports"
                        ? "â–¤"
                        : "âš™"}
              </span>

              <span className="ml-3">{item}</span>
            </button>
          ))}
        </nav>

        <div className="mt-12 rounded-2xl border border-slate-800 bg-slate-900 p-4">
          <p className="text-sm font-semibold">Optimize smarter</p>

          <p className="mt-2 text-xs leading-5 text-slate-400">
            Understand your AI usage and estimate potential cost savings.
          </p>

          <button
            type="button"
            onClick={() => setActive("Workloads")}
            className="mt-4 w-full rounded-lg bg-white px-3 py-2 text-sm font-semibold text-slate-950 hover:bg-slate-200"
          >
            Analyze workload â†’
          </button>
        </div>

        <div className="mt-10 border-t border-slate-800 pt-5">
          <p className="text-sm font-medium">{workspaceName}</p>
          <p className="mt-1 text-xs text-slate-500">
            Free plan Â· Local workload data
          </p>
        </div>
      </aside>

      {/* Main content */}
      <section className="min-w-0 flex-1 p-5 md:p-9">
        {/* Workloads */}
        {active === "Workloads" && (
          <>
            <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm text-slate-500">
                  Workspace / Workloads
                </p>

                <h2 className="mt-1 text-2xl font-bold tracking-tight md:text-3xl">
                  Add Workload
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  Configure your AI usage to estimate and optimize costs.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setActive("Overview")}
                className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold hover:bg-slate-100"
              >
                â† Back to overview
              </button>
            </header>

            <WorkloadForm />
          </>
        )}

        {/* Overview */}
        {active === "Overview" && (
          <>
            <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm text-slate-500">
                  Workspace / Overview
                </p>

                <h2 className="mt-1 text-2xl font-bold tracking-tight md:text-3xl">
                  Dashboard Overview
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  Monitor and optimize your LLM infrastructure costs.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setActive("Workloads")}
                className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
              >
                + Add workload
              </button>
            </header>

            <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              <strong>Estimated costs:</strong> Calculations use your saved
              workload inputs and the model prices configured in the
              application. They are estimates, not live provider billing data.
            </div>

            {storageError && (
              <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {storageError}
              </div>
            )}

            {calculationError && (
              <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                Could not calculate costs. Check your saved workload inputs
                and selected model configuration.
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {stats.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-slate-500">{stat.label}</p>

                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 font-bold text-indigo-600">
                      {stat.icon}
                    </span>
                  </div>

                  <p className="mt-4 text-2xl font-bold tracking-tight">
                    {!isLoaded ? "Loading..." : stat.value}
                  </p>

                  <p className="mt-2 text-xs text-slate-500">
                    {stat.description}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-7 grid gap-6 xl:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 xl:col-span-2">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-bold">
                      Monthly spending overview
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      Baseline spending by configured provider
                    </p>
                  </div>

                  <span className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-medium text-slate-600">
                    Monthly estimate
                  </span>
                </div>

                <div className="mt-8">
                  <div className="mb-2 flex items-end justify-between">
                    <span className="text-sm text-slate-500">
                      Total spending
                    </span>

                    <span className="text-2xl font-bold">
                      {formatCurrency(costSummary?.totalBaselineCost ?? 0)}
                    </span>
                  </div>

                  <div className="flex h-4 overflow-hidden rounded-full bg-slate-100">
                    {providerBreakdown.map((provider) => (
                      <div
                        key={provider.name}
                        className={provider.color}
                        style={{ width: `${provider.percent}%` }}
                        title={`${provider.name}: ${provider.percent.toFixed(1)}%`}
                      />
                    ))}
                  </div>
                </div>

                <div className="mt-7 space-y-5">
                  {providerBreakdown.length > 0 ? (
                    providerBreakdown.map((provider) => (
                      <div key={provider.name}>
                        <div className="mb-2 flex items-center justify-between text-sm">
                          <div className="flex items-center gap-2">
                            <span
                              className={`h-2.5 w-2.5 rounded-full ${provider.color}`}
                            />
                            <span className="font-medium">
                              {provider.name}
                            </span>
                          </div>

                          <span className="font-semibold">
                            {formatCurrency(provider.spend)}
                          </span>
                        </div>

                        <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className={`h-full rounded-full ${provider.color}`}
                            style={{ width: `${provider.percent}%` }}
                          />
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="py-6 text-center text-sm text-slate-500">
                      No provider spending yet. Add a workload to see your
                      spending breakdown.
                    </p>
                  )}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-xl text-emerald-600">
                  âœ¦
                </div>

                <h3 className="mt-5 text-lg font-bold">
                  Optimization opportunity
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Estimated savings from the caching and batch optimization
                  settings in your workloads.
                </p>

                <div className="mt-6 rounded-xl bg-emerald-50 p-4">
                  <p className="text-xs font-medium text-emerald-700">
                    Estimated monthly savings
                  </p>

                  <p className="mt-1 text-3xl font-bold text-emerald-700">
                    {formatCurrency(costSummary?.totalMonthlySavings ?? 0)}
                  </p>

                  <p className="mt-1 text-xs text-emerald-600">
                    {(costSummary?.totalSavingsPercentage ?? 0).toFixed(1)}%
                    estimated reduction
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setActive("Cost Analysis")}
                  className="mt-5 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold hover:bg-slate-50"
                >
                  Explore cost analysis â†’
                </button>
              </div>
            </div>

            <div className="mt-7 rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-bold">Recent workloads</h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Your saved workload configurations
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setActive("Workloads")}
                  className="text-sm font-semibold text-indigo-600 hover:text-indigo-800"
                >
                  View all â†’
                </button>
              </div>

              <div className="mt-5 overflow-x-auto">
                <table className="w-full min-w-[500px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
                      <th className="pb-3 font-medium">Workload</th>
                      <th className="pb-3 font-medium">Provider</th>
                      <th className="pb-3 font-medium">Task</th>
                      <th className="pb-3 text-right font-medium">
                        Monthly cost
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {costSummary?.workloads.length ? (
                      costSummary.workloads.map((result) => {
                        const originalWorkload = workloads.find(
                          (item) => item.id === result.id
                        );

                        return (
                          <tr
                            key={result.id}
                            className="border-b border-slate-50 last:border-0"
                          >
                            <td className="py-4 font-medium">
                              {result.name}
                            </td>

                            <td className="py-4 text-slate-500">
                              {originalWorkload
                                ? getProviderName(originalWorkload.provider)
                                : "â€”"}
                            </td>

                            <td className="py-4 text-slate-500">
                              {originalWorkload?.task ?? "â€”"}
                            </td>

                            <td className="py-4 text-right font-semibold">
                              {formatCurrency(result.baselineCost)}
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td
                          colSpan={4}
                          className="py-8 text-center text-sm text-slate-500"
                        >
                          {isLoaded
                            ? "No workloads added yet. Click Add workload to get started."
                            : "Loading workloads..."}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* Cost Analysis */}
        {active === "Cost Analysis" && (
          <>
            <header className="mb-8">
              <p className="text-sm text-slate-500">
                Workspace / Cost Analysis
              </p>

              <h2 className="mt-1 text-2xl font-bold md:text-3xl">
                Cost Analysis
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Compare estimated baseline and optimized costs for your
                configured workloads.
              </p>
            </header>

            <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              <strong>Cost estimates:</strong> The summary figures below
              include configured cache and batch optimizations. Model
              switching recommendations are displayed separately and are
              not included in these summary totals.
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[
                {
                  label: "Baseline monthly cost",
                  value: costSummary?.totalBaselineCost ?? 0,
                },
                {
                  label: "Optimized monthly cost",
                  value: costSummary?.totalOptimizedCost ?? 0,
                },
                {
                  label: "Monthly savings",
                  value: costSummary?.totalMonthlySavings ?? 0,
                },
                {
                  label: "Annual savings",
                  value: costSummary?.totalAnnualSavings ?? 0,
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-2xl border border-slate-200 bg-white p-5"
                >
                  <p className="text-sm text-slate-500">{item.label}</p>
                  <p className="mt-3 text-2xl font-bold">
                    {formatCurrency(item.value)}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-7 rounded-2xl border border-slate-200 bg-white p-6">
              <h3 className="font-bold">Workload cost comparison</h3>

              <p className="mt-1 text-sm text-slate-500">
                Monthly estimates for each configured workload.
              </p>

              <div className="mt-5 overflow-x-auto">
                <table className="w-full min-w-[700px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
                      <th className="pb-3 font-medium">Workload</th>
                      <th className="pb-3 font-medium">Model</th>
                      <th className="pb-3 text-right font-medium">
                        Baseline
                      </th>
                      <th className="pb-3 text-right font-medium">
                        Optimized
                      </th>
                      <th className="pb-3 text-right font-medium">
                        Monthly savings
                      </th>
                      <th className="pb-3 text-right font-medium">
                        Savings %
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {costSummary?.workloads.length ? (
                      costSummary.workloads.map((item) => (
                        <tr
                          key={item.id}
                          className="border-b border-slate-50 last:border-0"
                        >
                          <td className="py-4 font-medium">{item.name}</td>
                          <td className="py-4 text-slate-500">
                            {item.model}
                          </td>
                          <td className="py-4 text-right">
                            {formatCurrency(item.baselineCost)}
                          </td>
                          <td className="py-4 text-right">
                            {formatCurrency(item.optimizedCost)}
                          </td>
                          <td className="py-4 text-right font-semibold text-emerald-700">
                            {formatCurrency(item.monthlySavings)}
                          </td>
                          <td className="py-4 text-right">
                            {item.savingsPercentage.toFixed(1)}%
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td
                          colSpan={6}
                          className="py-10 text-center text-slate-500"
                        >
                          {isLoaded
                            ? "Add a workload to see cost analysis."
                            : "Loading cost analysis..."}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Model switching recommendations */}
            <div className="mt-7 rounded-2xl border border-slate-200 bg-white p-6">
              <h3 className="text-lg font-bold">
                Cheaper model recommendations
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Alternative production models ranked by estimated monthly
                cost.
              </p>

              <div className="mt-5 space-y-6">
                {recommendationGroups.length > 0 ? (
                  recommendationGroups.map((group) => (
                    <div
                      key={group.id}
                      className="rounded-xl border border-slate-200 p-5"
                    >
                      <h4 className="font-semibold">{group.name}</h4>

                      {group.recommendations.length > 0 ? (
                        <div className="mt-4 space-y-3">
                          {group.recommendations.map((item) => (
                            <div
                              key={item.model.id}
                              className="rounded-xl bg-slate-50 p-4"
                            >
                              <div className="flex flex-wrap items-start justify-between gap-3">
                                <div>
                                  <p className="font-semibold">
                                    {item.model.name}
                                  </p>

                                  <p className="mt-1 text-xs text-slate-500">
                                    {getProviderName(item.model.provider)} Â·{" "}
                                    {item.model.id}
                                  </p>
                                </div>

                                <div className="text-right">
                                  <p className="text-sm font-bold">
                                    {formatCurrency(item.recommendedMonthlyCost)}
                                    <span className="text-xs font-normal text-slate-500">
                                      {" "}
                                      / mo
                                    </span>
                                  </p>
                                  <p className="text-xs font-semibold text-emerald-700">
                                    Save {formatCurrency(item.monthlySavings)} /
                                    mo
                                  </p>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="mt-3 text-sm text-slate-500">
                          No lower-cost alternative models found for this
                          workload.
                        </p>
                      )}
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-slate-500">
                    Add a workload to see model recommendations.
                  </p>
                )}
              </div>
            </div>
            {/* Cost-aware model selection planner */}
            <div className="mt-7 rounded-2xl border border-slate-200 bg-white p-6">
  <h3 className="text-lg font-bold">
    Cost-aware model selection
  </h3>
  <p className="mt-1 text-sm text-slate-500">
    Compare the current model with the lowest-cost eligible production model.
  </p>

  <div className="mt-5 space-y-6">
    {routingGroups.length > 0 ? (
      routingGroups.map((group) => (
        <div
          key={group.id}
          className="rounded-xl border border-slate-200 p-5"
        >
          <h4 className="font-semibold">{group.name}</h4>

          {group.plan ? (
            <div className="mt-4 space-y-3 text-sm">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-xs text-slate-500">
                    Current model
                  </p>
                  <p className="mt-1 font-semibold">
                    {group.plan.currentModel.name}
                  </p>
                  <p className="mt-1 text-slate-600">
                    {formatCurrency(group.plan.currentMonthlyCost)} / month
                  </p>
                </div>

                <div className="rounded-xl bg-indigo-50 p-4">
                  <p className="text-xs text-indigo-600">
                    Lowest-cost eligible model
                  </p>
                  <p className="mt-1 font-semibold">
                    {group.plan.selectedModel.name}
                  </p>
                  <p className="mt-1 text-indigo-700">
                    {formatCurrency(group.plan.routedMonthlyCost)} / month
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 p-4">
                <p className="font-semibold">
                  Estimated monthly cost difference
                </p>
                <p className="mt-1 text-lg font-bold text-emerald-700">
                  {formatCurrency(
                    Math.max(0, group.plan.monthlySavings)
                  )}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Estimated annual difference:{" "}
                  {formatCurrency(
                    Math.max(0, group.plan.annualSavings)
                  )}
                </p>
              </div>

              <p className="text-xs leading-5 text-slate-500">
                {group.plan.reason}
              </p>
            </div>
          ) : (
            <p className="mt-3 text-sm text-slate-500">
              No model selection estimate available for this workload.
            </p>
          )}
        </div>
      ))
    ) : (
      <p className="text-sm text-slate-500">
        Add a workload to see model selection estimates.
      </p>
    )}
  </div>

  <p className="mt-4 text-xs leading-5 text-amber-700">
    Limitation: This is a price-and-tier-based model selection estimate.
    It does not route live API traffic, split requests between models,
    or verify equivalent quality through task benchmarks.
  </p>
</div>

            {/* Hypothetical committed-capacity pricing simulator */}
            <div className="mt-7 rounded-2xl border border-slate-200 bg-white p-6">
              <h3 className="text-lg font-bold">
                Committed-capacity savings simulator
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Estimate additional savings by applying a hypothetical
                discount to your already-optimized monthly LLM spend.
              </p>

              {commitmentSummary ? (
                <>
                  <div className="mt-6 rounded-xl bg-slate-50 p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <label
                        htmlFor="commitment-discount"
                        className="text-sm font-semibold"
                      >
                        Hypothetical commitment discount
                      </label>

                      <span className="text-xl font-bold text-blue-700">
                        {commitmentDiscount}%
                      </span>
                    </div>

                    <input
                      id="commitment-discount"
                      type="range"
                      min="0"
                      max="30"
                      step="5"
                      value={commitmentDiscount}
                      onChange={(event) =>
                        setCommitmentDiscount(Number(event.target.value))
                      }
                      className="mt-4 w-full cursor-pointer accent-blue-600"
                    />

                    <div className="mt-1 flex justify-between text-xs text-slate-500">
                      <span>0%</span>
                      <span>15%</span>
                      <span>30%</span>
                    </div>
                  </div>

                  <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="rounded-xl border border-slate-200 p-4">
                      <p className="text-xs text-slate-500">
                        Current optimized cost
                      </p>
                      <p className="mt-2 text-lg font-bold">
                        {formatCurrency(
                          commitmentSummary.currentOptimizedCost
                        )}
                      </p>
                      <p className="text-xs text-slate-500">per month</p>
                    </div>

                    <div className="rounded-xl border border-slate-200 p-4">
                      <p className="text-xs text-slate-500">
                        Hypothetical committed cost
                      </p>
                      <p className="mt-2 text-lg font-bold">
                        {formatCurrency(
                          commitmentSummary.committedMonthlyCost
                        )}
                      </p>
                      <p className="text-xs text-slate-500">per month</p>
                    </div>

                    <div className="rounded-xl border border-slate-200 p-4">
                      <p className="text-xs text-slate-500">
                        Additional monthly savings
                      </p>
                      <p className="mt-2 text-lg font-bold text-emerald-700">
                        {formatCurrency(
                          commitmentSummary.additionalMonthlySavings
                        )}
                      </p>
                      <p className="text-xs text-slate-500">
                        From hypothetical discount
                      </p>
                    </div>

                    <div className="rounded-xl border border-slate-200 p-4">
                      <p className="text-xs text-slate-500">
                        Additional annual savings
                      </p>
                      <p className="mt-2 text-lg font-bold text-emerald-700">
                        {formatCurrency(
                          commitmentSummary.additionalAnnualSavings
                        )}
                      </p>
                      <p className="text-xs text-slate-500">
                        Monthly savings Ã— 12
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-5">
                    <p className="text-sm font-semibold text-emerald-900">
                      Total estimated savings versus baseline
                    </p>

                    <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
                      <div>
                        <p className="text-2xl font-bold text-emerald-800">
                          {formatCurrency(
                            commitmentSummary.totalMonthlySavings
                          )}
                          <span className="ml-1 text-sm font-medium">
                            / month
                          </span>
                        </p>

                        <p className="mt-1 text-sm text-emerald-800">
                          {formatCurrency(
                            commitmentSummary.totalAnnualSavings
                          )}{" "}
                          / year
                        </p>
                      </div>

                      <p className="text-sm font-semibold text-emerald-800">
                        {commitmentSummary.effectiveSavingsPercentage.toFixed(
                          1
                        )}
                        % effective savings
                      </p>
                    </div>
                  </div>

                  <p className="mt-4 text-xs leading-5 text-amber-700">
                    Important assumption: This is a hypothetical scenario,
                    not a provider quote or guaranteed discount. It assumes
                    all optimized spend qualifies for the selected discount.
                    Actual commitment eligibility, minimum spend, model
                    coverage, pricing and contract terms vary by provider.
                  </p>
                </>
              ) : (
                <p className="mt-5 text-sm text-slate-500">
                  Add a valid workload to simulate commitment savings.
                </p>
              )}
            </div>

            {/* Meterline consultation lead capture */}
            <div className="mt-7 rounded-2xl border border-slate-200 bg-white p-6">
              <h3 className="text-lg font-bold">
                Request an optimization review
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Share your contact details if you want help reviewing your
                workload estimates.
              </p>
              <div className="mt-5">
                <LeadCaptureForm />
              </div>
            </div>
          </>
        )}

        {/* Reports */}
        {active === "Reports" && (
          <>
            <header className="mb-8">
              <p className="text-sm text-slate-500">Workspace / Reports</p>
              <h2 className="mt-1 text-2xl font-bold md:text-3xl">
                Reports & Exports
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                Export workload cost estimates as CSV or generate a
                shareable report link.
              </p>
            </header>

            <div className="grid gap-6 md:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <h3 className="font-bold">CSV Export</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Download baseline, optimized, and savings figures per
                  workload.
                </p>

                <button
                  type="button"
                  disabled={!costSummary || costSummary.workloads.length === 0}
                  onClick={() => costSummary && downloadCSV(costSummary)}
                  className="mt-5 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Download CSV report
                </button>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <h3 className="font-bold">Shareable Report</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Create a shareable snapshot of your current cost summary.
                </p>

                <button
                  type="button"
                  disabled={isGeneratingReport}
                  onClick={generateShareableReport}
                  className="mt-5 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  {isGeneratingReport
                    ? "Generating..."
                    : "Generate shareable link"}
                </button>

                {reportMessage && (
                  <p className="mt-3 text-sm text-slate-600">
                    {reportMessage}
                  </p>
                )}

                {shareUrl && (
                  <p className="mt-2 break-all rounded-lg bg-slate-100 p-2.5 text-xs font-medium text-indigo-700">
                    {shareUrl}
                  </p>
                )}
              </div>
            </div>
          </>
        )}

        {/* Settings */}
        {active === "Settings" && (
          <>
            <header className="mb-8">
              <p className="text-sm text-slate-500">Workspace / Settings</p>
              <h2 className="mt-1 text-2xl font-bold md:text-3xl">
                Workspace Settings
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                Manage your workspace name and local browser data.
              </p>
            </header>

            <div className="space-y-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <h3 className="font-bold">Workspace Name</h3>
                <div className="mt-4 flex flex-wrap gap-3">
                  <input
                    type="text"
                    value={workspaceInput}
                    onChange={(event) =>
                      setWorkspaceInput(event.target.value)
                    }
                    className="min-w-[240px] flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-sm"
                  />
                  <button
                    type="button"
                    onClick={saveWorkspace}
                    className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                  >
                    Save changes
                  </button>
                </div>
                {saveMessage && (
                  <p className="mt-3 text-sm text-slate-600">{saveMessage}</p>
                )}
              </div>

              <div className="rounded-2xl border border-red-200 bg-white p-6">
                <h3 className="font-bold text-red-700">Danger Zone</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Remove all workloads stored in this browser&apos;s
                  localStorage.
                </p>
                <button
                  type="button"
                  onClick={clearWorkloads}
                  className="mt-4 rounded-xl border border-red-300 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-100"
                >
                  Clear all saved workloads
                </button>
              </div>
            </div>
          </>
        )}
      </section>
    </main>
  );
}