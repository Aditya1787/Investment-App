'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useQueries } from '@tanstack/react-query';
import { 
  BarChart2, Cpu, Check, HelpCircle, Loader2, ArrowRight, 
  TrendingUp, Plus, X, AlertTriangle, Award, ShieldAlert, 
  Sparkles, Star 
} from 'lucide-react';
import { toast } from 'sonner';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, 
  Legend, ResponsiveContainer 
} from 'recharts';

interface SearchResult {
  symbol: string;
  name: string;
  exchange: string;
  sector: string;
  industry: string;
}

export default function ComparePage() {
  const [compareTickers, setCompareTickers] = useState<string[]>(['AAPL', 'MSFT']);
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState<SearchResult[]>([]);
  const [isFocused, setIsFocused] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Fetch suggestions
  useEffect(() => {
    if (searchQuery.trim().length < 2) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(searchQuery)}`);
        if (res.ok) {
          const data = await res.json();
          setSuggestions(data.slice(0, 5));
        }
      } catch (e) {}
    }, 200);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Click outside suggestions
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsFocused(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fetch data for all compared tickers
  const results = useQueries({
    queries: compareTickers.map(ticker => ({
      queryKey: ['compare', ticker],
      queryFn: async () => {
        const res = await fetch('/api/research', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ticker }),
        });
        if (!res.ok) throw new Error(`Failed to load ${ticker}`);
        return res.json();
      },
      retry: false,
      staleTime: 5 * 60 * 1000,
    }))
  });

  const handleAddTicker = (symbol: string) => {
    const cleanSym = symbol.toUpperCase().trim();
    if (compareTickers.includes(cleanSym)) {
      toast.warning(`${cleanSym} is already in the comparison.`);
      return;
    }
    if (compareTickers.length >= 5) {
      toast.error('You can compare a maximum of 5 stocks at once.');
      return;
    }
    setCompareTickers([...compareTickers, cleanSym]);
    setSearchQuery('');
    setSuggestions([]);
    setIsFocused(false);
    toast.success(`Added ${cleanSym} to comparison.`);
  };

  const handleRemoveTicker = (symbol: string) => {
    if (compareTickers.length <= 2) {
      toast.error('You must compare at least 2 stocks.');
      return;
    }
    setCompareTickers(compareTickers.filter(s => s !== symbol));
    toast.success(`Removed ${symbol} from comparison.`);
  };

  const formatCurrency = (val: number) => {
    if (!val) return 'N/A';
    if (val >= 1e12) return `$${(val / 1e12).toFixed(2)}T`;
    if (val >= 1e9) return `$${(val / 1e9).toFixed(2)}B`;
    return `$${val.toLocaleString()}`;
  };

  const formatPercent = (val: number) => {
    return `${(val * 100).toFixed(1)}%`;
  };

  const isLoading = results.some(r => r.isLoading);
  const isError = results.some(r => r.isError);

  // Map results to structured comparison entities
  const companies = results
    .filter(r => r.data && !r.isError)
    .map(r => {
      const data = r.data;
      const snap0 = data.financialMetrics?.snapshots?.[0] || {};
      const financialScore = data.financialMetrics?.financialScore || 50;
      const technicalScore = data.technicalMetrics?.technicalScore || 50;
      const newsScore = data.newsAnalysis?.sentimentScore || 50;
      const riskScore = data.riskAnalysis?.riskScore || 40;
      
      const overallScore = Math.round(
        (financialScore * 0.4) + 
        (technicalScore * 0.2) + 
        (newsScore * 0.15) + 
        ((100 - riskScore) * 0.25)
      );

      return {
        symbol: data.ticker,
        name: data.profile?.name || data.ticker,
        sector: data.profile?.sector || 'N/A',
        industry: data.profile?.industry || 'N/A',
        price: data.quote?.price || 0,
        changePercent: data.quote?.changePercent || 0,
        marketCap: data.quote?.marketCap || 0,
        peRatio: data.financialMetrics?.latestValuation?.peRatio || 0,
        pegRatio: data.financialMetrics?.latestValuation?.pegRatio || 0,
        grossMargin: snap0.grossMargin || 0,
        netMargin: snap0.netMargin || 0,
        currentRatio: snap0.currentRatio || 0,
        debtToEquity: snap0.debtToEquity || 0,
        financialScore,
        technicalScore,
        riskScore,
        overallScore,
        verdict: data.decision?.recommendation || 'PASS',
        revenue: snap0.revenue || 0,
        netIncome: snap0.netIncome || 0,
      };
    });

  // Programmable AI Synthesis helper
  const getAISynthesis = () => {
    if (companies.length < 2) return null;
    
    // Sort companies by overall score
    const ranked = [...companies].sort((a, b) => b.overallScore - a.overallScore);
    
    const bestGrowth = [...companies].reduce((max, c) => c.netMargin > max.netMargin ? c : max);
    const lowestRisk = [...companies].reduce((min, c) => min.riskScore === 0 || c.riskScore < min.riskScore ? c : min);
    const strongestFin = [...companies].reduce((max, c) => c.financialScore > max.financialScore ? c : max);
    const strongestTech = [...companies].reduce((max, c) => c.technicalScore > max.technicalScore ? c : max);
    const topPick = ranked[0];

    return {
      bestGrowth,
      lowestRisk,
      strongestFin,
      strongestTech,
      topPick,
      ranking: ranked,
    };
  };

  const aiSummary = getAISynthesis();

  const metrics = [
    { label: 'Current Share Price', key: 'price', format: (v: number) => `$${v.toFixed(2)}`, better: 'higher' },
    { label: 'Daily Price Change (%)', key: 'changePercent', format: (v: number) => `${v.toFixed(2)}%`, better: 'higher' },
    { label: 'Market Capitalization', key: 'marketCap', format: formatCurrency, better: 'higher' },
    { label: 'PE Ratio Multiple', key: 'peRatio', format: (v: number) => v > 0 ? `${v.toFixed(1)}x` : 'N/A', better: 'lower' },
    { label: 'PEG Growth Ratio', key: 'pegRatio', format: (v: number) => v > 0 ? v.toFixed(2) : 'N/A', better: 'lower' },
    { label: 'Gross Profit Margin', key: 'grossMargin', format: formatPercent, better: 'higher' },
    { label: 'Net Profit Margin', key: 'netMargin', format: formatPercent, better: 'higher' },
    { label: 'Current Liquidity Ratio', key: 'currentRatio', format: (v: number) => v.toFixed(2), better: 'higher' },
    { label: 'Debt-to-Equity Leverage', key: 'debtToEquity', format: (v: number) => v.toFixed(2), better: 'lower' },
    { label: 'Financial Health Score', key: 'financialScore', format: (v: number) => `${v}/100`, better: 'higher' },
    { label: 'Technical Score Index', key: 'technicalScore', format: (v: number) => `${v}/100`, better: 'higher' },
    { label: 'Risk Exposure Score', key: 'riskScore', format: (v: number) => `${v}/100`, better: 'lower' },
    { label: 'Decision Recommendation', key: 'verdict', format: (v: string) => v, better: 'none' },
  ];

  return (
    <div className="flex-1 p-6 md:p-8 max-w-7xl mx-auto w-full space-y-8 animate-fade-in">
      
      {/* 1. Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 border-b border-custom pb-6">
        <div className="flex items-center gap-3">
          <BarChart2 className="w-8 h-8 text-cyan-400 animate-pulse" />
          <div>
            <h1 className="text-3xl font-extrabold text-white">Compare Companies</h1>
            <p className="text-sm text-slate-500 mt-1">Cross-examine financial profiles, technical indicators, and consensus recommendations.</p>
          </div>
        </div>

        {/* Multiselect search autocomplete */}
        <div className="relative w-full max-w-md" ref={dropdownRef}>
          <div className="flex items-center gap-2">
            <input
              type="text"
              placeholder="Search & add stock (e.g. NVDA, AMZN)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setIsFocused(true)}
              className="premium-input text-sm flex-1 uppercase"
            />
          </div>

          {/* suggestions list */}
          {isFocused && suggestions.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-2xl z-50 divide-y divide-slate-850">
              {suggestions.map((item) => (
                <button
                  key={item.symbol}
                  onClick={() => handleAddTicker(item.symbol)}
                  className="w-full p-3 text-left hover:bg-slate-800 transition flex items-center justify-between group cursor-pointer"
                >
                  <div>
                    <span className="font-extrabold text-white group-hover:text-cyan-400 transition">{item.symbol}</span>
                    <span className="text-[10px] text-slate-500 ml-2 font-medium">{item.name}</span>
                  </div>
                  <span className="text-[10px] text-slate-500 bg-slate-950 px-2 py-0.5 rounded border border-slate-800 font-bold uppercase">{item.sector}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Compare tags */}
      <div className="flex flex-wrap gap-2.5 items-center select-none bg-slate-900/40 p-4 rounded-xl border border-slate-850">
        <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mr-2">Comparing:</span>
        {compareTickers.map((ticker) => (
          <div key={ticker} className="flex items-center gap-1.5 px-3 py-1 bg-slate-900 border border-slate-800 rounded-lg text-xs font-bold text-slate-200">
            {ticker}
            <button
              onClick={() => handleRemoveTicker(ticker)}
              className="text-slate-500 hover:text-rose-400 p-0.5 rounded-full hover:bg-slate-800 transition cursor-pointer"
              title="Remove ticker"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        ))}
      </div>

      {/* Loading Skeletons */}
      {isLoading && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="premium-card animate-pulse space-y-4">
                <div className="h-6 w-24 bg-slate-800 rounded" />
                <div className="h-8 w-44 bg-slate-800 rounded" />
                <div className="h-4 w-full bg-slate-800 rounded" />
                <div className="h-20 w-full bg-slate-800 rounded-xl" />
              </div>
            ))}
          </div>
          <div className="premium-card animate-pulse h-64 bg-slate-900/60" />
        </div>
      )}

      {/* Error state */}
      {isError && !isLoading && (
        <div className="premium-card border border-rose-500/30 bg-rose-500/5 p-8 flex flex-col items-center text-center space-y-4">
          <AlertTriangle className="w-12 h-12 text-rose-400 animate-bounce" />
          <p className="text-rose-400 text-sm font-semibold">Failed to resolve one or more tickers. Please verify the symbols and try again.</p>
          <button
            onClick={() => results.forEach(r => r.refetch())}
            className="py-2 px-5 bg-slate-800 border border-slate-700 hover:bg-slate-900 rounded-xl text-xs font-bold text-slate-200 cursor-pointer"
          >
            Retry Analysis
          </button>
        </div>
      )}

      {/* Main Loaded View */}
      {!isLoading && !isError && companies.length >= 2 && (
        <div className="space-y-8 animate-fade-in">
          
          {/* Side by side KPI cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
            {companies.map((c) => (
              <div key={c.symbol} className="premium-card border-slate-850 hover:border-slate-800 bg-slate-900/30 p-5 space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-xl font-black text-white">{c.symbol}</h3>
                    <p className="text-[10px] text-slate-500 font-bold truncate max-w-[140px] mt-0.5">{c.name}</p>
                  </div>
                  <div className={`text-[10px] font-black px-2.5 py-1 rounded border uppercase ${
                    c.verdict === 'INVEST' 
                      ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                      : 'bg-rose-500/10 border-rose-500/20 text-rose-400'
                  }`}>
                    {c.verdict}
                  </div>
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-850/60 select-none">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-500">Overall Score</span>
                    <span className="font-extrabold text-white">{c.overallScore}/100</span>
                  </div>
                  <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full ${c.verdict === 'INVEST' ? 'bg-emerald-400' : 'bg-rose-400'}`} 
                      style={{ width: `${c.overallScore}%` }}
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-1 pt-1.5 text-[9px] font-bold text-center text-slate-500">
                    <div>
                      <span className="block text-white font-extrabold">{c.financialScore}</span>
                      FINANCIAL
                    </div>
                    <div>
                      <span className="block text-white font-extrabold">{c.technicalScore}</span>
                      TECHNICAL
                    </div>
                    <div>
                      <span className="block text-white font-extrabold">{c.riskScore}</span>
                      RISK
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Recharts chart visualization */}
          <div className="premium-card p-6 space-y-4">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider border-b border-slate-800 pb-3">Score Comparison Chart</h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={companies.map(c => ({
                    name: c.symbol,
                    'Financial Score': c.financialScore,
                    'Technical Score': c.technicalScore,
                    'Risk Safety': 100 - c.riskScore,
                    'Overall Rating': c.overallScore,
                  }))}
                  margin={{ top: 20, right: 10, left: -20, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="name" stroke="#64748b" />
                  <YAxis stroke="#64748b" />
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155' }} />
                  <Legend />
                  <Bar dataKey="Financial Score" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Technical Score" fill="#06b6d4" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Risk Safety" fill="#10b981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Overall Rating" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* AI Comparison Summary Card */}
          {aiSummary && (
            <div className="premium-card border-cyan-900/30 bg-cyan-950/5 space-y-6">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-800">
                <Sparkles className="w-5 h-5 text-cyan-400" />
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">AI Comparison Synthesis</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs leading-relaxed font-light">
                {/* Growth and financials comparison */}
                <div className="space-y-4">
                  <div className="space-y-1">
                    <strong className="text-white block font-bold">1. Margin & Profit Growth:</strong>
                    <p className="text-slate-400">
                      Based on current LTM margins, <span className="text-white font-extrabold">{aiSummary.bestGrowth.symbol}</span> offers the strongest profitability yields with a net margin of {formatPercent(aiSummary.bestGrowth.netMargin)}.
                    </p>
                  </div>
                  <div className="space-y-1">
                    <strong className="text-white block font-bold">2. Balance Sheet & Liquidity:</strong>
                    <p className="text-slate-400">
                      <span className="text-white font-extrabold">{aiSummary.strongestFin.symbol}</span> holds the strongest operational solvency ratio index of {aiSummary.strongestFin.financialScore}/100, which suggests solid capital reserves.
                    </p>
                  </div>
                </div>

                {/* Risk and technicals */}
                <div className="space-y-4">
                  <div className="space-y-1">
                    <strong className="text-white block font-bold">3. Risks & Exposures:</strong>
                    <p className="text-slate-400">
                      Looking at risk profiles, <span className="text-white font-extrabold">{aiSummary.lowestRisk.symbol}</span> offers the safest exposure index with a risk volatility factor of only {aiSummary.lowestRisk.riskScore}/100.
                    </p>
                  </div>
                  <div className="space-y-1">
                    <strong className="text-white block font-bold">4. Technical Trend & Momentum:</strong>
                    <p className="text-slate-400">
                      From a technical chart layout standpoint, <span className="text-white font-extrabold">{aiSummary.strongestTech.symbol}</span> registers the most robust bullish trend marker score of {aiSummary.strongestTech.technicalScore}/100.
                    </p>
                  </div>
                </div>
              </div>

              {/* Ranking & top recommendation pick */}
              <div className="pt-5 border-t border-slate-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="flex items-center gap-3">
                  <Award className="w-5 h-5 text-yellow-400" />
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold block uppercase">Top Comparative Pick</span>
                    <span className="text-sm font-extrabold text-white">{aiSummary.topPick.name} ({aiSummary.topPick.symbol})</span>
                  </div>
                </div>

                {/* Final ranking list */}
                <div className="flex flex-wrap gap-3 items-center text-xs">
                  <span className="text-slate-500 font-bold">Final Ranking:</span>
                  <div className="flex gap-2">
                    {aiSummary.ranking.map((c, idx) => (
                      <span key={c.symbol} className="bg-slate-900 border border-slate-800 px-2.5 py-1 rounded-lg text-slate-300 font-bold">
                        #{idx + 1} {c.symbol} ({c.overallScore})
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Detailed metrics comparison table */}
          <div className="premium-card p-0 border border-slate-850 overflow-hidden">
            <div className="bg-slate-900 px-6 py-4 border-b border-slate-800">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">Metrics Side-by-Side</h3>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs select-none">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-950/60">
                    <th className="p-4 font-bold text-slate-500 uppercase tracking-wider pl-6">Research Parameter</th>
                    {companies.map(c => (
                      <th key={c.symbol} className="p-4 font-extrabold text-white text-center">{c.symbol}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850 text-slate-300 font-medium">
                  {metrics.map((row) => (
                    <tr key={row.key} className="hover:bg-slate-900/10 transition">
                      <td className="p-4 font-medium pl-6 text-slate-400">{row.label}</td>
                      {companies.map(c => {
                        const val = (c as any)[row.key];
                        // Highlight winners
                        let isWinner = false;
                        if (row.better === 'higher' && typeof val === 'number') {
                          isWinner = val === Math.max(...companies.map(comp => (comp as any)[row.key]));
                        } else if (row.better === 'lower' && typeof val === 'number') {
                          const validVals = companies.map(comp => (comp as any)[row.key]).filter(v => v > 0);
                          if (validVals.length > 0) {
                            isWinner = val > 0 && val === Math.min(...validVals);
                          }
                        } else if (row.key === 'verdict') {
                          isWinner = val === 'INVEST';
                        }

                        return (
                          <td key={c.symbol} className="p-4 text-center">
                            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg ${
                              isWinner 
                                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold' 
                                : 'text-slate-300'
                            }`}>
                              {(row.format as any)(val)}
                              {isWinner && row.better !== 'none' && <Check className="w-3 h-3" />}
                            </span>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}
    </div>
  );
}
