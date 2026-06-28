import OpenAI from "openai";

// ─── OpenRouter client ────────────────────────────────────────────────────────
// Uses the OpenAI SDK pointed at OpenRouter's base URL.
// Model priority: claude-3.5-sonnet → gemini-2.5-flash → demo fallback

const PRIMARY_MODEL = "google/gemini-2.5-flash";
const FALLBACK_MODEL = "openai/gpt-4.1-mini";
const DELAY_MS        = 3000; // between sequential agent calls

export const delay = (ms: number) => new Promise(r => setTimeout(r, ms));

function getClient(): OpenAI {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) throw new Error("OPENROUTER_API_KEY is not set");
  return new OpenAI({
    baseURL: "https://openrouter.ai/api/v1",
    apiKey,
    defaultHeaders: {
      "HTTP-Referer": process.env.NEXT_PUBLIC_SITE_URL || "https://investiq.vercel.app",
      "X-Title": "InvestIQ AI Investment Committee",
    },
  });
}

export async function callAI(
  prompt: string,
  systemPrompt?: string
): Promise<string> {

  const client = getClient();

  const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [];

  if (systemPrompt)
    messages.push({
      role: "system",
      content: systemPrompt,
    });

  messages.push({
    role: "user",
    content: prompt,
  });

  try {
    console.log("Trying PRIMARY:", PRIMARY_MODEL);

    const res = await client.chat.completions.create({
      model: PRIMARY_MODEL,
      messages,
      max_tokens: 1200,
      temperature: 0.7,
    });

    console.log("PRIMARY SUCCESS");

    return res.choices[0]?.message?.content || "";
  } catch (primaryErr) {

    console.error(
      "PRIMARY FAILED:",
      JSON.stringify(primaryErr, null, 2)
    );

    try {

      console.log("Trying FALLBACK:", FALLBACK_MODEL);

      const res = await client.chat.completions.create({
        model: FALLBACK_MODEL,
        messages,
        max_tokens: 1200,
        temperature: 0.7,
      });

      console.log("FALLBACK SUCCESS");

      return res.choices[0]?.message?.content || "";

    } catch (fallbackErr) {

      console.error(
        "FALLBACK FAILED:",
        JSON.stringify(fallbackErr, null, 2)
      );

      throw fallbackErr;
    }
  }
}

export { DELAY_MS };
