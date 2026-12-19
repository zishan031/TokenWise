
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { supabase } from "@/src/lib/supabase";

export const instant = false;

type ReportRow = {
  id: string;
  title: string;
  workspace_name: string;
  report_data: unknown;
  created_at: string;
};

type WorkloadResult = {
  id: number;
  name: string;
  model: string;
  requestsPerMonth: number;
  baselineCost: number;
  optimizedCost: number;
  monthlySavings: number;
  annualSavings: number;
  savingsPercentage: number;
};

type CostSummary = {
  workloads: WorkloadResult[];
  totalBaselineCost: number;
  totalOptimizedCost: number;
  totalMonthlySavings: number;
  totalAnnualSavings: number;
  totalSavingsPercentage: number;
};

type ReportData = {
  generatedAt?: string;
  costSummary?: CostSummary;
};

function isReportData(value: unknown): value is ReportData {
  if (!value || typeof value !== "object") return false;

  const data = value as Record<string, unknown>;
  const summary = data.costSummary;

  if (!summary || typeof summary !== "object") return false;

  const costs = summary as Record<string, unknown>;

  return (
    Array.isArray(costs.workloads) &&
    typeof costs.totalBaselineCost === "number" &&
    typeof costs.totalOptimizedCost === "number" &&
    typeof costs.totalMonthlySavings === "number" &&
    typeof costs.totalAnnualSavings === "number" &&
    typeof costs.totalSavingsPercentage === "number"
  );
}

async function getReport(id: string): Promise<ReportRow | null> {
  const uuidPattern =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

  if (!uuidPattern.test(id)) return null;

  const { data, error } = await supabase
    .from("reports")
    .select("id, title, workspace_name, report_data, created_at")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("Could not fetch shared report:", error.message);
    throw new Error("Could not load report.");
  }

  return data as ReportRow | null;
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);
}


export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const report = await getReport(id);

  if (!report) {
    return { title: "Report Not Found | TokenWise" };
  }

  const data = report.report_data;

  const savings =
    isReportData(data) && data.costSummary
      ? formatCurrency(data.costSummary.totalMonthlySavings)
      : "N/A";

  const description = `View ${report.workspace_name}'s TokenWise cost report. Estimated monthly savings: ${savings}.`;

  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    "http://localhost:3000";

  const reportUrl = `${baseUrl}/reports/${report.id}`;
  const previewImage = `${baseUrl}/tokenwise-report-preview.png`;

  return {
    title: `${report.title} | TokenWise`,
    description,
    openGraph: {
      title: report.title,
      description,
      url: reportUrl,
      siteName: "TokenWise",
      type: "website",
      images: [
        {
          url: previewImage,
          width: 1200,
          height: 630,
          alt: "TokenWise LLM Cost Optimization Report",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: report.title,
      description,
      images: [previewImage],
    },
  };
}


export default async function SharedReport({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const report = await getReport(id);

  if (!report || !isReportData(report.report_data)) {
    notFound();
  }

  const summary = report.report_data.costSummary!;

  const displayedMonthlySavings = Number(
    summary.totalMonthlySavings.toFixed(2)
  );

  const displayedAnnualSavings = Number(
    (displayedMonthlySavings * 12).toFixed(2)
  );

  return (
    <main className="min-h-screen bg-slate-950 px-5 py-12 text-white">
      <div className="mx-auto max-w-5xl">
        <header className="mb-10">
          <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-cyan-400">
            TokenWise · Shared Cost Report
          </p>

          <h1 className="text-3xl font-bold sm:text-4xl">
            {report.title}
          </h1>

          <p className="mt-2 text-slate-400">
            Workspace: {report.workspace_name}
          </p>

          <p className="mt-1 text-sm text-slate-500">
            Generated:{" "}
            {new Date(report.created_at).toLocaleString("en-IN", {
              dateStyle: "medium",
              timeStyle: "short",
            })}
          </p>
        </header>

        <section className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: "Baseline Monthly Cost",
              value: summary.totalBaselineCost,
            },
            {
              label: "Optimized Monthly Cost",
              value: summary.totalOptimizedCost,
            },
            {
              label: "Estimated Monthly Savings",
              value: displayedMonthlySavings,
            },
            {
              label: "Estimated Annual Savings",
              value: displayedAnnualSavings,
            },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-slate-800 bg-slate-900 p-5"
            >
              <p className="text-sm text-slate-400">{item.label}</p>
              <p className="mt-3 text-2xl font-bold">
                {formatCurrency(item.value)}
              </p>
            </div>
          ))}
        </section>

        <section className="mb-10 rounded-xl border border-slate-800 bg-slate-900 p-6">
          <p className="text-sm text-slate-400">
            Estimated overall cost reduction
          </p>

          <p className="mt-2 text-4xl font-bold text-emerald-400">
            {summary.totalSavingsPercentage.toFixed(2)}%
          </p>
        </section>

        <section>
          <h2 className="mb-4 text-xl font-semibold">
            Workload Cost Breakdown
          </h2>

          <div className="overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="bg-slate-900 text-slate-400">
                <tr>
                  <th className="p-4">Workload</th>
                  <th className="p-4">Model</th>
                  <th className="p-4">Baseline</th>
                  <th className="p-4">Optimized</th>
                  <th className="p-4">Monthly Savings</th>
                </tr>
              </thead>

              <tbody>
                {summary.workloads.map((workload) => (
                  <tr
                    key={workload.id}
                    className="border-t border-slate-800"
                  >
                    <td className="p-4 font-medium">
                      {workload.name}
                    </td>

                    <td className="p-4 text-slate-300">
                      {workload.model}
                    </td>

                    <td className="p-4">
                      {formatCurrency(workload.baselineCost)}
                    </td>

                    <td className="p-4">
                      {formatCurrency(workload.optimizedCost)}
                    </td>

                    <td className="p-4 text-emerald-400">
                      {formatCurrency(workload.monthlySavings)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <footer className="mt-10 border-t border-slate-800 pt-6 text-sm text-slate-500">
          <p>
            Estimates are based on configured model pricing and workload
            assumptions. Actual costs and savings may vary.
          </p>

          <p className="mt-3">Generated with TokenWise.</p>
        </footer>
      </div>
    </main>
  );
}
