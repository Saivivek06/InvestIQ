"use client";
import { motion } from "framer-motion";
import { Info, Shield, Activity } from "lucide-react";

export function ContinuityBanner() {
  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="mx-4 sm:mx-6 mt-4"
    >
      <div className="continuity-banner rounded-2xl px-5 py-4">
        <div className="flex items-start gap-4">
          {/* Icon */}
          <div className="w-9 h-9 rounded-xl bg-blue-500/15 border border-blue-500/25 flex items-center justify-center shrink-0 mt-0.5">
            <Shield className="w-4.5 h-4.5 text-blue-400" />
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-3 mb-2">
              <span className="text-sm font-semibold text-blue-300">
                Intelligent Continuity Mode
              </span>
              {/* Status badge */}
              <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/25">
                <motion.div
                  animate={{ opacity: [1, 0.3, 1] }}
                  transition={{ repeat: Infinity, duration: 1.8 }}
                  className="w-1.5 h-1.5 rounded-full bg-emerald-400"
                />
                <span className="text-[10px] font-bold text-emerald-400 tracking-wide">
                  OPERATIONAL
                </span>
              </div>
            </div>

            <p className="text-xs text-blue-300/60 leading-relaxed mb-2">
              Live market services are temporarily unavailable. The platform has automatically switched to continuity mode to ensure uninterrupted analysis. Financial metrics and committee insights are generated using the system&apos;s internal analytical models while preserving the complete investment workflow.
            </p>

            <div className="flex items-center gap-1.5 text-[11px] text-blue-400/50">
              <Activity className="w-3 h-3 shrink-0" />
              <span>The multi-agent reasoning engine, investment committee debate, and decision framework remain fully operational.</span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
