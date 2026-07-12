import { YahooFinanceService } from '../services/yahooFinance';
import { FinancialAnalysisService } from '../services/financials';
import { TechnicalAnalysisService } from '../services/technicals';
import { ResearchWorkflow } from '../langgraph/workflow';

async function runTests() {
  console.log('=== STARTING WORKFLOW PIPELINE DIAGNOSTIC ===');
  
  // Test 1: Autocomplete Symbol Resolution
  console.log('\n--- Test 1: Ticker Autocomplete Resolution ---');
  try {
    const searchRes = await YahooFinanceService.search('Apple');
    console.log(`Successfully searched "Apple". Found ${searchRes.length} results.`);
    if (searchRes.length > 0) {
      console.log('Top match:', searchRes[0]);
    } else {
      console.error('FAIL: No suggestions found.');
    }
  } catch (error) {
    console.error('FAIL: Autocomplete error:', error);
  }

  // Test 2: Current Quotes
  console.log('\n--- Test 2: Quote Retrieval ---');
  const ticker = 'AAPL';
  let quote: any = null;
  try {
    quote = await YahooFinanceService.getQuote(ticker);
    console.log(`Successfully fetched quote for ${ticker}:`);
    console.log(`- Current Price: ${quote.currency} ${quote.price}`);
    console.log(`- Day Change: ${quote.change} (${quote.changePercent}%)`);
    console.log(`- Market Cap: ${quote.marketCap}`);
  } catch (error) {
    console.error(`FAIL: Quote retrieval failed for ${ticker}:`, error);
    return;
  }

  // Test 3: Company Profile
  console.log('\n--- Test 3: Profile Retrieval ---');
  try {
    const profile = await YahooFinanceService.getProfile(ticker);
    console.log(`Successfully fetched profile for ${ticker}:`);
    console.log(`- Full Name: ${profile.name}`);
    console.log(`- Sector/Industry: ${profile.sector} / ${profile.industry}`);
    console.log(`- CEO: ${profile.ceo}`);
    console.log(`- Description (Length): ${profile.description.length} chars`);
  } catch (error) {
    console.error(`FAIL: Profile retrieval failed for ${ticker}:`, error);
  }

  // Test 4: Financial Statements & Ratio Computations
  console.log('\n--- Test 4: Financial Statement & Ratio Analysis ---');
  try {
    const statements = await YahooFinanceService.getFinancials(ticker);
    console.log(`Successfully fetched financials for ${ticker}:`);
    console.log(`- Income Statements count: ${statements.incomeStatement.length}`);
    console.log(`- Balance Sheets count: ${statements.balanceSheet.length}`);
    console.log(`- Cash Flow Statements count: ${statements.cashFlow.length}`);

    if (statements.incomeStatement.length > 0) {
      const analysis = FinancialAnalysisService.analyze(quote, statements);
      console.log('Successfully ran financial calculations:');
      console.log(`- Computed Health Score: ${analysis.financialScore}/100`);
      console.log(`- Latest Valuation EV: ${analysis.latestValuation.enterpriseValue}`);
      console.log(`- Latest Valuation P/E: ${analysis.latestValuation.peRatio}`);
      console.log(`- Latest Valuation P/S: ${analysis.latestValuation.priceToSales}`);
      console.log(`- Year Snapshots Count: ${analysis.snapshots.length}`);
      if (analysis.snapshots.length > 0) {
        console.log('Latest Snapshot Ratios:', {
          year: analysis.snapshots[0].year,
          grossMargin: (analysis.snapshots[0].grossMargin * 100).toFixed(2) + '%',
          netMargin: (analysis.snapshots[0].netMargin * 100).toFixed(2) + '%',
          debtToEquity: analysis.snapshots[0].debtToEquity.toFixed(2),
          currentRatio: analysis.snapshots[0].currentRatio.toFixed(2),
        });
      }
    } else {
      console.warn('WARNING: No financials returned to run calculations.');
    }
  } catch (error) {
    console.error('FAIL: Financial analysis error:', error);
  }

  // Test 5: Historical Prices & Technical Analysis
  console.log('\n--- Test 5: Technical Analysis Calculations ---');
  try {
    const history = await YahooFinanceService.getHistoricalPrices(ticker, 365);
    console.log(`Successfully fetched ${history.length} historical price candles.`);
    if (history.length > 0) {
      const technicals = TechnicalAnalysisService.analyze(history);
      console.log('Successfully ran technical calculations:');
      console.log(`- Technical Health Score: ${technicals.technicalScore}/100`);
      console.log(`- RSI (14): ${technicals.rsi.toFixed(2)}`);
      console.log(`- MACD Histogram: ${technicals.macdHistogram.toFixed(4)}`);
      console.log(`- BB Upper/Middle/Lower: ${technicals.bbUpper.toFixed(2)} / ${technicals.bbMiddle.toFixed(2)} / ${technicals.bbLower.toFixed(2)}`);
      console.log(`- Support/Resistance: ${technicals.supportLevel.toFixed(2)} / ${technicals.resistanceLevel.toFixed(2)}`);
      console.log(`- Trend/Momentum: ${technicals.trendDirection} / ${technicals.momentum}`);
    }
  } catch (error) {
    console.error('FAIL: Technical analysis error:', error);
  }

  // Test 6: Full Research Workflow Orchestration
  console.log('\n--- Test 6: Full Multi-Agent Workflow Execution ---');
  try {
    const report = await ResearchWorkflow.run(ticker);
    console.log('SUCCESS: Full Multi-Agent workflow ran successfully!');
    console.log(`- Resolved Ticker: ${report.ticker}`);
    console.log(`- Recommendation: ${report.decision?.recommendation}`);
    console.log(`- Confidence Score: ${report.decision?.confidenceScore}%`);
    console.log(`- Thesis Statement: ${report.decision?.thesis}`);
    console.log(`- Errors encountered: ${report.errors.length}`);
  } catch (error) {
    console.error('FAIL: Full workflow run failed:', error);
  }

  console.log('\n=== PIPELINE DIAGNOSTIC COMPLETED ===');
}

runTests();
