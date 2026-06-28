"use client";
import { motion } from "framer-motion";
import { AnalysisResult } from "@/types";
import { formatCurrency, formatPercent } from "@/lib/utils";
import { Globe, Users, Building2, TrendingUp, TrendingDown } from "lucide-react";

export function CompanySummary({ result }: { result: AnalysisResult }) {
  const { financialData: fd, symbol, companyName, analyzedAt } = result;
  const priceChange =
    fd.currentPrice && fd.fiftyTwoWeekLow
      ? ((fd.currentPrice - fd.fiftyTwoWeekLow) / fd.fiftyTwoWeekLow) * 100
      : null;

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
      className="glass rounded-2xl p-5 sm:p-6 border border-white/5">
      <div className="flex flex-col sm:flex-row sm:items-start gap-4">
        {/* Left */}
        <div className="flex items-start gap-4 flex-1 min-w-0">
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-gradient-to-br from-violet-600 to-cyan-600 flex items-center justify-center shrink-0 text-white font-black text-base sm:text-lg">
            {symbol.slice(0, 2)}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-black leading-tight">{companyName}</h1>
              <span className="px-1.5 py-0.5 rounded bg-white/10 text-[11px] font-mono text-white/50 shrink-0">{symbol}</span>
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1.5 text-xs text-white/35">
              {fd.sector   && <span className="flex items-center gap-1"><Building2 className="w-3 h-3" />{fd.sector}</span>}
              {fd.industry && <span className="hidden sm:inline">{fd.industry}</span>}
              {fd.country  && <span className="flex items-center gap-1"><Globe className="w-3 h-3" />{fd.country}</span>}
              {fd.employees && <span className="flex items-center gap-1"><Users className="w-3 h-3" />{fd.employees.toLocaleString()}</span>}
            </div>
          </div>
        </div>

        {/* Right — price */}
        <div className="sm:text-right shrink-0">
          <div className="text-2xl sm:text-3xl font-black">{formatCurrency(fd.currentPrice, false)}</div>
          {priceChange !== null && (
            <div className={`flex items-center sm:justify-end gap-1 text-xs mt-0.5 ${priceChange >= 0 ? "text-emerald-400" : "text-red-400"}`}>
              {priceChange >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
              {priceChange.toFixed(1)}% from 52W Low
            </div>
          )}
          <div className="text-[10px] text-white/25 mt-1">
            {new Date(analyzedAt).toLocaleTimeString()}
          </div>
        </div>
      </div>

      {fd.description && (
        <p className="mt-4 pt-4 border-t border-white/5 text-[13px] text-white/35 leading-relaxed line-clamp-3">
          {fd.description}
        </p>
      )}
    </motion.div>
  );
}
