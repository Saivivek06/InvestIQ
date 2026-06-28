"use client";
import { motion } from "framer-motion";
import { AnalysisResult } from "@/types";
import { TrendingUp, TrendingDown, AlertTriangle, CheckCircle, Target, Zap, Shield } from "lucide-react";

function RiskGauge({ score }: { score: number }) {
  const pct = Math.min(100, Math.max(0, score));
  const color =
    pct < 35 ? "#10b981"
    : pct < 65 ? "#f59e0b"
    : "#ef4444";
  const label =
    pct < 35 ? "Low Risk"
    : pct < 65 ? "Moderate"
    : "High Risk";

  return (
    <div className="flex flex-col gap-2">
      <div className="flex justify-between text-xs text-white/40">
        <span>Risk Level</span>
        <span className="font-semibold" style={{ color }}>{label}</span>
      </div>
      <div className="w-full bg-white/5 rounded-full h-2 overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 1.2, ease: "easeOut", delay: 0.3 }}
          className="h-full rounded-full"
          style={{ background: `linear-gradient(90deg, #10b981, ${color})` }}
        />
      </div>
    </div>
  );
}

function ConfidenceRing({ value, isInvest }: { value: number; isInvest: boolean }) {
  const r = 38;
  const circ = 2 * Math.PI * r;
  const color = isInvest ? "#10b981" : "#ef4444";

  return (
    <div className="relative w-24 h-24 shrink-0">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 96 96">
        <circle cx="48" cy="48" r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="6" />
        <motion.circle
          cx="48" cy="48" r={r}
          fill="none" stroke={color} strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circ}
          initial={{ strokeDashoffset: circ }}
          animate={{ strokeDashoffset: circ - (circ * value) / 100 }}
          transition={{ duration: 1.5, ease: "easeOut", delay: 0.2 }}
          style={{ filter: `drop-shadow(0 0 8px ${color}66)` }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <motion.span
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5, type: "spring", stiffness: 200 }}
          className="text-xl font-black"
          style={{ color }}
        >
          {value}%
        </motion.span>
        <span className="text-[9px] text-white/30 leading-none mt-0.5">confidence</span>
      </div>
    </div>
  );
}

