import YahooFinance from 'yahoo-finance2';
const yahooFinance = new YahooFinance();

// Disable validation errors on return structures globally if supported
try {
  (yahooFinance as any)._config = { ...((yahooFinance as any)._config || {}), validation: { logErrors: false } };
} catch (e) {}


export interface CompanyQuote {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  currency: string;
  marketCap: number;
  volume: number;
  high: number;
  low: number;
  open: number;
  previousClose: number;
}

export interface CompanyProfile {
  name: string;
  ticker: string;
  description: string;
  sector: string;
  industry: string;
  website: string;
  employees: number;
  ceo: string;
  address: string;
  logoUrl?: string;
}

export interface FinancialStatements {
  incomeStatement: any[];
  balanceSheet: any[];
  cashFlow: any[];
}

export interface HistoricalPrice {
  date: Date;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface NewsArticle {
  headline: string;
  source: string;
  publishedDate: string;
  summary: string;
  url: string;
}

export class YahooFinanceService {
  /**
   * Search Yahoo Finance for autocomplete suggestions
   */
  static async search(query: string) {
    if (!query || query.trim().length === 0) return [];
    try {
      const results = await yahooFinance.search(query, {
        newsCount: 0,
      });

      return (results.quotes || [])
        .filter((q) => q.quoteType === 'EQUITY' && q.symbol)
        .map((q) => ({
          symbol: q.symbol,
          name: q.shortname || q.longname || q.symbol,
          exchange: q.exchange || '',
          sector: (q as any).sector || '',
          industry: (q as any).industry || '',
          logoUrl: `https://logo.clearbit.com/${(q as any).symbol?.split('.')[0]?.toLowerCase()}.com` || undefined,
        }));
    } catch (error) {
      console.error('Yahoo Finance search error:', error);
      return [];
    }
  }

  /**
   * Retrieve current price, volume, and quotes
   */
  static async getQuote(ticker: string): Promise<CompanyQuote> {
    try {
      const quote = await yahooFinance.quote(ticker);
      return {
        symbol: ticker.toUpperCase(),
        price: quote.regularMarketPrice || 0,
        change: quote.regularMarketChange || 0,
        changePercent: quote.regularMarketChangePercent || 0,
        currency: quote.currency || 'USD',
        marketCap: quote.marketCap || 0,
        volume: quote.regularMarketVolume || 0,
        high: quote.regularMarketDayHigh || 0,
        low: quote.regularMarketDayLow || 0,
        open: quote.regularMarketOpen || 0,
        previousClose: quote.regularMarketPreviousClose || 0,
      };
    } catch (error) {
      console.error(`Yahoo Finance getQuote error for ${ticker}:`, error);
      throw new Error(`Failed to fetch quote for ticker: ${ticker}`);
    }
  }

  /**
   * Retrieve company profile
   */
  static async getProfile(ticker: string): Promise<CompanyProfile> {
    try {
      const result = await yahooFinance.quoteSummary(ticker, {
        modules: ['summaryProfile', 'price'],
      });

      const profile = (result.summaryProfile || {}) as any;
      const price = (result.price || {}) as any;

      const ceo = (profile.companyOfficers || []).find(
        (officer: any) =>
          officer.title?.toLowerCase().includes('ceo') ||
          officer.title?.toLowerCase().includes('chief executive')
      )?.name || 'N/A';

      const addressList = [
        profile.address1,
        profile.address2,
        profile.city,
        profile.state,
        profile.zip,
        profile.country,
      ].filter(Boolean);

      const domain = profile.website ? new URL(profile.website).hostname.replace('www.', '') : null;

      return {
        name: price.longName || price.shortName || ticker.toUpperCase(),
        ticker: ticker.toUpperCase(),
        description: profile.longBusinessSummary || 'No description available.',
        sector: profile.sector || 'N/A',
        industry: profile.industry || 'N/A',
        website: profile.website || '',
        employees: profile.fullTimeEmployees || 0,
        ceo,
        address: addressList.join(', ') || 'N/A',
        logoUrl: domain ? `https://logo.clearbit.com/${domain}` : undefined,
      };
    } catch (error) {
      console.error(`Yahoo Finance getProfile error for ${ticker}:`, error);
      return {
        name: ticker.toUpperCase(),
        ticker: ticker.toUpperCase(),
        description: 'Unable to load description from Yahoo Finance.',
        sector: 'N/A',
        industry: 'N/A',
        website: '',
        employees: 0,
        ceo: 'N/A',
        address: 'N/A',
      };
    }
  }

