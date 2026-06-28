"use client";
import { motion } from "framer-motion";
import { AnalysisResult } from "@/types";
import { CheckCircle, XCircle } from "lucide-react";

const AGENT_META: Record<string, { emoji: string }> = {
  "Benjamin Graham":  { emoji: "📚" },
  "Cathie Wood":      { emoji: "🚀" },
  "Risk Officer":     { emoji: "🛡️" },
  "Market Sentiment": { emoji: "📡" },
};

export function VoteSummary({ result }: { result: AnalysisResult }) {
  const { agentAnalyses, finalDecision, votes } = result;

  return (
    <div className="glass rounded-2xl border border-white/5 p-6">
      <h2 className="text-base font-bold text-white/70 mb-5">Committee Vote Summary</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
        {agentAnalyses.map((agent, i) => {
          const isInvest = agent.recommendation === "INVEST";
          const meta = AGENT_META[agent.agentName] || { emoji: "🤖" };

          return (
            <motion.div
              key={agent.agentName}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.08 }}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl border transition-all ${
                isInvest
                  ? "border-emerald-500/20 bg-emerald-500/5"
                  : "border-red-500/20 bg-red-500/5"
              }`}
            >
              <span className="text-xl shrink-0">{meta.emoji}</span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-white/80 truncate">{agent.agentName}</p>
                <p className="text-xs text-white/35 truncate">{agent.agentRole}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className={`text-xs font-bold px-2 py-0.5 rounded-md ${
                  isInvest
                    ? "bg-emerald-500/20 text-emerald-400"
                    : "bg-red-500/20 text-red-400"
                }`}>
                  {agent.recommendation}
                </span>
                {isInvest
                  ? <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                  : <XCircle    className="w-4 h-4 text-red-400 shrink-0" />
                }
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Final tally */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className={`flex items-center justify-between px-5 py-4 rounded-xl border-2 ${
          finalDecision === "INVEST"
            ? "border-emerald-500/40 bg-emerald-500/8"
            : "border-red-500/40 bg-red-500/8"
        }`}
      >
        <div className="flex items-center gap-3">
          <div className="flex gap-2 text-sm">
            <span className="text-emerald-400 font-bold">{votes.invest} INVEST</span>
            <span className="text-white/20">·</span>
            <span className="text-red-400 font-bold">{votes.pass} PASS</span>
            {votes.hold > 0 && <>
              <span className="text-white/20">·</span>
              <span className="text-amber-400 font-bold">{votes.hold} HOLD</span>
            </>}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-white/40">Final Vote:</span>
          <span className={`text-base font-black ${finalDecision === "INVEST" ? "text-emerald-400" : "text-red-400"}`}>
            {finalDecision}
          </span>
        </div>
      </motion.div>
    </div>
  );
}