export function FinalVerdict({ result }: { result: AnalysisResult }) {
  const isInvest = result.finalDecision === "INVEST";
  const riskScore = Math.round(100 - result.confidence * 0.7 - result.votes.invest * 5);

  const allPros = result.agentAnalyses.flatMap(a => a.pros).slice(0, 3);
  const allCons = result.agentAnalyses.flatMap(a => a.cons).slice(0, 3);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className={`relative rounded-2xl overflow-hidden border ${
        isInvest ? "border-emerald-500/25" : "border-red-500/25"
      }`}
      style={{
        background: isInvest
          ? "linear-gradient(135deg, rgba(16,185,129,0.05) 0%, rgba(8,12,20,0.95) 50%)"
          : "linear-gradient(135deg, rgba(239,68,68,0.05) 0%, rgba(8,12,20,0.95) 50%)",
      }}
    >
      {/* Top accent bar */}
      <div
        className="h-1 w-full"
        style={{
          background: isInvest
            ? "linear-gradient(90deg, #10b981, #06b6d4)"
            : "linear-gradient(90deg, #ef4444, #f97316)",
        }}
      />

      <div className="p-6 sm:p-8">
        {/* Header row */}
        <div className="flex flex-col sm:flex-row sm:items-start gap-6 mb-8">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-bold text-white/30 uppercase tracking-widest">
                Committee Decision
              </span>
            </div>

            {/* Verdict */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1, duration: 0.5 }}
              className="flex items-center gap-4 mb-4"
            >
              <span
                className="text-5xl sm:text-6xl font-black tracking-tight"
                style={{ color: isInvest ? "#10b981" : "#ef4444" }}
              >
                {result.finalDecision}
              </span>
              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                  isInvest ? "bg-emerald-500/15" : "bg-red-500/15"
                }`}
              >
                {isInvest
                  ? <TrendingUp className="w-6 h-6 text-emerald-400" />
                  : <TrendingDown className="w-6 h-6 text-red-400" />
                }
              </div>
            </motion.div>

            {result.summary && (
              <p className="text-sm text-white/45 italic leading-relaxed max-w-lg border-l-2 border-white/10 pl-3">
                "{result.summary}"
              </p>
            )}
          </div>

          {/* Confidence ring */}
          <ConfidenceRing value={result.confidence} isInvest={isInvest} />
        </div>

        {/* Risk gauge */}
        <div className="mb-7 max-w-xs">
          <RiskGauge score={riskScore} />
        </div>

        {/* 4-col grid: thesis, bull, bear, risks */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-5">
          {/* Investment thesis */}
          <div className="glass rounded-xl p-4 border border-white/5">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-6 h-6 rounded-lg bg-violet-500/15 flex items-center justify-center">
                <Target className="w-3.5 h-3.5 text-violet-400" />
              </div>
              <h3 className="text-xs font-bold text-white/60 uppercase tracking-wider">Investment Thesis</h3>
            </div>
            <p className="text-sm text-white/55 leading-relaxed">{result.investmentThesis}</p>
          </div>

          {/* Key risks */}
          <div className="glass rounded-xl p-4 border border-white/5">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-6 h-6 rounded-lg bg-amber-500/15 flex items-center justify-center">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
              </div>
              <h3 className="text-xs font-bold text-white/60 uppercase tracking-wider">Key Risks</h3>
            </div>
            <ul className="space-y-2">
              {result.keyRisks.slice(0, 4).map((r, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-amber-400 text-xs mt-0.5 shrink-0">▸</span>
                  <span className="text-sm text-white/45 leading-relaxed">{r}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Bull case */}
          <div className="glass rounded-xl p-4 border border-emerald-500/10">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-6 h-6 rounded-lg bg-emerald-500/15 flex items-center justify-center">
                <Zap className="w-3.5 h-3.5 text-emerald-400" />
              </div>
              <h3 className="text-xs font-bold text-white/60 uppercase tracking-wider">Bull Case</h3>
            </div>
            <ul className="space-y-1.5">
              {allPros.map((p, i) => (
                <li key={i} className="flex items-start gap-2">
                  <CheckCircle className="w-3 h-3 text-emerald-400 shrink-0 mt-0.5" />
                  <span className="text-[12px] text-white/45 leading-relaxed">{p}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Bear case */}
          <div className="glass rounded-xl p-4 border border-red-500/10">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-6 h-6 rounded-lg bg-red-500/15 flex items-center justify-center">
                <Shield className="w-3.5 h-3.5 text-red-400" />
              </div>
              <h3 className="text-xs font-bold text-white/60 uppercase tracking-wider">Bear Case</h3>
            </div>
            <ul className="space-y-1.5">
              {allCons.map((c, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="w-3 h-3 shrink-0 mt-0.5 text-red-400 text-xs">✕</span>
                  <span className="text-[12px] text-white/45 leading-relaxed">{c}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Vote summary */}
        <div className="flex items-center justify-between pt-5 border-t border-white/5">
          <div className="flex items-center gap-4 text-sm">
            <span className="text-white/30 text-xs">Committee Votes</span>
            <span className="text-emerald-400 font-bold">{result.votes.invest} INVEST</span>
            <span className="text-white/15">·</span>
            <span className="text-red-400 font-bold">{result.votes.pass} PASS</span>
            {result.votes.hold > 0 && (
              <><span className="text-white/15">·</span><span className="text-amber-400 font-bold">{result.votes.hold} HOLD</span></>
            )}
          </div>
          <div className="text-[10px] text-white/18 text-right hidden sm:block">
            AI-generated · Educational only · Not financial advice
          </div>
        </div>
      </div>
    </motion.div>
  );
}
