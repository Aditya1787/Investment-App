import { YahooFinanceService } from '../services/yahooFinance';
import { FinancialAnalysisService } from '../services/financials';
import { TechnicalAnalysisService } from '../services/technicals';
import { Agents } from './agents';
import { AgentState } from './state';

export class ResearchWorkflow {
  /**
   * Executes the entire multi-agent investment research workflow for a given ticker
   */
  static async run(ticker: string): Promise<AgentState> {
    const cleanTicker = ticker.toUpperCase().trim();
    const state: AgentState = {
      ticker: cleanTicker,
      errors: [],
    };

    console.log(`Starting research workflow for: ${cleanTicker}`);

    // Step 1: Fetch raw data in parallel to optimize execution time
    try {
      const [quote, profile, financials, historicalPrices, newsArticles] = await Promise.all([
        YahooFinanceService.getQuote(cleanTicker),
        YahooFinanceService.getProfile(cleanTicker),
        YahooFinanceService.getFinancials(cleanTicker),
        YahooFinanceService.getHistoricalPrices(cleanTicker, 365), // 1 year history
        YahooFinanceService.getNews(cleanTicker),
      ]);

      state.quote = quote;
      state.profile = profile;
      state.financialStatements = financials;
      state.historicalPrices = historicalPrices;
      state.newsArticles = newsArticles;

      console.log(`Successfully retrieved all raw financial data for ${cleanTicker}`);
    } catch (err: any) {
      console.error(`Data retrieval error in workflow:`, err);
      state.errors.push(`Data retrieval failed: ${err.message || err}`);
      // Return early if we can't retrieve the base quote
      if (!state.quote) {
        throw new Error(`Critical failure: Unable to fetch basic stock quotes for ${cleanTicker}.`);
      }
    }

    // Step 2: Run deterministic analysis engines
    try {
      if (state.quote && state.financialStatements) {
        state.financialMetrics = FinancialAnalysisService.analyze(
          state.quote,
          state.financialStatements
        );
      }
      if (state.historicalPrices && state.historicalPrices.length) {
        state.technicalMetrics = TechnicalAnalysisService.analyze(state.historicalPrices);
      }
      console.log(`Deterministic calculations complete for ${cleanTicker}`);
    } catch (err: any) {
      console.error(`Deterministic metrics calculation error:`, err);
      state.errors.push(`Metric calculations failed: ${err.message || err}`);
    }

    // Step 3: Run specialized analysis agents in parallel
    try {
      console.log(`Running specialized agents in parallel...`);
      const [
        companyRes,
        financialRes,
        technicalRes,
        newsRes,
        riskRes,
      ] = await Promise.all([
        Agents.companyAgent(state),
        Agents.financialAgent(state),
        Agents.technicalAgent(state),
        Agents.newsAgent(state),
        Agents.riskAgent(state),
      ]);

      // Merge agent outputs into global state
      state.companyAnalysis = companyRes.companyAnalysis;
      state.financialAnalysis = financialRes.financialAnalysis;
      state.technicalAnalysis = technicalRes.technicalAnalysis;
      state.newsAnalysis = newsRes.newsAnalysis;
      state.riskAnalysis = riskRes.riskAnalysis;

      console.log(`Analytical agents finished processing.`);
    } catch (err: any) {
      console.error(`Specialized agents execution error:`, err);
      state.errors.push(`Specialized agents failed: ${err.message || err}`);
    }

    // Step 4: Run Decision Agent to synthesize findings
    try {
      console.log(`Executing Decision Agent...`);
      const decisionRes = await Agents.decisionAgent(state);
      state.decision = decisionRes.decision;
      console.log(`Decision Agent complete. Recommendation: ${state.decision?.recommendation}`);
    } catch (err: any) {
      console.error(`Decision Agent error:`, err);
      state.errors.push(`Decision Agent failed: ${err.message || err}`);
      // Fallback decision
      state.decision = {
        recommendation: 'PASS',
        confidenceScore: 50,
        overallScore: 50,
        financialScore: 50,
        technicalScore: 50,
        newsScore: 50,
        riskScore: 50,
        thesis: 'Failed to generate a final thesis due to internal processing error.',
        bullCase: 'N/A',
        bearCase: 'N/A',
      };
    }

    // Step 5: Run SWOT Analysis Agent
    try {
      console.log(`Executing SWOT Analysis Agent...`);
      state.swotAnalysis = await Agents.swotAgent(state);
      console.log(`SWOT Analysis complete.`);
    } catch (err: any) {
      console.error(`SWOT Agent error:`, err);
      state.errors.push(`SWOT Agent failed: ${err.message || err}`);
    }

    return state;
  }
}
