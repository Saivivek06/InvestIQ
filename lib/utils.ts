import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(value: number | null, compact = true): string {
  if (value === null || value === undefined) return "N/A";
  if (compact) {
    if (Math.abs(value) >= 1e12) return `$${(value / 1e12).toFixed(2)}T`;
    if (Math.abs(value) >= 1e9) return `$${(value / 1e9).toFixed(2)}B`;
    if (Math.abs(value) >= 1e6) return `$${(value / 1e6).toFixed(2)}M`;
    if (Math.abs(value) >= 1e3) return `$${(value / 1e3).toFixed(2)}K`;
  }
  return `$${value.toLocaleString()}`;
}

export function formatPercent(value: number | null): string {
  if (value === null || value === undefined) return "N/A";
  return `${(value * 100).toFixed(2)}%`;
}

export function formatNumber(value: number | null): string {
  if (value === null || value === undefined) return "N/A";
  return value.toLocaleString();
}

export function getConfidenceColor(confidence: number): string {
  if (confidence >= 75) return "text-emerald-400";
  if (confidence >= 50) return "text-amber-400";
  return "text-red-400";
}

export function getDecisionColor(decision: string): string {
  if (decision === "INVEST") return "text-emerald-400";
  if (decision === "PASS") return "text-red-400";
  return "text-amber-400";
}

export function getDecisionBg(decision: string): string {
  if (decision === "INVEST") return "bg-emerald-500/10 border-emerald-500/30";
  if (decision === "PASS") return "bg-red-500/10 border-red-500/30";
  return "bg-amber-500/10 border-amber-500/30";
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str;
  return str.slice(0, length) + "...";
}
