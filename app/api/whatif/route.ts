import { NextRequest, NextResponse } from "next/server";
import { runWhatIfAnalysis } from "@/lib/investment-graph";
import { z } from "zod";

const RequestSchema = z.object({
  scenario: z.string().min(1).max(500),
  analysisResult: z.any(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = RequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    }
    const { scenario, analysisResult } = parsed.data;
    const result = await runWhatIfAnalysis(scenario, analysisResult);
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: `What-if failed: ${message}` }, { status: 500 });
  }
}
