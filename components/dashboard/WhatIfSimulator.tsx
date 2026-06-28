"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AnalysisResult } from "@/types";
import { Zap, ChevronRight, TrendingUp, TrendingDown } from "lucide-react";

const SCENARIOS = [
  "What if revenue falls by 20%?",
  "What if interest rates rise by 2%?",
  "What if a major competitor enters the market?",
  "What if the company doubles its R&D spending?",
  "What if there is a global recession?",
];

export function WhatIfSimulator({ result }: { result: AnalysisResult }) {
  const [scenario, setScenario] = useState("");
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  async function runScenario(s?: string) {
    const q = s || scenario;
    if (!q.trim()) return;
    setLoading(true);
    setError(null);
    setResponse(null);

    try {
      const res = await fetch("/api/whatif", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scenario: q, analysisResult: result }),
      });
      if (!res.ok) { const e = await res.json(); throw new Error(e.error); }
      const data = await res.json();
      setResponse(data);
      if (s) setScenario(s);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Analysis failed");
    } finally {
      setLoading(false);
    }
  }

  const isChanged = response && response.revisedDecision !== result.finalDecision;

  return (
    <div className="glass rounded-2xl p-6 border border-white/5">
      <div className="flex items-center gap-2 mb-6">
        <div className="w-8 h-8 rounded-lg bg-yellow-500/20 flex items-center justify-center">
          <Zap className="w-4 h-4 text-yellow-400" />
        </div>
        <div>
          <h2 className="text-lg font-bold">What-If Simulator</h2>
          <p className="text-xs text-white/40">Explore how scenarios change the committee's decision</p>
        </div>
      </div>

      {/* Preset chips */}
      <div className="flex flex-wrap gap-2 mb-4">
        {SCENARIOS.map(s => (
          <button key={s} onClick={() => { setScenario(s); }}
            className="px-3 py-1.5 rounded-lg glass border border-white/10 text-xs text-white/50 hover:text-white hover:border-yellow-500/40 transition-all text-left">
            {s}
          </button>
        ))}
      </div>

      {/* Input */}
      <div className="flex gap-2">
        <input
          type="text"
          value={scenario}
          onChange={e => setScenario(e.target.value)}
          onKeyDown={e => e.key === "Enter" && runScenario()}
          placeholder="Type your own scenario..."
          className="flex-1 bg-white/5 rounded-xl px-4 py-3 text-sm outline-none border border-white/10 focus:border-yellow-500/40 text-white placeholder-white/30 transition-colors"
        />
        <motion.button
          whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
          onClick={() => runScenario()}
          disabled={loading || !scenario.trim()}
          className="px-5 py-3 rounded-xl bg-yellow-500/20 border border-yellow-500/30 text-yellow-400 text-sm font-semibold disabled:opacity-50 hover:bg-yellow-500/30 transition-colors shrink-0 flex items-center gap-2"
        >
          {loading ? <><span className="animate-spin">⟳</span> Analyzing</> : <>Simulate <ChevronRight className="w-4 h-4" /></>}
        </motion.button>
      </div>

      <AnimatePresence>
        {error && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 text-sm text-red-400">{error}</motion.p>
        )}

        {response && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-6 space-y-4">
            <div className={`rounded-xl p-4 border ${
              response.revisedDecision === "INVEST" ? "border-emerald-500/30 bg-emerald-500/5" : "border-red-500/30 bg-red-500/5"
            }`}>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <span className={`text-2xl font-black ${response.revisedDecision === "INVEST" ? "text-emerald-400" : "text-red-400"}`}>
                    {response.revisedDecision}
                  </span>
                  {isChanged && (
                    <span className="px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-400 text-xs font-bold animate-pulse">CHANGED!</span>
                  )}
                </div>
                <div className="text-right">
                  <div className="text-sm font-semibold">{response.revisedConfidence}% confidence</div>
                  <div className="text-xs text-white/30">was {result.confidence}%</div>
                </div>
              </div>
              <p className="text-sm text-white/60 leading-relaxed">{response.explanation}</p>
            </div>

            {Object.keys(response.impactedMetrics || {}).length > 0 && (
              <div className="glass rounded-xl p-4 border border-white/5">
                <p className="text-xs text-white/40 mb-3 font-semibold uppercase tracking-wider">Impacted Metrics</p>
                <div className="space-y-2">
                  {Object.entries(response.impactedMetrics).map(([k, v]: [string, any]) => (
                    <div key={k} className="flex justify-between text-sm">
                      <span className="text-white/50">{k}</span>
                      <span className="text-amber-400 font-mono text-xs">{v}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {response.revisedThesis && (
              <p className="text-sm text-white/50 italic border-l-2 border-yellow-500/40 pl-3">{response.revisedThesis}</p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
