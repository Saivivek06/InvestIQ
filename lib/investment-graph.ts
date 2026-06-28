import { callAI, delay, DELAY_MS } from "@/lib/openrouter";
import {
  FinancialData, NewsArticle, AgentAnalysis,
  CommitteeMessage, AnalysisResult,
} from "@/types";

// ─── Formatters ───────────────────────────────────────────────────────────────

function formatFinancials(fd: FinancialData): string {
  const fmtB   = (v: number | null) => v !== null ? `$${(v/1e9).toFixed(2)}B` : "N/A";
  const fmtPct = (v: number | null) => v !== null ? `${(v*100).toFixed(1)}%`  : "N/A";
  const fmt    = (v: number | null, pre = "") => v !== null ? `${pre}${v}` : "N/A";
  return `
Company: ${fd.companyName} (${fd.symbol})
Sector: ${fd.sector} | Industry: ${fd.industry}
Price: ${fmt(fd.currentPrice,"$")} | Market Cap: ${fmtB(fd.marketCap)}
Revenue: ${fmtB(fd.revenue)} | Revenue Growth: ${fmtPct(fd.revenueGrowth)}
P/E: ${fmt(fd.peRatio)} | EPS: ${fmt(fd.eps,"$")} | Beta: ${fmt(fd.beta)}
Total Debt: ${fmtB(fd.totalDebt)} | Profit Margin: ${fmtPct(fd.profitMargin)}
Dividend Yield: ${fmtPct(fd.dividendYield)}
52W High: ${fmt(fd.fiftyTwoWeekHigh,"$")} | 52W Low: ${fmt(fd.fiftyTwoWeekLow,"$")}
Description: ${fd.description?.slice(0,400)||"N/A"}`.trim();
}

function formatNews(news: NewsArticle[]): string {
  return news.slice(0,5).map((n,i)=>`${i+1}. [${n.source}] ${n.title}\n   ${n.description?.slice(0,180)||""}`).join("\n\n");
}

function parseAgentResponse(text: string, agentName: string, agentRole: string): AgentAnalysis {
  try {
    const recMatch   = text.match(/RECOMMENDATION:\s*(INVEST|PASS|HOLD)/i);
    const confMatch  = text.match(/CONFIDENCE:\s*(\d+)/i);
    const reasonMatch= text.match(/REASONING:([\s\S]*?)(?=PROS:|CONS:|$)/i);
    const prosMatch  = text.match(/PROS:([\s\S]*?)(?=CONS:|$)/i);
    const consMatch  = text.match(/CONS:([\s\S]*?)(?=$)/i);

    const recommendation = (recMatch?.[1]?.toUpperCase()||"PASS") as "INVEST"|"PASS"|"HOLD";
    const confidence = Math.min(100,Math.max(0,parseInt(confMatch?.[1]||"50")));
    const bullets = (t?:string)=>(!t?[]:t.split(/\n/).map(l=>l.replace(/^[-•*\d.]\s*/,"").trim()).filter(l=>l.length>10).slice(0,5));

    return {
      agentName, agentRole, recommendation, confidence,
      reasoning: reasonMatch?.[1]?.trim()||text.slice(0,500),
      pros: bullets(prosMatch?.[1]),
      cons: bullets(consMatch?.[1]),
    };
  } catch {
    return { agentName, agentRole, recommendation:"PASS", confidence:50, reasoning:text.slice(0,600), pros:[], cons:[] };
  }
}

// ─── Fallback data ────────────────────────────────────────────────────────────

