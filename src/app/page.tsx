'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, TrendingUp, Cpu, Building, ArrowRight, Loader2, 
  BarChart2, Shield, AlertTriangle, Download, RefreshCw, Brain, 
  Sparkles, Newspaper, Wallet, Target, BadgeCheck, Clock, 
  Check, X, ChevronRight, Globe, Layers, Star
} from 'lucide-react';
import { toast } from 'sonner';
import ThemeToggle from '@/components/ThemeToggle';

interface SearchResult {
  symbol: string;
  name: string;
  exchange: string;
  sector: string;
  industry: string;
}

const PROVIDERS = [
  'Yahoo Finance', 'Finnhub', 'SEC EDGAR', 'Alpha Vantage', 
  'NewsAPI', 'OpenRouter', 'Groq', 'LangGraph', 'LangChain'
];

const FEATURES = [
  { icon: Brain, title: 'AI Investment Research', desc: 'Six specialized agents auditing business, financials, technicals, news, and risk in parallel.' },
  { icon: BarChart2, title: 'Financial Analysis', desc: 'Deterministic calculation of profitability, margins, solvency, efficiency, and multiples.' },
  { icon: TrendingUp, title: 'Technical Indicators', desc: 'Trend calculations including RSI, MACD, Bollinger Bands, EMAs, support & resistance levels.' },
  { icon: Newspaper, title: 'News Sentiment', desc: 'Sentiment aggregation and entity extraction from recent corporate developments and news.' },
  { icon: Shield, title: 'Risk Audits', desc: 'Auditing macroeconomic, industry, financial, and execution-level exposure indexes.' },
  { icon: Target, title: 'Thesis Decisioning', desc: 'Translates calculations and sentiment aggregates into clean INVEST or PASS investment actions.' },
  { icon: Globe, title: 'Interactive Charts', desc: 'YoY statements visualization, margin area graphs, and historical candled trend lines.' },
  { icon: Download, title: 'PDF Generation', desc: 'Download structured multipage research reports styled for institutional equity analysis.' },
];

const TIMELINE = [
  { step: '01', title: 'Search Ticker', desc: 'Provide stock symbol or name. System auto-resolves synonyms to public tickers.' },
  { step: '02', title: 'Data Mining', desc: 'Scrapes Yahoo time-series statements, candles, profile info, and live headlines.' },
  { step: '03', title: 'Ratios Engine', desc: 'Runs mathematical calculations for 15+ critical liquidity, profitability, and leverage scores.' },
  { step: '04', title: 'Specialist Agents', desc: 'LangGraph orchestrates independent reviews for news, risk, and technical lines.' },
  { step: '05', title: 'Thesis Synthesis', desc: 'Decision agent parses results to form cohesive bull/bear arguments and confidence levels.' },
  { step: '06', title: 'Verdict Output', desc: 'Generates recommendations, custom charts, risks matrices, and exports a PDF report.' },
];

const EXAMPLES = [
  { symbol: 'AAPL', name: 'Apple Inc.', price: 315.32, score: '82/100', tech: 'Strong Buy', risk: 'Low', verdict: 'INVEST', color: 'text-emerald-400' },
  { symbol: 'NVDA', name: 'NVIDIA Corp.', price: 128.45, score: '88/100', tech: 'Buy', risk: 'Medium', verdict: 'INVEST', color: 'text-emerald-400' },
  { symbol: 'TSLA', name: 'Tesla Inc.', price: 218.90, score: '62/100', tech: 'Neutral', risk: 'High', verdict: 'PASS', color: 'text-rose-400' },
];

