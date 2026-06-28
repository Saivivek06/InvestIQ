"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AnalysisResult } from "@/types";
import { Download, CheckCircle, Loader2 } from "lucide-react";

export function ExportButton({ result }: { result: AnalysisResult }) {
  const [state, setState] = useState<"idle" | "loading" | "done">("idle");

  async function handle() {
    if (state !== "idle") return;
    setState("loading");
    try {
      const { exportToPDF } = await import("@/lib/pdf-export");
      await exportToPDF(result);
      setState("done");
      setTimeout(() => setState("idle"), 3000);
    } catch (e) {
      console.error("PDF export failed:", e);
      setState("idle");
    }
  }

  return (
    <motion.button
      onClick={handle}
      whileHover={state === "idle" ? { scale: 1.02 } : {}}
      whileTap={state  === "idle" ? { scale: 0.97 } : {}}
      disabled={state !== "idle"}
      className={`relative flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all overflow-hidden border ${
        state === "done"
          ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-400"
          : state === "loading"
          ? "bg-violet-500/10 border-violet-500/20 text-violet-400 cursor-wait"
          : "glass border-white/10 text-white/60 hover:text-white hover:border-white/20"
      }`}
    >
      {/* Shimmer */}
      {state === "idle" && (
        <motion.div
          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/4 to-transparent"
          animate={{ x: ["-100%", "100%"] }}
          transition={{ repeat: Infinity, duration: 3, ease: "linear" }}
        />
      )}
      <AnimatePresence mode="wait">
        {state === "loading" && (
          <motion.div key="l" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          </motion.div>
        )}
        {state === "done" && (
          <motion.div key="d" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 300 }}>
            <CheckCircle className="w-3.5 h-3.5" />
          </motion.div>
        )}
        {state === "idle" && (
          <motion.div key="i" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <Download className="w-3.5 h-3.5" />
          </motion.div>
        )}
      </AnimatePresence>
      <span className="relative z-10 whitespace-nowrap">
        {state === "loading" ? "Building…" : state === "done" ? "Saved!" : "Export PDF"}
      </span>
    </motion.button>
  );
}
