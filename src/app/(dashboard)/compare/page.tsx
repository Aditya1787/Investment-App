'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { BarChart2, Cpu, Check, HelpCircle, Loader2, ArrowRight, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';

interface CompareData {
  symbol: string;
  name: string;
  price: number;
  changePercent: number;
  marketCap: number;
  peRatio: number;
  pegRatio: number;
  grossMargin: number;
  netMargin: number;
  currentRatio: number;
  debtToEquity: number;
  technicalScore: number;
  recommendation: 'INVEST' | 'PASS';
}

export default function ComparePage() {
  const [symA, setSymA] = useState('AAPL');
  const [symB, setSymB] = useState('MSFT');
  const [inputA, setInputA] = useState('AAPL');
  const [inputB, setInputB] = useState('MSFT');

  // Query A
  const queryA = useQuery({
    queryKey: ['compare', symA],
    queryFn: async () => {
      const res = await fetch('/api/research', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticker: symA }),
      });
      if (!res.ok) throw new Error(`Failed to load ${symA}`);
      const data = await res.json();
      return mapResearchToCompare(data);
    },
    retry: false,
  });

  // Query B
  const queryB = useQuery({
    queryKey: ['compare', symB],
    queryFn: async () => {
      const res = await fetch('/api/research', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticker: symB }),
      });
      if (!res.ok) throw new Error(`Failed to load ${symB}`);
      const data = await res.json();
      return mapResearchToCompare(data);
    },
    retry: false,
  });

  const mapResearchToCompare = (data: any): CompareData => {
    const snap = data.financialMetrics?.snapshots?.[0] || {};
    return {
      symbol: data.ticker,
      name: data.profile?.name || data.ticker,
      price: data.quote?.price || 0,
      changePercent: data.quote?.changePercent || 0,
      marketCap: data.quote?.marketCap || 0,
      peRatio: data.financialMetrics?.latestValuation?.peRatio || 0,
      pegRatio: data.financialMetrics?.latestValuation?.pegRatio || 0,
      grossMargin: snap.grossMargin || 0,
      netMargin: snap.netMargin || 0,
      currentRatio: snap.currentRatio || 0,
      debtToEquity: snap.debtToEquity || 0,
      technicalScore: data.technicalMetrics?.technicalScore || 50,
      recommendation: data.decision?.recommendation || 'PASS',
    };
  };

  const handleCompareSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputA.trim() || !inputB.trim()) return;
    setSymA(inputA.toUpperCase().trim());
    setSymB(inputB.toUpperCase().trim());
    toast.success(`Comparing ${inputA.toUpperCase()} vs ${inputB.toUpperCase()}`);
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

  const isLoading = queryA.isLoading || queryB.isLoading;
  const isError = queryA.isError || queryB.isError;
  const dataA = queryA.data;
  const dataB = queryB.data;

  // Comparison metrics rows definition
  const metrics = [
    { label: 'Market Price', valKey: 'price', format: (v: number) => `$${v.toFixed(2)}`, better: 'higher' },
    { label: 'Day Change (%)', valKey: 'changePercent', format: (v: number) => `${v.toFixed(2)}%`, better: 'higher' },
    { label: 'Market Capitalization', valKey: 'marketCap', format: formatCurrency, better: 'higher' },
    { label: 'P/E Ratio (Multiple)', valKey: 'peRatio', format: (v: number) => v > 0 ? `${v.toFixed(1)}x` : 'N/A', better: 'lower' },
    { label: 'PEG Ratio', valKey: 'pegRatio', format: (v: number) => v > 0 ? v.toFixed(2) : 'N/A', better: 'lower' },
    { label: 'Gross Profit Margin', valKey: 'grossMargin', format: formatPercent, better: 'higher' },
    { label: 'Net Profit Margin', valKey: 'netMargin', format: formatPercent, better: 'higher' },
    { label: 'Current Liquidity Ratio', valKey: 'currentRatio', format: (v: number) => v.toFixed(2), better: 'higher' },
    { label: 'Debt-to-Equity Leverage', valKey: 'debtToEquity', format: (v: number) => v.toFixed(2), better: 'lower' },
    { label: 'Technical Strength Score', valKey: 'technicalScore', format: (v: number) => `${v}/100`, better: 'higher' },
    { label: 'AI Recommendation Status', valKey: 'recommendation', format: (v: string) => v, better: 'none' },
  ];

  return (
    <div className="flex-1 p-6 md:p-8 max-w-5xl mx-auto w-full space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-custom pb-6">
        <div className="flex items-center gap-3">
          <BarChart2 className="w-8 h-8 text-cyan-400" />
          <div>
            <h1 className="text-3xl font-extrabold text-white">Compare Stocks</h1>
            <p className="text-sm text-slate-500 mt-1">Cross-compare financial health metrics and technical setups side-by-side.</p>
          </div>
        </div>

        {/* Input selectors */}
        <form onSubmit={handleCompareSubmit} className="flex flex-wrap gap-2 items-center">
          <input
            type="text"
            placeholder="Stock A"
            value={inputA}
            onChange={(e) => setInputA(e.target.value)}
            className="premium-input text-sm w-28 uppercase"
          />
          <span className="text-slate-600 font-bold text-xs uppercase">VS</span>
          <input
            type="text"
            placeholder="Stock B"
            value={inputB}
            onChange={(e) => setInputB(e.target.value)}
            className="premium-input text-sm w-28 uppercase"
          />
          <button type="submit" className="py-3 px-5 premium-btn-primary cursor-pointer text-sm">
            Compare
          </button>
        </form>
      </div>

      {/* Loading Skeleton */}
      {isLoading && (
        <div className="premium-card flex flex-col items-center justify-center p-20 space-y-4">
          <Loader2 className="w-12 h-12 animate-spin text-cyan-400" />
          <p className="text-slate-400 text-sm">Fetching and auditing comparative statements...</p>
        </div>
      )}

      {/* Error state */}
      {isError && !isLoading && (
        <div className="premium-card border border-rose-500/30 bg-rose-500/5 p-8 flex flex-col items-center text-center space-y-4">
          <p className="text-rose-400 text-sm font-semibold">Failed to resolve one or both tickers. Please verify the symbols and try again.</p>
          <button
            onClick={() => { queryA.refetch(); queryB.refetch(); }}
            className="py-2 px-4 border border-slate-800 hover:bg-slate-900 rounded-xl text-slate-300"
          >
            Retry Fetch
          </button>
        </div>
      )}

      {/* Data Compare Grid */}
      {!isLoading && !isError && dataA && dataB && (
        <div className="premium-card overflow-hidden p-0 border border-custom">
          {/* Header Row */}
          <div className="grid grid-cols-3 bg-slate-900 border-b border-custom text-center py-6 px-4">
            <div className="text-left font-bold text-xs text-slate-500 uppercase tracking-widest pl-2">Metric Overview</div>
            <div className="font-extrabold text-white text-base">
              {dataA.name} ({dataA.symbol})
            </div>
            <div className="font-extrabold text-white text-base">
              {dataB.name} ({dataB.symbol})
            </div>
          </div>

          {/* Metrics Comparison */}
          <div className="divide-y divide-slate-850">
            {metrics.map((row, idx) => {
              const valA = (dataA as any)[row.valKey];
              const valB = (dataB as any)[row.valKey];

              // Winner logic
              let isWinnerA = false;
              let isWinnerB = false;

              if (row.better === 'higher' && typeof valA === 'number' && typeof valB === 'number') {
                isWinnerA = valA > valB;
                isWinnerB = valB > valA;
              } else if (row.better === 'lower' && typeof valA === 'number' && typeof valB === 'number') {
                // Ignore zero value (meaning invalid PE etc.)
                if (valA > 0 && valB > 0) {
                  isWinnerA = valA < valB;
                  isWinnerB = valB < valA;
                } else {
                  isWinnerA = valA > 0;
                  isWinnerB = valB > 0;
                }
              } else if (row.valKey === 'recommendation') {
                isWinnerA = valA === 'INVEST';
                isWinnerB = valB === 'INVEST';
              }

              return (
                <div key={idx} className="grid grid-cols-3 items-center py-4 px-4 text-center text-sm font-semibold transition hover:bg-slate-900/10">
                  {/* Label */}
                  <div className="text-left text-slate-400 font-medium pl-2">{row.label}</div>

                  {/* Value A */}
                  <div className={`py-1.5 px-3 rounded-lg flex items-center justify-center gap-1.5 mx-4 ${
                    isWinnerA 
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                      : isWinnerB ? 'text-slate-500' : 'text-slate-300'
                  }`}>
                    {(row.format as any)(valA)}
                    {isWinnerA && <Check className="w-3.5 h-3.5" />}
                  </div>

                  {/* Value B */}
                  <div className={`py-1.5 px-3 rounded-lg flex items-center justify-center gap-1.5 mx-4 ${
                    isWinnerB 
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                      : isWinnerA ? 'text-slate-500' : 'text-slate-300'
                  }`}>
                    {(row.format as any)(valB)}
                    {isWinnerB && <Check className="w-3.5 h-3.5" />}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
