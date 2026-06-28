import { NextRequest, NextResponse } from "next/server";
import { fetchFinancialData } from "@/lib/yahoo-finance";
import { fetchNews } from "@/lib/news-api";
import { runInvestmentCommittee } from "@/lib/investment-graph";
import { z } from "zod";

const RequestSchema = z.object({
  companyName: z.string().min(1).max(100),
});

export const maxDuration = 120;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = RequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request. Please provide a company name." },
        { status: 400 }
      );
    }

    const { companyName } = parsed.data;

    // Fetch financial data (always works — has mock fallback)
    const financialData = await fetchFinancialData(companyName);
    if (!financialData) {
      return NextResponse.json(
        { error: `Could not find data for "${companyName}". Try a ticker like AAPL, TSLA, or NVDA.` },
        { status: 404 }
      );
    }

    // Fetch news (always works — has mock fallback)
    const news = await fetchNews(companyName, financialData.symbol);

    // Run committee — NEVER throws, always returns something
    const result = await runInvestmentCommittee(
      financialData.companyName,
      financialData,
      news
    );

    return NextResponse.json(result);
  } catch (error) {
    console.error("Route error:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      { error: `Analysis failed: ${message}` },
      { status: 500 }
    );
  }
}
