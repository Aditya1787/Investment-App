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
}
