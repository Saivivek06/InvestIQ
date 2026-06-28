"use client";
import { motion } from "framer-motion";
import { AnalysisResult } from "@/types";
import {
  RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, Tooltip, Cell,
  PieChart, Pie, Legend,
} from "recharts";

const COLORS = { INVEST: "#10b981", PASS: "#ef4444", HOLD: "#f59e0b" };
const AGENT_COLORS = ["#8b5cf6", "#06b6d4", "#f97316", "#10b981"];

export function ChartsSection({ result }: { result: AnalysisResult }) {
  const fd = result.financialData;

  // Radar data - normalize metrics 0-100
  const radarData = [
    { metric: "Profitability", value: Math.min(100, (fd.profitMargin || 0) * 400) },
    { metric: "Growth", value: Math.min(100, (fd.revenueGrowth || 0) * 300) },
    { metric: "Valuation", value: fd.peRatio ? Math.max(0, 100 - fd.peRatio) : 50 },
    { metric: "Safety", value: fd.beta ? Math.max(0, 100 - (fd.beta - 1) * 50) : 60 },
    { metric: "Income", value: fd.dividendYield ? Math.min(100, fd.dividendYield * 1000) : 20 },
    { metric: "Earnings", value: fd.eps ? Math.min(100, fd.eps * 10) : 40 },
  ];

  // Agent confidence bar data
  const barData = result.agentAnalyses.map(a => ({
    name: a.agentName.split(" ")[0],
    confidence: a.confidence,
    recommendation: a.recommendation,
  }));

  // Votes pie data
  const { invest, pass, hold } = result.votes;
  const pieData = [
    { name: "INVEST", value: invest },
    { name: "PASS", value: pass },
    ...(hold > 0 ? [{ name: "HOLD", value: hold }] : []),
  ].filter(d => d.value > 0);

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload?.length) {
      return (
        <div className="glass rounded-lg p-3 border border-white/10 text-xs">
          <p className="text-white font-semibold">{payload[0]?.name || payload[0]?.payload?.name}</p>
          <p className="text-white/60">{payload[0]?.value}%</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div>
      <h2 className="text-lg font-bold mb-4 text-white/80">Analytics</h2>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

        {/* Radar */}
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 }}
          className="glass rounded-2xl p-5 border border-white/5">
          <h3 className="text-sm font-semibold text-white/60 mb-4">Financial Health Radar</h3>
          <ResponsiveContainer width="100%" height={220}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="rgba(255,255,255,0.05)" />
              <PolarAngleAxis dataKey="metric" tick={{ fill: "rgba(255,255,255,0.4)", fontSize: 11 }} />
              <Radar dataKey="value" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.15} strokeWidth={2} />
            </RadarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Bar chart */}
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }}
          className="glass rounded-2xl p-5 border border-white/5">
          <h3 className="text-sm font-semibold text-white/60 mb-4">Agent Confidence Scores</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={barData} barSize={32}>
              <XAxis dataKey="name" tick={{ fill: "rgba(255,255,255,0.4)", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
              <Bar dataKey="confidence" radius={[4, 4, 0, 0]}>
                {barData.map((entry, index) => (
                  <Cell key={index} fill={AGENT_COLORS[index % AGENT_COLORS.length]} fillOpacity={0.8} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Pie chart */}
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3 }}
          className="glass rounded-2xl p-5 border border-white/5">
          <h3 className="text-sm font-semibold text-white/60 mb-4">Committee Vote Distribution</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={80}
                dataKey="value" nameKey="name" paddingAngle={3}>
                {pieData.map((entry, index) => (
                  <Cell key={index} fill={COLORS[entry.name as keyof typeof COLORS] || "#6366f1"} fillOpacity={0.85} />
                ))}
              </Pie>
              <Tooltip formatter={(v: number) => [`${v} votes`]} contentStyle={{ background: "#0d1117", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, fontSize: 12 }} />
              <Legend iconType="circle" formatter={(v) => <span style={{ color: "rgba(255,255,255,0.5)", fontSize: 12 }}>{v}</span>} />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>
      </div>
    </div>
  );
}
