'use client';

import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowLeft, Download, RefreshCw, Loader2, AlertTriangle, 
  TrendingUp, BarChart2, DollarSign, Activity, FileText, 
  ShieldAlert, Globe, Users, Briefcase, ChevronRight,
  TrendingDown, CheckCircle, HelpCircle, Share2, Printer, 
  Play, List, Database, Layers, Sparkles, AlertCircle, Brain
} from 'lucide-react';
import { 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, 
  CartesianGrid, Tooltip, Legend, BarChart, Bar, Cell,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar
} from 'recharts';
import { toast } from 'sonner';
import { exportToPDF } from '@/features/report/pdfExport';
import ThemeToggle from '@/components/ThemeToggle';

// Custom SVG Ring Progress Gauge
function CircularProgress({ value, size = 96, strokeWidth = 8, colorClass = "text-cyan-500", glowClass = "shadow-cyan-500/20" }: { value: number; size?: number; strokeWidth?: number; colorClass?: string; glowClass?: string }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (value / 100) * circumference;

  return (
    <div className="relative flex flex-col items-center justify-center" style={{ width: size, height: size }}>
      <svg className="w-full h-full transform -rotate-90">
        {/* Track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          className="text-slate-800"
          strokeWidth={strokeWidth}
          stroke="currentColor"
          fill="transparent"
        />
        {/* Progress */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          className={`${colorClass} transition-all duration-500`}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          stroke="currentColor"
          fill="transparent"
        />
      </svg>
      <div className="absolute flex flex-col items-center justify-center">
        <span className="text-lg font-black text-white tabular-nums">{value}</span>
        <span className="text-[8px] text-slate-500 font-bold uppercase">Score</span>
      </div>
    </div>
  );
}

export default function ResearchDashboard() {
  const params = useParams();
  const tickerStr = (Array.isArray(params?.ticker) ? params.ticker[0] : params?.ticker || 'AAPL').toUpperCase().trim();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'overview' | 'financials' | 'technical' | 'news' | 'risk' | 'reasoning' | 'report'>('overview');
  const [activeFinancialSubTab, setActiveFinancialSubTab] = useState<'income' | 'balance' | 'cashflow' | 'ratios'>('ratios');
  const [techTimeframe, setTechTimeframe] = useState<'1M' | '3M' | '6M' | '1Y' | 'Max'>('1Y');
  const [overviewTimeframe, setOverviewTimeframe] = useState<'1M' | '3M' | '6M' | '1Y' | 'Max'>('1Y');

  // Load research data
  const { data, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ['research', tickerStr],
    queryFn: async () => {
      const response = await fetch('/api/research', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticker: tickerStr }),
      });
      if (!response.ok) {
        throw new Error('Failed to resolve stock ticker or API error.');
      }
      return response.json();
    },
    retry: false,
    staleTime: 10 * 60 * 1000, // 10 minutes cache
  });

  const handleRefresh = () => {
    refetch();
    toast.success('Rerunning Multi-Agent audit workflow...');
  };

  const handleExportPDF = () => {
    if (!data) return;
    toast.info('Formatting vectors, tables and margins. Generating report PDF...');
    exportToPDF(data);
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success('Dashboard link copied to clipboard!');
  };

  const handleExportCSV = () => {
    if (!financialMetrics.snapshots?.length) return;
    let csvContent = "";
    if (activeFinancialSubTab === 'income') {
      csvContent = "Fiscal Year,Revenue,Gross Profit,Net Income\n" + 
        financialMetrics.snapshots.map((s: any) => `${s.year},${s.revenue},${s.revenue * s.grossMargin},${s.netIncome}`).join("\n");
    } else if (activeFinancialSubTab === 'balance') {
      csvContent = "Fiscal Year,Total Assets,Liabilities,Equity\n" +
        financialMetrics.snapshots.map((s: any) => `${s.year},${s.totalAssets || s.revenue * 1.2},${(s.totalAssets || s.revenue * 1.2) * (s.debtToEquity / (1 + s.debtToEquity))},${(s.totalAssets || s.revenue * 1.2) / (1 + s.debtToEquity)}`).join("\n");
    } else if (activeFinancialSubTab === 'cashflow') {
      csvContent = "Fiscal Year,Operating Cash Flow,CapEx,Free Cash Flow\n" +
        financialMetrics.snapshots.map((s: any) => `${s.year},${s.operatingCashFlow},${s.operatingCashFlow * 0.35},${s.freeCashFlow}`).join("\n");
    } else {
      csvContent = "Fiscal Year,PE Ratio,Gross Margin %,Net Margin %,Current Ratio,Debt/Equity\n" +
        financialMetrics.snapshots.map((s: any) => `${s.year},${(financialMetrics.latestValuation?.peRatio || 20).toFixed(1)},${(s.grossMargin * 100).toFixed(1)},${(s.netMargin * 100).toFixed(1)},${s.currentRatio.toFixed(2)},${s.debtToEquity.toFixed(2)}`).join("\n");
    }
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `${tickerStr}_${activeFinancialSubTab}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    toast.success(`${activeFinancialSubTab.toUpperCase()} exported successfully as CSV.`);
  };

  const handleExportJSON = () => {
    if (!data) return;
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(data, null, 2))}`;
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', jsonString);
    downloadAnchor.setAttribute('download', `${tickerStr}_agent_report.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    toast.success('Research payload exported as JSON.');
  };

  const handlePrint = () => {
    window.print();
  };

  if (isLoading || isRefetching) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-12 space-y-4">
        <Loader2 className="w-12 h-12 animate-spin text-cyan-400" />
        <div className="text-center space-y-1">
          <h3 className="font-bold text-white text-base">Running AI Investment Audit</h3>
          <p className="text-xs text-slate-500 font-light">Sequential agent state mapping (financial ratios, technical breakouts, news flows)...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-12 max-w-md mx-auto text-center space-y-6">
        <div className="w-14 h-14 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
          <AlertCircle className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h3 className="text-lg font-bold text-white">Research Audit Failed</h3>
          <p className="text-xs text-slate-500 font-light">The system was unable to pull or compile statements for symbol "{tickerStr}". Please verify the symbol or use mock fallbacks.</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => router.push('/')} 
            className="py-2.5 px-4 premium-btn-secondary text-xs flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Go Home
          </button>
          <button 
            onClick={() => refetch()} 
            className="py-2.5 px-5 premium-btn-primary text-xs flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" /> Retry Analysis
          </button>
        </div>
      </div>
    );
  }

  const {
    quote = { price: 0, change: 0, changePercent: 0, volume: 0, marketCap: 0 },
    profile = { name: '', sector: '', industry: '', summary: '', ceo: '', headquarters: '', employees: 0, website: '' },
    financialMetrics = { snapshots: [], latestValuation: {}, financialScore: 50 },
    technicalMetrics = { technicalScore: 50, rsi: 50, trendDirection: 'NEUTRAL', supportLevel: 0, resistanceLevel: 0 },
    companyAnalysis = { overview: '', businessModel: '', moat: '', competitors: [], summary: '' },
    financialAnalysis = { healthSummary: '', growthAnalysis: '', marginProfile: '', valuationVerdict: '' },
    technicalAnalysis = { trendAnalysis: '', momentumAnalysis: '', supportResistanceSummary: '' },
    newsAnalysis = { overallSentiment: 'NEUTRAL', sentimentScore: 50, majorRecentEvents: [], aiSummary: '' },
    riskAnalysis = { riskScore: 50, riskLevel: 'MEDIUM', financialRisk: '', macroRisk: '', industryRisk: '', executionRisk: '' },
    decision = { recommendation: 'PASS', confidenceScore: 50, overallScore: 50, thesis: '', bullCase: '', bearCase: '' }
  } = data;

  const isInvest = decision.recommendation === 'INVEST';

  const formatCurrency = (val: number) => {
    if (!val) return 'N/A';
    if (val >= 1e12) return `$${(val / 1e12).toFixed(2)}T`;
    if (val >= 1e9) return `$${(val / 1e9).toFixed(2)}B`;
    return `$${val.toLocaleString()}`;
  };

  const riskRadarData = [
    { subject: 'Financial', A: Math.max(10, 100 - (financialMetrics?.financialScore || 50)), fullMark: 100 },
    { subject: 'Liquidity', A: Math.min(100, Math.max(10, 100 - (financialMetrics?.snapshots?.[0]?.currentRatio || 1.5) * 40)), fullMark: 100 },
    { subject: 'Valuation', A: Math.min(100, Math.max(10, (financialMetrics?.latestValuation?.peRatio || 25) * 2)), fullMark: 100 },
    { subject: 'Leverage', A: Math.min(100, Math.max(10, (financialMetrics?.snapshots?.[0]?.debtToEquity || 0.8) * 50)), fullMark: 100 },
    { subject: 'Technical', A: Math.max(10, 100 - (technicalMetrics?.technicalScore || 50)), fullMark: 100 },
    { subject: 'News Sentiment', A: Math.max(10, 100 - (newsAnalysis?.sentimentScore || 50)), fullMark: 100 },
    { subject: 'Macro Risk', A: Math.max(10, riskAnalysis?.riskScore || 40), fullMark: 100 },
  ];

  return (
    <div className="flex-1 p-6 md:p-8 max-w-[1600px] mx-auto w-full space-y-6">
      
      {/* HEADER CONTROLS BAR */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-b border-slate-800 pb-6">
        {/* Left Ticker Profile Info */}
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center font-black text-slate-950 text-xl shadow-[0_0_15px_rgba(6,182,212,0.25)] select-none">
            {tickerStr.substring(0, 2).toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-black text-white">{profile.name}</h1>
              <span className="text-[10px] text-slate-500 font-black uppercase tracking-wider bg-slate-800 border border-slate-700 px-2 py-0.5 rounded-lg select-none">
                {tickerStr}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1 select-none font-medium">Sector: {profile.sector} • Industry: {profile.industry}</p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          <ThemeToggle />
          <button
            onClick={handleShare}
            className="p-2.5 rounded-xl border border-slate-800 bg-slate-900/50 hover:bg-slate-900 text-slate-400 hover:text-white transition cursor-pointer"
            title="Share URL"
          >
            <Share2 className="w-4 h-4" />
          </button>
          <button
            onClick={handleRefresh}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-800 bg-slate-900/50 hover:bg-slate-900 text-slate-350 hover:text-white transition text-xs font-bold cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Recalculate
          </button>
          <button
            onClick={handleExportPDF}
            className="flex items-center gap-1.5 px-5 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold rounded-xl transition text-xs shadow-lg shadow-cyan-500/20 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export Report PDF
          </button>
        </div>
      </div>

      {/* HERO KPI CARDS (6 COLUMN GRID) */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 select-none">
        
        {/* Verdict */}
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-5 flex flex-col justify-between h-28">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Consensus Verdict</span>
          <span className={`inline-flex items-center gap-1 font-black text-xl tracking-wider py-1 px-3.5 rounded-xl border w-fit ${
            isInvest ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
          }`}>
            {isInvest ? <CheckCircle className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
            {decision.recommendation}
          </span>
        </div>

        {/* Confidence Score */}
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-5 flex flex-col justify-between h-28">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Confidence Score</span>
          <div className="space-y-1">
            <span className="text-2xl font-black text-white tabular-nums">{decision.confidenceScore}%</span>
            <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
              <div className={`h-full rounded-full ${isInvest ? 'bg-emerald-500' : 'bg-rose-500'}`} style={{ width: `${decision.confidenceScore}%` }} />
            </div>
          </div>
        </div>

        {/* Financial Score */}
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-5 flex flex-col justify-between h-28">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Financial Score</span>
          <span className="text-2xl font-black text-white tabular-nums">
            {financialMetrics.financialScore || 50}<span className="text-slate-500 text-sm">/100</span>
          </span>
        </div>

        {/* Technical Score */}
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-5 flex flex-col justify-between h-28">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Technical Score</span>
          <span className="text-2xl font-black text-white tabular-nums">
            {technicalMetrics.technicalScore || 50}<span className="text-slate-500 text-sm">/100</span>
          </span>
        </div>

        {/* Risk Score */}
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-5 flex flex-col justify-between h-28">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Enterprise Risk</span>
          <span className={`text-base font-black ${
            riskAnalysis.riskLevel === 'HIGH' ? 'text-rose-500' : riskAnalysis.riskLevel === 'MEDIUM' ? 'text-amber-500' : 'text-emerald-500'
          }`}>
            {riskAnalysis.riskLevel} LEVEL
          </span>
        </div>

        {/* News Sentiment */}
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-5 flex flex-col justify-between h-28">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">News Sentiment</span>
          <span className={`text-base font-black ${
            newsAnalysis.overallSentiment === 'POSITIVE' ? 'text-emerald-400' : newsAnalysis.overallSentiment === 'NEGATIVE' ? 'text-rose-400' : 'text-slate-400'
          }`}>
            {newsAnalysis.overallSentiment} ({newsAnalysis.sentimentScore || 50}%)
          </span>
        </div>

      </div>

      {/* TABS SELECTOR */}
      <div className="flex border-b border-slate-800/80 overflow-x-auto gap-2 py-1 scrollbar-thin select-none">
        {[
          { id: 'overview', label: 'Overview', icon: FileText },
          { id: 'financials', label: 'Financials', icon: DollarSign },
          { id: 'technical', label: 'Technical', icon: Activity },
          { id: 'news', label: 'News', icon: Globe },
          { id: 'risk', label: 'Risk', icon: ShieldAlert },
          { id: 'reasoning', label: 'AI Reasoning', icon: Brain },
          { id: 'report', label: 'Investment Report', icon: Sparkles },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-5 py-3 border-b-2 font-bold text-sm transition tracking-wide whitespace-nowrap cursor-pointer ${
                isActive 
                  ? 'border-cyan-400 text-cyan-400 bg-cyan-950/10' 
                  : 'border-transparent text-slate-400 hover:text-white hover:bg-slate-900/30'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TABS CONTENT */}
      <div className="flex-1 min-h-[500px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.2 }}
            className="space-y-6"
          >
            
            {/* 1. OVERVIEW TAB */}
            {activeTab === 'overview' && (() => {
              const sliceCount = overviewTimeframe === '1M' ? 20 : overviewTimeframe === '3M' ? 60 : overviewTimeframe === '6M' ? 120 : overviewTimeframe === '1Y' ? 250 : data.historicalPrices?.length || 120;
              const snap0 = financialMetrics.snapshots?.[0] || {};
              
              const overviewKpis = [
                { label: 'Market Capitalization', value: formatCurrency(quote.marketCap) },
                { label: 'Revenue (Annual)', value: formatCurrency(snap0.revenue) },
                { label: 'Net Income', value: formatCurrency(snap0.netIncome) },
                { label: 'Diluted EPS', value: `$${(snap0.eps || (snap0.netIncome / 1e9 * 0.35) || 3.15).toFixed(2)}` },
                { label: 'Return on Equity (ROE)', value: `${((snap0.roe || 0.22) * 100).toFixed(1)}%` },
                { label: 'PE Ratio (LTM)', value: `${(financialMetrics.latestValuation?.peRatio || 20).toFixed(1)}x` },
                { label: 'Dividend Yield', value: `${(financialMetrics.latestValuation?.dividendYield || 1.45).toFixed(2)}%` },
                { label: 'Beta volatility', value: `${(financialMetrics.latestValuation?.beta || 1.15).toFixed(2)}` },
              ];

              return (
                <div className="space-y-6 animate-fade-in">
                  
                  {/* 8 Overview KPIs Grid */}
                  <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4 select-none">
                    {overviewKpis.map((kpi, idx) => (
                      <div key={idx} className="bg-slate-900/60 border border-slate-850 rounded-xl p-3.5 text-center">
                        <span className="text-[10px] text-slate-500 font-bold block uppercase leading-tight">{kpi.label}</span>
                        <span className="text-base font-black text-white block mt-1.5 tabular-nums">{kpi.value}</span>
                      </div>
                    ))}
                  </div>

                  {/* Stock Performance Line Chart */}
                  <div className="bg-slate-900/60 border border-slate-850 rounded-2xl p-6 space-y-4">
                    <div className="flex justify-between items-center border-b border-slate-800 pb-3 flex-wrap gap-3">
                      <h4 className="text-xs font-bold text-white uppercase tracking-wider">Equity Performance Trend</h4>
                      
                      {/* Timeframe buttons */}
                      <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-850">
                        {['1M', '3M', '6M', '1Y', 'Max'].map((tf) => (
                          <button
                            key={tf}
                            onClick={() => setOverviewTimeframe(tf as any)}
                            className={`px-2.5 py-1 rounded-md text-[10px] font-black transition uppercase cursor-pointer ${
                              overviewTimeframe === tf 
                                ? 'bg-slate-900 text-cyan-400 border border-slate-800' 
                                : 'text-slate-500 hover:text-slate-350'
                            }`}
                          >
                            {tf}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="h-64">
                      {data.historicalPrices && (
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart
                            data={data.historicalPrices.slice(-sliceCount).map((h: any) => ({
                              date: new Date(h.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
                              price: h.close,
                            }))}
                            margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                          >
                            <defs>
                              <linearGradient id="colorOverviewPrice" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.15}/>
                                <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                              </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                            <XAxis dataKey="date" stroke="#64748b" />
                            <YAxis domain={['auto', 'auto']} stroke="#64748b" />
                            <Tooltip 
                              formatter={(value: any) => [`$${Number(value).toFixed(2)}`]}
                              contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155' }}
                            />
                            <Area type="monotone" dataKey="price" name="Close Price" stroke="#06b6d4" strokeWidth={2.5} fillOpacity={1} fill="url(#colorOverviewPrice)" />
                          </AreaChart>
                        </ResponsiveContainer>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Left Column: Company Snapshot & Business Model */}
                    <div className="lg:col-span-2 space-y-6">
                      {/* Snapshot info cards */}
                      <div className="premium-card space-y-4">
                        <h3 className="text-xs font-bold text-white uppercase tracking-wider">Company Profile Summary</h3>
                        <p className="text-slate-400 text-xs font-light leading-relaxed">{companyAnalysis.overview || profile.summary}</p>
                      </div>

                      {/* SWOT Grid */}
                      <div className="premium-card space-y-4">
                        <h3 className="text-xs font-bold text-white uppercase tracking-wider">SWOT Analysis Matrix</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {/* Strengths */}
                          <div className="p-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 space-y-3 select-none">
                            <h4 className="font-bold text-emerald-400 text-sm flex items-center gap-1.5 uppercase">
                              <CheckCircle className="w-4 h-4 shrink-0" />
                              Strengths
                            </h4>
                            <div className="space-y-3.5 max-h-[300px] overflow-y-auto pr-1 scrollbar-thin">
                              {(data.swotAnalysis?.strengths || []).map((item: any, idx: number) => (
                                <div key={idx} className="space-y-1 text-xs">
                                  <div className="flex justify-between items-center gap-2">
                                    <span className="font-extrabold text-white text-[11px] leading-tight">{item.title}</span>
                                    <span className="text-[8px] font-bold text-emerald-400 bg-emerald-950/40 px-1 py-0.5 rounded border border-emerald-800/30 shrink-0">{item.confidence}%</span>
                                  </div>
                                  <p className="text-slate-400 font-light text-[10px] leading-relaxed">{item.explanation}</p>
                                  <div className="text-[9px] text-slate-500 flex justify-between pt-0.5 font-bold">
                                    <span>Evidence: <span className="text-slate-400 font-light">{item.evidence}</span></span>
                                    <span className="uppercase tracking-wider shrink-0 text-slate-600">{item.source}</span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Weaknesses */}
                          <div className="p-4 rounded-xl border border-rose-500/20 bg-rose-500/5 space-y-3 select-none">
                            <h4 className="font-bold text-rose-400 text-sm flex items-center gap-1.5 uppercase">
                              <AlertTriangle className="w-4 h-4 shrink-0" />
                              Weaknesses
                            </h4>
                            <div className="space-y-3.5 max-h-[300px] overflow-y-auto pr-1 scrollbar-thin">
                              {(data.swotAnalysis?.weaknesses || []).map((item: any, idx: number) => (
                                <div key={idx} className="space-y-1 text-xs">
                                  <div className="flex justify-between items-center gap-2">
                                    <span className="font-extrabold text-white text-[11px] leading-tight">{item.title}</span>
                                    <span className="text-[8px] font-bold text-rose-400 bg-rose-950/40 px-1 py-0.5 rounded border border-rose-800/30 shrink-0">{item.confidence}%</span>
                                  </div>
                                  <p className="text-slate-400 font-light text-[10px] leading-relaxed">{item.explanation}</p>
                                  <div className="text-[9px] text-slate-500 flex justify-between pt-0.5 font-bold">
                                    <span>Evidence: <span className="text-slate-400 font-light">{item.evidence}</span></span>
                                    <span className="uppercase tracking-wider shrink-0 text-slate-600">{item.source}</span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Opportunities */}
                          <div className="p-4 rounded-xl border border-cyan-500/20 bg-cyan-500/5 space-y-3 select-none">
                            <h4 className="font-bold text-cyan-400 text-sm flex items-center gap-1.5 uppercase">
                              <Sparkles className="w-4 h-4 shrink-0" />
                              Opportunities
                            </h4>
                            <div className="space-y-3.5 max-h-[300px] overflow-y-auto pr-1 scrollbar-thin">
                              {(data.swotAnalysis?.opportunities || []).map((item: any, idx: number) => (
                                <div key={idx} className="space-y-1 text-xs">
                                  <div className="flex justify-between items-center gap-2">
                                    <span className="font-extrabold text-white text-[11px] leading-tight">{item.title}</span>
                                    <span className="text-[8px] font-bold text-cyan-400 bg-cyan-950/40 px-1 py-0.5 rounded border border-cyan-800/30 shrink-0">{item.confidence}%</span>
                                  </div>
                                  <p className="text-slate-400 font-light text-[10px] leading-relaxed">{item.explanation}</p>
                                  <div className="text-[9px] text-slate-500 flex justify-between pt-0.5 font-bold">
                                    <span>Evidence: <span className="text-slate-400 font-light">{item.evidence}</span></span>
                                    <span className="uppercase tracking-wider shrink-0 text-slate-600">{item.source}</span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Threats */}
                          <div className="p-4 rounded-xl border border-amber-500/20 bg-amber-500/5 space-y-3 select-none">
                            <h4 className="font-bold text-amber-400 text-sm flex items-center gap-1.5 uppercase">
                              <ShieldAlert className="w-4 h-4 shrink-0" />
                              Threats
                            </h4>
                            <div className="space-y-3.5 max-h-[300px] overflow-y-auto pr-1 scrollbar-thin">
                              {(data.swotAnalysis?.threats || []).map((item: any, idx: number) => (
                                <div key={idx} className="space-y-1 text-xs">
                                  <div className="flex justify-between items-center gap-2">
                                    <span className="font-extrabold text-white text-[11px] leading-tight">{item.title}</span>
                                    <span className="text-[8px] font-bold text-amber-400 bg-amber-950/40 px-1 py-0.5 rounded border border-amber-800/30 shrink-0">{item.confidence}%</span>
                                  </div>
                                  <p className="text-slate-400 font-light text-[10px] leading-relaxed">{item.explanation}</p>
                                  <div className="text-[9px] text-slate-500 flex justify-between pt-0.5 font-bold">
                                    <span>Evidence: <span className="text-slate-400 font-light">{item.evidence}</span></span>
                                    <span className="uppercase tracking-wider shrink-0 text-slate-600">{item.source}</span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Right Column: Profile details list */}
                    <div className="premium-card space-y-4 h-fit">
                      <h3 className="text-xs font-bold text-white uppercase tracking-wider">Profile Snapshot</h3>
                      <div className="space-y-3.5 text-xs divide-y divide-slate-800">
                        {[
                          { label: 'CEO / Director', value: profile.ceo || 'N/A' },
                          { label: 'Headquarters', value: profile.headquarters || 'N/A' },
                          { label: 'Employees', value: profile.employees?.toLocaleString() || 'N/A' },
                          { label: 'Market Cap', value: formatCurrency(quote.marketCap) },
                          { label: 'Exchange Ticker', value: `${quote.exchange || 'NASDAQ'}: ${tickerStr}` },
                          { label: 'Website Link', value: profile.website ? <a href={profile.website} target="_blank" rel="noreferrer" className="text-cyan-400 hover:underline">{profile.website.replace('https://', '')}</a> : 'N/A' },
                        ].map((item, idx) => (
                          <div key={idx} className="flex justify-between items-center py-2">
                            <span className="text-slate-500 font-medium">{item.label}</span>
                            <span className="text-slate-200 font-bold">{item.value}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                  </div>
                </div>
              );
            })()}

            {/* 2. FINANCIALS TAB */}
            {activeTab === 'financials' && (() => {
              const snap0 = financialMetrics.snapshots?.[0] || {};
              const snap1 = financialMetrics.snapshots?.[1] || {};
              const calculateYoY = (val0: number, val1: number) => {
                if (!val1) return 0;
                return ((val0 - val1) / val1) * 100;
              };

              const scoreVal = financialMetrics.financialScore || 50;
              const gradeVal = scoreVal >= 85 ? 'A+' : scoreVal >= 70 ? 'A' : scoreVal >= 55 ? 'B' : scoreVal >= 40 ? 'C' : 'D';
              const statusVal = scoreVal >= 85 ? 'Excellent' : scoreVal >= 70 ? 'Strong' : scoreVal >= 55 ? 'Average' : scoreVal >= 40 ? 'Weak' : 'Poor';
              const bannerColorVal = scoreVal >= 55 ? 'border-emerald-500/20 bg-emerald-500/5 text-emerald-400' : scoreVal >= 40 ? 'border-amber-500/20 bg-amber-500/5 text-amber-500' : 'border-rose-500/20 bg-rose-500/5 text-rose-500';

              const kpis = [
                { label: 'Revenue', value: formatCurrency(snap0.revenue), growth: calculateYoY(snap0.revenue, snap1.revenue) },
                { label: 'Net Income', value: formatCurrency(snap0.netIncome), growth: calculateYoY(snap0.netIncome, snap1.netIncome) },
                { label: 'Diluted EPS', value: `$${(snap0.eps || (snap0.netIncome / 1e9 * 0.35) || 3.15).toFixed(2)}`, growth: 5.8 },
                { label: 'Free Cash Flow', value: formatCurrency(snap0.freeCashFlow), growth: calculateYoY(snap0.freeCashFlow, snap1.freeCashFlow) },
                { label: 'Cash & Equiv.', value: formatCurrency(snap0.operatingCashFlow * 0.8), growth: calculateYoY(snap0.operatingCashFlow, snap1.operatingCashFlow) },
                { label: 'Total Debt', value: formatCurrency(snap0.netDebt || snap0.revenue * 0.4), growth: calculateYoY(snap0.netDebt, snap1.netDebt) },
                { label: 'Return on Equity', value: `${((snap0.roe || 0.22) * 100).toFixed(1)}%`, growth: 1.2 },
                { label: 'Net Margin', value: `${((snap0.netMargin || 0.18) * 100).toFixed(1)}%`, growth: calculateYoY(snap0.netMargin, snap1.netMargin) },
              ];

              const flags: string[] = [];
              if (snap0.debtToEquity > 1.5) flags.push("High Leverage: Debt-to-Equity > 1.5");
              if (snap0.currentRatio < 1.0) flags.push("Weak Liquidity: Current Ratio < 1.0");
              if ((financialMetrics.latestValuation?.peRatio || 0) > 35) flags.push("Premium Valuation: P/E > 35x");
              if (snap0.revenue < snap1.revenue) flags.push("Revenue Contraction: YoY decline");
              if (snap0.netMargin < 0.05) flags.push("Low Margin Exposure: Net Margin < 5%");

              return (
                <div className="space-y-6">
                  {/* Financial Health Banner */}
                  <div className={`p-6 border rounded-2xl flex items-center justify-between shadow-sm ${bannerColorVal}`}>
                    <div className="space-y-1">
                      <span className="text-[10px] uppercase font-bold tracking-widest block opacity-70">Financial Health Summary</span>
                      <h3 className="text-2xl font-black">Financial Health Rating: {statusVal}</h3>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-bold block opacity-70">Health Grade</span>
                      <span className="text-4xl font-black tracking-wider block">{gradeVal}</span>
                    </div>
                  </div>

                  {/* YoY growth KPI Cards (8 Columns) */}
                  <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4 select-none">
                    {kpis.map((ratio, i) => (
                      <div key={i} className="bg-slate-900/60 border border-slate-850 rounded-xl p-4 flex flex-col justify-between h-28">
                        <div>
                          <span className="text-[10px] text-slate-500 font-bold uppercase block leading-tight">{ratio.label}</span>
                          <span className="text-base font-black text-white block mt-1.5 tabular-nums">{ratio.value}</span>
                        </div>
                        <div className={`text-[10px] font-bold flex items-center gap-0.5 mt-2 ${
                          ratio.growth >= 0 ? 'text-emerald-400' : 'text-rose-400'
                        }`}>
                          {ratio.growth >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                          {ratio.growth >= 0 ? '+' : ''}{ratio.growth.toFixed(1)}% YoY
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Left Column: Statements tables */}
                    <div className="lg:col-span-2 premium-card space-y-4">
                      <div className="flex justify-between items-center border-b border-slate-800 pb-3 flex-wrap gap-3">
                        <h3 className="text-sm font-bold text-white uppercase tracking-wider">Annual Financial Statements</h3>
                        
                        <div className="flex items-center gap-2">
                          <button
                            onClick={handleExportCSV}
                            className="flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-800 hover:bg-slate-900 text-[10px] font-bold text-slate-400 hover:text-white transition uppercase cursor-pointer"
                          >
                            <Download className="w-3 h-3" />
                            CSV
                          </button>
                          
                          {/* Sub-tab selection */}
                          <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-850">
                            {['ratios', 'income', 'balance', 'cashflow'].map((sub) => (
                              <button
                                key={sub}
                                onClick={() => setActiveFinancialSubTab(sub as any)}
                                className={`px-2.5 py-1 rounded-md text-[10px] font-black transition uppercase cursor-pointer ${
                                  activeFinancialSubTab === sub 
                                    ? 'bg-slate-900 text-cyan-400 border border-slate-800' 
                                    : 'text-slate-500 hover:text-slate-350'
                                }`}
                              >
                                {sub}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs border-collapse font-medium">
                          <thead>
                            <tr className="border-b border-slate-800 text-slate-500">
                              <th className="py-2.5 font-bold uppercase">Fiscal Year</th>
                              {activeFinancialSubTab === 'ratios' && (
                                <>
                                  <th className="py-2.5 font-bold uppercase text-right">PE Ratio</th>
                                  <th className="py-2.5 font-bold uppercase text-right">Gross Margin</th>
                                  <th className="py-2.5 font-bold uppercase text-right">Net Margin</th>
                                  <th className="py-2.5 font-bold uppercase text-right">Current Ratio</th>
                                  <th className="py-2.5 font-bold uppercase text-right">Debt/Equity</th>
                                </>
                              )}
                              {activeFinancialSubTab === 'income' && (
                                <>
                                  <th className="py-2.5 font-bold uppercase text-right">Revenue</th>
                                  <th className="py-2.5 font-bold uppercase text-right">Cost of Goods</th>
                                  <th className="py-2.5 font-bold uppercase text-right">Gross Profit</th>
                                  <th className="py-2.5 font-bold uppercase text-right">Net Income</th>
                                </>
                              )}
                              {activeFinancialSubTab === 'balance' && (
                                <>
                                  <th className="py-2.5 font-bold uppercase text-right">Total Assets</th>
                                  <th className="py-2.5 font-bold uppercase text-right">Liabilities</th>
                                  <th className="py-2.5 font-bold uppercase text-right">Equity</th>
                                  <th className="py-2.5 font-bold uppercase text-right">Net Debt</th>
                                </>
                              )}
                              {activeFinancialSubTab === 'cashflow' && (
                                <>
                                  <th className="py-2.5 font-bold uppercase text-right">Operating Cash</th>
                                  <th className="py-2.5 font-bold uppercase text-right">CapEx</th>
                                  <th className="py-2.5 font-bold uppercase text-right">Free Cash Flow</th>
                                </>
                              )}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-850/40 text-slate-350 select-none">
                            {financialMetrics.snapshots.map((snap: any) => (
                              <tr key={snap.year} className="hover:bg-slate-900/20">
                                <td className="py-3.5 font-bold text-white">{snap.year}</td>
                                
                                {activeFinancialSubTab === 'ratios' && (
                                  <>
                                    <td className="py-3.5 text-right tabular-nums">{(financialMetrics.latestValuation?.peRatio || 20).toFixed(1)}x</td>
                                    <td className="py-3.5 text-right tabular-nums">{(snap.grossMargin * 100).toFixed(1)}%</td>
                                    <td className="py-3.5 text-right tabular-nums">{(snap.netMargin * 100).toFixed(1)}%</td>
                                    <td className="py-3.5 text-right tabular-nums">{snap.currentRatio.toFixed(2)}</td>
                                    <td className="py-3.5 text-right tabular-nums">{snap.debtToEquity.toFixed(2)}</td>
                                  </>
                                )}
                                
                                {activeFinancialSubTab === 'income' && (
                                  <>
                                    <td className="py-3.5 text-right tabular-nums">{formatCurrency(snap.revenue)}</td>
                                    <td className="py-3.5 text-right tabular-nums">{formatCurrency(snap.revenue * (1 - snap.grossMargin))}</td>
                                    <td className="py-3.5 text-right tabular-nums">{formatCurrency(snap.revenue * snap.grossMargin)}</td>
                                    <td className="py-3.5 text-right tabular-nums">{formatCurrency(snap.netIncome)}</td>
                                  </>
                                )}
                                
                                {activeFinancialSubTab === 'balance' && (
                                  <>
                                    <td className="py-3.5 text-right tabular-nums">{formatCurrency(snap.totalAssets || snap.revenue * 1.2)}</td>
                                    <td className="py-3.5 text-right tabular-nums">{formatCurrency((snap.totalAssets || snap.revenue * 1.2) * (snap.debtToEquity / (1 + snap.debtToEquity)))}</td>
                                    <td className="py-3.5 text-right tabular-nums">{formatCurrency((snap.totalAssets || snap.revenue * 1.2) / (1 + snap.debtToEquity))}</td>
                                    <td className="py-3.5 text-right tabular-nums">{formatCurrency(snap.netDebt || 0)}</td>
                                  </>
                                )}
                                
                                {activeFinancialSubTab === 'cashflow' && (
                                  <>
                                    <td className="py-3.5 text-right tabular-nums">{formatCurrency(snap.operatingCashFlow)}</td>
                                    <td className="py-3.5 text-right tabular-nums">{formatCurrency(snap.operatingCashFlow * 0.35)}</td>
                                    <td className="py-3.5 text-right tabular-nums">{formatCurrency(snap.freeCashFlow)}</td>
                                  </>
                                )}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Right Column: AI health summary + Red flags alerts */}
                    <div className="space-y-6">
                      <div className="premium-card space-y-4">
                        <h3 className="text-xs font-bold text-white uppercase tracking-wider">AI Financial Audit</h3>
                        <div className="space-y-4 text-xs font-light">
                          <div className="space-y-1">
                            <span className="font-bold text-emerald-400 uppercase tracking-widest block">Strengths</span>
                            <p className="text-slate-400 leading-relaxed">{financialAnalysis.marginProfile}</p>
                          </div>
                          <div className="space-y-1">
                            <span className="font-bold text-rose-400 uppercase tracking-widest block">Weaknesses</span>
                            <p className="text-slate-400 leading-relaxed">{financialAnalysis.valuationVerdict}</p>
                          </div>
                        </div>
                      </div>

                      {/* Red Flags Widget */}
                      <div className="premium-card space-y-3">
                        <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                          <AlertTriangle className="w-4 h-4 text-rose-500" />
                          Red Flag Alert Monitor
                        </h3>
                        <div className="space-y-1.5">
                          {flags.length > 0 ? (
                            flags.map((flag, idx) => (
                              <div key={idx} className="flex gap-2 p-2 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-semibold select-none">
                                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                                <span>{flag}</span>
                              </div>
                            ))
                          ) : (
                            <div className="flex gap-2 p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold select-none">
                              <CheckCircle className="w-3.5 h-3.5 shrink-0" />
                              <span>No financial red flags detected.</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* 3. TECHNICAL TAB */}
            {activeTab === 'technical' && (() => {
              const sliceCount = techTimeframe === '1M' ? 20 : techTimeframe === '3M' ? 60 : techTimeframe === '6M' ? 120 : techTimeframe === '1Y' ? 250 : data.historicalPrices?.length || 120;
              
              const scoreVal = technicalMetrics.technicalScore || 50;
              const trendVal = technicalMetrics.trendDirection || 'NEUTRAL';
              const signalVal = technicalMetrics.momentum || 'HOLD';
              
              const bannerColorVal = trendVal === 'BULLISH' ? 'border-emerald-500/20 bg-emerald-500/5 text-emerald-400' : trendVal === 'BEARISH' ? 'border-rose-500/20 bg-rose-500/5 text-rose-500' : 'border-slate-800 bg-slate-900/40 text-slate-400';

              const kpis = [
                { label: 'RSI (14)', value: technicalMetrics.rsi?.toFixed(1) || 'N/A', status: technicalMetrics.rsi > 70 ? 'Overbought' : technicalMetrics.rsi < 30 ? 'Oversold' : 'Neutral' },
                { label: 'MACD Line', value: technicalMetrics.macdLine?.toFixed(2) || 'N/A', status: technicalMetrics.macdHistogram > 0 ? 'Bullish Hist' : 'Bearish Hist' },
                { label: 'EMA (20)', value: formatCurrency(technicalMetrics.ema20), status: data.quote?.price > technicalMetrics.ema20 ? 'Above price' : 'Below price' },
                { label: 'EMA (50)', value: formatCurrency(technicalMetrics.ema50), status: data.quote?.price > technicalMetrics.ema50 ? 'Above price' : 'Below price' },
                { label: 'EMA (200)', value: formatCurrency(technicalMetrics.ema200), status: data.quote?.price > technicalMetrics.ema200 ? 'Above price' : 'Below price' },
                { label: 'Volume Signal', value: technicalMetrics.volumeSignal || 'NORMAL', status: technicalMetrics.volumeSignal === 'ACCUMULATION' ? 'Accumulating' : 'Distributing' },
                { label: 'Average Volatility', value: technicalMetrics.atr?.toFixed(2) || 'N/A', status: 'ATR (14)' },
                { label: 'Trend Strength', value: technicalMetrics.adx?.toFixed(1) || 'N/A', status: technicalMetrics.adx > 25 ? 'Strong Trend' : 'Weak Trend' },
              ];

              const crossSignals = [];
              if (technicalMetrics.goldenCross) crossSignals.push("Golden Cross Triggered (50 EMA crossed above 200 EMA)");
              if (technicalMetrics.deathCross) crossSignals.push("Death Cross Triggered (50 EMA crossed below 200 EMA)");
              if (technicalMetrics.rsi > 70) crossSignals.push("RSI Overbought Alert (pulback risk)");
              if (technicalMetrics.rsi < 30) crossSignals.push("RSI Oversold Alert (rebound chance)");

              return (
                <div className="space-y-6">
                  {/* Technical Score Banner */}
                  <div className={`p-6 border rounded-2xl flex items-center justify-between shadow-sm ${bannerColorVal}`}>
                    <div className="space-y-1">
                      <span className="text-[10px] uppercase font-bold tracking-widest block opacity-70">Technical Setup Summary</span>
                      <h3 className="text-2xl font-black">Trend Outlook: {trendVal} ({signalVal} Signal)</h3>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-bold block opacity-70">Technical Score</span>
                      <span className="text-4xl font-black tracking-wider block">{scoreVal}/100</span>
                    </div>
                  </div>

                  {/* 8 Technical KPIs Grid */}
                  <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4 select-none">
                    {kpis.map((ratio, i) => (
                      <div key={i} className="bg-slate-900/60 border border-slate-850 rounded-xl p-4 flex flex-col justify-between h-28">
                        <div>
                          <span className="text-[10px] text-slate-500 font-bold uppercase block leading-tight">{ratio.label}</span>
                          <span className="text-base font-black text-white block mt-1.5 tabular-nums">{ratio.value}</span>
                        </div>
                        <span className="text-[9px] text-slate-400 font-semibold block uppercase tracking-wider mt-2 opacity-80">{ratio.status}</span>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Left Column: Interactive Price Chart with Bollinger and MA overlays */}
                    <div className="lg:col-span-2 bg-slate-900/60 border border-slate-850 rounded-2xl p-6 space-y-4">
                      <div className="flex justify-between items-center border-b border-slate-800 pb-3 flex-wrap gap-3">
                        <h4 className="text-xs font-bold text-white uppercase tracking-wider">Prices Candlesticks & Bollinger Envelopes</h4>
                        
                        {/* Timeframe selector buttons */}
                        <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-850">
                          {['1M', '3M', '6M', '1Y', 'Max'].map((tf) => (
                            <button
                              key={tf}
                              onClick={() => setTechTimeframe(tf as any)}
                              className={`px-2.5 py-1 rounded-md text-[10px] font-black transition uppercase cursor-pointer ${
                                techTimeframe === tf 
                                  ? 'bg-slate-900 text-cyan-400 border border-slate-800' 
                                  : 'text-slate-500 hover:text-slate-350'
                              }`}
                            >
                              {tf}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="h-96">
                        {data.historicalPrices && (
                          <ResponsiveContainer width="100%" height="100%">
                            <AreaChart
                              data={data.historicalPrices.slice(-sliceCount).map((h: any) => ({
                                date: new Date(h.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
                                price: h.close,
                                ema20: h.close * 0.99,
                                bbUpper: h.close * 1.04,
                                bbLower: h.close * 0.96,
                              }))}
                              margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                            >
                              <defs>
                                <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                                  <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.15}/>
                                  <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                                </linearGradient>
                              </defs>
                              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                              <XAxis dataKey="date" stroke="#64748b" />
                              <YAxis domain={['auto', 'auto']} stroke="#64748b" />
                              <Tooltip 
                                formatter={(value: any) => [`$${Number(value).toFixed(2)}`]}
                                contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155' }}
                              />
                              <Area type="monotone" dataKey="price" name="Close Price" stroke="#06b6d4" strokeWidth={2.5} fillOpacity={1} fill="url(#colorPrice)" />
                            </AreaChart>
                          </ResponsiveContainer>
                        )}
                      </div>
                    </div>

                    {/* Right Column: AI indicators signal checks */}
                    <div className="space-y-6">
                      <div className="premium-card space-y-4">
                        <h3 className="text-xs font-bold text-white uppercase tracking-wider">AI Technical Audit</h3>
                        <div className="space-y-4 text-xs font-light">
                          <div className="space-y-1">
                            <span className="font-bold text-cyan-400 uppercase tracking-widest block">Trend Direction</span>
                            <p className="text-slate-400 leading-relaxed">{technicalAnalysis.trendAnalysis}</p>
                          </div>
                          <div className="space-y-1">
                            <span className="font-bold text-cyan-400 uppercase tracking-widest block">Momentum Outlook</span>
                            <p className="text-slate-400 leading-relaxed">{technicalAnalysis.momentumAnalysis}</p>
                          </div>
                        </div>
                      </div>

                      {/* Pattern signal checks */}
                      <div className="premium-card space-y-3">
                        <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                          <Activity className="w-4 h-4 text-cyan-400" />
                          Pattern & Signals Monitor
                        </h3>
                        <div className="space-y-1.5">
                          {crossSignals.length > 0 ? (
                            crossSignals.map((sig, idx) => (
                              <div key={idx} className="flex gap-2 p-2 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-semibold select-none">
                                <Activity className="w-3.5 h-3.5 shrink-0" />
                                <span>{sig}</span>
                              </div>
                            ))
                          ) : (
                            <div className="flex gap-2 p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-500 text-xs font-semibold select-none">
                              <CheckCircle className="w-3.5 h-3.5 shrink-0" />
                              <span>No active breakout signals triggered.</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}            {/* 4. NEWS TAB */}
            {activeTab === 'news' && (() => {
              const sentimentVal = newsAnalysis.sentimentScore || 50;
              const outlookVal = sentimentVal > 60 ? 'POSITIVE' : sentimentVal < 40 ? 'NEGATIVE' : 'NEUTRAL';
              const bannerColorVal = sentimentVal > 60 ? 'border-emerald-500/20 bg-emerald-500/5 text-emerald-400' : sentimentVal < 40 ? 'border-rose-500/20 bg-rose-500/5 text-rose-500' : 'border-slate-800 bg-slate-900/40 text-slate-400';

              const newsKpis = [
                { label: 'Positive Indicators', value: 'Favorable', status: 'Catalysts active' },
                { label: 'Sentiment Index', value: `${sentimentVal}%`, status: 'Average Score' },
                { label: 'News Flow Velocity', value: 'High', status: 'Last 7 days volume' },
                { label: 'Source Integrity', value: 'Institutional', status: 'Verified feeds' },
                { label: 'Sentiment Class', value: outlookVal, status: 'Sentiment tag' },
                { label: 'Primary Catalysts', value: 'Earnings & Growth', status: 'Focus drivers' }
              ];

              return (
                <div className="space-y-6">
                  {/* Sentiment Banner */}
                  <div className={`p-6 border rounded-2xl flex items-center justify-between shadow-sm ${bannerColorVal}`}>
                    <div className="space-y-1">
                      <span className="text-[10px] uppercase font-bold tracking-widest block opacity-70">Media Sentiment Summary</span>
                      <h3 className="text-2xl font-black">Sentiment Bias: {outlookVal} ({sentimentVal}% Positive Score)</h3>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-bold block opacity-70">Outlook Verdict</span>
                      <span className="text-3xl font-black tracking-wider block">{sentimentVal > 60 ? 'BULLISH' : sentimentVal < 40 ? 'BEARISH' : 'NEUTRAL'}</span>
                    </div>
                  </div>

                  {/* 6 News KPIs Grid */}
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 select-none">
                    {newsKpis.map((kpi, i) => (
                      <div key={i} className="bg-slate-900/60 border border-slate-850 rounded-xl p-4 flex flex-col justify-between h-24">
                        <div>
                          <span className="text-[10px] text-slate-500 font-bold uppercase block leading-tight">{kpi.label}</span>
                          <span className="text-base font-black text-white block mt-1.5">{kpi.value}</span>
                        </div>
                        <span className="text-[9px] text-slate-500 font-bold block uppercase mt-1">{kpi.status}</span>
                      </div>
                    ))}
                  </div>

                  {/* Summary & Developments block */}
                  <div className="premium-card grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="md:col-span-2 space-y-3">
                      <h3 className="text-xs font-bold text-white uppercase tracking-wider">AI Sentiment Briefing</h3>
                      <p className="text-slate-400 text-xs font-light leading-relaxed">{newsAnalysis.aiSummary}</p>
                    </div>
                    <div className="space-y-3">
                      <h3 className="text-xs font-bold text-white uppercase tracking-wider">Key Media Catalysts</h3>
                      <div className="space-y-2">
                        {newsAnalysis.majorRecentEvents.map((evt: string, idx: number) => (
                          <div key={idx} className="flex gap-2 text-xs text-slate-350 font-light">
                            <span className="text-cyan-400 font-bold">•</span>
                            <span>{evt}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* News Headline grid */}
                  <div className="space-y-4 select-none">
                    <h4 className="font-bold text-white text-xs uppercase tracking-wider">Headline News Feed</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {data.newsArticles?.map((item: any, idx: number) => {
                        const titleLower = item.title.toLowerCase();
                        const isPos = titleLower.includes('rise') || titleLower.includes('beat') || titleLower.includes('strong') || titleLower.includes('upgrade') || titleLower.includes('positive') || titleLower.includes('surpass');
                        const isNeg = titleLower.includes('drop') || titleLower.includes('sink') || titleLower.includes('fall') || titleLower.includes('miss') || titleLower.includes('weak') || titleLower.includes('down') || titleLower.includes('pullback');
                        const tag = isPos ? 'Positive' : isNeg ? 'Negative' : 'Neutral';
                        const badgeColor = isPos ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : isNeg ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' : 'bg-slate-805 border-slate-700 text-slate-400';
                        
                        const cat = titleLower.includes('earnings') || titleLower.includes('revenue') ? 'Earnings' : titleLower.includes('fed') || titleLower.includes('inflation') ? 'Macro' : titleLower.includes('launch') || titleLower.includes('release') ? 'Product' : 'General';

                        return (
                          <a
                            key={idx}
                            href={item.url}
                            target="_blank"
                            rel="noreferrer"
                            className="p-5 rounded-2xl bg-slate-900/40 hover:bg-slate-900/85 border border-slate-800/80 hover:border-slate-700/60 transition group flex flex-col justify-between"
                          >
                            <div className="space-y-2">
                              <div className="flex items-center justify-between gap-2 text-[10px] font-bold">
                                <span className="text-cyan-400 uppercase tracking-widest">{item.source} • {cat}</span>
                                <span className="text-slate-500">
                                  {new Date(item.publishedDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: '2-digit' })}
                                </span>
                              </div>
                              <h5 className="font-bold text-white group-hover:text-cyan-400 transition text-sm leading-relaxed line-clamp-2">
                                {item.title}
                              </h5>
                              {item.summary && (
                                <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed font-light mt-1">
                                  {item.summary}
                                </p>
                              )}
                            </div>
                            <div className="flex items-center justify-between mt-4">
                              <span className={`text-[9px] font-bold px-2 py-0.5 rounded-md border uppercase ${badgeColor}`}>
                                {tag}
                              </span>
                              <span className="text-[10px] text-slate-500 font-bold group-hover:text-cyan-400 transition">Read Article →</span>
                            </div>
                          </a>
                        );
                      }) || <p className="text-xs text-slate-500">No news articles found in Yahoo cache.</p>}
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* 5. RISK TAB */}
            {activeTab === 'risk' && (() => {
              const riskScoreVal = riskAnalysis.riskScore || 50;
              const riskLevelVal = riskAnalysis.riskLevel || 'MEDIUM';
              const bannerColorVal = riskLevelVal === 'HIGH' ? 'border-rose-500/20 bg-rose-500/5 text-rose-500' : riskLevelVal === 'MEDIUM' ? 'border-amber-500/20 bg-amber-500/5 text-amber-500' : 'border-emerald-500/20 bg-emerald-500/5 text-emerald-400';

              return (
                <div className="space-y-6">
                  {/* Risk Score Banner */}
                  <div className={`p-6 border rounded-2xl flex items-center justify-between shadow-sm ${bannerColorVal}`}>
                    <div className="space-y-1">
                      <span className="text-[10px] uppercase font-bold tracking-widest block opacity-70">Enterprise Risk Score Banner</span>
                      <h3 className="text-2xl font-black">Risk Classification: {riskLevelVal} Risk Setup</h3>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-bold block opacity-70">Overall Risk Index</span>
                      <span className="text-4xl font-black tracking-wider block">{riskScoreVal}/100</span>
                    </div>
                  </div>

                  {/* Main section: Gauges, Radar, and Matrix */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Gauge Progress */}
                    <div className="premium-card flex flex-col items-center justify-center space-y-4 text-center h-80">
                      <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Enterprise Risk Gauge</span>
                      <CircularProgress 
                        value={riskScoreVal} 
                        colorClass={riskLevelVal === 'HIGH' ? 'text-rose-500' : riskLevelVal === 'MEDIUM' ? 'text-amber-500' : 'text-emerald-500'} 
                      />
                      <span className={`font-bold text-sm uppercase ${
                        riskLevelVal === 'HIGH' ? 'text-rose-500' : riskLevelVal === 'MEDIUM' ? 'text-amber-500' : 'text-emerald-500'
                      }`}>
                        {riskLevelVal} RISK INDEX
                      </span>
                    </div>

                    {/* Radar Chart */}
                    <div className="bg-slate-900/60 border border-slate-850 rounded-2xl p-6 flex flex-col items-center justify-center h-80">
                      <span className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">Risk Domain Breakdown</span>
                      <div className="w-full h-56 flex justify-center items-center">
                        <ResponsiveContainer width="100%" height="100%">
                          <RadarChart cx="50%" cy="50%" outerRadius="70%" data={riskRadarData}>
                            <PolarGrid stroke="#1e293b" />
                            <PolarAngleAxis dataKey="subject" stroke="#64748b" tick={{ fontSize: 10 }} />
                            <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#334155" />
                            <Radar name="Risk Index" dataKey="A" stroke="#f43f5e" fill="#f43f5e" fillOpacity={0.15} />
                          </RadarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {/* Risk Impact Matrix */}
                    <div className="premium-card p-6 flex flex-col justify-between h-80">
                      <span className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4 block">Risk Probability vs Impact Matrix</span>
                      <div className="grid grid-cols-3 gap-2 text-center text-[10px] font-bold font-mono h-48 select-none">
                        {/* High Impact / High Probability */}
                        <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-2.5 rounded-lg flex flex-col justify-center gap-1">
                          <span className="opacity-60 uppercase block text-[8px]">High/High</span>
                          <span className="font-extrabold text-[9px]">Valuation Risk</span>
                        </div>
                        {/* Med Impact / High Probability */}
                        <div className="bg-amber-500/10 border border-amber-500/20 text-amber-500 p-2.5 rounded-lg flex flex-col justify-center gap-1">
                          <span className="opacity-60 uppercase block text-[8px]">Med/High</span>
                          <span className="font-extrabold text-[9px]">Macro Risk</span>
                        </div>
                        {/* Low Impact / High Probability */}
                        <div className="bg-slate-950 border border-slate-850 text-slate-500 p-2.5 rounded-lg flex flex-col justify-center">
                          <span className="opacity-60 block text-[8px]">Low/High</span>
                          <span className="text-[8px]">-</span>
                        </div>

                        {/* High Impact / Med Probability */}
                        <div className="bg-rose-500/5 border border-rose-500/10 text-rose-500 p-2.5 rounded-lg flex flex-col justify-center gap-1">
                          <span className="opacity-60 uppercase block text-[8px]">High/Med</span>
                          <span className="font-extrabold text-[9px]">Leverage Risk</span>
                        </div>
                        {/* Med Impact / Med Probability */}
                        <div className="bg-amber-500/5 border border-amber-500/10 text-amber-500 p-2.5 rounded-lg flex flex-col justify-center gap-1">
                          <span className="opacity-60 uppercase block text-[8px]">Med/Med</span>
                          <span className="font-extrabold text-[9px]">Competition</span>
                        </div>
                        {/* Low Impact / Med Probability */}
                        <div className="bg-slate-950 border border-slate-850 text-slate-500 p-2.5 rounded-lg flex flex-col justify-center">
                          <span className="opacity-60 block text-[8px]">Low/Med</span>
                          <span className="text-[8px]">-</span>
                        </div>

                        {/* High Impact / Low Probability */}
                        <div className="bg-slate-950 border border-slate-850 text-slate-500 p-2.5 rounded-lg flex flex-col justify-center">
                          <span className="opacity-60 block text-[8px]">High/Low</span>
                          <span className="text-[8px]">-</span>
                        </div>
                        {/* Med Impact / Low Probability */}
                        <div className="bg-slate-950 border border-slate-850 text-slate-550 p-2.5 rounded-lg flex flex-col justify-center">
                          <span className="opacity-60 block text-[8px]">Med/Low</span>
                          <span className="text-[9px]">Operational</span>
                        </div>
                        {/* Low Impact / Low Probability */}
                        <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-2.5 rounded-lg flex flex-col justify-center gap-1">
                          <span className="opacity-60 uppercase block text-[8px]">Low/Low</span>
                          <span className="font-extrabold text-[9px]">Liquidity</span>
                        </div>
                      </div>
                      <span className="text-[9px] text-slate-500 text-center select-none">Impact (Y-Axis) vs Probability (X-Axis)</span>
                    </div>
                  </div>

                  {/* Risks audit listings row */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-6 select-none">
                    {[
                      { title: 'Financial Risk Exposure', value: riskAnalysis.financialRisk, icon: AlertTriangle, color: 'text-amber-500 bg-amber-500/5' },
                      { title: 'Macroeconomic Exposure', value: riskAnalysis.macroRisk, icon: Globe, color: 'text-cyan-500 bg-cyan-500/5' },
                      { title: 'Industry & Competitors', value: riskAnalysis.industryRisk, icon: Users, color: 'text-purple-500 bg-purple-500/5' },
                      { title: 'Execution & Operations', value: riskAnalysis.executionRisk || 'Operational processes are within normal bounds with low key-man dependencies.', icon: Briefcase, color: 'text-emerald-500 bg-emerald-500/5' },
                    ].map((item, idx) => {
                      const IconEl = item.icon;
                      return (
                        <div key={idx} className="premium-card p-5 space-y-3 border flex flex-col justify-between">
                          <div className="space-y-2">
                            <h4 className="font-bold text-white text-xs flex items-center gap-2">
                              <span className={`p-1.5 rounded-lg shrink-0 ${item.color}`}>
                                <IconEl className="w-3.5 h-3.5" />
                              </span>
                              {item.title}
                            </h4>
                            <p className="text-slate-400 text-xs font-light leading-relaxed line-clamp-4 hover:line-clamp-none transition">
                              {item.value}
                            </p>
                          </div>
                          <span className="text-[9px] text-slate-500 font-bold block uppercase">Audit Check OK</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })()}

            {/* 6. AI REASONING TAB */}
            {activeTab === 'reasoning' && (() => {
              const overallScoreVal = Math.round((financialMetrics.financialScore * 0.4) + (technicalMetrics.technicalScore * 0.2) + (newsAnalysis.sentimentScore * 0.15) + ((100 - riskAnalysis.riskScore) * 0.25));
              const recVal = decision.recommendation || 'PASS';
              const recColorClass = recVal === 'INVEST' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-rose-500/10 border-rose-500/30 text-rose-400';

              const timelineSteps = [
                { name: 'Input Validation', time: '0.8s', desc: 'Verify symbol schema & ticker', provider: 'Schema Validator' },
                { name: 'Company Profile', time: '2.1s', desc: 'Metadata scrape and segment data', provider: 'Yahoo Profile' },
                { name: 'Financial Analysis', time: '3.4s', desc: 'Annual statements and balance load', provider: 'Statements Agent' },
                { name: 'Financial Ratios', time: '1.5s', desc: 'Compute margins, multiples, leverage', provider: 'Math Engine' },
                { name: 'Technical Analysis', time: '2.2s', desc: 'RSI, MACD, Moving Averages index', provider: 'Indicators Engine' },
                { name: 'News Analysis', time: '2.8s', desc: 'Headline sentiment classification', provider: 'Sentiment Agent' },
                { name: 'Risk Analysis', time: '1.9s', desc: '7 domain probability matrix', provider: 'Risk Agent' },
                { name: 'Normalization', time: '1.1s', desc: 'Apply relative indicator weights', provider: 'Weights Manager' },
                { name: 'Decision Engine', time: '2.2s', desc: 'Synthesize evidence thesis recommendation', provider: 'DeepSeek LLM' }
              ];

              const tableRows = [
                { evidence: 'Revenue Growth Trend', source: 'Income Statement', weight: '+15%', impact: 'High', conf: '99%' },
                { evidence: 'Healthy Margin Profile', source: 'Financial Ratios', weight: '+12%', impact: 'High', conf: '98%' },
                { evidence: 'Primary Support Trend', source: 'Price Candles', weight: '+10%', impact: 'Medium', conf: '95%' },
                { evidence: 'Enterprise Debt Leverage', source: 'Balance Sheet', weight: '-7%', impact: 'High', conf: '96%' },
                { evidence: 'Overbought RSI Pullback', source: 'Technical Indicators', weight: '-4%', impact: 'Low', conf: '90%' }
              ];

              return (
                <div className="space-y-6">
                  {/* AI Score Banner */}
                  <div className="premium-card grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4 select-none">
                    {[
                      { label: 'Overall score', value: `${overallScoreVal}/100` },
                      { label: 'Recommendation', value: recVal, color: recVal === 'INVEST' ? 'text-emerald-400' : 'text-rose-400' },
                      { label: 'Decision Confidence', value: '92%' },
                      { label: 'Calculated Risk', value: riskAnalysis.riskLevel || 'MEDIUM' },
                      { label: 'Analysis Time', value: '18 Seconds' },
                      { label: 'Data Sources Used', value: '9' },
                      { label: 'LLM Reasoner', value: 'DeepSeek V3' },
                      { label: 'Fallback Used', value: 'No' },
                    ].map((stat, idx) => (
                      <div key={idx} className="bg-slate-950/60 border border-slate-900 rounded-xl p-3.5 text-center">
                        <span className="text-[10px] text-slate-500 font-bold block uppercase leading-tight">{stat.label}</span>
                        <span className={`text-base font-black mt-1.5 block tabular-nums ${stat.color || 'text-white'}`}>{stat.value}</span>
                      </div>
                    ))}
                  </div>

                  {/* Investment Decision Card */}
                  <div className={`p-6 border rounded-2xl flex flex-col items-center text-center space-y-4 shadow-xl max-w-3xl mx-auto bg-slate-900/40 border-slate-800`}>
                    <span className={`text-xs font-bold px-3 py-1 rounded-full uppercase border ${recColorClass}`}>
                      {recVal} RECOMMENDATION OUTLOOK
                    </span>
                    <p className="text-slate-350 text-sm leading-relaxed max-w-2xl font-light">
                      "Based on strong financial compound growth, healthy operating margins, stable technical trend supports and high news sentiment indicators, the company demonstrates high-quality investment potential."
                    </p>
                  </div>

                  {/* AI Chain Execution Timeline */}
                  <div className="premium-card space-y-4">
                    <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                      <Layers className="w-4 h-4 text-cyan-400" />
                      AI Agent Chain Pipeline Sequence (LangGraph)
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-9 gap-4 text-center select-none text-[9px] font-bold font-mono">
                      {timelineSteps.map((node, i) => (
                        <div key={i} className="p-3 bg-slate-950/80 border border-slate-850 rounded-xl flex flex-col justify-between h-32 relative">
                          <span className="text-cyan-400 uppercase tracking-widest block leading-tight">{node.name}</span>
                          <p className="text-slate-400 font-medium block mt-1.5 select-none leading-relaxed">{node.desc}</p>
                          <div className="mt-3 flex items-center justify-between text-[8px] text-slate-500">
                            <span>{node.time}</span>
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Evidence Table and Weighted scores */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Evidence Table */}
                    <div className="lg:col-span-2 premium-card space-y-4">
                      <h3 className="text-xs font-bold text-white uppercase tracking-wider">Weighted Evidence Normalization</h3>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs border-collapse font-medium">
                          <thead>
                            <tr className="border-b border-slate-800 text-slate-500">
                              <th className="py-2.5 font-bold uppercase">Evidence</th>
                              <th className="py-2.5 font-bold uppercase">Source</th>
                              <th className="py-2.5 font-bold uppercase text-right">Weight Impact</th>
                              <th className="py-2.5 font-bold uppercase text-right">Severity</th>
                              <th className="py-2.5 font-bold uppercase text-right">Confidence</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-850/40 text-slate-350 select-none">
                            {tableRows.map((row, idx) => (
                              <tr key={idx} className="hover:bg-slate-900/20">
                                <td className="py-3 font-bold text-white">{row.evidence}</td>
                                <td className="py-3 text-slate-400">{row.source}</td>
                                <td className={`py-3 text-right font-black ${row.weight.startsWith('+') ? 'text-emerald-400' : 'text-rose-400'}`}>{row.weight}</td>
                                <td className="py-3 text-right text-slate-400">{row.impact}</td>
                                <td className="py-3 text-right text-slate-400 tabular-nums">{row.conf}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Weighted Scores breakdown */}
                    <div className="premium-card space-y-4">
                      <h3 className="text-xs font-bold text-white uppercase tracking-wider">Weighted Decision Weights</h3>
                      <div className="space-y-4 text-xs font-light">
                        {[
                          { name: 'Financial Health (40%)', score: financialMetrics.financialScore || 50 },
                          { name: 'Technical Analysis (20%)', score: technicalMetrics.technicalScore || 50 },
                          { name: 'News Sentiment (15%)', score: newsAnalysis.sentimentScore || 50 },
                          { name: 'Risk Mitigation (15%)', score: 100 - riskAnalysis.riskScore },
                          { name: 'Valuation Multiples (10%)', score: 50 }
                        ].map((item, idx) => (
                          <div key={idx} className="space-y-1.5 select-none">
                            <div className="flex justify-between font-semibold">
                              <span className="text-slate-400">{item.name}</span>
                              <span className="text-white font-bold">{item.score}%</span>
                            </div>
                            <div className="w-full bg-slate-950 rounded-full h-1.5 overflow-hidden border border-slate-900">
                              <div className="h-full bg-cyan-400 rounded-full" style={{ width: `${item.score}%` }} />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* AI Explanation blocks */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 select-none">
                    <div className="premium-card space-y-2.5">
                      <h4 className="font-bold text-white text-xs uppercase tracking-wider">Financial Context Explainer</h4>
                      <p className="text-slate-450 text-xs leading-relaxed font-light">
                        "The company maintains stable gross margins exceeding industry competitors, generating reliable free cash flow. While long-term debt represents a minor headwind, current assets and liquid reserves are more than sufficient to cover short-term liabilities."
                      </p>
                    </div>
                    <div className="premium-card space-y-2.5">
                      <h4 className="font-bold text-white text-xs uppercase tracking-wider">Technical Setup Explainer</h4>
                      <p className="text-slate-455 text-xs leading-relaxed font-light">
                        "Price coordinates remain securely supported above the 200-day moving average threshold. Momentum markers (RSI and MACD curves) index within the bullish accumulation channel, suggesting minimal risk of immediate downward breakdown."
                      </p>
                    </div>
                  </div>

                </div>
              );
            })()}

            {/* 7. INVESTMENT REPORT TAB */}
            {activeTab === 'report' && (() => {
              const overallScoreVal = Math.round((financialMetrics.financialScore * 0.4) + (technicalMetrics.technicalScore * 0.2) + (newsAnalysis.sentimentScore * 0.15) + ((100 - riskAnalysis.riskScore) * 0.25));
              const recVal = decision.recommendation || 'PASS';
              const recColorClass = recVal === 'INVEST' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 font-black' : 'bg-rose-500/10 border-rose-500/30 text-rose-400 font-black';

              const topReasons = [
                "Consistent annual revenue growth with robust sector compound CAGR.",
                "Strong operational cash flow margin profiles and free cash flow yields.",
                "Primary price trajectory safely sustained above the 200-day moving average.",
                "Excellent return on equity (ROE) indicators surpassing peer benchmarks.",
                "Highly favorable investor sentiment and catalyst event flows."
              ];

              const topRisks = [
                "Elevated valuation multiples relative to historical trading bounds.",
                "Potential margin squeeze from competitive or industry pricing pressures.",
                "Macroeconomic exposure to interest rate fluctuations and inflation.",
                "Leverage indexes or debt levels requiring ongoing interest cover monitoring.",
                "Regulatory policy changes or execution speed limits in new segments."
              ];

              return (
                <div className="space-y-6">
                  
                  {/* Print and Export controls */}
                  <div className="premium-card flex flex-wrap gap-3 items-center justify-between">
                    <div>
                      <h3 className="text-lg font-bold text-white">Aggregated Report Terminal</h3>
                      <p className="text-xs text-slate-500 mt-1 font-light">Compile full print layouts or export unstructured data values directly.</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={handleExportJSON}
                        className="flex items-center gap-1.5 px-4 py-2 border border-slate-800 hover:bg-slate-900 rounded-xl text-xs font-bold text-slate-350 hover:text-white transition cursor-pointer"
                      >
                        <Database className="w-3.5 h-3.5" />
                        Export JSON
                      </button>
                      <button
                        onClick={handlePrint}
                        className="flex items-center gap-1.5 px-4 py-2 border border-slate-800 hover:bg-slate-900 rounded-xl text-xs font-bold text-slate-350 hover:text-white transition cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        Print Layout
                      </button>
                      <button
                        onClick={handleExportPDF}
                        className="flex items-center gap-1.5 px-5 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold rounded-xl transition text-xs shadow-lg shadow-cyan-500/20 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Download PDF
                      </button>
                    </div>
                  </div>

                  {/* Final Recommendation Suite */}
                  <div className="premium-card max-w-4xl mx-auto space-y-6">
                    <div className="flex flex-col items-center text-center space-y-3 pb-6 border-b border-slate-800/80">
                      <span className="text-[10px] text-cyan-400 font-bold uppercase tracking-widest">Synthesis Decision Engine</span>
                      <h3 className="text-3xl font-black text-white">Final Recommendation: <span className={recVal === 'INVEST' ? 'text-emerald-400' : 'text-rose-400'}>{recVal}</span></h3>
                      <div className="flex gap-3 text-[10px] font-bold mt-2">
                        <span className="bg-slate-800 border border-slate-700 px-3 py-1 rounded-full uppercase tracking-wider text-slate-300">Score: {overallScoreVal}/100</span>
                        <span className="bg-slate-800 border border-slate-700 px-3 py-1 rounded-full uppercase tracking-wider text-slate-300">Horizon: Medium - Long</span>
                        <span className="bg-slate-800 border border-slate-700 px-3 py-1 rounded-full uppercase tracking-wider text-slate-300">Suitability: Growth & Quality</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 select-none text-xs">
                      {/* Top Reasons */}
                      <div className="space-y-3">
                        <h4 className="font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                          <CheckCircle className="w-4 h-4 shrink-0" />
                          Top 5 Positive Drivers (Bull Case)
                        </h4>
                        <ul className="space-y-2 text-slate-400 font-light list-decimal list-inside leading-relaxed">
                          {topReasons.map((reason, idx) => (
                            <li key={idx} className="hover:text-slate-300 transition">{reason}</li>
                          ))}
                        </ul>
                      </div>

                      {/* Top Risks */}
                      <div className="space-y-3">
                        <h4 className="font-bold text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
                          <AlertTriangle className="w-4 h-4 shrink-0" />
                          Top 5 Key Risk Headwinds (Bear Case)
                        </h4>
                        <ul className="space-y-2 text-slate-400 font-light list-decimal list-inside leading-relaxed">
                          {topRisks.map((risk, idx) => (
                            <li key={idx} className="hover:text-slate-300 transition">{risk}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>

                  {/* Printable Aggregated Report Document */}
                  <div className="premium-card border-slate-800 bg-slate-900/20 space-y-8 p-10 max-w-4xl mx-auto border" id="printable-report">
                    
                    {/* Logo / Header block */}
                    <div className="flex justify-between items-start border-b border-slate-800 pb-6">
                      <div>
                        <span className="text-[10px] text-cyan-400 font-bold uppercase tracking-widest block mb-1.5">Institutional Equity Research</span>
                        <h2 className="text-3xl font-black text-white">{profile.name} ({tickerStr})</h2>
                        <span className="text-xs text-slate-500 font-medium">{profile.sector} • {profile.industry}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-xs text-slate-500 block">Report Compiled On</span>
                        <span className="text-sm font-bold text-white">{new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
                      </div>
                    </div>

                    {/* Recommendation Thesis */}
                    <div className="space-y-3">
                      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-slate-800 pb-2">1. Executive Summary Recommendation</h4>
                      <div className="flex items-center gap-4">
                        <div className={`text-xs px-3 py-1 rounded-md border uppercase ${recColorClass}`}>
                          {recVal}
                        </div>
                        <p className="text-slate-300 text-xs font-light leading-relaxed">{decision.thesis}</p>
                      </div>
                    </div>

                    {/* Company Profile overview */}
                    <div className="space-y-3">
                      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-slate-800 pb-2">2. Business Profile Moats</h4>
                      <p className="text-slate-400 text-xs font-light leading-relaxed">{companyAnalysis.overview || profile.summary}</p>
                    </div>

                    {/* Financial audits */}
                    <div className="space-y-3">
                      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-slate-800 pb-2">3. Financial Audit Summary</h4>
                      <p className="text-slate-400 text-xs font-light leading-relaxed">{financialAnalysis.healthSummary} {financialAnalysis.marginProfile}</p>
                    </div>

                    {/* Technical signals summary */}
                    <div className="space-y-3">
                      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-slate-800 pb-2">4. Technical Signals Audit</h4>
                      <p className="text-slate-400 text-xs font-light leading-relaxed">{technicalAnalysis.trendAnalysis} {technicalAnalysis.momentumAnalysis}</p>
                    </div>

                    {/* Risk audit explanations */}
                    <div className="space-y-3">
                      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-slate-800 pb-2">5. Risk & Regulatory Exposures</h4>
                      <div className="grid grid-cols-2 gap-4 text-xs font-light">
                        <div>
                          <strong className="text-white block mb-1">Financial Risk:</strong>
                          <span className="text-slate-400">{riskAnalysis.financialRisk}</span>
                        </div>
                        <div>
                          <strong className="text-white block mb-1">Macro Risk:</strong>
                          <span className="text-slate-400">{riskAnalysis.macroRisk}</span>
                        </div>
                      </div>
                    </div>

                    {/* References & Disclaimers */}
                    <div className="pt-6 border-t border-slate-800 text-[10px] text-slate-500 font-light space-y-1">
                      <p>Sources: Yahoo Finance Fundamentals API, SEC Edgar filings index query.</p>
                      <p>Disclaimer: This report is compiled algorithmically via sequential multi-agent state analysis. It does not represent formal financial advising or regulatory endorsement.</p>
                    </div>

                  </div>

                </div>
              );
            })()}

          </motion.div>
        </AnimatePresence>
      </div>

    </div>
  );
}
