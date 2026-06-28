"use client";
import { motion } from "framer-motion";
import { AgentAnalysis } from "@/types";
import { CheckCircle, XCircle } from "lucide-react";

const AGENT_CFG: Record<string, { emoji: string; accent: string }> = {
  "Benjamin Graham":  { emoji: "📚", accent: "border-amber-500/25 hover:border-amber-500/45" },
  "Cathie Wood":      { emoji: "🚀", accent: "border-violet-500/25 hover:border-violet-500/45" },
  "Risk Officer":     { emoji: "🛡️", accent: "border-red-500/25 hover:border-red-500/45" },
  "Market Sentiment": { emoji: "📡", accent: "border-cyan-500/25 hover:border-cyan-500/45" },
};

const BAR_COLOR: Record<string, string> = {
  "Benjamin Graham":  "from-amber-500 to-yellow-500",
  "Cathie Wood":      "from-violet-500 to-purple-500",
  "Risk Officer":     "from-red-500 to-orange-500",
  "Market Sentiment": "from-cyan-500 to-blue-500",
};

export function AgentCards({ analyses }: { analyses: AgentAnalysis[] }) {
  return (
    <div>
      <h2 className="text-base font-bold mb-3 text-white/70">Committee Members</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {analyses.map((agent, i) => {
          const cfg = AGENT_CFG[agent.agentName] || { emoji: "🤖", accent: "border-white/10" };
          const bar = BAR_COLOR[agent.agentName] || "from-gray-500 to-slate-500";

          return (
            <motion.div key={agent.agentName}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.09 }}
              whileHover={{ y: -4 }}
              className={`glass rounded-2xl p-4 border transition-colors flex flex-col gap-3 ${cfg.accent}`}
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-xl shrink-0">{cfg.emoji}</span>
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-white/85 leading-tight truncate">{agent.agentName}</p>
                    <p className="text-[11px] text-white/35 truncate">{agent.agentRole}</p>
                  </div>
                </div>
                <span className={`shrink-0 px-2 py-0.5 rounded-md text-[11px] font-bold ${
                  agent.recommendation === "INVEST" ? "bg-emerald-500/20 text-emerald-400"
                  : agent.recommendation === "PASS"  ? "bg-red-500/20 text-red-400"
                  : "bg-amber-500/20 text-amber-400"
                }`}>
                  {agent.recommendation}
                </span>
              </div>

              {/* Confidence bar */}
              <div>
                <div className="flex justify-between text-[10px] text-white/30 mb-1">
                  <span>Confidence</span>
                  <span className="font-semibold text-white/60">{agent.confidence}%</span>
                </div>
                <div className="w-full bg-white/5 rounded-full h-1 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${agent.confidence}%` }}
                    transition={{ duration: 0.9, delay: i * 0.1 + 0.3, ease: "easeOut" }}
                    className={`h-full rounded-full bg-gradient-to-r ${bar}`}
                  />
                </div>
              </div>

              {/* Reasoning */}
              <p className="text-[12px] text-white/40 leading-relaxed line-clamp-4">{agent.reasoning}</p>

              {/* Pros / Cons */}
              <div className="space-y-1.5 pt-1 border-t border-white/5">
                {agent.pros.slice(0, 2).map((p, j) => (
                  <div key={j} className="flex items-start gap-1.5">
                    <CheckCircle className="w-3 h-3 text-emerald-400 shrink-0 mt-0.5" />
                    <span className="text-[11px] text-white/35 line-clamp-1">{p}</span>
                  </div>
                ))}
                {agent.cons.slice(0, 2).map((c, j) => (
                  <div key={j} className="flex items-start gap-1.5">
                    <XCircle className="w-3 h-3 text-red-400 shrink-0 mt-0.5" />
                    <span className="text-[11px] text-white/35 line-clamp-1">{c}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
