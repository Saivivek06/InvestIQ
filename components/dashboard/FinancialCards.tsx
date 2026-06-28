"use client";
import { motion, useMotionValue, useTransform, animate } from "framer-motion";
import { useEffect, useRef } from "react";
import { FinancialData } from "@/types";
import { formatCurrency, formatPercent } from "@/lib/utils";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

// Animated number hook
function useAnimatedNumber(target: number | null, duration = 0.8) {
  const motionVal = useMotionValue(0);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (target === null) return;
    const ctrl = animate(motionVal, target, {
      duration,
      ease: "easeOut",
      onUpdate: (v) => {
        if (ref.current) {
          // Format based on magnitude
          if (Math.abs(v) >= 1e12) ref.current.textContent = `$${(v / 1e12).toFixed(2)}T`;
          else if (Math.abs(v) >= 1e9) ref.current.textContent = `$${(v / 1e9).toFixed(2)}B`;
          else if (Math.abs(v) >= 1e6) ref.current.textContent = `$${(v / 1e6).toFixed(2)}M`;
          else ref.current.textContent = v.toFixed(2);
        }
      },
    });
    return ctrl.stop;
  }, [target]);

  return ref;
}

interface MetricCardProps {
  label: string;
  value: string;
  rawValue?: number | null;
  sub?: string;
  trend?: "up" | "down" | "neutral";
  trendValue?: string;
  accent?: string;
  gradient?: string;
  animate?: boolean;
}

function MetricCard({ label, value, sub, trend, trendValue, accent = "border-white/5", gradient }: MetricCardProps) {
  const TrendIcon = trend === "up" ? TrendingUp : trend === "down" ? TrendingDown : Minus;
  const trendColor = trend === "up" ? "text-emerald-400" : trend === "down" ? "text-red-400" : "text-white/30";

  return (
    <motion.div
      whileHover={{ y: -3, scale: 1.01 }}
      transition={{ duration: 0.2 }}
      className={`relative glass rounded-xl p-3.5 border ${accent} overflow-hidden group cursor-default`}
      style={{ boxShadow: "0 2px 12px rgba(0,0,0,0.25)" }}
    >
      {/* Gradient overlay on hover */}
      {gradient && (
        <div
          className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-400 pointer-events-none rounded-xl"
          style={{ background: gradient }}
        />
      )}

      <div className="relative z-10">
        <p className="text-[10px] font-medium text-white/35 mb-1.5 uppercase tracking-wider leading-none truncate">
          {label}
        </p>
        <p className="text-base sm:text-lg font-bold text-white leading-tight truncate mb-1">
          {value}
        </p>
        <div className="flex items-center justify-between gap-1">
          {sub && <p className="text-[10px] text-white/25 truncate">{sub}</p>}
          {trend && trendValue && (
            <div className={`flex items-center gap-0.5 ${trendColor} shrink-0`}>
              <TrendIcon className="w-2.5 h-2.5" />
              <span className="text-[10px] font-semibold">{trendValue}</span>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export function FinancialCards({ data: fd }: { data: FinancialData }) {
  const rev = fd.revenueGrowth || 0;
  const margin = fd.profitMargin || 0;
  const beta = fd.beta || 1;

  const metrics: MetricCardProps[] = [
    {
      label: "Market Cap",
      value: formatCurrency(fd.marketCap),
      sub: "Total market value",
      gradient: "radial-gradient(circle at 0% 0%, rgba(99,102,241,0.06), transparent 60%)",
      accent: "border-violet-500/10",
    },
    {
      label: "Revenue",
      value: formatCurrency(fd.revenue),
      sub: "Annual revenue",
      gradient: "radial-gradient(circle at 0% 0%, rgba(6,182,212,0.06), transparent 60%)",
      accent: "border-cyan-500/10",
    },
    {
      label: "Revenue Growth",
      value: formatPercent(fd.revenueGrowth),
      trend: rev > 0 ? "up" : rev < 0 ? "down" : "neutral",
      trendValue: `${Math.abs(rev * 100).toFixed(1)}%`,
      accent: rev > 0.1 ? "border-emerald-500/15" : rev < 0 ? "border-red-500/15" : "border-white/5",
      gradient: rev > 0 ? "radial-gradient(circle at 0% 0%, rgba(16,185,129,0.06), transparent 60%)" : "radial-gradient(circle at 0% 0%, rgba(239,68,68,0.06), transparent 60%)",
    },
    {
      label: "P/E Ratio",
      value: fd.peRatio?.toFixed(1) || "N/A",
      sub: "Price / Earnings",
      trend: (fd.peRatio || 0) < 25 ? "up" : "down",
      trendValue: (fd.peRatio || 0) < 25 ? "Value" : "Premium",
    },
    {
      label: "EPS",
      value: fd.eps ? `$${fd.eps.toFixed(2)}` : "N/A",
      sub: "Earnings per share",
      trend: (fd.eps || 0) > 0 ? "up" : "down",
    },
    {
      label: "Profit Margin",
      value: formatPercent(fd.profitMargin),
      trend: margin > 0.15 ? "up" : margin > 0.05 ? "neutral" : "down",
      trendValue: margin > 0.15 ? "Strong" : margin > 0.05 ? "Moderate" : "Thin",
      accent: margin > 0.15 ? "border-emerald-500/15" : "border-white/5",
    },
    {
      label: "Total Debt",
      value: formatCurrency(fd.totalDebt),
      sub: "Debt burden",
      trend: "neutral",
    },
    {
      label: "Beta",
      value: fd.beta?.toFixed(2) || "N/A",
      sub: "vs Market",
      trend: beta > 1.5 ? "down" : beta < 0.8 ? "up" : "neutral",
      trendValue: beta > 1.5 ? "High Vol" : beta < 0.8 ? "Low Vol" : "Normal",
      accent: beta > 1.5 ? "border-orange-500/15" : "border-white/5",
    },
    {
      label: "Dividend Yield",
      value: fd.dividendYield ? formatPercent(fd.dividendYield) : "None",
      sub: "Annual dividend",
      trend: fd.dividendYield ? "up" : "neutral",
    },
    {
      label: "Current Price",
      value: formatCurrency(fd.currentPrice, false),
      sub: "Latest close",
      accent: "border-violet-500/10",
    },
    {
      label: "52W High",
      value: formatCurrency(fd.fiftyTwoWeekHigh, false),
      trend: (fd.currentPrice || 0) >= (fd.fiftyTwoWeekHigh || 99999) * 0.95 ? "up" : "neutral",
      trendValue: fd.currentPrice && fd.fiftyTwoWeekHigh
        ? `${(((fd.currentPrice / fd.fiftyTwoWeekHigh) - 1) * 100).toFixed(0)}%`
        : undefined,
    },
    {
      label: "52W Low",
      value: formatCurrency(fd.fiftyTwoWeekLow, false),
      trend: "up",
      trendValue: fd.currentPrice && fd.fiftyTwoWeekLow
        ? `+${(((fd.currentPrice / fd.fiftyTwoWeekLow) - 1) * 100).toFixed(0)}%`
        : undefined,
    },
  ];

  return (
    <div>
      <div className="flex items-center gap-2 mb-3">
        <h2 className="text-sm font-bold text-white/60 uppercase tracking-wider">Financial Metrics</h2>
        <div className="flex-1 h-px bg-white/5" />
      </div>
      <div className="grid grid-cols-2 xs:grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-2.5">
        {metrics.map((m, i) => (
          <motion.div
            key={m.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04, duration: 0.35 }}
          >
            <MetricCard {...m} />
          </motion.div>
        ))}
      </div>
    </div>
  );
}
