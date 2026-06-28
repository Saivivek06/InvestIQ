export interface FinancialData {
  symbol: string;
  companyName: string;
  sector: string;
  industry: string;
  marketCap: number | null;
  revenue: number | null;
  revenueGrowth: number | null;
  peRatio: number | null;
  eps: number | null;
  totalDebt: number | null;
  profitMargin: number | null;
  dividendYield: number | null;
  beta: number | null;
  currentPrice: number | null;
  fiftyTwoWeekHigh: number | null;
  fiftyTwoWeekLow: number | null;
  description: string;
  employees: number | null;
  website: string;
  country: string;
}

export interface NewsArticle {
  title: string;
  description: string;
  url: string;
  publishedAt: string;
  source: string;
  sentiment?: "positive" | "negative" | "neutral";
}

export interface AgentAnalysis {
  agentName: string;
  agentRole: string;
  recommendation: "INVEST" | "PASS" | "HOLD";
  confidence: number;
  reasoning: string;
  pros: string[];
  cons: string[];
  keyMetrics?: Record<string, string>;
}

export interface CommitteeMessage {
  speaker: string;
  role: string;
  message: string;
  timestamp: number;
  type: "analysis" | "debate" | "decision";
}

export interface AnalysisResult {
  companyName: string;
  symbol: string;
  financialData: FinancialData;
  news: NewsArticle[];
  agentAnalyses: AgentAnalysis[];
  committeeTranscript: CommitteeMessage[];
  votes: { invest: number; pass: number; hold: number };
  finalDecision: "INVEST" | "PASS";
  confidence: number;
  investmentThesis: string;
  keyRisks: string[];
  summary: string;
  analyzedAt: string;
  isDemoMode?: boolean;
}

export interface WhatIfScenario {
  scenario: string;
  impactedMetrics: Record<string, string>;
  revisedAnalyses: AgentAnalysis[];
  revisedDecision: "INVEST" | "PASS";
  revisedConfidence: number;
  revisedThesis: string;
  explanation: string;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  timestamp: number;
}

export interface AnalysisState {
  step: "idle" | "researching" | "financial" | "committee" | "decision" | "complete" | "error";
  message: string;
  progress: number;
}
