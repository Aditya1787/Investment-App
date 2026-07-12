'use client';

import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowLeft, Download, RefreshCw, Loader2, AlertTriangle, 
  TrendingUp, BarChart2, DollarSign, Activity, FileText, 
  ShieldAlert, Globe, Users, Briefcase, ChevronRight,
  TrendingDown, CheckCircle, HelpCircle
} from 'lucide-react';
import { 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, 
  CartesianGrid, Tooltip, Legend, BarChart, Bar, Cell 
} from 'recharts';
import { toast } from 'sonner';
import { exportToPDF } from '@/features/report/pdfExport';
import ThemeToggle from '@/components/ThemeToggle';

// Custom SVG Ring Progress Gauge
function CircularProgress({ value, size = 120, strokeWidth = 10, colorClass = "text-cyan-500", glowClass = "shadow-cyan-500/20" }: { value: number; size?: number; strokeWidth?: number; colorClass?: string; glowClass?: string }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (value / 100) * circumference;

  return (
    <div className="relative flex flex-col items-center justify-center" style={{ width: size, height: size }}>
      <svg className="w-full h-full transform -rotate-90">
        {/* Track */}
        <circle
          className="text-slate-800"
          strokeWidth={strokeWidth}
          stroke="currentColor"
          fill="transparent"
          r={radius}
          cx={size / 2}
          cy={size / 2}
        />
        {/* Progress */}
        <circle
          className={`${colorClass} transition-all duration-1000 ease-out`}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          stroke="currentColor"
          fill="transparent"
          r={radius}
          cx={size / 2}
          cy={size / 2}
          style={{ filter: `drop-shadow(0 0 6px currentColor)` }}
        />
      </svg>
      <div className="absolute flex flex-col items-center justify-center">
        <span className="text-3xl font-extrabold text-white">{value}</span>
        <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Score</span>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const params = useParams();
  const router = useRouter();
  const ticker = (params.ticker as string).toUpperCase();
  const [activeTab, setActiveTab] = useState<'overview' | 'financials' | 'technicals' | 'news' | 'risks'>('overview');

  // React Query Fetcher for Research API
  const { data, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ['research', ticker],
    queryFn: async () => {
      const res = await fetch('/api/research', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticker }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to fetch research report.');
      }
      return res.json();
    },
    retry: false,
  });

  const handleRefresh = () => {
    toast.info(`Refreshing research analytics for ${ticker}...`);
    refetch();
  };

  const handleExportPDF = () => {
    if (!data) return;
    toast.success(`Exporting institutional PDF for ${ticker}...`);
    exportToPDF(data);
  };

  // Helper formatting values
  const formatCurrency = (val: number) => {
    if (!val) return 'N/A';
    if (val >= 1e12) return `$${(val / 1e12).toFixed(2)}T`;
    if (val >= 1e9) return `$${(val / 1e9).toFixed(2)}B`;
    if (val >= 1e6) return `$${(val / 1e6).toFixed(2)}M`;
    return `$${val.toLocaleString()}`;
  };

  const formatPercentage = (val: number) => {
    if (val === undefined || val === null) return 'N/A';
    return `${(val * 100).toFixed(1)}%`;
  };

  // SKELETON LOADING STATE
  if (isLoading || isRefetching) {
    return (
      <div className="flex-1 flex flex-col justify-center items-center py-20 px-4 space-y-6">
        <Loader2 className="w-16 h-16 animate-spin text-cyan-400" />
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-bold text-white">Assembling Intelligence Agents...</h2>
          <p className="text-slate-500 max-w-sm font-light text-sm">
            Gathering financial sheets, charting history, crawling latest news, and running risk audits (takes ~15-25 seconds).
          </p>
        </div>
        {/* Pulse Skeleton Mock Cards */}
        <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-3 gap-4 pt-10">
          <div className="h-32 bg-slate-900/60 border border-slate-800 rounded-2xl animate-pulse" />
          <div className="h-32 bg-slate-900/60 border border-slate-800 rounded-2xl animate-pulse" />
          <div className="h-32 bg-slate-900/60 border border-slate-800 rounded-2xl animate-pulse" />
        </div>
      </div>
    );
  }

  // ERROR STATE
  if (error || !data) {
    return (
      <div className="flex-1 flex flex-col justify-center items-center py-20 px-4 space-y-6">
        <div className="w-16 h-16 rounded-full bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-500">
          <AlertTriangle className="w-8 h-8" />
        </div>
        <div className="text-center space-y-2 max-w-md">
          <h2 className="text-2xl font-bold text-white">Workflow Interrupted</h2>
          <p className="text-slate-400 text-sm">
            {error instanceof Error ? error.message : 'An error occurred during workflow orchestration.'}
          </p>
        </div>
        <div className="flex gap-4">
          <button
            onClick={() => router.push('/')}
            className="flex items-center gap-1.5 px-4 py-2 border border-slate-800 hover:bg-slate-900 rounded-xl text-slate-400 hover:text-white transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Return Home
          </button>
          <button
            onClick={handleRefresh}
            className="flex items-center gap-1.5 px-5 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold rounded-xl transition cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" /> Retry Analysis
          </button>
        </div>
      </div>
    );
  }

  // DESTRUCTURING STATE DATA
  const { quote, profile, financialMetrics, technicalMetrics, decision, companyAnalysis, financialAnalysis, technicalAnalysis, newsAnalysis, riskAnalysis } = data;

  const isInvest = decision?.recommendation === 'INVEST';

  return (
    <div className="flex-1 flex flex-col p-4 md:p-8 max-w-7xl mx-auto w-full space-y-6">
      
      {/* Top Navigation Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-850 pb-6">
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.push('/')}
            className="w-10 h-10 rounded-xl border border-slate-800 bg-slate-900/50 hover:bg-slate-900 flex items-center justify-center text-slate-400 hover:text-white transition cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          
          <div>
            <div className="flex items-center gap-2">
              {profile.logoUrl && (
                <img
                  src={profile.logoUrl}
                  alt={profile.name}
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                  className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700/50 object-contain p-1"
                />
              )}
              <h1 className="text-3xl font-extrabold text-white">{profile.name}</h1>
              <span className="text-sm font-semibold px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-400">
                {quote.symbol}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1 uppercase tracking-wider font-semibold">
              {profile.sector}  •  {profile.industry}  •  {quote.currency}
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <button
            onClick={handleRefresh}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-custom bg-slate-900/50 hover:bg-slate-900 text-slate-300 hover:text-white transition text-sm font-semibold cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            Recalculate
          </button>
          <button
            onClick={handleExportPDF}
            className="flex items-center gap-1.5 px-5 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold rounded-xl transition text-sm shadow-lg shadow-cyan-500/20 cursor-pointer animate-fade-in"
          >
            <Download className="w-4 h-4" />
            Export Report PDF
          </button>
        </div>
      </div>

      {/* Real-time price summary section */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Quote Card */}
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-5 flex flex-col justify-between">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Market Price</span>
          <div className="my-2">
            <span className="text-4xl font-extrabold text-white">
              {quote.price.toFixed(2)}
            </span>
            <span className={`text-sm font-bold ml-2 inline-flex items-center ${quote.change >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              {quote.change >= 0 ? <TrendingUp className="w-4 h-4 mr-0.5" /> : <TrendingDown className="w-4 h-4 mr-0.5" />}
              {quote.change >= 0 ? '+' : ''}{quote.change.toFixed(2)} ({quote.changePercent.toFixed(2)}%)
            </span>
          </div>
          <span className="text-[10px] text-slate-600 font-medium">Volume: {quote.volume.toLocaleString()}</span>
        </div>

        {/* Recommendation Badge Card */}
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-5 flex items-center gap-5 md:col-span-2">
          <div className="flex-1 space-y-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-widest block">AI RECOMMENDATION</span>
            <span className={`inline-flex items-center gap-1.5 text-3xl font-black tracking-wider py-1 px-4 rounded-xl border ${
              isInvest 
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.1)]' 
                : 'bg-rose-500/10 border-rose-500/30 text-rose-400 shadow-[0_0_20px_rgba(239,68,68,0.1)]'
            }`}>
              {isInvest ? <CheckCircle className="w-6 h-6" /> : <AlertTriangle className="w-6 h-6" />}
              {decision.recommendation}
            </span>
            <p className="text-[11px] text-slate-400 leading-relaxed font-light line-clamp-2">
              {decision.thesis}
            </p>
          </div>
          {/* Progress Ring */}
          <CircularProgress 
            value={decision.overallScore} 
            colorClass={isInvest ? "text-emerald-400" : "text-rose-400"}
          />
        </div>

        {/* Confidence Card */}
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <span className="text-xs font-bold text-slate-500 uppercase tracking-widest block mb-2">Confidence Level</span>
            <div className="flex items-baseline gap-1">
              <span className="text-4xl font-extrabold text-white">{decision.confidenceScore}%</span>
              <span className="text-xs text-slate-500 font-semibold">probability</span>
            </div>
          </div>
          {/* Gauge bar */}
          <div className="w-full bg-slate-800 rounded-full h-2 mt-4 overflow-hidden">
            <div 
              className={`h-full rounded-full ${isInvest ? 'bg-emerald-500' : 'bg-rose-500'}`} 
              style={{ width: `${decision.confidenceScore}%` }} 
            />
          </div>
        </div>
      </div>

      {/* Tabs Switcher */}
      <div className="flex border-b border-slate-800/80 overflow-x-auto gap-2 py-1 scrollbar-thin">
        {[
          { id: 'overview', label: 'Investment Thesis', icon: FileText },
          { id: 'financials', label: 'Financial Health', icon: DollarSign },
          { id: 'technicals', label: 'Technical Indicators', icon: Activity },
          { id: 'news', label: 'News & Sentiment', icon: Globe },
          { id: 'risks', label: 'Risk Analysis', icon: ShieldAlert },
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

      {/* Tab Panels */}
      <div className="flex-1 min-h-[400px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.25 }}
            className="space-y-6"
          >
            {/* 1. OVERVIEW & THESIS PANEL */}
            {activeTab === 'overview' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left: Thesis Summary */}
                <div className="lg:col-span-2 space-y-6">
                  {/* Thesis box */}
                  <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 space-y-4">
                    <h3 className="text-xl font-bold text-white flex items-center gap-2">
                      <FileText className="w-5 h-5 text-cyan-400" />
                      Executive Thesis
                    </h3>
                    <p className="text-slate-300 leading-relaxed font-light text-base">
                      {decision.thesis}
                    </p>
                  </div>

                  {/* Bull & Bear Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Bull Case */}
                    <div className="bg-emerald-950/10 border border-emerald-500/20 rounded-2xl p-6 space-y-3">
                      <h4 className="font-bold text-emerald-400 flex items-center gap-2 text-base">
                        <TrendingUp className="w-5 h-5" />
                        Bull Case / Catalysts
                      </h4>
                      <ul className="space-y-2 text-sm text-slate-300 font-light list-disc list-inside">
                        {decision.bullCase.split(';').map((bullet: string, i: number) => (
                          <li key={i} className="leading-relaxed">{bullet.trim()}</li>
                        ))}
                      </ul>
                    </div>

                    {/* Bear Case */}
                    <div className="bg-rose-950/10 border border-rose-500/20 rounded-2xl p-6 space-y-3">
                      <h4 className="font-bold text-rose-400 flex items-center gap-2 text-base">
                        <TrendingDown className="w-5 h-5" />
                        Bear Case / Risks
                      </h4>
                      <ul className="space-y-2 text-sm text-slate-300 font-light list-disc list-inside">
                        {decision.bearCase.split(';').map((bullet: string, i: number) => (
                          <li key={i} className="leading-relaxed">{bullet.trim()}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Right: Company Profile Metadata */}
                <div className="space-y-6">
                  {/* Description Box */}
                  <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 space-y-4">
                    <h3 className="font-bold text-white flex items-center gap-2">
                      <Briefcase className="w-5 h-5 text-cyan-400" />
                      Company Overview
                    </h3>
                    <p className="text-slate-400 text-xs leading-relaxed font-light line-clamp-6">
                      {profile.description}
                    </p>
                    <div className="divide-y divide-slate-800 text-sm">
                      <div className="py-2 flex justify-between">
                        <span className="text-slate-500">CEO</span>
                        <span className="text-white font-medium">{profile.ceo}</span>
                      </div>
                      <div className="py-2 flex justify-between">
                        <span className="text-slate-500">Employees</span>
                        <span className="text-white font-medium">{profile.employees?.toLocaleString()}</span>
                      </div>
                      <div className="py-2 flex justify-between">
                        <span className="text-slate-500">Market Cap</span>
                        <span className="text-white font-medium">{formatCurrency(quote.marketCap)}</span>
                      </div>
                      <div className="py-2 flex justify-between">
                        <span className="text-slate-500">Industry</span>
                        <span className="text-white font-medium text-right line-clamp-1 max-w-[180px]">{profile.industry}</span>
                      </div>
                      {profile.website && (
                        <div className="py-2 flex justify-between">
                          <span className="text-slate-500">Website</span>
                          <a href={profile.website} target="_blank" rel="noreferrer" className="text-cyan-400 hover:underline">
                            {profile.website.replace('https://', '').replace('www.', '')}
                          </a>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Competitors List */}
                  <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 space-y-3">
                    <h4 className="font-bold text-white text-sm uppercase tracking-wider">Identified Competitors</h4>
                    <div className="space-y-2">
                      {companyAnalysis?.competitors?.map((comp: string, idx: number) => (
                        <div key={idx} className="flex items-center gap-2 p-2.5 rounded-lg bg-slate-800/40 border border-slate-800 text-slate-300 text-sm font-semibold">
                          <ChevronRight className="w-4 h-4 text-cyan-500" />
                          {comp}
                        </div>
                      )) || <p className="text-xs text-slate-500">No major competitors mapped.</p>}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 2. FINANCIAL ANALYSIS PANEL */}
            {activeTab === 'financials' && (
              <div className="space-y-6 animate-fade-in">
                {/* Score Overview */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  {[
                    { label: 'Financial Score', value: `${financialMetrics.financialScore}/100`, detail: 'Overall sheet strength', icon: DollarSign },
                    { label: 'Enterprise Value', value: formatCurrency(financialMetrics.latestValuation.enterpriseValue), detail: 'EV calculation', icon: Activity },
                    { label: 'P/E Ratio', value: financialMetrics.latestValuation.peRatio > 0 ? `${financialMetrics.latestValuation.peRatio.toFixed(1)}x` : 'N/A', detail: 'Earnings multiple', icon: TrendingUp },
                    { label: 'PEG Ratio', value: financialMetrics.latestValuation.pegRatio > 0 ? financialMetrics.latestValuation.pegRatio.toFixed(2) : 'N/A', detail: 'Growth-adjusted PE', icon: BarChart2 },
                  ].map((stat, i) => {
                    const Icon = stat.icon;
                    return (
                      <div key={i} className="p-5 rounded-2xl bg-slate-900/60 border border-slate-850">
                        <Icon className="w-5 h-5 text-cyan-400 mb-2" />
                        <span className="text-xs text-slate-500 font-bold block">{stat.label}</span>
                        <span className="text-2xl font-extrabold text-white mt-1 block">{stat.value}</span>
                        <span className="text-[10px] text-slate-600 uppercase font-semibold mt-1 block">{stat.detail}</span>
                      </div>
                    );
                  })}
                </div>

                {/* Financial Insights by Agent */}
                <div className="bg-slate-900/60 border border-slate-850 rounded-2xl p-6 space-y-4">
                  <h3 className="text-lg font-bold text-white">Financial Statement Audit</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                    <div className="space-y-2">
                      <h4 className="font-bold text-cyan-400">Balance Sheet & Liquidity</h4>
                      <p className="text-slate-400 leading-relaxed font-light">{financialAnalysis?.healthSummary}</p>
                    </div>
                    <div className="space-y-2">
                      <h4 className="font-bold text-cyan-400">Growth Profile</h4>
                      <p className="text-slate-400 leading-relaxed font-light">{financialAnalysis?.growthAnalysis}</p>
                    </div>
                    <div className="space-y-2">
                      <h4 className="font-bold text-cyan-400">Operating Margins</h4>
                      <p className="text-slate-400 leading-relaxed font-light">{financialAnalysis?.marginProfile}</p>
                    </div>
                    <div className="space-y-2">
                      <h4 className="font-bold text-cyan-400">Valuation Valuation</h4>
                      <p className="text-slate-400 leading-relaxed font-light">{financialAnalysis?.valuationVerdict}</p>
                    </div>
                  </div>
                </div>

                {/* Annual Statements Charts */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Revenue vs Income Chart */}
                  <div className="bg-slate-900/60 border border-slate-850 rounded-2xl p-6">
                    <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Historical Revenue & Net Income ($B)</h4>
                    <div className="h-72">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={financialMetrics.snapshots.slice().reverse()}
                          margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                          <XAxis dataKey="year" stroke="#64748b" />
                          <YAxis tickFormatter={(val) => `$${(val / 1e9).toFixed(0)}B`} stroke="#64748b" />
                          <Tooltip 
                            formatter={(value: any) => [`$${(Number(value) / 1e9).toFixed(2)}B`]}
                            contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155' }}
                          />
                          <Legend />
                          <Bar dataKey="revenue" name="Total Revenue" fill="#06b6d4" radius={[4, 4, 0, 0]} />
                          <Bar dataKey="netIncome" name="Net Income" fill="#10b981" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Margins Trend Line */}
                  <div className="bg-slate-900/60 border border-slate-850 rounded-2xl p-6">
                    <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Margin Trends (%)</h4>
                    <div className="h-72">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart
                          data={financialMetrics.snapshots.slice().reverse().map((s: any) => ({
                            year: s.year,
                            grossMargin: Math.round(s.grossMargin * 1000) / 10,
                            netMargin: Math.round(s.netMargin * 1000) / 10,
                          }))}
                          margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                        >
                          <defs>
                            <linearGradient id="colorGross" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.2}/>
                              <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                            </linearGradient>
                            <linearGradient id="colorNet" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.2}/>
                              <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                          <XAxis dataKey="year" stroke="#64748b" />
                          <YAxis tickFormatter={(val) => `${val}%`} stroke="#64748b" />
                          <Tooltip 
                            formatter={(value: any) => [`${value}%`]}
                            contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155' }}
                          />
                          <Legend />
                          <Area type="monotone" dataKey="grossMargin" name="Gross Margin" stroke="#8b5cf6" fillOpacity={1} fill="url(#colorGross)" />
                          <Area type="monotone" dataKey="netMargin" name="Net Margin" stroke="#06b6d4" fillOpacity={1} fill="url(#colorNet)" />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>

                {/* Financial Metric Snapshots Table */}
                <div className="bg-slate-900/60 border border-slate-850 rounded-2xl overflow-hidden">
                  <div className="p-6 border-b border-slate-850">
                    <h4 className="text-sm font-bold text-white uppercase tracking-wider">Annual Metric Snapshots</h4>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm border-collapse divide-y divide-slate-800">
                      <thead className="bg-slate-900 text-slate-400 font-bold uppercase text-xs tracking-wider">
                        <tr>
                          <th className="p-4">Fiscal Year</th>
                          <th className="p-4">Revenue</th>
                          <th className="p-4">Net Income</th>
                          <th className="p-4">Gross Margin</th>
                          <th className="p-4">Net Margin</th>
                          <th className="p-4">Current Ratio</th>
                          <th className="p-4">Debt / Equity</th>
                          <th className="p-4">ROE</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60 text-slate-300">
                        {financialMetrics.snapshots.map((snap: any) => (
                          <tr key={snap.year} className="hover:bg-slate-900/30 transition">
                            <td className="p-4 font-bold text-white">{snap.year}</td>
                            <td className="p-4">{formatCurrency(snap.revenue)}</td>
                            <td className="p-4">{formatCurrency(snap.netIncome)}</td>
                            <td className="p-4 font-medium text-purple-400">{formatPercentage(snap.grossMargin)}</td>
                            <td className="p-4 font-medium text-cyan-400">{formatPercentage(snap.netMargin)}</td>
                            <td className="p-4">{snap.currentRatio.toFixed(2)}</td>
                            <td className="p-4">{snap.debtToEquity.toFixed(2)}</td>
                            <td className="p-4">{formatPercentage(snap.roe)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* 3. TECHNICAL ANALYSIS PANEL */}
            {activeTab === 'technicals' && (
              <div className="space-y-6">
                {/* Stats row */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  {[
                    { label: 'Technical Score', value: `${technicalMetrics.technicalScore}/100`, detail: 'Overall setup power', icon: Activity },
                    { label: 'Relative Strength (RSI)', value: technicalMetrics.rsi.toFixed(1), detail: technicalMetrics.rsi > 70 ? 'Overbought' : technicalMetrics.rsi < 30 ? 'Oversold' : 'Neutral', icon: TrendingUp },
                    { label: 'Trend Direction', value: technicalMetrics.trendDirection, detail: 'Primary trend direction', icon: BarChart2 },
                    { label: 'Support / Resistance', value: `$${technicalMetrics.supportLevel.toFixed(1)} / $${technicalMetrics.resistanceLevel.toFixed(1)}`, detail: 'Key support & resistance', icon: DollarSign },
                  ].map((stat, i) => {
                    const Icon = stat.icon;
                    return (
                      <div key={i} className="p-5 rounded-2xl bg-slate-900/60 border border-slate-850">
                        <Icon className="w-5 h-5 text-cyan-400 mb-2" />
                        <span className="text-xs text-slate-500 font-bold block">{stat.label}</span>
                        <span className="text-2xl font-extrabold text-white mt-1 block">{stat.value}</span>
                        <span className="text-[10px] text-slate-600 uppercase font-semibold mt-1 block">{stat.detail}</span>
                      </div>
                    );
                  })}
                </div>

                {/* Technical Overview by Agent */}
                <div className="bg-slate-900/60 border border-slate-850 rounded-2xl p-6 space-y-4">
                  <h3 className="text-lg font-bold text-white">Technical Analysis Audit</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
                    <div className="space-y-2">
                      <h4 className="font-bold text-cyan-400">Moving Averages & Trend</h4>
                      <p className="text-slate-400 leading-relaxed font-light">{technicalAnalysis?.trendAnalysis}</p>
                    </div>
                    <div className="space-y-2">
                      <h4 className="font-bold text-cyan-400">Momentum Oscillators</h4>
                      <p className="text-slate-400 leading-relaxed font-light">{technicalAnalysis?.momentumAnalysis}</p>
                    </div>
                    <div className="space-y-2">
                      <h4 className="font-bold text-cyan-400">Support & Resistance Zones</h4>
                      <p className="text-slate-400 leading-relaxed font-light">{technicalAnalysis?.supportResistanceSummary}</p>
                    </div>
                  </div>
                </div>

                {/* Technical charting (price and moving averages) */}
                {data.historicalPrices && (
                  <div className="bg-slate-900/60 border border-slate-850 rounded-2xl p-6">
                    <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Historical Daily Prices & Bollinger Bands (1 Year)</h4>
                    <div className="h-96">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart
                          data={data.historicalPrices.slice(-120).map((h: any) => ({
                            date: new Date(h.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
                            price: h.close,
                            high: h.high,
                            low: h.low,
                            volume: h.volume,
                          }))}
                          margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                        >
                          <defs>
                            <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.2}/>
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
                          <Area type="monotone" dataKey="price" name="Close Price" stroke="#06b6d4" strokeWidth={2} fillOpacity={1} fill="url(#colorPrice)" />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 4. NEWS & SENTIMENT PANEL */}
            {activeTab === 'news' && (
              <div className="space-y-6">
                {/* News summaries */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Left Sentiment Gauge */}
                  <div className="bg-slate-900/60 border border-slate-850 rounded-2xl p-6 flex flex-col items-center justify-center space-y-4 text-center">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">News Sentiment</span>
                    <CircularProgress 
                      value={newsAnalysis.sentimentScore} 
                      colorClass={newsAnalysis.overallSentiment === 'POSITIVE' ? 'text-emerald-400' : 'text-slate-400'} 
                    />
                    <div className="space-y-1">
                      <span className={`inline-flex font-bold text-lg ${
                        newsAnalysis.overallSentiment === 'POSITIVE' ? 'text-emerald-400' : 'text-slate-400'
                      }`}>
                        {newsAnalysis.overallSentiment} Sentiment
                      </span>
                      <p className="text-xs text-slate-500">Based on recent corporate headlines</p>
                    </div>
                  </div>

                  {/* Right Summaries */}
                  <div className="lg:col-span-2 bg-slate-900/60 border border-slate-850 rounded-2xl p-6 space-y-4">
                    <h3 className="text-lg font-bold text-white">Sentiment Synthesis</h3>
                    <p className="text-slate-400 text-sm leading-relaxed font-light">{newsAnalysis.aiSummary}</p>
                    
                    <div className="space-y-2 pt-2">
                      <h4 className="font-bold text-white text-xs uppercase tracking-wider">Major Recent Developments</h4>
                      <div className="space-y-2">
                        {newsAnalysis.majorRecentEvents.map((evt: string, idx: number) => (
                          <div key={idx} className="flex gap-2 text-sm text-slate-300">
                            <span className="text-cyan-400 font-bold">•</span>
                            <span className="font-light">{evt}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* News Cards Grid */}
                <div className="space-y-4">
                  <h4 className="font-bold text-white text-sm uppercase tracking-wider">Scraped Headline Feed</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {data.newsArticles?.map((item: any, idx: number) => (
                      <a
                        key={idx}
                        href={item.url}
                        target="_blank"
                        rel="noreferrer"
                        className="p-5 rounded-2xl bg-slate-900/40 hover:bg-slate-900/80 border border-slate-800/80 hover:border-slate-700/60 transition group flex flex-col justify-between"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-widest">{item.source}</span>
                            <span className="text-[10px] text-slate-500">
                              {new Date(item.publishedDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: '2-digit' })}
                            </span>
                          </div>
                          <h5 className="font-bold text-white group-hover:text-cyan-400 transition text-sm leading-relaxed line-clamp-2">
                            {item.headline}
                          </h5>
                          <p className="text-slate-400 text-xs font-light line-clamp-2 leading-relaxed">
                            {item.summary}
                          </p>
                        </div>
                        <span className="text-[10px] text-cyan-500 font-semibold group-hover:underline mt-4 block">Read article →</span>
                      </a>
                    )) || <p className="text-slate-500">No news feeds found.</p>}
                  </div>
                </div>
              </div>
            )}

            {/* 5. RISK ASSESSMENT PANEL */}
            {activeTab === 'risks' && (
              <div className="space-y-6">
                {/* Risk Overview cards */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Gauge */}
                  <div className="bg-slate-900/60 border border-slate-850 rounded-2xl p-6 flex flex-col items-center justify-center space-y-4 text-center">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Enterprise Risk Index</span>
                    <CircularProgress 
                      value={riskAnalysis.riskScore} 
                      colorClass={riskAnalysis.riskLevel === 'HIGH' ? 'text-rose-500' : riskAnalysis.riskLevel === 'MEDIUM' ? 'text-amber-500' : 'text-emerald-500'} 
                    />
                    <div className="space-y-1">
                      <span className={`inline-flex font-bold text-lg ${
                        riskAnalysis.riskLevel === 'HIGH' ? 'text-rose-500' : riskAnalysis.riskLevel === 'MEDIUM' ? 'text-amber-500' : 'text-emerald-500'
                      }`}>
                        {riskAnalysis.riskLevel} Risk Level
                      </span>
                      <p className="text-xs text-slate-500">Audit of multi-domain exposures</p>
                    </div>
                  </div>

                  {/* Risks explanations */}
                  <div className="lg:col-span-2 bg-slate-900/60 border border-slate-850 rounded-2xl p-6 space-y-4 divide-y divide-slate-800">
                    <div className="pb-4 space-y-2">
                      <h4 className="font-bold text-slate-200 text-sm flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 text-amber-500" />
                        Financial Risk Exposure
                      </h4>
                      <p className="text-slate-400 text-sm font-light leading-relaxed">{riskAnalysis.financialRisk}</p>
                    </div>

                    <div className="py-4 space-y-2">
                      <h4 className="font-bold text-slate-200 text-sm flex items-center gap-2">
                        <Globe className="w-4 h-4 text-cyan-500" />
                        Macroeconomic Exposure
                      </h4>
                      <p className="text-slate-400 text-sm font-light leading-relaxed">{riskAnalysis.macroRisk}</p>
                    </div>

                    <div className="py-4 space-y-2">
                      <h4 className="font-bold text-slate-200 text-sm flex items-center gap-2">
                        <Users className="w-4 h-4 text-purple-500" />
                        Industry & Competitive Exposure
                      </h4>
                      <p className="text-slate-400 text-sm font-light leading-relaxed">{riskAnalysis.industryRisk}</p>
                    </div>

                    <div className="pt-4 space-y-2">
                      <h4 className="font-bold text-slate-200 text-sm flex items-center gap-2">
                        <Activity className="w-4 h-4 text-emerald-500" />
                        Execution & Supply Chain Exposure
                      </h4>
                      <p className="text-slate-400 text-sm font-light leading-relaxed">{riskAnalysis.executionRisk}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

    </div>
  );
}
