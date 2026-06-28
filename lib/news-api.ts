import { NewsArticle } from "@/types";

export async function fetchNews(
  companyName: string,
  symbol?: string
): Promise<NewsArticle[]> {
  const apiKey = process.env.NEWS_API_KEY;

  if (!apiKey) {
    console.warn("NEWS_API_KEY not set, using mock news");
    return getMockNews(companyName);
  }

  try {
    const query = encodeURIComponent(`${companyName} ${symbol || ""} stock`);
    const url = `https://newsapi.org/v2/everything?q=${query}&sortBy=publishedAt&pageSize=10&language=en&apiKey=${apiKey}`;

    const res = await fetch(url);
    if (!res.ok) {
      console.error(`News API error: ${res.status}`);
      return getMockNews(companyName);
    }

    const data = await res.json();
    if (data.status !== "ok" || !data.articles?.length) {
      return getMockNews(companyName);
    }

    return data.articles
      .filter(
        (a: Record<string, string>) =>
          a.title && a.description && a.title !== "[Removed]"
      )
      .slice(0, 8)
      .map(
        (article: Record<string, string>): NewsArticle => ({
          title: article.title,
          description: article.description,
          url: article.url,
          publishedAt: article.publishedAt,
          source: article.source?.name || "Unknown",
          sentiment: undefined, // Will be determined by AI
        })
      );
  } catch (error) {
    console.error("Error fetching news:", error);
    return getMockNews(companyName);
  }
}

function getMockNews(companyName: string): NewsArticle[] {
  const now = new Date();
  const dayAgo = new Date(now.getTime() - 86400000);
  const twoDaysAgo = new Date(now.getTime() - 172800000);

  return [
    {
      title: `${companyName} Reports Strong Quarterly Earnings, Beats Estimates`,
      description: `${companyName} reported quarterly earnings that exceeded analyst expectations, driven by strong demand across its core business segments and continued operational improvements.`,
      url: "#",
      publishedAt: now.toISOString(),
      source: "Financial Times",
      sentiment: "positive",
    },
    {
      title: `Analysts Raise Price Target for ${companyName} After Positive Guidance`,
      description: `Several Wall Street analysts upgraded their price targets for ${companyName} following the company's optimistic forward guidance and improving market share metrics.`,
      url: "#",
      publishedAt: dayAgo.toISOString(),
      source: "Bloomberg",
      sentiment: "positive",
    },
    {
      title: `${companyName} Faces Regulatory Scrutiny in Key Markets`,
      description: `Regulators are examining ${companyName}'s business practices in several major markets, which could impact the company's growth strategy and operational costs going forward.`,
      url: "#",
      publishedAt: dayAgo.toISOString(),
      source: "Reuters",
      sentiment: "negative",
    },
    {
      title: `${companyName} Announces Strategic Partnership to Expand Market Reach`,
      description: `${companyName} has announced a strategic partnership that is expected to open new revenue streams and strengthen its competitive position in the global market.`,
      url: "#",
      publishedAt: twoDaysAgo.toISOString(),
      source: "Wall Street Journal",
      sentiment: "positive",
    },
    {
      title: `Competition Intensifies in ${companyName}'s Core Market`,
      description: `New entrants and established players are increasing competitive pressure in ${companyName}'s primary market, potentially impacting pricing power and market share.`,
      url: "#",
      publishedAt: twoDaysAgo.toISOString(),
      source: "CNBC",
      sentiment: "negative",
    },
  ];
}
