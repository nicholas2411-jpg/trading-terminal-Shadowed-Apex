/**
 * Static Learn topics — no network, no auth. Used by /learn routes only.
 */

export type LearnBlock =
  | { type: "h2"; text: string }
  | { type: "p"; text: string }
  | { type: "ul"; items: string[] };

export type LearnTopic = {
  slug: string;
  title: string;
  description: string;
  blocks: LearnBlock[];
};

export const LEARN_TOPICS: LearnTopic[] = [
  {
    slug: "what-is-a-stock",
    title: "What is a stock?",
    description:
      "A simple look at what it means to own a share of a public company.",
    blocks: [
      {
        type: "p",
        text: "A stock (or share) represents partial ownership in a company. When you buy a stock, you own a small piece of that business—along with many other investors.",
      },
      {
        type: "h2",
        text: "Why companies issue stock",
      },
      {
        type: "p",
        text: "Companies sell shares to raise money for growth, research, hiring, and other goals. In return, investors hope the business becomes more valuable over time.",
      },
      {
        type: "h2",
        text: "What you might gain or lose",
      },
      {
        type: "ul",
        items: [
          "If the company does well, demand for its shares may rise and the price can go up—but there are no guarantees.",
          "If the company struggles, the share price can fall. You can lose part or all of the money you invested.",
          "Some companies pay dividends: cash payouts to shareholders, though not all stocks do.",
        ],
      },
      {
        type: "p",
        text: "This terminal shows educational content only; nothing here is investment advice.",
      },
    ],
  },
  {
    slug: "what-is-an-etf",
    title: "What is an ETF?",
    description:
      "Exchange-traded funds bundle many holdings into one ticker you can trade like a stock.",
    blocks: [
      {
        type: "p",
        text: "An ETF (exchange-traded fund) is a basket of investments—often stocks or bonds—wrapped into a single security that trades on an exchange, just like a stock.",
      },
      {
        type: "h2",
        text: "Common reasons people use ETFs",
      },
      {
        type: "ul",
        items: [
          "Diversification: one purchase can spread risk across many companies or sectors.",
          "Index tracking: many ETFs aim to follow an index (e.g. large US equities).",
          "Liquidity: you can usually buy and sell during market hours at market prices.",
        ],
      },
      {
        type: "h2",
        text: "Fees and tracking",
      },
      {
        type: "p",
        text: "ETFs charge an expense ratio (an annual fee taken from the fund). The fund’s returns may differ slightly from the index it tracks—called tracking difference.",
      },
    ],
  },
  {
    slug: "what-is-a-candlestick",
    title: "What is a candlestick?",
    description:
      "How charts show open, high, low, and close for a period of time.",
    blocks: [
      {
        type: "p",
        text: "A candlestick is a chart bar that summarizes price action for a chosen interval (e.g. one day or one hour). It shows where price opened, closed, and how high and low it went.",
      },
      {
        type: "h2",
        text: "Parts of a candle",
      },
      {
        type: "ul",
        items: [
          "Body: the range between open and close. Often green if close > open, red if close < open (colors vary by platform).",
          "Wicks (or shadows): thin lines showing the high and low reached during the period.",
        ],
      },
      {
        type: "h2",
        text: "How to read it casually",
      },
      {
        type: "p",
        text: "Long wicks can mean buyers and sellers pushed price far but settled closer to the body. A wide body can mean a strong move in one direction during that interval. Patterns are not predictions—context matters.",
      },
    ],
  },
  {
    slug: "what-is-market-cap",
    title: "What is market cap?",
    description:
      "Market capitalization measures the total value of a company’s outstanding shares.",
    blocks: [
      {
        type: "p",
        text: "Market cap (market capitalization) is roughly: share price × number of shares outstanding. It expresses how much the market values the company as a whole.",
      },
      {
        type: "h2",
        text: "Why people mention it",
      },
      {
        type: "ul",
        items: [
          "Size buckets: “large cap,” “mid cap,” and “small cap” are informal labels based on market cap ranges.",
          "Context: a $2 stock at a huge share count can be a large company; a $500 stock with few shares can be smaller.",
        ],
      },
      {
        type: "h2",
        text: "Limitations",
      },
      {
        type: "p",
        text: "Market cap reflects price, not debt, cash, or profitability. Two firms with the same market cap can have very different fundamentals.",
      },
    ],
  },
  {
    slug: "what-is-pe-ratio",
    title: "What is P/E ratio?",
    description:
      "Price-to-earnings is a common way to compare how expensive a stock looks relative to profit.",
    blocks: [
      {
        type: "p",
        text: "The price-to-earnings (P/E) ratio is usually: stock price ÷ earnings per share (EPS) over some period (often the last 12 months). It answers, roughly: how many dollars you pay per dollar of annual earnings?",
      },
      {
        type: "h2",
        text: "How people use it",
      },
      {
        type: "ul",
        items: [
          "Comparing similar companies in the same industry.",
          "Seeing if a stock trades richer or cheaper than its own history—still not a verdict on quality.",
        ],
      },
      {
        type: "h2",
        text: "Caveats",
      },
      {
        type: "ul",
        items: [
          "No earnings (or negative earnings) makes P/E meaningless or misleading.",
          "Growth firms often trade at higher P/Es; mature firms may trade lower. Context matters.",
        ],
      },
    ],
  },
  {
    slug: "what-moves-a-stock-price",
    title: "What moves a stock price?",
    description:
      "Supply, demand, news, and expectations—all in one beginner overview.",
    blocks: [
      {
        type: "p",
        text: "In the short term, a stock’s price moves when buyers and sellers disagree on value. More buyers than sellers at current prices tends to push price up; the opposite pushes it down.",
      },
      {
        type: "h2",
        text: "Common drivers",
      },
      {
        type: "ul",
        items: [
          "Company news: earnings, guidance, product launches, leadership changes, legal issues.",
          "Industry and economy: interest rates, regulation, commodity prices, recessions, recoveries.",
          "Sentiment and expectations: markets often react to what people think will happen, not only what already happened.",
        ],
      },
      {
        type: "h2",
        text: "Longer term",
      },
      {
        type: "p",
        text: "Over years, price tends to reflect whether a company grows profits and cash flow—but the path is rarely smooth, and past performance does not guarantee future results.",
      },
    ],
  },
  {
    slug: "what-is-an-index",
    title: "What is an index?",
    description:
      "Indices track slices of the market so you can measure performance at a glance.",
    blocks: [
      {
        type: "p",
        text: "A market index is a computed number representing a group of securities—like “large US stocks” or “technology names.” It helps compare how that slice of the market is doing over time.",
      },
      {
        type: "h2",
        text: "How indices differ",
      },
      {
        type: "ul",
        items: [
          "Constituents: which companies are included and how they are chosen.",
          "Weighting: equal weight vs market-cap weight changes how big movers affect the index.",
          "You cannot “buy an index” directly; you buy funds or products that aim to track it.",
        ],
      },
      {
        type: "h2",
        text: "Why it matters",
      },
      {
        type: "p",
        text: "Indices are benchmarks. Many portfolios compare their returns to an index to see if they kept pace with a broad market segment.",
      },
    ],
  },
  {
    slug: "what-is-volume",
    title: "What is volume?",
    description:
      "Trading volume counts how many shares (or contracts) changed hands in a period.",
    blocks: [
      {
        type: "p",
        text: "Volume is the number of shares traded during a session or bar on your chart. High volume means many participants traded; low volume means fewer.",
      },
      {
        type: "h2",
        text: "Why traders notice it",
      },
      {
        type: "ul",
        items: [
          "Liquidity: higher volume often means tighter spreads and easier fills for small orders (not always true for huge size).",
          "Confirmation: some look for rising volume alongside price moves; others treat it as one clue among many.",
        ],
      },
      {
        type: "h2",
        text: "Interpretation tips",
      },
      {
        type: "p",
        text: "Volume alone does not tell you direction—only activity. Compare to typical volume for that stock and time of day for better context.",
      },
    ],
  },
];

const bySlug = new Map(LEARN_TOPICS.map((t) => [t.slug, t]));

export function getAllLearnTopics(): LearnTopic[] {
  return LEARN_TOPICS;
}

export function getLearnTopicBySlug(slug: string): LearnTopic | undefined {
  return bySlug.get(slug);
}
