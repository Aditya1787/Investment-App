'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, TrendingUp, Cpu, Building, ArrowRight, Loader2, BarChart2 } from 'lucide-react';
import { toast } from 'sonner';
import ThemeToggle from '@/components/ThemeToggle';

interface SearchResult {
  symbol: string;
  name: string;
  exchange: string;
  sector: string;
  industry: string;
  logoUrl?: string;
}

const POPULAR_TICKERS = [
  { symbol: 'AAPL', name: 'Apple Inc.', sector: 'Technology', icon: Cpu },
  { symbol: 'NVDA', name: 'NVIDIA Corp.', sector: 'Technology', icon: Cpu },
  { symbol: 'TSLA', name: 'Tesla Inc.', sector: 'Automotive', icon: TrendingUp },
  { symbol: 'MSFT', name: 'Microsoft Corp.', sector: 'Technology', icon: Cpu },
  { symbol: 'AMZN', name: 'Amazon.com Inc.', sector: 'Consumer Cyclical', icon: Building },
  { symbol: 'GOOGL', name: 'Alphabet Inc.', sector: 'Communication Services', icon: Building },
];

export default function HomePage() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Fetch search suggestions with simple debounce
  useEffect(() => {
    if (query.trim().length < 2) {
      setSuggestions([]);
      return;
    }

    const delayDebounceFn = setTimeout(async () => {
      setIsLoading(true);
      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
        if (response.ok) {
          const data = await response.json();
          setSuggestions(data.slice(0, 6)); // Cap at 6 suggestions
        }
      } catch (error) {
        console.error('Error fetching suggestions:', error);
      } finally {
        setIsLoading(false);
      }
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [query]);

  // Close dropdown on click outside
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
    
    // Check if the query itself is a symbol suggestion or ticker
    const uppercaseQuery = query.toUpperCase().trim();
    router.push(`/dashboard/${uppercaseQuery}`);
    toast.success(`Initializing research workflow for ${uppercaseQuery}`);
  };

  const handleSelectSuggestion = (symbol: string) => {
    router.push(`/dashboard/${symbol.toUpperCase()}`);
    toast.success(`Initializing research workflow for ${symbol.toUpperCase()}`);
  };

  return (
    <div className="flex-1 flex flex-col justify-center items-center px-4 relative overflow-hidden bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(6,182,212,0.15),rgba(255,255,255,0))]">
      {/* Top Header */}
      <div className="absolute top-0 left-0 right-0 h-[72px] flex items-center justify-between px-8 z-20 border-b border-custom">
        <div className="flex items-center gap-2 font-black tracking-widest text-sm text-slate-800 dark:text-white">
          ANTIGRAVITY
        </div>
        <ThemeToggle />
      </div>
      {/* Decorative Grid Background */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-30 pointer-events-none" />

      <div className="w-full max-w-3xl z-10 text-center space-y-8">
        {/* Logo Badge */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-cyan-500/30 bg-cyan-950/20 backdrop-blur-md text-cyan-400 text-sm font-semibold tracking-wider uppercase mb-2 shadow-[0_0_15px_rgba(6,182,212,0.1)]"
        >
          <BarChart2 className="w-4 h-4 animate-pulse" />
          AI Multi-Agent System
        </motion.div>

        {/* Title */}
        <div className="space-y-4">
          <motion.h1
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="text-5xl md:text-7xl font-extrabold tracking-tight text-white"
          >
            Antigravity <br />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-500">
              Research Terminal
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="text-slate-400 text-lg md:text-xl max-w-xl mx-auto font-light leading-relaxed"
          >
            Autonomously research public companies and generate institutional-grade equity reports with zero hallucinations.
          </motion.p>
        </div>

        {/* Search Bar Container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="relative max-w-2xl mx-auto"
          ref={dropdownRef}
        >
          <form onSubmit={handleSearchSubmit} className="relative group">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-2xl blur opacity-30 group-focus-within:opacity-100 group-hover:opacity-60 transition duration-1000 group-focus-within:duration-200" />
            
            <div className="relative flex items-center bg-slate-900/90 border border-slate-800 rounded-2xl p-2 shadow-2xl backdrop-blur-xl">
              <Search className="w-6 h-6 text-slate-500 ml-3 group-focus-within:text-cyan-400 transition" />
              
              <input
                type="text"
                placeholder="Enter stock symbol or company name (e.g. Apple or TSLA)..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onFocus={() => setIsFocused(true)}
                className="w-full bg-transparent text-white px-3 py-3 focus:outline-none placeholder-slate-500 text-base md:text-lg"
              />

              <button
                type="submit"
                disabled={!query.trim()}
                className="flex items-center gap-1.5 px-5 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 disabled:from-slate-800 disabled:to-slate-800 disabled:text-slate-600 text-slate-950 font-bold rounded-xl transition duration-200 shadow-lg shadow-cyan-500/20 cursor-pointer disabled:cursor-not-allowed"
              >
                Analyze
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>

          {/* Suggestions Dropdown */}
          <AnimatePresence>
            {isFocused && (suggestions.length > 0 || isLoading) && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                transition={{ duration: 0.2 }}
                className="absolute w-full mt-3 bg-slate-900/95 border border-slate-800 rounded-2xl shadow-3xl backdrop-blur-xl overflow-hidden text-left z-50 divide-y divide-slate-800/50"
              >
                {isLoading && (
                  <div className="flex items-center justify-center py-4 text-slate-500 gap-2">
                    <Loader2 className="w-5 h-5 animate-spin text-cyan-500" />
                    Searching matching tickers...
                  </div>
                )}

                {!isLoading && suggestions.map((item, index) => (
                  <button
                    key={item.symbol + index}
                    onClick={() => handleSelectSuggestion(item.symbol)}
                    className="w-full flex items-center justify-between px-5 py-4 hover:bg-slate-800/50 transition duration-150 text-left group/item cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      {item.logoUrl ? (
                        <img
                          src={item.logoUrl}
                          alt={item.name}
                          onError={(e) => {
                            (e.target as HTMLElement).style.display = 'none';
                          }}
                          className="w-9 h-9 rounded-lg bg-slate-800 border border-slate-700/50 object-contain p-1.5"
                        />
                      ) : (
                        <div className="w-9 h-9 rounded-lg bg-slate-800 border border-slate-700/50 flex items-center justify-center text-slate-400 font-bold text-sm">
                          {item.symbol.substring(0, 2)}
                        </div>
                      )}
                      <div>
                        <div className="font-bold text-white group-hover/item:text-cyan-400 transition">
                          {item.symbol}
                        </div>
                        <div className="text-sm text-slate-400 line-clamp-1">
                          {item.name}
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-400 uppercase tracking-wider">
                        {item.exchange}
                      </div>
                      <div className="text-xs text-slate-500 mt-1 line-clamp-1 max-w-[120px]">
                        {item.sector || 'N/A'}
                      </div>
                    </div>
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Popular Tickers Grid */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="space-y-4 pt-4"
        >
          <div className="text-slate-500 font-medium text-sm uppercase tracking-widest">
            Ready to Explore
          </div>
          
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
            {POPULAR_TICKERS.map((ticker) => {
              const Icon = ticker.icon;
              return (
                <button
                  key={ticker.symbol}
                  onClick={() => handleSelectSuggestion(ticker.symbol)}
                  className="flex flex-col items-center justify-center p-4 rounded-xl bg-slate-900/40 hover:bg-slate-900 border border-slate-800/60 hover:border-cyan-500/30 transition duration-300 group hover:shadow-[0_0_15px_rgba(6,182,212,0.05)] cursor-pointer"
                >
                  <Icon className="w-5 h-5 text-slate-500 group-hover:text-cyan-400 transition mb-2" />
                  <span className="font-bold text-white group-hover:text-cyan-400 transition text-sm">
                    {ticker.symbol}
                  </span>
                  <span className="text-xs text-slate-500 line-clamp-1 mt-0.5">
                    {ticker.name}
                  </span>
                </button>
              );
            })}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