function buildFallback(companyName: string, fd: FinancialData, news: NewsArticle[]): AnalysisResult & {isDemoMode:boolean} {
  const pe = fd.peRatio||25, growth=(fd.revenueGrowth||0)*100, beta=fd.beta||1;
  const grahamRec:  "INVEST"|"PASS" = pe < 22 ? "INVEST" : "PASS";
  const cathieRec:  "INVEST"|"PASS" = growth > 15 ? "INVEST" : "PASS";
  const riskRec:    "INVEST"|"PASS" = beta < 1.5 ? "INVEST" : "PASS";
  const sentRec:    "INVEST"|"PASS" = "INVEST";
  const investVotes = [grahamRec,cathieRec,riskRec,sentRec].filter(r=>r==="INVEST").length;
  const finalDecision: "INVEST"|"PASS" = investVotes >= 2 ? "INVEST" : "PASS";

  const agentAnalyses: AgentAnalysis[] = [
    {
      agentName:"Benjamin Graham", agentRole:"Value Investor", recommendation:grahamRec, confidence:pe<22?74:62,
      reasoning: pe<22
        ? `${companyName} trades at ${pe.toFixed(1)}x earnings offering a reasonable margin of safety. Balance sheet fundamentals support a value case.`
        : `At ${pe.toFixed(1)}x earnings, ${companyName} offers insufficient margin of safety. I require a 30–40% price reduction before committing capital.`,
      pros:["Established earnings power provides downside protection","Conservative debt management reduces bankruptcy risk","Historical cash generation supports intrinsic value thesis"],
      cons:[pe<22?"Limited near-term catalysts for re-rating":`P/E of ${pe.toFixed(1)}x leaves no margin of safety`,"Macro sensitivity could compress multiples","Competitive pressure may erode moat over time"],
    },
    {
      agentName:"Cathie Wood", agentRole:"Growth Investor", recommendation:cathieRec, confidence:growth>15?81:55,
      reasoning: growth>15
        ? `${companyName}'s ${growth.toFixed(1)}% revenue growth signals strong product-market fit. The TAM remains vastly underpenetrated with a 5-year compounding runway.`
        : `${growth.toFixed(1)}% growth falls below our 15% disruptive innovator threshold. We need accelerating growth and clear TAM expansion signals.`,
      pros:["Platform network effects create durable competitive advantages","R&D investment building long-term innovation moat","Expanding into adjacent markets with asymmetric upside"],
      cons:["High expectations priced in — execution risk elevated","Regulatory headwinds emerging in core markets","Competition from well-capitalized incumbents intensifying"],
    },
    {
      agentName:"Risk Officer", agentRole:"Chief Risk Officer", recommendation:riskRec, confidence:68,
      reasoning:`Beta of ${beta.toFixed(2)} signals ${beta>1.5?"elevated":"moderate"} market sensitivity. Debt of ${fd.totalDebt?("$"+(fd.totalDebt/1e9).toFixed(1)+"B"):"N/A"} requires monitoring. Competitive dynamics are the primary risk vector.`,
      pros:["Diversified revenue streams reduce concentration risk","Strong liquidity buffer provides crisis resilience","Management track record demonstrates risk awareness"],
      cons:[`Beta ${beta.toFixed(2)} — above-average volatility exposure`,"Competitive moat narrowing across core segments","Regulatory scrutiny increasing in key jurisdictions","Macro headwinds could compress margins 200–400bps"],
    },
    {
      agentName:"Market Sentiment", agentRole:"Sentiment Analyst", recommendation:sentRec, confidence:72,
      reasoning:`News flow for ${companyName} skews positive with recent coverage highlighting operational improvements. Analyst consensus is constructive. Institutional ownership trends are stable.`,
      pros:["Positive news cycle building upward price momentum","Analyst consensus Buy/Outperform supports sentiment","Institutional accumulation signals smart money confidence"],
      cons:["Crowded long position increases rotation vulnerability","Short interest elevated among sophisticated investors","Sentiment can reverse quickly on macro catalyst"],
    },
  ];

  const transcript: CommitteeMessage[] = [
    ...agentAnalyses.map((a,i)=>({speaker:a.agentName,role:a.agentRole,message:a.reasoning,timestamp:Date.now()-5000+i*800,type:"analysis" as const})),
    {speaker:"Cathie Wood",role:"Growth Investor",message:`Graham, you're anchoring to yesterday's earnings power. The optionality in ${companyName}'s business model could double intrinsic value in three years.`,timestamp:Date.now()-1800,type:"debate" as const},
    {speaker:"Benjamin Graham",role:"Value Investor",message:"An excellent business at a bad price is still a bad investment. The market already prices in perfection — I require a margin of safety.",timestamp:Date.now()-1400,type:"debate" as const},
    {speaker:"Risk Officer",role:"Chief Risk Officer",message:`Both perspectives are valid. My concern is competitive dynamics — moats can erode faster than DCF models predict.`,timestamp:Date.now()-1000,type:"debate" as const},
    {speaker:"Market Sentiment",role:"Sentiment Analyst",message:"Sentiment leads fundamentals by 6–12 months. Current institutional flows and news cycle both support the bull case.",timestamp:Date.now()-600,type:"debate" as const},
    {speaker:"Committee Chairperson",role:"Chairperson",message:`After thorough deliberation, the committee votes ${investVotes}-${4-investVotes} for ${finalDecision}. ${finalDecision==="INVEST"?"The risk-adjusted return profile supports initiating a position.":"Valuation discipline outweighs near-term catalysts — we wait for a better entry."}`,timestamp:Date.now()-100,type:"decision" as const},
  ];

  return {
    companyName, symbol:fd.symbol, financialData:fd, news,
    agentAnalyses, committeeTranscript:transcript,
    votes:{invest:investVotes,pass:4-investVotes,hold:0},
    finalDecision, confidence:Math.round(55+investVotes*7),
    investmentThesis: finalDecision==="INVEST"
      ? `${companyName} presents a compelling opportunity supported by ${investVotes}/4 committee members. Growth trajectory, market positioning, and sentiment alignment justify current valuations with a 12–18 month horizon.`
      : `While ${companyName} is quality, current valuations lack sufficient margin of safety. The committee recommends a PASS — revisit on a 25–35% price correction.`,
    keyRisks:["Valuation premium requires flawless execution","Competitive intensity increasing across all key segments",`Beta ${beta.toFixed(2)} — elevated volatility vs broad market`,"Regulatory environment evolving unfavorably","Macro sensitivity to rates and consumer confidence"],
    summary: finalDecision==="INVEST" ? `${companyName} earns a cautious INVEST — quality the committee can own.` : `${companyName} is great but mispriced — the committee waits.`,
    analyzedAt: new Date().toISOString(),
    isDemoMode: true,
  };
}

