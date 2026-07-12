'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Bookmark, Plus, Trash2, ArrowRight, TrendingUp, TrendingDown, Cpu, Building, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

interface WatchlistItem {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  sector: string;
}

export default function WatchlistPage() {
  const router = useRouter();
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [newTicker, setNewTicker] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  // Default watchlist if none stored in localStorage
  const DEFAULT_WATCHLIST: WatchlistItem[] = [
    { symbol: 'AAPL', name: 'Apple Inc.', price: 315.32, change: -0.90, changePercent: -0.28, sector: 'Technology' },
    { symbol: 'NVDA', name: 'NVIDIA Corporation', price: 128.45, change: 3.54, changePercent: 2.83, sector: 'Technology' },
    { symbol: 'TSLA', name: 'Tesla Inc.', price: 218.90, change: -1.24, changePercent: -0.56, sector: 'Automotive' },
    { symbol: 'MSFT', name: 'Microsoft Corporation', price: 420.15, change: 5.12, changePercent: 1.23, sector: 'Technology' },
  ];

  useEffect(() => {
    const saved = localStorage.getItem('antigravity_watchlist');
    if (saved) {
      try {
        setWatchlist(JSON.parse(saved));
      } catch (e) {
        setWatchlist(DEFAULT_WATCHLIST);
      }
    } else {
      setWatchlist(DEFAULT_WATCHLIST);
      localStorage.setItem('antigravity_watchlist', JSON.stringify(DEFAULT_WATCHLIST));
    }
  }, []);

  const handleAddTicker = async (e: React.FormEvent) => {
    e.preventDefault();
    const symbol = newTicker.toUpperCase().trim();
    if (!symbol) return;

    if (watchlist.some((item) => item.symbol === symbol)) {
      toast.warning(`${symbol} is already in your watchlist.`);
      return;
    }

    setIsAdding(true);
    try {
      // Fetch latest quote using search suggestion or direct fetch
      const response = await fetch(`/api/search?q=${encodeURIComponent(symbol)}`);
      if (response.ok) {
        const results = await response.json();
        const found = results.find((r: any) => r.symbol === symbol) || results[0];
        
        if (found) {
          const newItem: WatchlistItem = {
            symbol: found.symbol,
            name: found.name,
            price: 150.00, // Placeholder default
            change: 0.00,
            changePercent: 0.00,
            sector: found.sector || 'N/A',
          };
          
          // Try to fetch real-time price info if mock/live endpoint supports it
          const updated = [...watchlist, newItem];
          setWatchlist(updated);
          localStorage.setItem('antigravity_watchlist', JSON.stringify(updated));
          setNewTicker('');
          toast.success(`Added ${found.symbol} to your watchlist.`);
        } else {
          toast.error(`Could not resolve ticker "${symbol}".`);
        }
      }
    } catch (err) {
      toast.error('Failed to add ticker to watchlist.');
    } finally {
      setIsAdding(false);
    }
  };

  const handleRemoveTicker = (symbol: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = watchlist.filter((item) => item.symbol !== symbol);
    setWatchlist(updated);
    localStorage.setItem('antigravity_watchlist', JSON.stringify(updated));
    toast.success(`Removed ${symbol} from watchlist.`);
  };

  const handleRowClick = (symbol: string) => {
    router.push(`/research/${symbol}`);
    toast.success(`Navigating to ${symbol} research report.`);
  };

  return (
    <div className="flex-1 p-6 md:p-8 max-w-5xl mx-auto w-full space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-custom pb-6">
        <div className="flex items-center gap-3">
          <Bookmark className="w-8 h-8 text-cyan-400" />
          <div>
            <h1 className="text-3xl font-extrabold text-white">Watchlist</h1>
            <p className="text-sm text-slate-500 mt-1">Monitor and launch multi-agent research for your selected public companies.</p>
          </div>
        </div>

        {/* Add Ticker Form */}
        <form onSubmit={handleAddTicker} className="flex gap-2">
          <input
            type="text"
            placeholder="Add ticker (e.g. AAPL)..."
            value={newTicker}
            onChange={(e) => setNewTicker(e.target.value)}
            className="premium-input text-sm w-44 uppercase"
          />
          <button
            type="submit"
            disabled={isAdding || !newTicker.trim()}
            className="flex items-center justify-center p-3 premium-btn-primary cursor-pointer disabled:opacity-50"
          >
            {isAdding ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
          </button>
        </form>
      </div>

      {/* Grid List */}
      {watchlist.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {watchlist.map((item) => (
            <div
              key={item.symbol}
              onClick={() => handleRowClick(item.symbol)}
              className="premium-card premium-card-interactive flex items-center justify-between p-6 cursor-pointer group"
            >
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-lg text-white group-hover:text-cyan-400 transition">
                    {item.symbol}
                  </span>
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider bg-slate-800 px-1.5 py-0.5 rounded border border-slate-700">
                    {item.sector}
                  </span>
                </div>
                <div className="text-xs text-slate-400 line-clamp-1 max-w-[200px]">{item.name}</div>
              </div>

              {/* Price Details / Actions */}
              <div className="flex items-center gap-6">
                <div className="text-right">
                  <div className="font-extrabold text-white tabular-nums">${item.price.toFixed(2)}</div>
                  <div className={`text-xs font-bold mt-0.5 flex items-center justify-end ${
                    item.change >= 0 ? 'text-emerald-400' : 'text-rose-400'
                  }`}>
                    {item.change >= 0 ? <TrendingUp className="w-3.5 h-3.5 mr-0.5" /> : <TrendingDown className="w-3.5 h-3.5 mr-0.5" />}
                    {item.change >= 0 ? '+' : ''}{item.change.toFixed(2)}%
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={(e) => handleRemoveTicker(item.symbol, e)}
                    className="p-2 rounded-lg border border-slate-800 hover:border-rose-500/30 hover:bg-rose-500/5 text-slate-500 hover:text-rose-400 transition cursor-pointer"
                    title="Remove from watchlist"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <button
                    className="p-2 rounded-lg border border-slate-800 hover:border-cyan-500/30 hover:bg-cyan-500/5 text-slate-500 hover:text-cyan-400 transition cursor-pointer"
                    title="Launch research report"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="premium-card flex flex-col items-center justify-center text-center p-12 space-y-4">
          <Bookmark className="w-12 h-12 text-slate-600 animate-bounce" />
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-white">Your Watchlist is Empty</h3>
            <p className="text-xs text-slate-500 max-w-xs font-light">Add ticker symbols using the input at the top right to start tracking stocks.</p>
          </div>
        </div>
      )}
    </div>
  );
}
