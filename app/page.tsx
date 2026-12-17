
"use client";

import { useState } from "react";

const stats = [
  { label: "Monthly API Spend", value: "$2,450.00", change: "12.5% vs last month", icon: "↗" },
  { label: "Potential Savings", value: "$735.00", change: "30% optimization opportunity", icon: "✦" },
  { label: "Optimized Monthly Cost", value: "$1,715.00", change: "Estimated after optimization", icon: "↓" },
  { label: "Active Workloads", value: "12", change: "Across 4 providers", icon: "▦" },
];

const providers = [
  { name: "OpenAI", spend: "$1,200", percent: 49, color: "bg-emerald-500" },
  { name: "Anthropic", spend: "$750", percent: 31, color: "bg-orange-400" },
  { name: "Google Gemini", spend: "$350", percent: 14, color: "bg-blue-500" },
  { name: "DeepSeek", spend: "$150", percent: 6, color: "bg-violet-500" },
];

export default function Home() {
  const [active, setActive] = useState("Overview");

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 md:flex">
      <aside className="w-full bg-slate-950 p-6 text-white md:min-h-screen md:w-64">
        <div className="mb-10 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500 text-xl font-bold">T</div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">TokenWise</h1>
            <p className="text-xs text-slate-400">LLM Cost Optimizer</p>
          </div>
        </div>

        <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-slate-500">Workspace</p>
        <nav className="space-y-2">
          {["Overview", "Workloads", "Cost Analysis", "Reports", "Settings"].map((item) => (
            <button
              key={item}
              onClick={() => setActive(item)}
              className={`w-full rounded-xl px-4 py-3 text-left text-sm transition ${
                active === item
                  ? "bg-indigo-600 font-semibold text-white"
                  : "text-slate-300 hover:bg-slate-800"
              }`}
            >
              {item === "Overview" ? "▦" : item === "Workloads" ? "⌘" : item === "Cost Analysis" ? "◈" : item === "Reports" ? "▤" : "⚙"}
              <span className="ml-3">{item}</span>
            </button>
          ))}
        </nav>

        <div className="mt-12 rounded-2xl border border-slate-800 bg-slate-900 p-4">
          <p className="text-sm font-semibold">Optimize smarter</p>
          <p className="mt-2 text-xs leading-5 text-slate-400">
            Find lower-cost models without compromising your workload requirements.
          </p>
          <button
            onClick={() => setActive("Workloads")}
            className="mt-4 w-full rounded-lg bg-white px-3 py-2 text-sm font-semibold text-slate-950 hover:bg-slate-200"
          >
            Analyze workload →
          </button>
        </div>

        <div className="mt-10 border-t border-slate-800 pt-5">
          <p className="text-sm font-medium">Demo Workspace</p>
          <p className="mt-1 text-xs text-slate-500">Free plan · Sample data</p>
        </div>
      </aside>

      <section className="min-w-0 flex-1 p-5 md:p-9">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-slate-500">Workspace / {active}</p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight md:text-3xl">{active}</h2>
            <p className="mt-2 text-sm text-slate-500">Monitor and optimize your LLM infrastructure costs.</p>
          </div>
          <button
            onClick={() => setActive("Workloads")}
            className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
          >
            + Add workload
          </button>
        </header>

        <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <strong>Demo data:</strong> All spending and savings figures on this screen are illustrative, not live API billing data.
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">{stat.label}</p>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 font-bold text-indigo-600">{stat.icon}</span>
              </div>
              <p className="mt-4 text-2xl font-bold tracking-tight">{stat.value}</p>
              <p className="mt-2 text-xs text-slate-500">{stat.change}</p>
            </div>
          ))}
        </div>

        <div className="mt-7 grid gap-6 xl:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 xl:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-bold">Monthly spending overview</h3>
                <p className="mt-1 text-sm text-slate-500">Illustrative provider spending distribution</p>
              </div>
              <span className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-medium text-slate-600">This month</span>
            </div>

            <div className="mt-8">
              <div className="mb-2 flex items-end justify-between">
                <span className="text-sm text-slate-500">Total spending</span>
                <span className="text-2xl font-bold">$2,450</span>
              </div>
              <div className="flex h-4 overflow-hidden rounded-full bg-slate-100">
                {providers.map((provider) => (
                  <div key={provider.name} className={provider.color} style={{ width: `${provider.percent}%` }} />
                ))}
              </div>
            </div>

            <div className="mt-7 space-y-5">
              {providers.map((provider) => (
                <div key={provider.name}>
                  <div className="mb-2 flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <span className={`h-2.5 w-2.5 rounded-full ${provider.color}`} />
                      <span className="font-medium">{provider.name}</span>
                    </div>
                    <span className="font-semibold">{provider.spend}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div className={`h-full rounded-full ${provider.color}`} style={{ width: `${provider.percent}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-xl text-emerald-600">✦</div>
            <h3 className="mt-5 text-lg font-bold">Optimization opportunity</h3>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Your sample workloads may be able to reduce monthly spending through model selection, caching and batch processing.
            </p>
            <div className="mt-6 rounded-xl bg-emerald-50 p-4">
              <p className="text-xs font-medium text-emerald-700">Estimated monthly savings</p>
              <p className="mt-1 text-3xl font-bold text-emerald-700">$735</p>
              <p className="mt-1 text-xs text-emerald-600">Illustrative 30% reduction</p>
            </div>
            <button
              onClick={() => setActive("Cost Analysis")}
              className="mt-5 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold hover:bg-slate-50"
            >
              Explore optimization →
            </button>
          </div>
        </div>

        <div className="mt-7 rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-bold">Recent workloads</h3>
              <p className="mt-1 text-sm text-slate-500">Example workloads in your workspace</p>
            </div>
            <button onClick={() => setActive("Workloads")} className="text-sm font-semibold text-indigo-600 hover:text-indigo-800">
              View all →
            </button>
          </div>
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[500px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
                  <th className="pb-3 font-medium">Workload</th>
                  <th className="pb-3 font-medium">Provider</th>
                  <th className="pb-3 font-medium">Task</th>
                  <th className="pb-3 text-right font-medium">Monthly cost</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ["Customer support bot", "OpenAI", "Chat", "$620"],
                  ["Document summarizer", "Anthropic", "Summarization", "$410"],
                  ["Product classifier", "Google Gemini", "Classification", "$185"],
                ].map((row) => (
                  <tr key={row[0]} className="border-b border-slate-50 last:border-0">
                    <td className="py-4 font-medium">{row[0]}</td>
                    <td className="py-4 text-slate-500">{row[1]}</td>
                    <td className="py-4 text-slate-500">{row[2]}</td>
                    <td className="py-4 text-right font-semibold">{row[3]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <footer className="mt-8 flex flex-wrap justify-between gap-2 text-xs text-slate-400">
          <span>© 2026 TokenWise · LLM Cost Optimizer</span>
          <span>Built for smarter AI spending</span>
        </footer>
      </section>
    </main>
  );
}