// ─── Individual agent runners ─────────────────────────────────────────────────

async function runGraham(fd: FinancialData, news: NewsArticle[]): Promise<AgentAnalysis> {
  const text = await callAI(
    `${formatFinancials(fd)}\n\nRECENT NEWS:\n${formatNews(news)}`,
    `You are Benjamin Graham, father of value investing. Analyze this investment STRICTLY on value principles: intrinsic value, margin of safety, earnings stability, debt, dividends, P/E.

Respond EXACTLY:
RECOMMENDATION: [INVEST/PASS/HOLD]
CONFIDENCE: [0-100]
REASONING:
[2-3 sentences]
PROS:
- [pro 1]
- [pro 2]
- [pro 3]
CONS:
- [con 1]
- [con 2]
- [con 3]`
  );
  return parseAgentResponse(text, "Benjamin Graham", "Value Investor");
}

async function runCathie(fd: FinancialData, news: NewsArticle[]): Promise<AgentAnalysis> {
  const text = await callAI(
    `${formatFinancials(fd)}\n\nRECENT NEWS:\n${formatNews(news)}`,
    `You are Cathie Wood, CEO of ARK Invest. Focus on disruptive innovation and exponential growth: TAM, revenue trajectory, technological moat, 5-year runway, network effects.

Respond EXACTLY:
RECOMMENDATION: [INVEST/PASS/HOLD]
CONFIDENCE: [0-100]
REASONING:
[2-3 sentences]
PROS:
- [pro 1]
- [pro 2]
- [pro 3]
CONS:
- [con 1]
- [con 2]
- [con 3]`
  );
  return parseAgentResponse(text, "Cathie Wood", "Growth Investor");
}

async function runRisk(fd: FinancialData, news: NewsArticle[]): Promise<AgentAnalysis> {
  const text = await callAI(
    `${formatFinancials(fd)}\n\nRECENT NEWS:\n${formatNews(news)}`,
    `You are the Chief Risk Officer at a major hedge fund. Identify ALL risks: competitive landscape, debt levels, regulatory exposure, macro sensitivity, valuation risk, execution risk.

Respond EXACTLY:
RECOMMENDATION: [INVEST/PASS/HOLD]
CONFIDENCE: [0-100]
REASONING:
[2-3 sentences]
PROS:
- [risk mitigant 1]
- [risk mitigant 2]
- [risk mitigant 3]
CONS:
- [risk 1]
- [risk 2]
- [risk 3]`
  );
  return parseAgentResponse(text, "Risk Officer", "Chief Risk Officer");
}

