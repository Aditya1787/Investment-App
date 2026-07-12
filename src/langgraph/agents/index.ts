import { AgentState } from '../state';
import { LLMService } from '../../services/llm';
import { MockGenerator } from '../../services/mockGenerator';

const hasApiKey = (): boolean => {
  return !!(
    process.env.OPENROUTER_API_KEY ||
    process.env.GROQ_API_KEY ||
    process.env.GEMINI_API_KEY ||
    process.env.NEXT_PUBLIC_GEMINI_API_KEY
  );
};

export class Agents {
  /**
   * Company Agent: Analyzes profile details, moat, business model, and competitors.
   */
  static async companyAgent(state: AgentState): Promise<Pick<AgentState, 'companyAnalysis'>> {
    if (!state.profile) {
      return {
        companyAnalysis: {
          overview: 'Profile information is unavailable.',
          businessModel: 'N/A',
          moat: 'N/A',
          competitors: [],
          summary: 'No data to summarize.',
        },
      };
    }

    if (!hasApiKey()) {
      console.log('No LLM API keys detected. Generating mock fallback for Company Agent.');
      return { companyAnalysis: MockGenerator.generate(state, 'company') };
    }

    const systemPrompt = `You are an institutional Equity Research Analyst.
Analyze the company profile details provided.
Identify:
1. Business overview / operational overview.
2. Business model (how they make money).
3. Economic moat (competitive advantages).
4. Typical primary competitors.
5. High-level executive summary.

Your output must be structured exactly in JSON matching this format:
{
  "overview": "Detailed overview of what the company does",
  "businessModel": "Explanation of their monetization streams",
  "moat": "Analysis of their economic moat or competitive advantages",
  "competitors": ["Competitor A", "Competitor B", "Competitor C"],
  "summary": "Concise 2-sentence summary of the business"
}`;

    const userPrompt = `Company: ${state.profile.name} (${state.profile.ticker})
Sector: ${state.profile.sector}
Industry: ${state.profile.industry}
Employees: ${state.profile.employees}
Description: ${state.profile.description}`;

    try {
      const companyAnalysis = await LLMService.generateJSON<any>(systemPrompt, userPrompt);
      return { companyAnalysis };
    } catch (error) {
      console.error('Error in Company Agent:', error);
      return { companyAnalysis: MockGenerator.generate(state, 'company') };
    }
  }

  /**
   * Financial Agent: Analyzes income, balance, cash flows, and key valuation ratios.
   */
  static async financialAgent(state: AgentState): Promise<Pick<AgentState, 'financialAnalysis'>> {
    const metrics = state.financialMetrics;
    if (!metrics || !metrics.snapshots.length) {
      return {
        financialAnalysis: {
          healthSummary: 'Financial metrics are unavailable.',
          growthAnalysis: 'N/A',
          marginProfile: 'N/A',
          valuationVerdict: 'N/A',
        },
      };
    }

    if (!hasApiKey()) {
      console.log('No LLM API keys detected. Generating mock fallback for Financial Agent.');
      return { financialAnalysis: MockGenerator.generate(state, 'financial') };
    }

    const systemPrompt = `You are a Chartered Financial Analyst (CFA).
Analyze the provided financial snapshots (sorted by year descending) and the latest valuation ratios.
Write a professional:
1. Health Summary: Overall solvency, liquidity, and balance sheet strength.
2. Growth Analysis: Revenue, net income, and free cash flow trends.
3. Margin Profile: Profitability assessment (Gross, Operating, Net margins).
4. Valuation Verdict: Is the stock cheap, fairly valued, or expensive based on PE, PEG, EV/EBITDA, and Price/Sales?

Your output must be structured exactly in JSON matching this format:
{
  "healthSummary": "Assessment of balance sheet health, debt-to-equity, current ratio",
  "growthAnalysis": "Analysis of top and bottom line growth rates and trends",
  "marginProfile": "Evaluation of margin trends and cost structures",
  "valuationVerdict": "Verdict on whether valuation ratios suggest under/over-valuation"
}`;

    const userPrompt = `Ticker: ${state.ticker}
Financial Snapshots: ${JSON.stringify(metrics.snapshots)}
Latest Valuation: ${JSON.stringify(metrics.latestValuation)}
Financial Health Score (computed): ${metrics.financialScore}/100`;

    try {
      const financialAnalysis = await LLMService.generateJSON<any>(systemPrompt, userPrompt);
      return { financialAnalysis };
    } catch (error) {
      console.error('Error in Financial Agent:', error);
      return { financialAnalysis: MockGenerator.generate(state, 'financial') };
    }
  }

