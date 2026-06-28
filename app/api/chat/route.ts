import { NextRequest, NextResponse } from "next/server";
import { runFollowUpChat, explainLikeIm10 } from "@/lib/investment-graph";
import { z } from "zod";

const RequestSchema = z.object({
  question: z.string().min(1).max(1000),
  analysisResult: z.any(),
  chatHistory: z.array(z.object({ role: z.string(), content: z.string() })).default([]),
  eli5: z.boolean().default(false),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = RequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    }
    const { question, analysisResult, chatHistory, eli5 } = parsed.data;

    let answer: string;
    if (eli5) {
      answer = await explainLikeIm10(analysisResult);
    } else {
      answer = await runFollowUpChat(question, analysisResult, chatHistory);
    }

    return NextResponse.json({ answer });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: `Chat failed: ${message}` }, { status: 500 });
  }
}
