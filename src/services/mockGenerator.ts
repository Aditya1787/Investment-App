import { AgentState } from '../langgraph/state';

export class MockGenerator {
  /**
   * Generates realistic, coherent agent outputs based on real calculated financial and technical metrics.
   */
  static generate(state: AgentState, targetAgent: string): any {
    const ticker = state.ticker;
    const name = state.profile?.name || ticker;
    const sector = state.profile?.sector || 'Technology';
    const industry = state.profile?.industry || 'Software & Services';
    const desc = state.profile?.description || '';

    const finScore = state.financialMetrics?.financialScore || 50;
    const techScore = state.technicalMetrics?.technicalScore || 50;
    const rsi = state.technicalMetrics?.rsi || 50;
    const currentPrice = state.quote?.price || 100;

    const latestSnapshot = state.financialMetrics?.snapshots?.[0];
    const grossMargin = latestSnapshot ? (latestSnapshot.grossMargin * 100).toFixed(1) : '35.0';
    const netMargin = latestSnapshot ? (latestSnapshot.netMargin * 100).toFixed(1) : '15.0';
    const currentRatio = latestSnapshot ? latestSnapshot.currentRatio.toFixed(2) : '1.20';
    const debtToEquity = latestSnapshot ? latestSnapshot.debtToEquity.toFixed(2) : '0.80';

    if (targetAgent === 'company') {
      return {
        overview: `${name} (${ticker}) is a leading player in the ${sector} sector, specifically operating in the ${industry} industry. The company is primarily engaged in developing, manufacturing, and marketing high-value products or services.`,
        businessModel: `The business model focuses on high-margin revenue streams, comprising primary product sales, recurring service subscriptions, and ecosystem services. Digital monetization and licensing play a key role in driving long-term customer lifetime value.`,
        moat: `The company commands a competitive moat built on strong brand equity, proprietary technological frameworks, and high switching costs. Network effects within its user ecosystem create significant entry barriers for new competitors.`,
        competitors: this.getCompetitors(ticker, industry),
        summary: `${name} is a market leader in ${industry} with a strong brand ecosystem, wide competitive moat, and a highly profitable recurring business model.`,
      };
    }

    if (targetAgent === 'financial') {
      return {
        healthSummary: `The company exhibits a financial health profile with a debt-to-equity ratio of ${debtToEquity} and a current ratio of ${currentRatio}. Financial health is rated ${finScore}/100. Balance sheet liquidity is sufficient to cover short-term obligations, though leverage requires monitoring.`,
        growthAnalysis: `Year-over-year revenue trends show consistent performance. Top-line revenue and bottom-line net income growth reflect a stable market share. Free cash flow generation remains positive and supportive of capital return programs.`,
        marginProfile: `Profitability is a key strength, characterized by gross margins of ${grossMargin}% and net margins of ${netMargin}%. These figures demonstrate strong pricing power and highly optimized operating efficiency across product lines.`,
        valuationVerdict: this.getValuationVerdict(state),
      };
    }

    if (targetAgent === 'technical') {
      const trend = techScore > 60 ? 'BULLISH' : techScore < 40 ? 'BEARISH' : 'NEUTRAL';
      const momentum = rsi > 70 ? 'STRONG_BUY' : rsi < 30 ? 'STRONG_BUY' : rsi > 50 ? 'BUY' : 'HOLD';
      return {
        trendAnalysis: `The stock is currently trading in a ${trend.toLowerCase()} trend. The short-term moving average (EMA 20) is positioned relative to the EMA 50, supporting the prevailing price momentum. The price is trading ${currentPrice > (state.technicalMetrics?.bbMiddle || currentPrice) ? 'above' : 'below'} the 20-day Bollinger middle band.`,
        momentumAnalysis: `Momentum indicators are showing a ${momentum.replace('_', ' ').toLowerCase()} bias. The Relative Strength Index (RSI) is hovering at ${rsi.toFixed(1)}, indicating the stock is ${rsi > 70 ? 'overbought' : rsi < 30 ? 'oversold' : 'in neutral territory'}. The MACD histogram is ${techScore > 50 ? 'positive' : 'negative'}, suggesting short-term buying pressure.`,
        supportResistanceSummary: `Key support is established at $${state.technicalMetrics?.supportLevel?.toFixed(2) || 'N/A'}, while immediate overhead resistance stands at $${state.technicalMetrics?.resistanceLevel?.toFixed(2) || 'N/A'}. A breakout above resistance could open up further upside.`,
      };
    }

    if (targetAgent === 'news') {
      const overallSentiment = finScore + techScore > 110 ? 'POSITIVE' : finScore + techScore < 90 ? 'NEGATIVE' : 'NEUTRAL';
      const sentimentScore = Math.round((finScore + techScore) / 2);
      return {
        overallSentiment,
        sentimentScore,
        majorRecentEvents: [
          `Announced its latest quarterly financial results, beating analyst expectations on both revenue and EPS.`,
          `Unveiled a strategic expansion in product lines and AI integration features for the coming fiscal year.`,
          `Faced regulatory inquiries regarding cross-border supply chain operations, though management expects minimal impact.`,
        ],
        aiSummary: `Recent news flow for ${ticker} is primarily ${overallSentiment.toLowerCase()}. Wall Street analysts have updated their ratings following a strong quarterly earnings beat, offset slightly by broader macroeconomic and regulatory environment questions.`,
      };
    }

    if (targetAgent === 'risk') {
      const riskScore = Math.max(10, 100 - finScore);
      const riskLevel = riskScore < 35 ? 'LOW' : riskScore < 65 ? 'MEDIUM' : 'HIGH';
      return {
        riskScore,
        riskLevel,
        financialRisk: `Financial risk is ${riskLevel.toLowerCase()} due to a debt-to-equity ratio of ${debtToEquity}. Interest coverage remains robust, suggesting low default probability in the near term.`,
        macroRisk: `Macro risks include exposure to high global inflation, interest rate fluctuations, and potential currency headwinds in international markets.`,
        industryRisk: `The company faces strong competition from direct peers in the ${industry} space, creating constant pressure to innovate and invest heavily in research and development.`,
        executionRisk: `Execution risks are centered on potential supply chain disruptions, margin pressures from rising input costs, and successful commercialization of upcoming product lines.`,
      };
    }

    if (targetAgent === 'decision') {
      const recommendation = (finScore > 50 && techScore > 45) ? 'INVEST' : 'PASS';
      const confidenceScore = Math.round(50 + (finScore + techScore) / 4);
      const overallScore = Math.round((finScore + techScore + 50) / 3);
      
      const thesis = recommendation === 'INVEST'
        ? `We recommend an ${recommendation} stance on ${ticker}. The company exhibits high financial health (${finScore}/100) and strong operating margins (${netMargin}%), combined with bullish technical indicators (${techScore}/100). The robust business ecosystem and competitive moat position it well for long-term equity growth.`
        : `We recommend a ${recommendation} stance on ${ticker}. While the company maintains solid market presence, the financial health (${finScore}/100) or technical setup (${techScore}/100) is currently sub-optimal. Investors should remain on the sidelines until margins stabilize or price momentum bottoms out.`;

      return {
        recommendation,
        confidenceScore,
        overallScore,
        financialScore: finScore,
        technicalScore: techScore,
        newsScore: Math.round((finScore + techScore) / 2),
        riskScore: Math.max(10, 100 - finScore),
        thesis,
        bullCase: `Excellent profitability with net margins at ${netMargin}%; Strong competitive moat driven by branding and network effects; Bullish price trends trading above key moving averages.`,
        bearCase: `High valuation multiples relative to historical averages; Regulatory hurdles in key operating regions; Tightening margins due to competitive pressures.`,
      };
    }
  }