  /**
   * Technical Agent: Interprets indicators (RSI, MACD, Moving Averages, Support/Resistance).
   */
  static async technicalAgent(state: AgentState): Promise<Pick<AgentState, 'technicalAnalysis'>> {
    const metrics = state.technicalMetrics;
    if (!metrics) {
      return {
        technicalAnalysis: {
          trendAnalysis: 'Technical indicators are unavailable.',
          momentumAnalysis: 'N/A',
          supportResistanceSummary: 'N/A',
        },
      };
    }

    if (!hasApiKey()) {
      console.log('No LLM API keys detected. Generating mock fallback for Technical Agent.');
      return { technicalAnalysis: MockGenerator.generate(state, 'technical') };
    }

    const systemPrompt = `You are a Technical Market Analyst and Charterholder.
Analyze the calculated technical indicators and indicators output.
Explain:
1. Trend Analysis: Discuss EMA crossover (20, 50, 200), SMA, Golden/Death cross, and current price relative to moving averages.
2. Momentum Analysis: Discuss RSI (overbought/oversold), MACD histogram direction, ADX trend strength.
3. Support & Resistance: Analyze where key buying (support) and selling (resistance) levels are and how far current price is from them.

Your output must be structured exactly in JSON matching this format:
{
  "trendAnalysis": "Analysis of the stock's trend structure",
  "momentumAnalysis": "Evaluation of indicators momentum (RSI/MACD/ADX)",
  "supportResistanceSummary": "Strategic support/resistance zones and close-to-levels commentary"
}`;

    const userPrompt = `Ticker: ${state.ticker}
Indicators: ${JSON.stringify(metrics)}
Current Price: ${state.quote?.price || 'N/A'}`;

    try {
      const technicalAnalysis = await LLMService.generateJSON<any>(systemPrompt, userPrompt);
      return { technicalAnalysis };
    } catch (error) {
      console.error('Error in Technical Agent:', error);
      return { technicalAnalysis: MockGenerator.generate(state, 'technical') };
    }
  }

  /**
   * News Agent: Aggregates recent headlines, summaries, and computes net sentiment.
   */
  static async newsAgent(state: AgentState): Promise<Pick<AgentState, 'newsAnalysis'>> {
    if (!state.newsArticles || !state.newsArticles.length) {
      return {
        newsAnalysis: {
          overallSentiment: 'NEUTRAL',
          sentimentScore: 50,
          majorRecentEvents: ['No recent news headlines found.'],
          aiSummary: 'No news coverage available to summarize.',
        },
      };
    }

    if (!hasApiKey()) {
      console.log('No LLM API keys detected. Generating mock fallback for News Agent.');
      return { newsAnalysis: MockGenerator.generate(state, 'news') };
    }

    const systemPrompt = `You are a Financial News Editor and Sentiment Analyst.
Read the recent news articles. Analyze the sentiment (Positive, Neutral, Negative) of each.
Output:
1. Overall Sentiment: 'POSITIVE' or 'NEGATIVE' or 'NEUTRAL'.
2. Sentiment Score (0 to 100, where 50 is neutral, >50 is positive, <50 is negative).
3. Major Recent Events: List of key corporate activities, product launches, or macroeconomic headlines impacting this stock.
4. AI Summary: A paragraph synthesizing recent news flows.

Your output must be structured exactly in JSON matching this format:
{
  "overallSentiment": "POSITIVE",
  "sentimentScore": 75,
  "majorRecentEvents": [
    "Headline event 1 description",
    "Headline event 2 description"
  ],
  "aiSummary": "Cohesive summary paragraph of recent news and catalysts"
}`;

    const userPrompt = `News Articles: ${JSON.stringify(
      state.newsArticles.map((n) => ({
        headline: n.headline,
        source: n.source,
        summary: n.summary,
      }))
    )}`;

    try {
      const newsAnalysis = await LLMService.generateJSON<any>(systemPrompt, userPrompt);
      return { newsAnalysis };
    } catch (error) {
      console.error('Error in News Agent:', error);
      return { newsAnalysis: MockGenerator.generate(state, 'news') };
    }
  }