  /**
   * Retrieve financial statements (Income, Balance, Cash Flow) for the last 3-4 years
   */
  static async getFinancials(ticker: string): Promise<FinancialStatements> {
    try {
      console.log(`Fetching financials for ${ticker} via fundamentalsTimeSeries...`);
      const today = new Date();
      const yearsAgo = new Date();
      yearsAgo.setFullYear(today.getFullYear() - 5);
      
      const allData = await yahooFinance.fundamentalsTimeSeries(ticker, {
        period1: yearsAgo.toISOString().split('T')[0],
        period2: today.toISOString().split('T')[0],
        type: 'annual',
        module: 'all'
      });

      // Filter and map the time series data
      const validData = allData.filter((d: any) => d.totalRevenue !== undefined && d.totalRevenue !== null);

      if (validData.length > 0) {
        const incomeStatement = validData.map((item: any) => ({
          date: item.date,
          revenue: item.totalRevenue || 0,
          costOfRevenue: item.costOfRevenue || 0,
          grossProfit: item.grossProfit || (item.totalRevenue - (item.costOfRevenue || 0)) || 0,
          operatingIncome: item.operatingIncome || item.EBIT || 0,
          netIncome: item.netIncome || item.netIncomeCommonStockholders || 0,
          ebitda: item.EBITDA || item.EBIT || 0,
          interestExpense: item.interestExpense || 0,
        }));

        const balanceSheet = validData.map((item: any) => ({
          date: item.date,
          totalAssets: item.totalAssets || 0,
          totalLiabilities: item.totalLiabilitiesNetMinorityInterest || item.totalLiabilities || 0,
          equity: item.commonStockEquity || (item.totalAssets - (item.totalLiabilitiesNetMinorityInterest || item.totalLiabilities || 0)) || 0,
          cash: item.cashAndCashEquivalents || item.cashCashEquivalentsAndShortTermInvestments || 0,
          shortTermDebt: item.currentDebt || item.currentDebtAndCapitalLeaseObligation || 0,
          longTermDebt: item.longTermDebt || item.longTermDebtAndCapitalLeaseObligation || 0,
          totalDebt: item.totalDebt || ((item.currentDebt || 0) + (item.longTermDebt || 0)) || 0,
          currentAssets: item.currentAssets || 0,
          currentLiabilities: item.currentLiabilities || 0,
          receivables: item.receivables || item.accountsReceivable || 0,
          inventory: item.inventory || 0,
        }));

        const cashFlow = validData.map((item: any) => ({
          date: item.date,
          operatingCashFlow: item.cashFlowFromContinuingOperatingActivities || item.operatingCashFlow || 0,
          capitalExpenditures: item.capitalExpenditure || 0,
          freeCashFlow: item.freeCashFlow || ((item.cashFlowFromContinuingOperatingActivities || 0) + (item.capitalExpenditure || 0)) || 0,
        }));

        return {
          incomeStatement,
          balanceSheet,
          cashFlow,
        };
      }
    } catch (err) {
      console.warn(`fundamentalsTimeSeries failed for ${ticker}, trying fallback:`, err);
    }

    // Fallback to old quoteSummary implementation
    try {
      const result = await yahooFinance.quoteSummary(ticker, {
        modules: [
          'incomeStatementHistory',
          'balanceSheetHistory',
          'cashflowStatementHistory',
        ],
      });

      const incomeStatement = (result.incomeStatementHistory?.incomeStatementHistory || []).map((item: any) => ({
        date: item.endDate,
        revenue: item.totalRevenue?.raw || 0,
        costOfRevenue: item.costOfRevenue?.raw || 0,
        grossProfit: item.grossProfit?.raw || 0,
        operatingIncome: item.operatingIncome?.raw || 0,
        netIncome: item.netIncome?.raw || 0,
        ebitda: item.ebit?.raw || item.operatingIncome?.raw || 0,
        interestExpense: 0,
      }));

      const balanceSheet = (result.balanceSheetHistory?.balanceSheetStatements || []).map((item: any) => ({
        date: item.endDate,
        totalAssets: item.totalAssets?.raw || 0,
        totalLiabilities: item.totalLiab?.raw || 0,
        equity: item.totalStockholderEquity?.raw || 0,
        cash: item.cash?.raw || item.cashAndCashEquivalents?.raw || 0,
        shortTermDebt: item.shortLongTermDebt?.raw || 0,
        longTermDebt: item.longTermDebt?.raw || 0,
        totalDebt: (item.shortLongTermDebt?.raw || 0) + (item.longTermDebt?.raw || 0),
        currentAssets: item.totalCurrentAssets?.raw || 0,
        currentLiabilities: item.totalCurrentLiabilities?.raw || 0,
        receivables: item.netReceivables?.raw || 0,
        inventory: item.inventory?.raw || 0,
      }));

      const cashFlow = (result.cashflowStatementHistory?.cashflowStatements || []).map((item: any) => ({
        date: item.endDate,
        operatingCashFlow: item.totalCashFromOperatingActivities?.raw || 0,
        capitalExpenditures: item.capitalExpenditures?.raw || 0,
        freeCashFlow: (item.totalCashFromOperatingActivities?.raw || 0) + (item.capitalExpenditures?.raw || 0),
      }));

      return {
        incomeStatement,
        balanceSheet,
        cashFlow,
      };
    } catch (error) {
      console.error(`Yahoo Finance getFinancials fallback error for ${ticker}:`, error);
      return {
        incomeStatement: [],
        balanceSheet: [],
        cashFlow: [],
      };
    }
  }