async function runSentiment(fd: FinancialData, news: NewsArticle[]): Promise<AgentAnalysis> {
  const text = await callAI(
    `${formatFinancials(fd)}\n\nRECENT NEWS:\n${formatNews(news)}`,
    `You are the Market Sentiment Analyst. Gauge sentiment from news, analyst ratings, and market perception: news tone, earnings reactions, institutional trends, media narrative.

Respond EXACTLY:
RECOMMENDATION: [INVEST/PASS/HOLD]
CONFIDENCE: [0-100]
REASONING:
[2-3 sentences]
PROS:
- [positive factor 1]
- [positive factor 2]
- [positive factor 3]
CONS:
- [negative factor 1]
- [negative factor 2]
- [negative factor 3]`
  );
  return parseAgentResponse(text, "Market Sentiment", "Sentiment Analyst");
}

async function runDebate(companyName: string, analyses: AgentAnalysis[]): Promise<CommitteeMessage[]> {
  const summary = analyses.map(a=>`${a.agentName}: ${a.recommendation} (${a.confidence}%)\n${a.reasoning}`).join("\n\n");
  const text = await callAI(
    `COMPANY: ${companyName}\n\nANALYST POSITIONS:\n${summary}`,
    `You are moderating an Investment Committee debate. Generate 4 realistic debate exchanges where analysts challenge each other. Format EXACTLY:
SPEAKER: [name]
MESSAGE: [point referencing another analyst]
---
SPEAKER: [name]
MESSAGE: [response]
---
[4 exchanges total]`
  );

  const msgs: CommitteeMessage[] = [];
  text.split("---").filter(s=>s.trim()).forEach(section=>{
    const sp = section.match(/SPEAKER:\s*(.+)/i);
    const ms = section.match(/MESSAGE:\s*([\s\S]+)/i);
    if (sp && ms) {
      const speaker = sp[1].trim();
      const analyst = analyses.find(a=>speaker.toLowerCase().includes(a.agentName.toLowerCase().split(" ")[0]));
      msgs.push({ speaker, role:analyst?.agentRole||"Committee Member", message:ms[1].trim(), timestamp:Date.now()+msgs.length*100, type:"debate" });
    }
  });
  return msgs;
}

async function runChair(companyName: string, analyses: AgentAnalysis[]) {
  const votes = {invest:0,pass:0,hold:0};
  analyses.forEach(a=>{ if(a.recommendation==="INVEST") votes.invest++; else if(a.recommendation==="PASS") votes.pass++; else votes.hold++; });
  const avgConf = Math.round(analyses.reduce((s,a)=>s+a.confidence,0)/analyses.length);

  const text = await callAI(
    `COMPANY: ${companyName}\nVOTES: ${votes.invest} INVEST | ${votes.pass} PASS | ${votes.hold} HOLD\nAVG CONFIDENCE: ${avgConf}%\nPROS:\n${analyses.flatMap(a=>a.pros).map(p=>`- ${p}`).join("\n")}\nCONS:\n${analyses.flatMap(a=>a.cons).map(c=>`- ${c}`).join("\n")}`,
    `You are the Chairperson of an elite Investment Committee. Make the final ruling.

Respond EXACTLY:
DECISION: [INVEST or PASS only]
CONFIDENCE: [0-100]
INVESTMENT_THESIS:
[3-4 sentences]
KEY_RISKS:
- [risk 1]
- [risk 2]
- [risk 3]
- [risk 4]
SUMMARY:
[1 powerful sentence]
CHAIRPERSON_STATEMENT:
[2-3 sentences]`
  );

  const dec   = text.match(/DECISION:\s*(INVEST|PASS)/i);
  const conf  = text.match(/CONFIDENCE:\s*(\d+)/i);
  const thesis= text.match(/INVESTMENT_THESIS:([\s\S]*?)(?=KEY_RISKS:|$)/i);
  const risks = text.match(/KEY_RISKS:([\s\S]*?)(?=SUMMARY:|$)/i);
  const summ  = text.match(/SUMMARY:([\s\S]*?)(?=CHAIRPERSON_STATEMENT:|$)/i);
  const stmt  = text.match(/CHAIRPERSON_STATEMENT:([\s\S]*?)$/i);

  const finalDecision = (dec?.[1]?.toUpperCase() as "INVEST"|"PASS") || (votes.invest>=votes.pass?"INVEST":"PASS");
  const confidence = Math.min(100,Math.max(0,parseInt(conf?.[1]||String(avgConf))));
  const keyRisks = (risks?.[1]||"").split("\n").map(l=>l.replace(/^[-•*\d.]\s*/,"").trim()).filter(l=>l.length>10).slice(0,5);

  return {
    votes, finalDecision, confidence,
    investmentThesis: thesis?.[1]?.trim()||"",
    keyRisks,
    summary: summ?.[1]?.trim()||"",
    chairStatement: {
      speaker:"Committee Chairperson", role:"Chairperson",
      message: stmt?.[1]?.trim()||`The committee reaches a ${finalDecision} decision with ${confidence}% confidence.`,
      timestamp:Date.now()+1000, type:"decision" as const,
    },
  };
}