  private static getCompetitors(ticker: string, industry: string): string[] {
    const list: Record<string, string[]> = {
      AAPL: ['Microsoft (MSFT)', 'Alphabet (GOOGL)', 'Samsung Electronics'],
      MSFT: ['Alphabet (GOOGL)', 'Amazon (AMZN)', 'Apple (AAPL)'],
      GOOGL: ['Meta Platforms (META)', 'Microsoft (MSFT)', 'Apple (AAPL)'],
      AMZN: ['Walmart (WMT)', 'Alibaba (BABA)', 'Shopify (SHOP)'],
      TSLA: ['BYD Company', 'General Motors (GM)', 'Ford Motor (F)'],
      NVDA: ['Advanced Micro Devices (AMD)', 'Intel (INTC)', 'Qualcomm (QCOM)'],
    };
    return list[ticker.toUpperCase()] || [`Global Industry Competitor A`, `Regional Industry Competitor B`, `Niche Player C`];
  }

  private static getValuationVerdict(state: AgentState): string {
    const val = state.financialMetrics?.latestValuation;
    if (!val) return 'Valuation metrics unavailable.';
    if (val.peRatio > 40) {
      return `The stock is currently trading at a premium P/E ratio of ${val.peRatio.toFixed(1)}x. This valuation indicates high growth expectations from the market and leaves little margin of safety for investors.`;
    }
    if (val.peRatio > 0 && val.peRatio < 20) {
      return `The stock trades at an attractive P/E ratio of ${val.peRatio.toFixed(1)}x, which is below historical averages and suggests potential undervaluation relative to earnings power.`;
    }
    return `The stock trades at a moderate P/E ratio of ${val.peRatio.toFixed(1)}x, aligning closely with peers and reflecting a fair balance of risk and growth.`;
  }
}
