"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { AnalysisResult } from "@/types";
import { Search, BarChart3, Users, Gavel, Sparkles, Clock } from "lucide-react";

interface Event {
  label: string;
  detail: string;
  icon: React.ElementType;
  dotColor: string;
  iconColor: string;
  offsetMs: number;
}

function buildEvents(r: AnalysisResult): Event[] {
  const fmtB = (v: number | null) =>
    v !== null ? `$${(v / 1e9).toFixed(1)}B` : "N/A";

  return [
    {
      label: "Analysis initiated",
      detail: `Queued · ${r.companyName} (${r.symbol})`,
      icon: Sparkles,
      dotColor: "bg-violet-500",
      iconColor: "text-violet-400",
      offsetMs: 62000,
    },
    {
      label: "Company research completed",
      detail: `${r.financialData.sector} · ${r.financialData.industry} · Market cap ${fmtB(r.financialData.marketCap)}`,
      icon: Search,
      dotColor: "bg-cyan-500",
      iconColor: "text-cyan-400",
      offsetMs: 52000,
    },
    {
      label: "Financial analysis completed",
      detail: `P/E ${r.financialData.peRatio?.toFixed(1) ?? "N/A"} · Margin ${r.financialData.profitMargin ? (r.financialData.profitMargin * 100).toFixed(1) + "%" : "N/A"} · ${r.news.length} news articles`,
      icon: BarChart3,
      dotColor: "bg-blue-500",
      iconColor: "text-blue-400",
      offsetMs: 40000,
    },
    {
      label: "Committee debate completed",
      detail: `${r.agentAnalyses.map(a => `${a.agentName.split(" ")[0]} → ${a.recommendation}`).join("  ·  ")}`,
      icon: Users,
      dotColor: "bg-amber-500",
      iconColor: "text-amber-400",
      offsetMs: 14000,
    },
    {
      label: "Final verdict generated",
      detail: `${r.finalDecision} · ${r.confidence}% confidence · ${r.votes.invest}–${r.votes.pass} committee vote`,
      icon: Gavel,
      dotColor: r.finalDecision === "INVEST" ? "bg-emerald-500" : "bg-red-500",
      iconColor: r.finalDecision === "INVEST" ? "text-emerald-400" : "text-red-400",
      offsetMs: 0,
    },
  ];
}

function fmt(d: Date) {
  return d.toLocaleTimeString("en-US", {
    hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false,
  });
}

export function AnalysisTimeline({ result }: { result: AnalysisResult }) {
  const [visible, setVisible] = useState(0);
  const events = buildEvents(result);
  const base = new Date(result.analyzedAt).getTime();

  useEffect(() => {
    let i = 0;
    const tick = () => {
      if (i <= events.length) { setVisible(i); i++; if (i <= events.length) setTimeout(tick, 180); }
    };
    tick();
  }, [result.analyzedAt]);

  return (
    <div className="glass rounded-2xl border border-white/5 p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-violet-400" />
          <h2 className="text-base font-bold text-white/70">Analysis Timeline</h2>
        </div>
        <span className="text-xs font-mono text-white/25">{fmt(new Date(result.analyzedAt))}</span>
      </div>

      <div className="relative">
        {/* Vertical rail */}
        <div className="absolute left-[88px] top-3 bottom-3 w-px bg-white/5" />

        <div className="space-y-0">
          {events.map((ev, idx) => {
            const time = new Date(base - ev.offsetMs);
            const shown = idx < visible;
            const Icon = ev.icon;

            return (
              <motion.div
                key={ev.label}
                initial={{ opacity: 0, x: -10 }}
                animate={shown ? { opacity: 1, x: 0 } : {}}
                transition={{ duration: 0.35 }}
                className="flex items-start gap-3 group"
              >
                {/* Timestamp */}
                <div className="w-20 pt-[13px] shrink-0 text-right">
                  <span className="text-[10px] font-mono text-white/25 group-hover:text-white/45 transition-colors leading-none">
                    {fmt(time)}
                  </span>
                </div>

                {/* Dot */}
                <div className="flex flex-col items-center pt-3 shrink-0">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={shown ? { scale: 1 } : {}}
                    transition={{ type: "spring", stiffness: 280, delay: 0.1 }}
                    className={`w-3 h-3 rounded-full ${ev.dotColor} ring-[3px] ring-[#080C14] z-10`}
                  />
                  {idx < events.length - 1 && (
                    <motion.div
                      initial={{ scaleY: 0 }}
                      animate={shown ? { scaleY: 1 } : {}}
                      transition={{ duration: 0.25, delay: 0.2 }}
                      style={{ originY: 0 }}
                      className="w-px flex-1 min-h-[36px] bg-white/6 mt-1"
                    />
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 pt-1.5 pb-7 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <Icon className={`w-3.5 h-3.5 ${ev.iconColor} shrink-0`} />
                    <span className="text-sm font-semibold text-white/75 leading-tight">{ev.label}</span>
                    {idx === events.length - 1 && (
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                        result.finalDecision === "INVEST"
                          ? "bg-emerald-500/20 text-emerald-400"
                          : "bg-red-500/20 text-red-400"
                      }`}>
                        {result.finalDecision}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-white/28 font-mono leading-relaxed break-all sm:break-normal">{ev.detail}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      <div className="mt-1 pt-4 border-t border-white/5 flex items-center justify-between">
        <span className="text-[11px] text-white/25">Total duration</span>
        <span className="text-[11px] font-mono text-violet-400 font-semibold">~62 seconds</span>
      </div>
    </div>
  );
}