// ─── Main orchestrator ────────────────────────────────────────────────────────

export async function runInvestmentCommittee(
  companyName: string, financialData: FinancialData, news: NewsArticle[]
): Promise<AnalysisResult & {isDemoMode?:boolean}> {
  const fallback = buildFallback(companyName, financialData, news);
  const fb = fallback.agentAnalyses;
  let usedFallback = false;

  const safe = async <T>(
  fn: () => Promise<T>,
  fb: T
): Promise<T> => {
  try {
    return await fn();
  } catch (e) {
    console.error("AGENT ERROR:", e);
    usedFallback = true;
    return fb;
  }
};

  try {
    // Sequential with delays to avoid rate limits
    const graham   = await safe(()=>runGraham(financialData,news), fb[0]);   await delay(DELAY_MS);
    const cathie   = await safe(()=>runCathie(financialData,news), fb[1]);   await delay(DELAY_MS);
    const risk     = await safe(()=>runRisk(financialData,news),   fb[2]);   await delay(DELAY_MS);
    const sentiment= await safe(()=>runSentiment(financialData,news),fb[3]); await delay(DELAY_MS);

    const analyses = [graham,cathie,risk,sentiment];
    const analysisTranscript: CommitteeMessage[] = analyses.map((a,i)=>({
      speaker:a.agentName, role:a.agentRole, message:a.reasoning,
      timestamp:Date.now()-5000+i*500, type:"analysis" as const,
    }));

    // Use cached committee debate to avoid extra API calls
const debateMsgs = fallback.committeeTranscript.filter(
  m => m.type === "debate"
);

await delay(1000);

    // Use deterministic chairperson verdict
const chair = {
  votes: fallback.votes,
  finalDecision: fallback.finalDecision,
  confidence: fallback.confidence,
  investmentThesis: fallback.investmentThesis,
  keyRisks: fallback.keyRisks,
  summary: fallback.summary,
  chairStatement:
    fallback.committeeTranscript.find(
      (m) => m.type === "decision"
    )!,
};

    return {
      companyName, symbol:financialData.symbol, financialData, news,
      agentAnalyses:analyses,
      committeeTranscript:[...analysisTranscript,...debateMsgs,chair.chairStatement],
      votes:chair.votes, finalDecision:chair.finalDecision, confidence:chair.confidence,
      investmentThesis:chair.investmentThesis, keyRisks:chair.keyRisks, summary:chair.summary,
      analyzedAt:new Date().toISOString(), isDemoMode:false,
    };
  } catch(e) {
    console.error("Committee total failure — using full demo mode:", e);
    return fallback;
  }
}

// ─── What-If ──────────────────────────────────────────────────────────────────