  /**
   * Retrieve historical price data
   */
  static async getHistoricalPrices(ticker: string, periodDays: number = 365): Promise<HistoricalPrice[]> {
    try {
      const today = new Date();
      const startDate = new Date();
      startDate.setDate(today.getDate() - periodDays);

      const result = await yahooFinance.historical(ticker, {
        period1: startDate.toISOString().split('T')[0],
        period2: today.toISOString().split('T')[0],
        interval: '1d',
      });

      return result.map((item: any) => ({
        date: new Date(item.date),
        open: item.open || 0,
        high: item.high || 0,
        low: item.low || 0,
        close: item.close || 0,
        volume: item.volume || 0,
      })).sort((a, b) => a.date.getTime() - b.date.getTime());
    } catch (error) {
      console.error(`Yahoo Finance getHistoricalPrices error for ${ticker}:`, error);
      return [];
    }
  }

  /**
   * Retrieve latest news articles for a company
   */
  static async getNews(ticker: string): Promise<NewsArticle[]> {
    try {
      const results = await yahooFinance.search(ticker, {
        newsCount: 10,
      });

      return (results.news || []).map((item: any) => ({
        headline: item.title || '',
        source: item.publisher || 'Yahoo Finance',
        publishedDate: item.providerPublishTime
          ? new Date(item.providerPublishTime * 1000).toISOString()
          : new Date().toISOString(),
        summary: item.title || '',
        url: item.link || '',
      }));
    } catch (error) {
      console.error(`Yahoo Finance getNews error for ${ticker}:`, error);
      return [];
    }
  }
}
