import { AnalysisResult } from "@/types";
import { formatCurrency, formatPercent } from "@/lib/utils";

// Client-side only — called from browser
export async function exportToPDF(result: AnalysisResult): Promise<void> {
  const { default: jsPDF } = await import("jspdf");

  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

  const W = 210;
  const MARGIN = 18;
  const CONTENT_W = W - MARGIN * 2;
  let y = 0;

  // ─── Color palette ───────────────────────────────────────────
  const C = {
    bg: [8, 12, 20] as [number, number, number],
    surface: [15, 22, 36] as [number, number, number],
    card: [20, 30, 50] as [number, number, number],
    border: [40, 55, 80] as [number, number, number],
    violet: [99, 102, 241] as [number, number, number],
    cyan: [6, 182, 212] as [number, number, number],
    emerald: [16, 185, 129] as [number, number, number],
    red: [239, 68, 68] as [number, number, number],
    amber: [245, 158, 11] as [number, number, number],
    white: [255, 255, 255] as [number, number, number],
    muted: [120, 140, 170] as [number, number, number],
    dimmed: [70, 90, 120] as [number, number, number],
  };

  const isInvest = result.finalDecision === "INVEST";
  const decisionColor = isInvest ? C.emerald : C.red;

  // ─── Helpers ─────────────────────────────────────────────────
  const setFont = (size: number, style: "normal" | "bold" = "normal", color = C.white) => {
    doc.setFontSize(size);
    doc.setFont("helvetica", style);
    doc.setTextColor(...color);
  };

  const fillRect = (x: number, yy: number, w: number, h: number, color: [number,number,number], radius = 0) => {
    doc.setFillColor(...color);
    if (radius > 0) {
      doc.roundedRect(x, yy, w, h, radius, radius, "F");
    } else {
      doc.rect(x, yy, w, h, "F");
    }
  };

  const drawRect = (x: number, yy: number, w: number, h: number, color: [number,number,number], radius = 0) => {
    doc.setDrawColor(...color);
    doc.setLineWidth(0.3);
    if (radius > 0) {
      doc.roundedRect(x, yy, w, h, radius, radius, "S");
    } else {
      doc.rect(x, yy, w, h, "S");
    }
  };

  const text = (str: string, x: number, yy: number, opts?: { align?: "left" | "center" | "right"; maxWidth?: number }) => {
    doc.text(str, x, yy, opts as Parameters<typeof doc.text>[3]);
  };

  const newPage = () => {
    doc.addPage();
    // page bg
    fillRect(0, 0, W, 297, C.bg);
    // header strip
    fillRect(0, 0, W, 14, C.surface);
    setFont(7, "normal", C.dimmed);
    text(`InvestIQ · ${result.companyName} Investment Report`, MARGIN, 9);
    text(`${new Date(result.analyzedAt).toLocaleDateString()}`, W - MARGIN, 9, { align: "right" });
    y = 22;
  };

  const checkPage = (needed: number) => {
    if (y + needed > 278) newPage();
  };

  const sectionHeader = (title: string) => {
    checkPage(14);
    fillRect(MARGIN, y, CONTENT_W, 8, C.surface, 2);
    doc.setDrawColor(...C.border);
    doc.setLineWidth(0.3);
    doc.roundedRect(MARGIN, y, CONTENT_W, 8, 2, 2, "S");
    // violet accent bar
    fillRect(MARGIN, y, 2, 8, C.violet, 1);
    setFont(8, "bold", C.white);
    text(title.toUpperCase(), MARGIN + 6, y + 5.5);
    y += 13;
  };

  const metricCard = (label: string, value: string, x: number, yy: number, w: number, h: number, valueColor = C.white) => {
    fillRect(x, yy, w, h, C.card, 2);
    drawRect(x, yy, w, h, C.border, 2);
    setFont(6.5, "normal", C.muted);
    text(label, x + 3, yy + 5);
    setFont(9, "bold", valueColor);
    text(value, x + 3, yy + 11.5);
  };

  // ═══════════════════════════════════════════════════════════
  // PAGE 1 — COVER
  // ═══════════════════════════════════════════════════════════
  fillRect(0, 0, W, 297, C.bg);

  // Top gradient bar
  for (let i = 0; i < 60; i++) {
    const t = i / 60;
    const r = Math.round(C.violet[0] * (1 - t) + C.cyan[0] * t);
    const g = Math.round(C.violet[1] * (1 - t) + C.cyan[1] * t);
    const b = Math.round(C.violet[2] * (1 - t) + C.cyan[2] * t);
    doc.setFillColor(r, g, b);
    doc.rect(i * (W / 60), 0, W / 60 + 0.5, 3, "F");
  }

  // InvestIQ wordmark
  y = 28;
  setFont(9, "bold", C.muted);
  text("INVESTIQ", MARGIN, y);
  setFont(7, "normal", C.dimmed);
  text("AI Investment Committee", MARGIN, y + 6);

  // Company name hero
  y = 60;
  setFont(26, "bold", C.white);
  text(result.companyName, MARGIN, y);

  setFont(11, "normal", C.muted);
  text(`${result.symbol}  ·  ${result.financialData.sector}  ·  ${result.financialData.industry}`, MARGIN, y + 9);

  // Divider
  y += 18;
  doc.setDrawColor(...C.border);
  doc.setLineWidth(0.4);
  doc.line(MARGIN, y, W - MARGIN, y);

  // Decision block
  y += 14;
  const decBlock = { x: MARGIN, w: 78, h: 32 };
  fillRect(decBlock.x, y, decBlock.w, decBlock.h, isInvest ? [10, 40, 28] as [number,number,number] : [45, 12, 12] as [number,number,number], 3);
  drawRect(decBlock.x, y, decBlock.w, decBlock.h, decisionColor, 3);
  setFont(7, "normal", C.muted);
  text("COMMITTEE DECISION", MARGIN + 4, y + 7);
  setFont(20, "bold", decisionColor);
  text(result.finalDecision, MARGIN + 4, y + 22);

  // Confidence block
  const confBlock = { x: MARGIN + 82, w: 50, h: 32 };
  fillRect(confBlock.x, y, confBlock.w, confBlock.h, C.card, 3);
  drawRect(confBlock.x, y, confBlock.w, confBlock.h, C.border, 3);
  setFont(7, "normal", C.muted);
  text("CONFIDENCE", confBlock.x + 4, y + 7);
  setFont(18, "bold", C.violet);
  text(`${result.confidence}%`, confBlock.x + 4, y + 22);

  // Votes block
  const votesBlock = { x: MARGIN + 136, w: CONTENT_W - 136, h: 32 };
  fillRect(votesBlock.x, y, votesBlock.w, votesBlock.h, C.card, 3);
  drawRect(votesBlock.x, y, votesBlock.w, votesBlock.h, C.border, 3);
  setFont(7, "normal", C.muted);
  text("VOTES", votesBlock.x + 4, y + 7);
  setFont(8, "bold", C.emerald);
  text(`${result.votes.invest} INVEST`, votesBlock.x + 4, y + 14);
  setFont(8, "bold", C.red);
  text(`${result.votes.pass} PASS`, votesBlock.x + 4, y + 21);
  if (result.votes.hold) {
    setFont(7, "normal", C.amber);
    text(`${result.votes.hold} HOLD`, votesBlock.x + 4, y + 27);
  }

  y += 42;

  // Summary quote
  if (result.summary) {
    fillRect(MARGIN, y, CONTENT_W, 18, C.surface, 3);
    fillRect(MARGIN, y, 3, 18, C.violet, 1);
    setFont(8, "bold", C.white);
    doc.setFont("helvetica", "italic");
    const summaryLines = doc.splitTextToSize(`"${result.summary}"`, CONTENT_W - 12);
    summaryLines.slice(0, 2).forEach((line: string, i: number) => {
      text(line, MARGIN + 8, y + 7 + i * 5);
    });
    y += 26;
  }

  // Report meta
  y += 4;
  setFont(7, "normal", C.dimmed);
  const analysisDate = new Date(result.analyzedAt);
  text(`Report Generated: ${analysisDate.toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })} at ${analysisDate.toLocaleTimeString()}`, MARGIN, y);
  y += 6;
  text(`Powered by LangGraph · Google Gemini 2.0 Flash · Multi-Agent AI Committee`, MARGIN, y);

  // Disclaimer
  y = 265;
  fillRect(MARGIN, y, CONTENT_W, 14, C.surface, 2);
  setFont(6, "normal", C.dimmed);
  text("⚠  This report is AI-generated for educational and demonstration purposes only. It does not constitute financial advice.", MARGIN + 3, y + 5);
  text("   Always conduct independent research and consult a qualified financial advisor before making investment decisions.", MARGIN + 3, y + 10);

  // Page number
  setFont(6.5, "normal", C.dimmed);
  text("1", W / 2, 291, { align: "center" });

  // ═══════════════════════════════════════════════════════════
  // PAGE 2 — FINANCIAL DATA
  // ═══════════════════════════════════════════════════════════
  newPage();

  sectionHeader("Company Profile");
  if (result.financialData.description) {
    setFont(7.5, "normal", C.muted);
    const descLines = doc.splitTextToSize(result.financialData.description.slice(0, 600), CONTENT_W);
    descLines.slice(0, 5).forEach((line: string, i: number) => {
      checkPage(6);
      text(line, MARGIN, y);
      y += 5;
    });
    y += 4;
  }

  sectionHeader("Key Financial Metrics");

  const fd = result.financialData;
  const metrics = [
    ["Market Cap", formatCurrency(fd.marketCap)],
    ["Revenue", formatCurrency(fd.revenue)],
    ["Revenue Growth", formatPercent(fd.revenueGrowth)],
    ["P/E Ratio", fd.peRatio?.toFixed(1) || "N/A"],
    ["EPS", fd.eps ? `$${fd.eps.toFixed(2)}` : "N/A"],
    ["Profit Margin", formatPercent(fd.profitMargin)],
    ["Total Debt", formatCurrency(fd.totalDebt)],
    ["Beta", fd.beta?.toFixed(2) || "N/A"],
    ["Dividend Yield", fd.dividendYield ? formatPercent(fd.dividendYield) : "None"],
    ["Current Price", formatCurrency(fd.currentPrice, false)],
    ["52W High", formatCurrency(fd.fiftyTwoWeekHigh, false)],
    ["52W Low", formatCurrency(fd.fiftyTwoWeekLow, false)],
  ];

  const COLS = 3;
  const cardW = (CONTENT_W - (COLS - 1) * 3) / COLS;
  const cardH = 16;

  metrics.forEach(([label, value], i) => {
    const col = i % COLS;
    const row = Math.floor(i / COLS);
    if (col === 0) checkPage(cardH + 4);
    const cx = MARGIN + col * (cardW + 3);
    const cy = y + row * (cardH + 3);

    let vc = C.white as [number,number,number];
    if (label === "Revenue Growth") vc = (fd.revenueGrowth || 0) > 0 ? C.emerald : C.red;
    if (label === "Profit Margin") vc = (fd.profitMargin || 0) > 0.15 ? C.emerald : C.amber;
    if (label === "Beta") vc = (fd.beta || 1) > 1.5 ? C.amber : C.white;

    metricCard(label, value, cx, cy, cardW, cardH, vc);
  });
  y += Math.ceil(metrics.length / COLS) * (cardH + 3) + 6;

  // ═══════════════════════════════════════════════════════════
  // PAGE 3 — AGENT ANALYSES
  // ═══════════════════════════════════════════════════════════
  newPage();
  sectionHeader("Investment Committee Analysis");

  const AGENT_ICONS: Record<string, string> = {
    "Benjamin Graham": "📚",
    "Cathie Wood": "🚀",
    "Risk Officer": "🛡",
    "Market Sentiment": "📡",
  };

  result.agentAnalyses.forEach((agent) => {
    checkPage(55);
    const agentH = 50;
    fillRect(MARGIN, y, CONTENT_W, agentH, C.card, 3);
    drawRect(MARGIN, y, CONTENT_W, agentH, C.border, 3);

    const recColor = agent.recommendation === "INVEST" ? C.emerald : agent.recommendation === "PASS" ? C.red : C.amber;
    fillRect(MARGIN, y, 3, agentH, recColor, 1);

    // Agent name
    setFont(9, "bold", C.white);
    text(agent.agentName, MARGIN + 7, y + 8);
    setFont(6.5, "normal", C.muted);
    text(agent.agentRole, MARGIN + 7, y + 14);

    // Recommendation badge
    fillRect(W - MARGIN - 28, y + 4, 24, 9, recColor, 2);
    setFont(7, "bold", C.white);
    text(agent.recommendation, W - MARGIN - 16, y + 9.5, { align: "center" });

    // Confidence bar
    const confBarX = MARGIN + 7;
    const confBarY = y + 18;
    const confBarW = CONTENT_W - 60;
    fillRect(confBarX, confBarY, confBarW, 3, C.surface, 1);
    fillRect(confBarX, confBarY, confBarW * (agent.confidence / 100), 3, recColor, 1);
    setFont(6, "normal", C.muted);
    text(`${agent.confidence}% confidence`, confBarX + confBarW + 3, confBarY + 2.5);

    // Reasoning
    setFont(7, "normal", C.muted);
    const reasonLines = doc.splitTextToSize(agent.reasoning.slice(0, 300), CONTENT_W - 12);
    reasonLines.slice(0, 2).forEach((line: string, i: number) => {
      text(line, MARGIN + 7, y + 26 + i * 5);
    });

    // Pros/cons
    setFont(6.5, "bold", C.emerald);
    text("▸ " + (agent.pros[0] || ""), MARGIN + 7, y + 38);
    setFont(6.5, "bold", C.red);
    text("▸ " + (agent.cons[0] || ""), MARGIN + 7, y + 44);

    y += agentH + 5;
  });

  // ═══════════════════════════════════════════════════════════
  // PAGE 4 — COMMITTEE DEBATE
  // ═══════════════════════════════════════════════════════════
  newPage();
  sectionHeader("Committee Debate Transcript");

  const debateMessages = result.committeeTranscript
    .sort((a, b) => a.timestamp - b.timestamp)
    .slice(0, 12);

  debateMessages.forEach((msg) => {
    const msgLines = doc.splitTextToSize(msg.message.slice(0, 300), CONTENT_W - 16);
    const msgH = Math.max(18, msgLines.length * 4.5 + 12);
    checkPage(msgH + 4);

    const isChair = msg.speaker.includes("Chair");
    fillRect(MARGIN, y, CONTENT_W, msgH, isChair ? [20, 40, 30] as [number,number,number] : C.card, 3);
    drawRect(MARGIN, y, CONTENT_W, msgH, isChair ? C.emerald : C.border, 3);

    setFont(7.5, "bold", isChair ? C.emerald : C.white);
    text(msg.speaker, MARGIN + 6, y + 7);
    setFont(6, "normal", C.dimmed);
    text(msg.role, MARGIN + 6, y + 12);

    setFont(7, "normal", C.muted);
    msgLines.slice(0, 4).forEach((line: string, i: number) => {
      text(line, MARGIN + 6, y + 17 + i * 4.5);
    });

    y += msgH + 4;
  });

  // ═══════════════════════════════════════════════════════════
  // PAGE 5 — FINAL VERDICT
  // ═══════════════════════════════════════════════════════════
  newPage();
  sectionHeader("Final Verdict & Investment Thesis");

  // Big decision
  const verdictH = 40;
  fillRect(MARGIN, y, CONTENT_W, verdictH, isInvest ? [8, 35, 24] as [number,number,number] : [40, 10, 10] as [number,number,number], 4);
  drawRect(MARGIN, y, CONTENT_W, verdictH, decisionColor, 4);
  fillRect(MARGIN, y, 4, verdictH, decisionColor, 2);
  setFont(22, "bold", decisionColor);
  text(result.finalDecision, MARGIN + 10, y + 25);
  setFont(9, "normal", C.muted);
  text(`${result.confidence}% Committee Confidence  ·  ${result.votes.invest} INVEST  /  ${result.votes.pass} PASS`, MARGIN + 10, y + 35);
  y += verdictH + 8;

  // Investment thesis
  sectionHeader("Investment Thesis");
  setFont(7.5, "normal", C.muted);
  const thesisLines = doc.splitTextToSize(result.investmentThesis, CONTENT_W - 6);
  thesisLines.forEach((line: string, i: number) => {
    checkPage(6);
    text(line, MARGIN + 3, y);
    y += 5;
  });
  y += 6;

  // Key risks
  sectionHeader("Key Risks Identified");
  result.keyRisks.forEach((risk, i) => {
    checkPage(12);
    fillRect(MARGIN, y, CONTENT_W, 10, C.card, 2);
    drawRect(MARGIN, y, CONTENT_W, 10, C.border, 2);
    fillRect(MARGIN, y, 3, 10, C.amber, 1);
    setFont(7, "normal", C.muted);
    const riskLines = doc.splitTextToSize(`${i + 1}. ${risk}`, CONTENT_W - 12);
    text(riskLines[0] || "", MARGIN + 7, y + 6.5);
    y += 13;
  });

  y += 8;

  // Recent news
  if (result.news?.length) {
    sectionHeader("Recent News");
    result.news.slice(0, 4).forEach((article) => {
      checkPage(16);
      fillRect(MARGIN, y, CONTENT_W, 14, C.card, 2);
      drawRect(MARGIN, y, CONTENT_W, 14, C.border, 2);
      setFont(7, "bold", C.white);
      const titleLines = doc.splitTextToSize(article.title, CONTENT_W - 28);
      text(titleLines[0] || "", MARGIN + 4, y + 6);
      setFont(6, "normal", C.dimmed);
      text(`${article.source}  ·  ${new Date(article.publishedAt).toLocaleDateString()}`, MARGIN + 4, y + 11);
      // Sentiment badge
      const sentColor = article.sentiment === "positive" ? C.emerald : article.sentiment === "negative" ? C.red : C.muted;
      setFont(6, "bold", sentColor);
      text(article.sentiment?.toUpperCase() || "", W - MARGIN - 4, y + 9, { align: "right" });
      y += 17;
    });
  }

  // Final page footer
  y = 270;
  doc.setDrawColor(...C.border);
  doc.setLineWidth(0.3);
  doc.line(MARGIN, y, W - MARGIN, y);
  y += 6;
  setFont(6.5, "bold", C.violet);
  text("InvestIQ  ·  AI Investment Committee", MARGIN, y);
  setFont(6.5, "normal", C.dimmed);
  text(`Analysis completed ${new Date(result.analyzedAt).toLocaleString()}`, W - MARGIN, y, { align: "right" });
  y += 5;
  setFont(6, "normal", C.dimmed);
  text("⚠  AI-generated report for educational purposes only. Not financial advice.", MARGIN, y);

  // Add page numbers
  const pageCount = doc.getNumberOfPages();
  for (let p = 1; p <= pageCount; p++) {
    doc.setPage(p);
    setFont(6.5, "normal", C.dimmed);
    text(`${p} / ${pageCount}`, W / 2, 291, { align: "center" });
  }

  // ─── Save ─────────────────────────────────────────────────
  const filename = `${result.companyName.replace(/[^a-zA-Z0-9]/g, "_")}_Investment_Report.pdf`;
  doc.save(filename);
}
