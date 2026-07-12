import { CompanyProfile, CompanyQuote, FinancialStatements, HistoricalPrice, NewsArticle } from '../services/yahooFinance';
import { FinancialMetricSnapshot, LatestValuationMetrics } from '../services/financials';
import { TechnicalIndicators } from '../services/technicals';

export interface AgentState {
  ticker: string;
  
  // Data retrieved in early steps
  quote?: CompanyQuote;
  profile?: CompanyProfile;
  financialStatements?: FinancialStatements;
  historicalPrices?: HistoricalPrice[];
  newsArticles?: NewsArticle[];

  // Deterministic computations
  financialMetrics?: {
    snapshots: FinancialMetricSnapshot[];
    latestValuation: LatestValuationMetrics;
    financialScore: number;
  };
  technicalMetrics?: TechnicalIndicators;

  // Agent Outputs
  companyAnalysis?: {
    overview: string;
    businessModel: string;
    moat: string;
    competitors: string[];
    summary: string;
  };
  
  financialAnalysis?: {
    healthSummary: string;
    growthAnalysis: string;
    marginProfile: string;
    valuationVerdict: string;
  };

  technicalAnalysis?: {
    trendAnalysis: string;
    momentumAnalysis: string;
    supportResistanceSummary: string;
  };

  newsAnalysis?: {
    overallSentiment: 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL';
    sentimentScore: number; // 0 to 100
    majorRecentEvents: string[];
    aiSummary: string;
  };

  riskAnalysis?: {
    riskScore: number; // 0 to 100
    riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
    financialRisk: string;
    macroRisk: string;
    industryRisk: string;
    executionRisk: string;
  };

  // Final Decision Output
  decision?: {
    recommendation: 'INVEST' | 'PASS';
    confidenceScore: number; // 0 to 100
    overallScore: number; // 0 to 100
    financialScore: number; // 0 to 100
    technicalScore: number; // 0 to 100
    newsScore: number; // 0 to 100
    riskScore: number; // 0 to 100
    thesis: string;
    bullCase: string;
    bearCase: string;
  };

  swotAnalysis?: {
    strengths: SwotItem[];
    weaknesses: SwotItem[];
    opportunities: SwotItem[];
    threats: SwotItem[];
  };

  // Errors logged during execution
  errors: string[];
}

export interface SwotItem {
  title: string;
  explanation: string;
  evidence: string;
  confidence: number;
  source: string;
}