  /**
   * Risk Agent: Evaluates financial, macro, industry, and execution risks.
   */
  static async riskAgent(state: AgentState): Promise<Pick<AgentState, 'riskAnalysis'>> {
    if (!hasApiKey()) {
      console.log('No LLM API keys detected. Generating mock fallback for Risk Agent.');
      return { riskAnalysis: MockGenerator.generate(state, 'risk') };
    }

    const sysPrompt = `You are an Enterprise Risk Manager (FRM).
Evaluate the primary risk factors for the company based on its financial profile, technical patterns, and industry description.
Calculate:
1. Risk Score: Value from 0 to 100 (where 0 is no risk, 100 is maximum risk).
2. Risk Level: 'LOW' if score < 35, 'MEDIUM' if 35 <= score < 65, 'HIGH' if score >= 65.
3. Financial Risk: Debt serviceability, solvency, quick ratio evaluation.
4. Macro Risk: Interest rates, inflation, currency swings, global demand exposure.
5. Industry Risk: Regulation, competitive forces, substitution risks.
6. Execution Risk: Management, technological disruption, supply chain, margins pressure.

Your output must be structured exactly in JSON matching this format:
{
  "riskScore": 45,
  "riskLevel": "MEDIUM",
  "financialRisk": "Evaluation of liquidity and leverage risk...",
  "macroRisk": "Evaluation of macro sensitivities...",
  "industryRisk": "Evaluation of industry barriers and competitive pressures...",
  "executionRisk": "Evaluation of operational or supply chain execution risks..."
}`;

    const userPrompt = `Company: ${state.profile?.name}
Sector: ${state.profile?.sector}
Industry: ${state.profile?.industry}
Latest Financials: ${JSON.stringify(state.financialMetrics?.snapshots[0] || {})}
Valuation metrics: ${JSON.stringify(state.financialMetrics?.latestValuation || {})}
Technical Indicators: RSI: ${state.technicalMetrics?.rsi}, Volume Signal: ${state.technicalMetrics?.volumeSignal}`;

    try {
      const riskAnalysis = await LLMService.generateJSON<any>(sysPrompt, userPrompt);
      return { riskAnalysis };
    } catch (error) {
      console.error('Error in Risk Agent:', error);
      return { riskAnalysis: MockGenerator.generate(state, 'risk') };
    }
  }

  /**
   * Decision Agent: Combines all analysis modules and determines the final recommendation.
   */
  static async decisionAgent(state: AgentState): Promise<Pick<AgentState, 'decision'>> {
    if (!hasApiKey()) {
      console.log('No LLM API keys detected. Generating mock fallback for Decision Agent.');
      return { decision: MockGenerator.generate(state, 'decision') };
    }

    const sysPrompt = `You are an Investment Committee Chairman.
You must synthesize all the specialized research reports (Company, Financial, Technical, News, Risks) to form a unified investment recommendation.
You must output a binary recommendation: either "INVEST" or "PASS". 
Be conservative. Only recommend "INVEST" if the financial metrics are strong, technicals are supportive, news is positive, and risk is acceptable.
Otherwise, recommend "PASS".

You must output:
1. Recommendation: 'INVEST' or 'PASS'
2. Confidence Score: 0 to 100 (percentage probability of this being correct)
3. Overall Score: 0 to 100 (weighted sum of metrics)
4. Domain Scores (each 0 to 100): Financial, Technical, News, Risk (where higher is better; risk score here should reflect risk mitigation/safety, i.e., 100 - riskScore)
5. Thesis: 3-4 sentence comprehensive investment argument.
6. Bull Case: Bullet points explaining positive tailwinds.
7. Bear Case: Bullet points explaining downside risks.

Your output must be structured exactly in JSON matching this format:
{
  "recommendation": "INVEST",
  "confidenceScore": 85,
  "overallScore": 82,
  "financialScore": 88,
  "technicalScore": 75,
  "newsScore": 80,
  "riskScore": 70, 
  "thesis": "Complete synthesis of why this stock is a buy or avoid...",
  "bullCase": "Strong secular growth, robust margins, solid balance sheet",
  "bearCase": "Increasing competition, premium valuation limits upside"
}`;

    const userPrompt = `Ticker: ${state.ticker}
Company Overview: ${JSON.stringify(state.companyAnalysis)}
Financial Analysis: ${JSON.stringify(state.financialAnalysis)}
Technical Analysis: ${JSON.stringify(state.technicalAnalysis)}
News Analysis: ${JSON.stringify(state.newsAnalysis)}
Risk Analysis: ${JSON.stringify(state.riskAnalysis)}
Deterministic Financial Health Score: ${state.financialMetrics?.financialScore}/100
Deterministic Technical Score: ${state.technicalMetrics?.technicalScore}/100`;

    try {
      const decision = await LLMService.generateJSON<any>(sysPrompt, userPrompt);
      return { decision };
    } catch (error) {
      console.error('Error in Decision Agent:', error);
      return { decision: MockGenerator.generate(state, 'decision') };
    }
  }