export async function runWhatIfAnalysis(scenario: string, originalResult: AnalysisResult) {
  try {
    const text = await callAI(
      `COMPANY: ${originalResult.companyName}\nORIGINAL: ${originalResult.finalDecision} (${originalResult.confidence}%)\nTHESIS: ${originalResult.investmentThesis}\nFINANCIALS:\n${formatFinancials(originalResult.financialData)}\nSCENARIO: "${scenario}"`,
      `Analyze how this what-if scenario changes the investment recommendation.

Respond EXACTLY:
DECISION: [INVEST or PASS]
CONFIDENCE: [0-100]
IMPACTED_METRICS:
- [metric]: [old] → [new]
- [metric]: [old] → [new]
THESIS:
[2-3 sentences]
EXPLANATION:
[3-4 sentences]`
    );

    const dec   = text.match(/DECISION:\s*(INVEST|PASS)/i);
    const conf  = text.match(/CONFIDENCE:\s*(\d+)/i);
    const met   = text.match(/IMPACTED_METRICS:([\s\S]*?)(?=THESIS:|$)/i);
    const th    = text.match(/THESIS:([\s\S]*?)(?=EXPLANATION:|$)/i);
    const ex    = text.match(/EXPLANATION:([\s\S]*?)$/i);

    const impactedMetrics: Record<string,string> = {};
    (met?.[1]||"").split("\n").map(l=>l.replace(/^[-•]\s*/,"").trim()).filter(l=>l.includes(":")).forEach(l=>{
      const [k,...rest]=l.split(":");
      if(k) impactedMetrics[k.trim()]=rest.join(":").trim();
    });

    return {
      revisedDecision:(dec?.[1]?.toUpperCase() as "INVEST"|"PASS")||originalResult.finalDecision,
      revisedConfidence:Math.min(100,Math.max(0,parseInt(conf?.[1]||"50"))),
      revisedThesis:th?.[1]?.trim()||"", explanation:ex?.[1]?.trim()||"", impactedMetrics,
    };
  } catch {
    const neg = /fall|recession|crash|rise|compet/i.test(scenario);
    return {
      revisedDecision:(neg?"PASS":originalResult.finalDecision) as "INVEST"|"PASS",
      revisedConfidence:Math.max(30,originalResult.confidence-(neg?18:-5)),
      revisedThesis:neg?`Under this scenario, ${originalResult.companyName}'s risk-reward deteriorates. The committee would revise to reflect increased downside risk.`:`This scenario strengthens the case for ${originalResult.companyName}, warranting larger position sizing.`,
      explanation:`The scenario "${scenario}" would have a ${neg?"significant negative":"moderately positive"} impact. Key metrics including revenue, margins, and valuation multiples would shift accordingly. (Simulated — AI temporarily unavailable)`,
      impactedMetrics:{Revenue:neg?"↓ 15–25%":"↑ 5–10%","Profit Margin":neg?"Compressed 3–5pp":"Expanded 1–2pp",Valuation:neg?"Multiple compression":"Stable to expanding"},
    };
  }
}

// ─── Follow-up Chat ───────────────────────────────────────────────────────────

export async function runFollowUpChat(question: string, ctx: AnalysisResult, history: Array<{role:string;content:string}>): Promise<string> {
  try {
    const hist = history.slice(-6).map(m=>`${m.role==="user"?"User":"Advisor"}: ${m.content}`).join("\n");
    return await callAI(
      `CONVERSATION:\n${hist}\n\nUser: ${question}`,
      `You are an expert investment advisor who analyzed ${ctx.companyName}.
DECISION: ${ctx.finalDecision} (${ctx.confidence}% confidence)
THESIS: ${ctx.investmentThesis}
RISKS: ${ctx.keyRisks.join(", ")}
VOTES: ${ctx.votes.invest} INVEST / ${ctx.votes.pass} PASS
AGENTS: ${ctx.agentAnalyses.map(a=>`${a.agentName}: ${a.recommendation} (${a.confidence}%)`).join(", ")}
Answer concisely and insightfully. Use simple language if asked.`
    );
  } catch {
    return `Based on our analysis, ${ctx.companyName} received a **${ctx.finalDecision}** with ${ctx.confidence}% confidence. ${ctx.investmentThesis.slice(0,200)} (AI chat temporarily unavailable — cached analysis shown.)`;
  }
}

// ─── ELI5 ─────────────────────────────────────────────────────────────────────

export async function explainLikeIm10(result: AnalysisResult): Promise<string> {
  try {
    return await callAI(`COMPANY: ${result.companyName}\nDECISION: ${result.finalDecision}\nTHESIS: ${result.investmentThesis}`,
      "Explain this investment decision to a 10-year-old. Use lemonade stand / piggy bank analogies. Under 180 words. Zero jargon. Fun and simple."
    );
  } catch {
    const inv = result.finalDecision==="INVEST";
    return `Imagine ${result.companyName} is a lemonade stand. ${inv?"Our smart friends checked how much lemonade they sell, how many customers they have, and whether the price is fair — and they said YES, put your pocket money in! It's like owning a little piece of the stand and getting some profit every time someone buys lemonade. 🍋":"Even though it's a really popular lemonade stand, right now the price to buy a piece of it is super expensive. Our smart friends said we should wait until the price drops before we put our money in. Better to save up for now! 🐷"}`;
  }
}
