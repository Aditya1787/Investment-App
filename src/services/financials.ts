import { CompanyQuote, FinancialStatements } from './yahooFinance';

export interface FinancialMetricSnapshot {
  year: number;
  revenue: number;
  netIncome: number;
  operatingIncome: number;
  ebitda: number;
  freeCashFlow: number;
  
  // Profitability
  grossMargin: number;
  operatingMargin: number;
  netMargin: number;
  ebitdaMargin: number;
  
  // Growth (YoY)
  revenueGrowth: number;
  netIncomeGrowth: number;
  freeCashFlowGrowth: number;
  
  // Liquidity
  currentRatio: number;
  quickRatio: number;
  
  // Solvency
  debtToEquity: number;
  interestCoverage: number; // ebit / interestExpense if available, otherwise fallback
  
  // Efficiency
  roe: number;
  roa: number;
  roic: number;
}

export interface LatestValuationMetrics {
  enterpriseValue: number;
  peRatio: number;
  pegRatio: number;
  priceToBook: number;
  priceToSales: number;
  evToEbitda: number;
}

export class FinancialAnalysisService {
  /**
   * Calculates financial ratios from quote and financial statements
   */
  static analyze(quote: CompanyQuote, financials: FinancialStatements) {
    const { incomeStatement, balanceSheet, cashFlow } = financials;
    if (!incomeStatement.length || !balanceSheet.length || !cashFlow.length) {
      return {
        snapshots: [],
        latestValuation: this.getDefaultValuation(),
        financialScore: 50, // default neutral score
      };
    }

    // Align statements by date/year (we assume index matches years sorted descending or ascending)
    // Yahoo Finance lists statements descending by date (newest first). Let's sort ascending for calculations (oldest first).
    const sortedIncome = [...incomeStatement].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    const sortedBalance = [...balanceSheet].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    const sortedCash = [...cashFlow].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    const snapshots: FinancialMetricSnapshot[] = [];

    for (let i = 0; i < sortedIncome.length; i++) {
      const inc = sortedIncome[i];
      const dateStr = new Date(inc.date);
      const year = dateStr.getFullYear();
      
      // Find matching balance sheet and cash flow for the same period
      const bal = sortedBalance.find(
        (b) => Math.abs(new Date(b.date).getFullYear() - year) <= 1
      ) || sortedBalance[i] || {};
      
      const cf = sortedCash.find(
        (c) => Math.abs(new Date(c.date).getFullYear() - year) <= 1
      ) || sortedCash[i] || {};

      // Previous snapshots for growth calculation
      const prevInc = i > 0 ? sortedIncome[i - 1] : null;
      const prevCf = i > 0 ? sortedCash[i - 1] : null;

      const rev = inc.revenue || 0;
      const netInc = inc.netIncome || 0;
      const ebit = inc.operatingIncome || 0; // Operating Income is a proxy for EBIT
      const ebitda = inc.ebitda || ebit || 0;
      const fcf = cf.freeCashFlow || (cf.operatingCashFlow || 0) + (cf.capitalExpenditures || 0);

      // Profitability
      const grossMargin = rev ? (inc.grossProfit || (rev - (inc.costOfRevenue || 0))) / rev : 0;
      const operatingMargin = rev ? ebit / rev : 0;
      const netMargin = rev ? netInc / rev : 0;
      const ebitdaMargin = rev ? ebitda / rev : 0;

      // Growth
      const prevRev = prevInc?.revenue || 0;
      const prevNet = prevInc?.netIncome || 0;
      const prevFcf = prevCf ? (prevCf.freeCashFlow || (prevCf.operatingCashFlow || 0) + (prevCf.capitalExpenditures || 0)) : 0;

      const revenueGrowth = prevRev ? (rev - prevRev) / prevRev : 0;
      const netIncomeGrowth = prevNet ? (netInc - prevNet) / prevNet : 0;
      const freeCashFlowGrowth = prevFcf ? (fcf - prevFcf) / prevFcf : 0;

      // Liquidity
      const currentRatio = bal.currentLiabilities ? bal.currentAssets / bal.currentLiabilities : 0;
      const quickRatio = bal.currentLiabilities 
        ? ((bal.cash || 0) + (bal.receivables || 0)) / bal.currentLiabilities 
        : 0;

      // Solvency
      const debtToEquity = bal.equity ? (bal.totalDebt || 0) / bal.equity : 0;
      
      // Interest coverage (EBIT / Interest Expense). If interest is not found, use proxy or 999.
      const interestCoverage = inc.interestExpense ? Math.abs(ebit / inc.interestExpense) : 10; 

      // Efficiency
      const roe = bal.equity ? netInc / bal.equity : 0;
      const roa = bal.totalAssets ? netInc / bal.totalAssets : 0;
      const investedCapital = (bal.totalDebt || 0) + (bal.equity || 0) - (bal.cash || 0);
      const roic = investedCapital > 0 ? (ebit * (1 - 0.21)) / investedCapital : roe; // Assuming 21% tax rate

      snapshots.push({
        year,
        revenue: rev,
        netIncome: netInc,
        operatingIncome: ebit,
        ebitda,
        freeCashFlow: fcf,
        grossMargin,
        operatingMargin,
        netMargin,
        ebitdaMargin,
        revenueGrowth,
        netIncomeGrowth,
        freeCashFlowGrowth,
        currentRatio,
        quickRatio,
        debtToEquity,
        interestCoverage,
        roe,
        roa,
        roic,
      });
    }

    // Sort snapshots descending (newest first)
    snapshots.sort((a, b) => b.year - a.year);

    // Compute latest valuation metrics
    const latestSnapshot = snapshots[0] || {};
    const latestBal = sortedBalance[sortedBalance.length - 1] || {};
    const marketCap = quote.marketCap || 0;
    const price = quote.price || 0;

    const totalDebt = latestBal.totalDebt || 0;
    const cash = latestBal.cash || 0;
    const enterpriseValue = marketCap + totalDebt - cash;

    const netIncomeLatest = latestSnapshot.netIncome || 0;
    const peRatio = netIncomeLatest > 0 ? marketCap / netIncomeLatest : 0;
    
    const revenueLatest = latestSnapshot.revenue || 0;
    const priceToSales = revenueLatest > 0 ? marketCap / revenueLatest : 0;
    
    const equityLatest = latestBal.equity || 0;
    const priceToBook = equityLatest > 0 ? marketCap / equityLatest : 0;

    const ebitdaLatest = latestSnapshot.ebitda || 1;
    const evToEbitda = ebitdaLatest !== 0 ? enterpriseValue / ebitdaLatest : 0;

    // PEG Ratio = PE / (EPS Growth * 100)
    // Use average net income growth or latest growth as proxy
    const growthPercent = (latestSnapshot.netIncomeGrowth || 0) * 100;
    const pegRatio = (peRatio && growthPercent > 0) ? peRatio / growthPercent : 0;

    const latestValuation: LatestValuationMetrics = {
      enterpriseValue,
      peRatio,
      pegRatio,
      priceToBook,
      priceToSales,
      evToEbitda,
    };

    // Calculate a financial health score (0 to 100)
    const financialScore = this.calculateFinancialScore(snapshots[0], latestValuation);

    return {
      snapshots,
      latestValuation,
      financialScore,
    };
  }