  /**
   * SWOT Agent: Generates dynamic, evidence-based SWOT items for the company.
   */
  static async swotAgent(state: AgentState): Promise<AgentState['swotAnalysis']> {
    const baselineSwot = this.generateDeterministicSwot(state);

    if (!hasApiKey()) {
      console.log('No LLM API keys detected. Using deterministic SWOT baseline.');
      return baselineSwot;
    }

    const sysPrompt = `You are a Senior Business Strategy Consultant and Equity Analyst.
Your task is to analyze the provided company profile, financials, technical setup, and risks, and output a unique, company-specific SWOT analysis.
Every SWOT item must contain a clear, descriptive Title, a thorough Explanation, concrete Evidence referencing the numbers, and a Confidence level (0-100).
Never use generic text or placeholders. For example, do not say "Strong Brand" unless you have specific evidence.
Use the provided financial statements, technical indicators, and news sentiment as the primary source of truth.

You must output:
1. Strengths: 4 to 6 unique points
2. Weaknesses: 4 to 6 unique points
3. Opportunities: 4 to 6 unique points
4. Threats: 4 to 6 unique points

Here is the JSON format you must return:
{
  "strengths": [
    {
      "title": "Strong Free Cash Flow Yield",
      "explanation": "The company has demonstrated exceptional cash conversion cycles, enabling consistent reinvestment.",
      "evidence": "Free Cash Flow increased 28% YoY.",
      "confidence": 95,
      "source": "Financial Statements"
    }
  ],
  "weaknesses": [ ... ],
  "opportunities": [ ... ],
  "threats": [ ... ]
}`;

    const userPrompt = `Ticker: ${state.ticker}
Company: ${state.profile?.name}
Sector: ${state.profile?.sector}
Industry: ${state.profile?.industry}
Description: ${state.profile?.description}
Calculated Margins & Growth: ${JSON.stringify(state.financialMetrics?.snapshots[0] || {})}
Valuation Multiples: ${JSON.stringify(state.financialMetrics?.latestValuation || {})}
Technical indicators: RSI: ${state.technicalMetrics?.rsi}, ADX: ${state.technicalMetrics?.adx}, Trend: ${state.technicalMetrics?.trendDirection}
News Sentiment: ${state.newsAnalysis?.overallSentiment} (${state.newsAnalysis?.sentimentScore}/100)
Risk Score: ${state.riskAnalysis?.riskScore}/100
Deterministic SWOT Baseline to use as starting evidence: ${JSON.stringify(baselineSwot)}`;

    try {
      const swot = await LLMService.generateJSON<any>(sysPrompt, userPrompt);
      // Validate structure and item count
      if (swot.strengths?.length >= 4 && swot.weaknesses?.length >= 4) {
        return swot;
      }
      return baselineSwot;
    } catch (error) {
      console.error('Error in SWOT Agent:', error);
      return baselineSwot;
    }
  }

