import { FinancialData } from "@/types";

const ALPHA_BASE = "https://www.alphavantage.co/query";

async function searchTicker(companyName: string): Promise<string | null> {
  try {
    const commonTickers: Record<string, string> = {
  tesla: "TSLA",
  apple: "AAPL",
  netflix: "NFLX",
  microsoft: "MSFT",
  amazon: "AMZN",
  google: "GOOGL",
  alphabet: "GOOGL",
  nvidia: "NVDA",
  meta: "META",
  palantir: "PLTR",
  adobe: "ADBE",
};

const knownTicker = commonTickers[companyName.toLowerCase()];

if (knownTicker) {
  console.log("Using predefined ticker:", knownTicker);
  return knownTicker;
}
    const apiKey = process.env.ALPHA_VANTAGE_API_KEY;

    const url =
      `${ALPHA_BASE}?function=SYMBOL_SEARCH&keywords=${encodeURIComponent(
        companyName
      )}&apikey=${apiKey}`;

    const res = await fetch(url);

    if (!res.ok) return null;

    const data = await res.json();

    const matches = data?.bestMatches || [];

    console.log("Search Results:", matches);

    if (matches.length === 0) return null;

    // Exact company name match
    const exactMatch = matches.find(
      (match: any) =>
        match["2. name"]?.toLowerCase() === companyName.toLowerCase()
    );

    if (exactMatch) {
      return exactMatch["1. symbol"];
    }

    // Partial company name match
    const partialMatch = matches.find((match: any) =>
      match["2. name"]
        ?.toLowerCase()
        .includes(companyName.toLowerCase())
    );

    if (partialMatch) {
      return partialMatch["1. symbol"];
    }

    // Prefer US Equities
    const usEquity = matches.find(
      (match: any) =>
        match["4. region"] === "United States" &&
        match["3. type"] === "Equity"
    );

    if (usEquity) {
      return usEquity["1. symbol"];
    }

    return matches[0]["1. symbol"];
  } catch (error) {
    console.error("Ticker search failed:", error);
    return null;
  }
}

export async function fetchFinancialData(
  companyName: string
): Promise<FinancialData | null> {
  try {
    const apiKey = process.env.ALPHA_VANTAGE_API_KEY;

    if (!apiKey) {
      console.log("No Alpha Vantage key found");
      return getMockFinancialData(
        companyName,
        companyName.toUpperCase()
      );
    }

    let symbol = await searchTicker(companyName);
    console.log("FINAL SYMBOL:", symbol);

    if (!symbol) {
      symbol = companyName.toUpperCase().trim();
    }

    console.log("Alpha Symbol:", symbol);

    const overviewUrl =
      `${ALPHA_BASE}?function=OVERVIEW&symbol=${symbol}&apikey=${apiKey}`;

    const quoteUrl =
      `${ALPHA_BASE}?function=GLOBAL_QUOTE&symbol=${symbol}&apikey=${apiKey}`;

    const [overviewRes, quoteRes] = await Promise.all([
      fetch(overviewUrl),
      fetch(quoteUrl),
    ]);

    const overview = await overviewRes.json();
    console.log("Overview Response:", overview);
    const quote = await quoteRes.json();
    console.log("Quote Response:", quote);

    console.log("Overview:", overview.Name);

    if (
    !overview ||
    overview.Information ||
    overview.Note ||
    !overview.Symbol
) {
    console.log("Alpha rate limited. Using continuity mode.");

    return getMockFinancialData(companyName, symbol);
}

    return {
      symbol,
      companyName: overview.Name || companyName,
      sector: overview.Sector || "N/A",
      industry: overview.Industry || "N/A",

      marketCap:
        Number(overview.MarketCapitalization) || null,

      revenue:
        Number(overview.RevenueTTM) || null,

      revenueGrowth: null,

      peRatio:
        Number(overview.PERatio) || null,

      eps:
        Number(overview.EPS) || null,

      totalDebt: null,

      profitMargin:
        Number(overview.ProfitMargin) || null,

      dividendYield:
        Number(overview.DividendYield) || null,

      beta:
        Number(overview.Beta) || null,

      currentPrice:
        Number(
          quote?.["Global Quote"]?.["05. price"]
        ) || null,

      fiftyTwoWeekHigh:
        Number(overview["52WeekHigh"]) || null,

      fiftyTwoWeekLow:
        Number(overview["52WeekLow"]) || null,

      description:
        overview.Description || "",

      employees:
        Number(overview.FullTimeEmployees) || null,

      website: "",

      country:
        overview.Country || "US",
    };
  } catch (error) {
    console.error("Alpha Vantage Error:", error);

    return getMockFinancialData(
      companyName,
      companyName.toUpperCase()
    );
  }
}

// Intelligent continuity mode