  private static calculateFinancialScore(latest: any, val: LatestValuationMetrics): number {
    if (!latest) return 50;
    let score = 0;
    let factors = 0;

    // Profitability checks
    if (latest.netMargin !== undefined) {
      factors++;
      if (latest.netMargin > 0.15) score += 100;
      else if (latest.netMargin > 0.05) score += 70;
      else if (latest.netMargin > 0) score += 40;
      else score += 10;
    }

    if (latest.roe !== undefined) {
      factors++;
      if (latest.roe > 0.20) score += 100;
      else if (latest.roe > 0.10) score += 70;
      else if (latest.roe > 0) score += 40;
      else score += 10;
    }

    // Liquidity check
    if (latest.currentRatio !== undefined) {
      factors++;
      if (latest.currentRatio > 1.5) score += 100;
      else if (latest.currentRatio >= 1.0) score += 75;
      else score += 25;
    }

    // Solvency check
    if (latest.debtToEquity !== undefined) {
      factors++;
      if (latest.debtToEquity < 0.5) score += 100;
      else if (latest.debtToEquity <= 1.5) score += 75;
      else score += 30;
    }

    // Growth check
    if (latest.revenueGrowth !== undefined) {
      factors++;
      if (latest.revenueGrowth > 0.15) score += 100;
      else if (latest.revenueGrowth > 0.05) score += 75;
      else if (latest.revenueGrowth >= 0) score += 50;
      else score += 20;
    }

    // Valuation PE check
    if (val.peRatio !== undefined) {
      factors++;
      if (val.peRatio > 0 && val.peRatio < 20) score += 100;
      else if (val.peRatio >= 20 && val.peRatio < 40) score += 70;
      else if (val.peRatio >= 40) score += 40;
      else score += 20; // negative PE is bad
    }

    return factors > 0 ? Math.round(score / factors) : 50;
  }

  private static getDefaultValuation(): LatestValuationMetrics {
    return {
      enterpriseValue: 0,
      peRatio: 0,
      pegRatio: 0,
      priceToBook: 0,
      priceToSales: 0,
      evToEbitda: 0,
    };
  }
}