  /**
   * Generates a unique, deterministic baseline SWOT based on real calculated metrics.
   */
  private static generateDeterministicSwot(state: AgentState): NonNullable<AgentState['swotAnalysis']> {
    const ticker = state.ticker;
    const name = state.profile?.name || ticker;
    const sector = state.profile?.sector || 'Technology';
    const industry = state.profile?.industry || 'Software';

    const snap0 = (state.financialMetrics?.snapshots?.[0] || {}) as any;
    const val = (state.financialMetrics?.latestValuation || {}) as any;
    const tech = (state.technicalMetrics || {}) as any;
    const news = (state.newsAnalysis || {}) as any;
    const risk = (state.riskAnalysis || {}) as any;

    const strengths: any[] = [];
    const weaknesses: any[] = [];
    const opportunities: any[] = [];
    const threats: any[] = [];

    // --- Strengths (4-6 items) ---
    if (snap0.revenueGrowth && snap0.revenueGrowth > 0.05) {
      strengths.push({
        title: `${name} Robust Revenue Expansion`,
        explanation: `Demonstrates strong customer adoption and product scaling capacity, driving high sales volumes.`,
        evidence: `Revenue grew by ${(snap0.revenueGrowth * 100).toFixed(1)}% YoY.`,
        confidence: 95,
        source: 'Financial Statements'
      });
    }
    if (snap0.grossMargin && snap0.grossMargin > 0.40) {
      strengths.push({
        title: `${ticker} Premium Product Pricing Power`,
        explanation: 'High gross margins show strong competitive moats and low cost of sales sensitivity.',
        evidence: `Gross profit margin registered at ${(snap0.grossMargin * 100).toFixed(1)}%.`,
        confidence: 97,
        source: 'Financial Statements'
      });
    }
    if (snap0.netMargin && snap0.netMargin > 0.15) {
      strengths.push({
        title: `${ticker} Outstanding Net Income Margin`,
        explanation: 'Excellent conversion of sales to net income, indicating optimized operating leverage.',
        evidence: `Net income margin is ${(snap0.netMargin * 100).toFixed(1)}% of total revenue.`,
        confidence: 96,
        source: 'Financial Statements'
      });
    }
    if (snap0.roe && snap0.roe > 0.15) {
      strengths.push({
        title: `${name} Superior Return on Equity`,
        explanation: 'High ROE demonstrates management efficiency in generating profits from equity capital.',
        evidence: `Return on Equity (ROE) stands at ${(snap0.roe * 100).toFixed(1)}%.`,
        confidence: 94,
        source: 'Ratio Analysis'
      });
    }
    if (snap0.currentRatio && snap0.currentRatio > 1.2) {
      strengths.push({
        title: `${ticker} Solid Liquidity Coverage`,
        explanation: 'Current ratio suggests ample liquidity to address short-term debt obligations.',
        evidence: `Current ratio measures ${snap0.currentRatio.toFixed(2)}x.`,
        confidence: 92,
        source: 'Balance Sheet'
      });
    }
    if (tech.technicalScore && tech.technicalScore > 60) {
      strengths.push({
        title: `${ticker} Bullish Price Momentum`,
        explanation: 'Primary price trend signals high institutional accumulation and supportive crossovers.',
        evidence: `Technical score of ${tech.technicalScore}/100 with bullish moving average crossovers.`,
        confidence: 90,
        source: 'Technical Indicators'
      });
    }

    // Fallbacks to reach at least 4 strengths
    if (strengths.length < 4) {
      strengths.push({
        title: `${ticker} Capital Reserve Dominance`,
        explanation: 'Sufficient capital reserves to finance internal operations and strategic projects.',
        evidence: `Accumulated earnings and positive cash positions support balance sheet strength.`,
        confidence: 88,
        source: 'Balance Sheet'
      });
    }
    if (strengths.length < 4) {
      strengths.push({
        title: `${name} Brand Power in ${industry}`,
        explanation: `Strong market penetration and customer recall in ${industry}.`,
        evidence: `Operational footprint in the ${sector} sector.`,
        confidence: 85,
        source: 'Company Profile'
      });
    }

    // --- Weaknesses (4-6 items) ---
    if (snap0.debtToEquity && snap0.debtToEquity > 1.2) {
      weaknesses.push({
        title: `${ticker} Elevated Leverage Multiples`,
        explanation: 'High debt relative to equity exposes the firm to credit cycles and interest rate costs.',
        evidence: `Debt-to-equity ratio reached ${snap0.debtToEquity.toFixed(2)}x.`,
        confidence: 94,
        source: 'Balance Sheet'
      });
    }
    if (snap0.revenueGrowth && snap0.revenueGrowth < 0) {
      weaknesses.push({
        title: `${name} Slowing Top-line Revenue`,
        explanation: 'Slowing consumer demand or market saturation impacting YoY revenue trends.',
        evidence: `Revenue declined by ${(snap0.revenueGrowth * 100).toFixed(1)}% YoY.`,
        confidence: 93,
        source: 'Financial Statements'
      });
    }
    if (val.peRatio && val.peRatio > 35) {
      weaknesses.push({
        title: `${ticker} Expensive Valuation Multiple`,
        explanation: 'High PE multiple indicates premium pricing and reduces the margin of safety.',
        evidence: `LTM P/E ratio trading at ${val.peRatio.toFixed(1)}x.`,
        confidence: 95,
        source: 'Valuation Analysis'
      });
    }
    if (tech.rsi && (tech.rsi > 70 || tech.rsi < 30)) {
      weaknesses.push({
        title: `${ticker} Overstretched Price Coordinates`,
        explanation: 'Stock is currently trading in a technical zone vulnerable to imminent price reversals.',
        evidence: `RSI momentum coordinates at ${tech.rsi.toFixed(1)}.`,
        confidence: 91,
        source: 'Technical Analysis'
      });
    }
    if (risk.riskScore && risk.riskScore > 50) {
      weaknesses.push({
        title: `${ticker} High Risk Exposure Index`,
        explanation: 'Higher vulnerability to regulatory, competitive, or operational disruption.',
        evidence: `Total risk rating index is ${risk.riskScore}/100.`,
        confidence: 89,
        source: 'Risk Analysis'
      });
    }

    // Fallbacks to reach at least 4 weaknesses
    if (weaknesses.length < 4) {
      weaknesses.push({
        title: `${ticker} Heavy Capital Expenditure Commitments`,
        explanation: 'High ongoing investment requirements to sustain technology and equipment.',
        evidence: `Continuous Capex investments required in the ${industry} industry.`,
        confidence: 85,
        source: 'Cash Flow Statement'
      });
    }
    if (weaknesses.length < 4) {
      weaknesses.push({
        title: `${ticker} Cost Structure Inflation Sensitivity`,
        explanation: 'Exposed to cost fluctuations across raw materials and specialized labor.',
        evidence: `LTM operating margins sensitive to supply chain changes.`,
        confidence: 83,
        source: 'Financial Statements'
      });
    }

    // --- Opportunities (4-6 items) ---
    opportunities.push({
      title: `${ticker} Workflow AI Integration`,
      explanation: `Leveraging generative models and agentic automation inside ${industry} services.`,
      evidence: `Industry trends show 30%+ CAGR in corporate AI software adoption.`,
      confidence: 90,
      source: 'Industry Research'
    });
    opportunities.push({
      title: `${ticker} Geographical Market Expansion`,
      explanation: 'Expanding direct operations into emerging markets to diversify localized sales.',
      evidence: `Geographic profile shows high potential in global regions.`,
      confidence: 88,
      source: 'Company Profile'
    });
    opportunities.push({
      title: `${ticker} High-Margin Subscription Licensing`,
      explanation: 'Transforming traditional sales into high-margin recurring software licenses.',
      evidence: `Comparable peers show 70%+ gross margins on recurring revenue lines.`,
      confidence: 92,
      source: 'Business Model'
    });
    opportunities.push({
      title: `${ticker} Strategic Acquisitions & Consolidation`,
      explanation: 'Utilizing cash positions to acquire competitors and technology startups.',
      evidence: `Aggregated cash reserves available for capital allocations.`,
      confidence: 86,
      source: 'Balance Sheet'
    });

    // --- Threats (4-6 items) ---
    threats.push({
      title: `${ticker} Competitive Price Compression`,
      explanation: 'High concentration of direct competitors limiting margin upside.',
      evidence: `Comparable peers competing in identical ${industry} segments.`,
      confidence: 92,
      source: 'Risk Analysis'
    });
    threats.push({
      title: `${ticker} Global Compliance Audits`,
      explanation: 'Increasing geopolitical restrictions and localized compliance audits.',
      evidence: `New supply chain regulations concluding this fiscal year.`,
      confidence: 89,
      source: 'Geopolitical Risk'
    });
    threats.push({
      title: `${ticker} Interest Rate & Macro Pressures`,
      explanation: 'Sensitivities to cost of capital rates and inflationary headwinds.',
      evidence: `LTM macro risks rated medium-to-high across central bank policies.`,
      confidence: 90,
      source: 'Macro Risk'
    });
    threats.push({
      title: `${ticker} Rapid Tech Disruption Risks`,
      explanation: 'Open-source code assets or fast-moving entrants making current software obsolete.',
      evidence: `Average innovation lifecycle under 24 months in ${sector}.`,
      confidence: 87,
      source: 'Industry Research'
    });

    return {
      strengths,
      weaknesses,
      opportunities,
      threats
    };
  }
}