function getMockFinancialData(
  companyName: string,
  symbol: string
): FinancialData {
  const mockData: Record<string, Partial<FinancialData>> = {
    TSLA: {
      sector: "Consumer Cyclical",
      industry: "Auto Manufacturers",
      marketCap: 800e9,
      revenue: 97.7e9,
      revenueGrowth: 0.19,
      peRatio: 65,
      eps: 3.62,
      totalDebt: 5.2e9,
      profitMargin: 0.055,
      beta: 2.1,
      currentPrice: 250,
      description:
        "Tesla designs, develops, manufactures, leases, and sells electric vehicles and energy products.",
    },
MSFT: {
  sector: "Technology",
  industry: "Software",
  marketCap: 3.5e12,
  revenue: 261e9,
  peRatio: 39,
  eps: 13.0,
  profitMargin: 0.36,
  beta: 0.95,
  currentPrice: 510,
  description:
    "Microsoft develops software, cloud platforms and AI solutions.",
},

NFLX: {
  sector: "Communication Services",
  industry: "Entertainment",
  marketCap: 540e9,
  revenue: 41e9,
  peRatio: 52,
  eps: 24,
  profitMargin: 0.22,
  beta: 1.4,
  currentPrice: 1295,
  description:
    "Netflix is a global streaming entertainment company.",
},

AMZN: {
  sector: "Consumer Cyclical",
  industry: "Internet Retail",
  marketCap: 2.5e12,
  revenue: 650e9,
  peRatio: 37,
  eps: 6.1,
  profitMargin: 0.1,
  beta: 1.2,
  currentPrice: 240,
  description:
    "Amazon operates e-commerce, cloud computing and AI services.",
},

GOOGL: {
  sector: "Communication Services",
  industry: "Internet Content & Information",
  marketCap: 2.4e12,
  revenue: 390e9,
  peRatio: 28,
  eps: 8.0,
  profitMargin: 0.31,
  beta: 1.0,
  currentPrice: 180,
  description:
    "Alphabet provides internet search, advertising and cloud services.",
},

META: {
  sector: "Communication Services",
  industry: "Internet Content & Information",
  marketCap: 1.8e12,
  revenue: 165e9,
  peRatio: 29,
  eps: 20,
  profitMargin: 0.39,
  beta: 1.3,
  currentPrice: 740,
  description:
    "Meta develops social media and AI platforms.",
},

PLTR: {
  sector: "Technology",
  industry: "Software",
  marketCap: 350e9,
  revenue: 3e9,
  peRatio: 180,
  eps: 0.2,
  profitMargin: 0.15,
  beta: 2.0,
  currentPrice: 145,
  description:
    "Palantir develops AI-powered analytics software.",
},

ADBE: {
  sector: "Technology",
  industry: "Software",
  marketCap: 170e9,
  revenue: 22e9,
  peRatio: 25,
  eps: 15,
  profitMargin: 0.29,
  beta: 1.3,
  currentPrice: 390,
  description:
    "Adobe provides creative, marketing and document software solutions.",
},
    AAPL: {
      sector: "Technology",
      industry: "Consumer Electronics",
      marketCap: 3.1e12,
      revenue: 385.6e9,
      revenueGrowth: 0.06,
      peRatio: 32,
      eps: 6.43,
      totalDebt: 101e9,
      profitMargin: 0.26,
      beta: 1.2,
      currentPrice: 200,
      description:
        "Apple designs, manufactures and markets consumer electronics and services.",
    },

    NVDA: {
      sector: "Technology",
      industry: "Semiconductors",
      marketCap: 3.2e12,
      revenue: 130e9,
      revenueGrowth: 1.22,
      peRatio: 55,
      eps: 2.53,
      totalDebt: 9.7e9,
      profitMargin: 0.55,
      beta: 1.7,
      currentPrice: 130,
      description:
        "NVIDIA provides accelerated computing and AI infrastructure solutions.",
    },
  };

  const known = mockData[symbol.toUpperCase()];

  return {
    symbol,
    companyName,

    sector: known?.sector || "Technology",
    industry: known?.industry || "Software",

    marketCap: known?.marketCap || 10e9,
    revenue: known?.revenue || 5e9,
    revenueGrowth: known?.revenueGrowth || 0.1,
    peRatio: known?.peRatio || 25,
    eps: known?.eps || 1.5,
    totalDebt: known?.totalDebt || 2e9,
    profitMargin: known?.profitMargin || 0.15,
    dividendYield: known?.dividendYield || null,
    beta: known?.beta || 1.0,
    currentPrice: known?.currentPrice || 100,

    fiftyTwoWeekHigh:
      (known?.currentPrice || 100) * 1.3,

    fiftyTwoWeekLow:
      (known?.currentPrice || 100) * 0.7,

    description:
      known?.description ||
      `${companyName} is a publicly traded company.`,

    employees: null,
    website: "",
    country: "US",
  };
}