export default function HomePage() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<SearchResult[]>([]);
  const [isFocused, setIsFocused] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Load recent searches
  useEffect(() => {
    const saved = localStorage.getItem('antigravity_recent_searches');
    if (saved) {
      try {
        setRecentSearches(JSON.parse(saved));
      } catch (e) {}
    }
  }, []);

  // Fetch suggestions
  useEffect(() => {
    if (query.trim().length < 2) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
        if (res.ok) {
          const data = await res.json();
          setSuggestions(data.slice(0, 5));
        }
      } catch (e) {}
    }, 200);
    return () => clearTimeout(timer);
  }, [query]);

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

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    handleNavigate(query.toUpperCase().trim());
  };

  const handleSelectSuggestion = (symbol: string) => {
    handleNavigate(symbol.toUpperCase().trim());
  };

  const handleNavigate = (symbol: string) => {
    // Save to recents
    const updated = [symbol, ...recentSearches.filter(s => s !== symbol)].slice(0, 5);
    setRecentSearches(updated);
    localStorage.setItem('antigravity_recent_searches', JSON.stringify(updated));

    router.push(`/research/${symbol}`);
    toast.success(`Launching research pipeline for ${symbol}`);
  };

  const focusSearch = () => {
    searchInputRef.current?.focus();
    setIsFocused(true);
    window.scrollTo({ top: searchInputRef.current?.offsetTop ? searchInputRef.current.offsetTop - 120 : 300, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-cyan-500/30">
      
      {/* 1. STICKY NAVBAR */}
      <header className="h-[72px] sticky top-0 bg-slate-950/85 backdrop-blur-xl border-b border-custom z-50 flex items-center justify-between px-6 md:px-12">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => router.push('/')}>
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center font-extrabold text-slate-950 text-lg shadow-[0_0_15px_rgba(6,182,212,0.25)]">
            A
          </div>
          <span className="font-extrabold text-white leading-tight tracking-wider text-base">ANTIGRAVITY</span>
        </div>

        {/* Center menu links */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-400">
          <a href="#features" className="hover:text-white transition">Features</a>
          <a href="#workflow" className="hover:text-white transition">Workflow</a>
          <a href="#compare" className="hover:text-white transition">Traditional vs AI</a>
          <a href="#examples" className="hover:text-white transition">Examples</a>
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-4">
          <ThemeToggle />
          <a 
            href="https://github.com/Aditya1787/Investment-App" 
            target="_blank" 
            rel="noreferrer"
            className="hidden sm:flex items-center gap-1.5 px-4 py-2 border border-slate-800 hover:bg-slate-900 rounded-xl text-xs font-bold text-slate-350 hover:text-white transition cursor-pointer"
          >
            <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/>
            </svg>
            GitHub
          </a>
          <button 
            onClick={focusSearch} 
            className="px-4.5 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl text-xs shadow-md shadow-blue-600/10 hover:shadow-blue-600/25 transition cursor-pointer"
          >
            Start Research
          </button>
        </div>
      </header>

      {/* 2. HERO SECTION */}
      <section className="min-h-[calc(100vh-72px)] flex flex-col justify-center py-16 px-6 md:px-12 max-w-7xl mx-auto w-full relative">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_40%,#000_70%,transparent_100%)] opacity-20 pointer-events-none" />
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center z-10">
          {/* Left Text */}
          <div className="space-y-8 text-left">
            <div className="inline-flex items-center gap-1.5 py-1 px-3 bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 rounded-full text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              Institutional Equity Research Agent
            </div>
            
            <div className="space-y-4">
              <h1 className="text-4xl md:text-6xl font-black text-white leading-[1.1] tracking-tight">
                AI Investment <span className="bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500 bg-clip-text text-transparent">Research Agent</span>
              </h1>
              <p className="text-base md:text-lg text-slate-400 font-light leading-relaxed max-w-xl">
                Research any publicly traded company using real financial time-series metrics, technical analysis, news sentiment aggregates, and explainable AI multi-agent workflows.
              </p>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-wrap gap-3">
              <button 
                onClick={focusSearch} 
                className="px-6 py-3.5 premium-btn-primary text-sm flex items-center gap-2 cursor-pointer"
              >
                Launch Research
                <ArrowRight className="w-4 h-4" />
              </button>
              <a 
                href="#examples" 
                className="px-6 py-3.5 premium-btn-secondary text-sm flex items-center justify-center cursor-pointer"
              >
                View Example Reports
              </a>
            </div>

            {/* Badges checklist */}
            <div className="grid grid-cols-2 gap-3 max-w-md text-xs font-bold text-slate-400 pt-2 border-t border-slate-900">
              <div className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> Real Financial Data</div>
              <div className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> Multi-Agent Auditing</div>
              <div className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> 15+ Ratios & Technicals</div>
              <div className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> Exportable PDF Reports</div>
            </div>
          </div>

          {/* Right Floating Dashboard Preview */}
          <div className="relative flex justify-center items-center h-[400px] lg:h-[500px]">
            {/* Visual Glassmorphic Grid Wrapper */}
            <div className="w-full max-w-lg bg-slate-900/40 border border-slate-800 rounded-3xl h-[380px] p-6 shadow-2xl relative overflow-hidden backdrop-blur-sm">
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-4 mb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center font-black text-white text-xs">AP</div>
                  <div>
                    <h4 className="font-bold text-white text-xs">Apple Inc.</h4>
                    <span className="text-[10px] text-slate-500 font-bold uppercase">AAPL • NASDAQ</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-sm font-extrabold text-white block">$228.45</span>
                  <span className="text-[10px] text-emerald-400 font-bold flex items-center justify-end"><TrendingUp className="w-3.5 h-3.5 mr-0.5" /> +2.83%</span>
                </div>
              </div>

              {/* Stylized stock candles vector path */}
              <div className="h-32 flex items-end justify-between gap-1 w-full pt-4 relative">
                <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.01)_1px,transparent_1px)] bg-[size:1.5rem_1.5rem]" />
                <svg className="w-full h-full absolute inset-0 overflow-visible" preserveAspectRatio="none" viewBox="0 0 100 100">
                  <defs>
                    <linearGradient id="gradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.15" />
                      <stop offset="100%" stopColor="#06b6d4" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path d="M 0 80 Q 20 40 40 60 T 80 20 T 100 10 L 100 100 L 0 100 Z" fill="url(#gradient)" />
                  <path d="M 0 80 Q 20 40 40 60 T 80 20 T 100 10" fill="none" stroke="#06b6d4" strokeWidth="2.5" />
                </svg>
              </div>

              <div className="grid grid-cols-2 gap-4 mt-6 pt-4 border-t border-slate-800/80">
                <div className="p-3 bg-slate-900/60 border border-slate-800 rounded-xl flex items-center justify-between">
                  <div className="space-y-0.5">
                    <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Financial Score</span>
                    <span className="text-base font-extrabold text-white">82/100</span>
                  </div>
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                </div>
                <div className="p-3 bg-slate-900/60 border border-slate-800 rounded-xl flex items-center justify-between">
                  <div className="space-y-0.5">
                    <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Technical RSI</span>
                    <span className="text-base font-extrabold text-white">58.4</span>
                  </div>
                  <div className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                </div>
              </div>
            </div>

            {/* Floating widget A (Verdict) */}
            <motion.div 
              animate={{ y: [0, -10, 0] }}
              transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
              className="absolute -top-4 -right-4 p-4 bg-slate-900 border border-slate-800 shadow-xl rounded-2xl flex items-center gap-3 backdrop-blur-xl z-20"
            >
              <div className="w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center">
                <BadgeCheck className="w-4 h-4 text-emerald-400" />
              </div>
              <div>
                <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest block">AI Verdict</span>
                <span className="text-xs font-black text-emerald-400">INVEST (85% Confidence)</span>
              </div>
            </motion.div>

            {/* Floating widget B (Sentiment) */}
            <motion.div 
              animate={{ y: [0, 8, 0] }}
              transition={{ repeat: Infinity, duration: 5, ease: "easeInOut" }}
              className="absolute bottom-6 -left-6 p-4 bg-slate-900 border border-slate-800 shadow-xl rounded-2xl flex items-center gap-3 backdrop-blur-xl z-20"
            >
              <div className="w-8 h-8 rounded-full bg-cyan-500/10 flex items-center justify-center">
                <TrendingUp className="w-4 h-4 text-cyan-400" />
              </div>
              <div>
                <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest block">News Sentiment</span>
                <span className="text-xs font-black text-cyan-400">76% POSITIVE</span>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 3. AI SEARCH CONSOLE SECTION */}
      <section className="py-12 bg-slate-900/30 border-y border-custom">
        <div className="max-w-3xl mx-auto w-full px-6 text-center space-y-6">
          <h2 className="text-2xl font-extrabold text-white">Start Equity Audit</h2>
          <p className="text-xs text-slate-500 font-light max-w-md mx-auto">
            Input a stock symbol or name below. The system automatically fetches financial statements and runs specialized agent workflows.
          </p>

          {/* Search Box Wrapper */}
          <div ref={dropdownRef} className="w-full relative max-w-xl mx-auto z-40">
            <form onSubmit={handleSearchSubmit} className="relative">
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search symbol (e.g. Apple, TSLA, MSFT, NVIDIA)..."
                onFocus={() => setIsFocused(true)}
                className="w-full h-14 bg-slate-900 hover:bg-slate-900/80 border border-slate-800 hover:border-slate-700/80 focus:border-blue-500 focus:outline-none rounded-2xl pl-12 pr-12 text-white font-medium text-sm transition focus:ring-4 focus:ring-blue-500/10"
              />
              <div className="absolute left-4.5 top-4">
                <Search className="w-5 h-5 text-slate-500" />
              </div>
              
              {/* Reset/Submit button */}
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="absolute right-4.5 top-4 text-slate-500 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </form>

            {/* Suggestions Overlay Dropdown */}
            <AnimatePresence>
              {isFocused && (query.trim().length >= 2 || recentSearches.length > 0) && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute top-full left-0 right-0 mt-2 bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl z-50 text-left"
                >
                  {/* Results suggestions */}
                  {suggestions.length > 0 && (
                    <div className="p-2 space-y-1">
                      <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-3.5 py-1.5">Search suggestions</div>
                      {suggestions.map((item) => (
                        <button
                          key={item.symbol}
                          onClick={() => handleSelectSuggestion(item.symbol)}
                          className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-slate-800 text-slate-300 hover:text-white transition text-left cursor-pointer"
                        >
                          <div>
                            <span className="font-extrabold text-sm text-white block">{item.symbol}</span>
                            <span className="text-[10px] text-slate-500">{item.name}</span>
                          </div>
                          <span className="text-xs font-semibold text-slate-500 italic">{item.sector}</span>
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Recents list if query is empty */}
                  {!query && recentSearches.length > 0 && (
                    <div className="p-2 space-y-1">
                      <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-3.5 py-1.5">Recent searches</div>
                      {recentSearches.map((term) => (
                        <button
                          key={term}
                          onClick={() => handleSelectSuggestion(term)}
                          className="w-full flex items-center gap-2 p-2.5 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-white transition text-left text-xs cursor-pointer"
                        >
                          <Clock className="w-3.5 h-3.5" />
                          {term}
                        </button>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* 4. TRUSTED DATA PROVIDERS */}
      <section className="py-12 bg-slate-950 border-b border-custom">
        <div className="max-w-7xl mx-auto w-full px-6">
          <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest block text-center mb-6">Auditing metrics sourced from:</span>
          <div className="flex flex-wrap items-center justify-center gap-8 md:gap-12 opacity-40">
            {PROVIDERS.map((prov) => (
              <span 
                key={prov} 
                className="text-xs md:text-sm font-bold tracking-wider text-slate-400 hover:text-white cursor-default select-none transition hover:scale-105 hover:opacity-100 duration-200"
              >
                {prov}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* 5. FEATURES GRID */}
      <section id="features" className="py-20 max-w-7xl mx-auto w-full px-6 space-y-12">
        <div className="text-center space-y-3">
          <span className="text-[10px] text-cyan-400 font-bold uppercase tracking-widest">Platform capabilities</span>
          <h2 className="text-3xl md:text-4xl font-extrabold text-white">Full-Stack Financial Auditing</h2>
          <p className="text-xs md:text-sm text-slate-500 font-light max-w-md mx-auto">
            Our multi-agent architecture performs comprehensive equity audits that normally take days in under 40 seconds.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {FEATURES.map((item, i) => {
            const Icon = item.icon;
            return (
              <div key={i} className="premium-card premium-card-interactive flex flex-col justify-between h-48">
                <Icon className="w-6 h-6 text-cyan-400" />
                <div className="space-y-1">
                  <h4 className="font-bold text-white text-sm">{item.title}</h4>
                  <p className="text-xs text-slate-500 font-light leading-relaxed">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. HOW IT WORKS TIMELINE */}
      <section id="workflow" className="py-20 bg-slate-900/20 border-y border-custom">
        <div className="max-w-5xl mx-auto w-full px-6 space-y-16">
          <div className="text-center space-y-3">
            <span className="text-[10px] text-cyan-400 font-bold uppercase tracking-widest">System architecture</span>
            <h2 className="text-3xl font-extrabold text-white">Deterministic Multi-Agent Pipeline</h2>
            <p className="text-xs text-slate-500 font-light max-w-md mx-auto">
              How the state-graph flow normalizes company statements and news items before synthesizing verdicts.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-6 relative">
            {TIMELINE.map((item, i) => (
              <div key={i} className="premium-card p-5 space-y-4 relative flex flex-col justify-between h-56 bg-slate-950/40 border-slate-900">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-black text-cyan-500/20 tracking-widest">{item.step}</span>
                  <div className="w-1.5 h-1.5 rounded-full bg-cyan-500" />
                </div>
                <div className="space-y-1.5">
                  <h4 className="font-bold text-white text-xs">{item.title}</h4>
                  <p className="text-[11px] text-slate-500 leading-relaxed font-light">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. WHY CHOOSE - COMPARISON */}
      <section id="compare" className="py-20 max-w-5xl mx-auto w-full px-6 space-y-12">
        <div className="text-center space-y-3">
          <span className="text-[10px] text-cyan-400 font-bold uppercase tracking-widest">Platform comparison</span>
          <h2 className="text-3xl font-extrabold text-white">Traditional vs AI-Powered Research</h2>
          <p className="text-xs text-slate-500 font-light">See how our platform saves hours of manual statement audits.</p>
        </div>

        <div className="premium-card overflow-hidden p-0 border border-custom">
          <table className="w-full border-collapse text-left text-xs md:text-sm">
            <thead>
              <tr className="bg-slate-900 border-b border-custom">
                <th className="p-4 font-bold text-slate-400 uppercase tracking-wider text-xs">Research dimension</th>
                <th className="p-4 font-bold text-slate-400 uppercase tracking-wider text-xs">Traditional method</th>
                <th className="p-4 font-bold text-cyan-400 uppercase tracking-wider text-xs">Antigravity AI Agent</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-850 font-semibold text-slate-350">
              {[
                { label: 'Data Gathering', trad: 'Checking SEC Edgar, Yahoo, News feeds manually', ai: 'Automated scraping in under 5 seconds' },
                { label: 'Financial Ratios', trad: 'Excel spreadsheet calculation formulas', ai: 'Deterministic mathematical calculation engine' },
                { label: 'Technical Analysis', trad: 'Plotting candle chart lines manually', ai: 'Computed RSI, MACD, and Bollinger Bands instantly' },
                { label: 'Execution Speed', trad: 'Hours/Days of manual mapping', ai: 'Fully audited output in ~40 seconds' },
                { label: 'Thesis Generation', trad: 'Subjective handwritten notes', ai: 'Structured multi-agent synthesis and export' },
              ].map((row, i) => (
                <tr key={i} className="hover:bg-slate-900/10 transition">
                  <td className="p-4 font-bold text-white">{row.label}</td>
                  <td className="p-4 text-slate-500">{row.trad}</td>
                  <td className="p-4 text-cyan-400 bg-cyan-500/5">{row.ai}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 8. EXAMPLE REPORTS */}
      <section id="examples" className="py-20 bg-slate-900/20 border-t border-custom">
        <div className="max-w-5xl mx-auto w-full px-6 space-y-12">
          <div className="text-center space-y-3">
            <span className="text-[10px] text-cyan-400 font-bold uppercase tracking-widest">Live audits demo</span>
            <h2 className="text-3xl font-extrabold text-white">Click to Run Example Reports</h2>
            <p className="text-xs text-slate-500 font-light">Explore ready-to-use research dashboards for popular tech stocks.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {EXAMPLES.map((item) => (
              <div 
                key={item.symbol} 
                onClick={() => handleSelectSuggestion(item.symbol)}
                className="premium-card premium-card-interactive cursor-pointer flex flex-col justify-between h-56"
              >
                <div>
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-extrabold text-white text-base">{item.symbol}</h4>
                      <span className="text-[10px] text-slate-500 font-bold block">{item.name}</span>
                    </div>
                    <span className="text-sm font-extrabold text-white tabular-nums">${item.price.toFixed(2)}</span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3 mt-4 text-[11px] font-bold text-slate-500">
                    <div>Score: <strong className="text-white">{item.score}</strong></div>
                    <div>Technical: <strong className="text-white">{item.tech}</strong></div>
                    <div>Risk Profile: <strong className="text-white">{item.risk}</strong></div>
                  </div>
                </div>

                <div className="flex justify-between items-center pt-4 border-t border-slate-900">
                  <span className={`text-xs font-black ${item.color}`}>{item.verdict} VERDICT</span>
                  <div className="flex items-center gap-1 text-[10px] text-cyan-400 font-bold">
                    Launch Report
                    <ChevronRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. STATISTICS CONSOLE */}
      <section className="py-20 max-w-5xl mx-auto w-full px-6 text-center space-y-12">
        <span className="text-[10px] text-cyan-400 font-bold uppercase tracking-widest">Platform statistics</span>
        
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
          {[
            { label: 'Tickers Covered', value: '100+' },
            { label: 'Data Feeds', value: '10+' },
            { label: 'Financial Metrics', value: '20+' },
            { label: 'Technical Bands', value: '15+' },
            { label: 'Calculation Accuracy', value: '99.9%' },
            { label: 'Research Time', value: '40s' },
          ].map((stat, i) => (
            <div key={i} className="premium-card p-4 space-y-1 bg-slate-900/40">
              <span className="text-2xl font-extrabold text-cyan-400 block tracking-tight">{stat.value}</span>
              <span className="text-[10px] text-slate-500 font-bold uppercase block">{stat.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* 10. CALL TO ACTION */}
      <section className="py-20 bg-gradient-to-r from-blue-950/40 via-slate-950 to-purple-950/40 border-t border-custom relative overflow-hidden">
        <div className="max-w-4xl mx-auto w-full px-6 text-center space-y-8 z-10 relative">
          <h2 className="text-3xl md:text-5xl font-black text-white leading-tight">
            Start Smarter Investment Research Today
          </h2>
          <p className="text-xs md:text-sm text-slate-400 font-light max-w-lg mx-auto leading-relaxed">
            Take guesswork out of stock research. Audits are calculated deterministically via financials ratios and evaluated using state-graph sequential agents.
          </p>
          <div className="flex justify-center gap-3">
            <button 
              onClick={focusSearch} 
              className="px-6 py-3.5 premium-btn-primary text-sm flex items-center gap-2 cursor-pointer"
            >
              Analyze Your First Ticker
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* 11. FOOTER */}
      <footer className="bg-slate-950 border-t border-custom py-16 px-6 md:px-12">
        <div className="max-w-7xl mx-auto w-full grid grid-cols-1 md:grid-cols-4 gap-8 text-xs select-none">
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center font-extrabold text-white text-sm">A</div>
              <span className="font-bold text-white tracking-wider">ANTIGRAVITY</span>
            </div>
            <p className="text-slate-500 font-light leading-relaxed">
              Institutional-quality multi-agent AI research terminal analyzing public equities from trusted market feeds.
            </p>
          </div>

          <div className="space-y-3">
            <span className="font-bold text-white text-xs uppercase tracking-wider block">Features</span>
            <ul className="space-y-2 text-slate-500">
              <li>Multi-Agent Consensus</li>
              <li>Financial Ratios Engine</li>
              <li>News Aggregation</li>
              <li>Risk Audits</li>
            </ul>
          </div>

          <div className="space-y-3">
            <span className="font-bold text-white text-xs uppercase tracking-wider block">Company</span>
            <ul className="space-y-2 text-slate-500">
              <li>About Project</li>
              <li>GitHub Codebase</li>
              <li>Platform API Schema</li>
              <li>Terms & Conditions</li>
            </ul>
          </div>

          <div className="space-y-3">
            <span className="font-bold text-white text-xs uppercase tracking-wider block">Technology Stack</span>
            <ul className="space-y-2 text-slate-500">
              <li>Next.js 16 (App Router)</li>
              <li>Tailwind CSS v4 Theme</li>
              <li>LangGraph Agent Node State</li>
              <li>Yahoo Finance Time Series</li>
            </ul>
          </div>
        </div>

        <div className="max-w-7xl mx-auto w-full px-6 pt-12 border-t border-slate-900 mt-12 flex flex-col sm:flex-row items-center justify-between gap-4 text-[10px] text-slate-500 font-bold uppercase select-none">
          <span>&copy; {new Date().getFullYear()} ANTIGRAVITY. ALL RIGHTS RESERVED.</span>
          <span>BUILT WITH NEXT.JS + LANGGRAPH • VERSION 1.0.0</span>
        </div>
      </footer>

    </div>
  );
}
