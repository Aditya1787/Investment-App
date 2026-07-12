'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { History, Trash2, ArrowRight, Activity, Clock } from 'lucide-react';
import { toast } from 'sonner';

export default function HistoryPage() {
  const router = useRouter();
  const [history, setHistory] = useState<string[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('antigravity_recent_searches');
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {}
    }
  }, []);

  const handleClearHistory = () => {
    setHistory([]);
    localStorage.removeItem('antigravity_recent_searches');
    toast.success('Search history cleared.');
  };

  const handleRemoveItem = (symbol: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = history.filter((s) => s !== symbol);
    setHistory(updated);
    localStorage.setItem('antigravity_recent_searches', JSON.stringify(updated));
    toast.success(`Removed ${symbol} from history.`);
  };

  const handleNavigate = (symbol: string) => {
    router.push(`/research/${symbol}`);
    toast.success(`Opening report for ${symbol}...`);
  };

  return (
    <div className="flex-1 p-6 md:p-8 max-w-4xl mx-auto w-full space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-custom pb-6">
        <div className="flex items-center gap-3">
          <History className="w-8 h-8 text-cyan-400" />
          <div>
            <h1 className="text-3xl font-extrabold text-white">Research History</h1>
            <p className="text-sm text-slate-500 mt-1">Review your recent queries and re-run multi-agent audits instantly.</p>
          </div>
        </div>

        {history.length > 0 && (
          <button
            onClick={handleClearHistory}
            className="flex items-center gap-1.5 px-4 py-2 border border-slate-800 hover:border-rose-500/30 hover:bg-rose-500/5 text-slate-400 hover:text-rose-400 rounded-xl transition text-xs font-semibold cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear All History
          </button>
        )}
      </div>

      {/* History Items list */}
      {history.length > 0 ? (
        <div className="premium-card divide-y divide-slate-800 overflow-hidden p-0">
          {history.map((symbol, idx) => (
            <div
              key={symbol + idx}
              onClick={() => handleNavigate(symbol)}
              className="flex items-center justify-between p-5 hover:bg-slate-800/30 transition cursor-pointer group"
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-400 group-hover:text-cyan-400 transition font-bold">
                  {symbol.substring(0, 2)}
                </div>
                <div>
                  <div className="font-extrabold text-white group-hover:text-cyan-400 transition">{symbol}</div>
                  <div className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                    <Clock className="w-3 h-3" />
                    Recently Analysed
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={(e) => handleRemoveItem(symbol, e)}
                  className="p-2.5 rounded-lg border border-transparent hover:border-slate-800 hover:bg-slate-800/40 text-slate-500 hover:text-slate-200 transition cursor-pointer"
                  title="Remove from history"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <button
                  className="p-2.5 rounded-lg border border-slate-800 bg-slate-900/50 text-slate-400 group-hover:text-cyan-400 group-hover:border-cyan-500/30 transition cursor-pointer"
                  title="Rerun analysis"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="premium-card flex flex-col items-center justify-center text-center p-12 space-y-4">
          <History className="w-12 h-12 text-slate-600 animate-pulse" />
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-white">No Research History</h3>
            <p className="text-xs text-slate-500 max-w-xs font-light">Search and analyze a stock from the search console to start saving search queries.</p>
          </div>
        </div>
      )}
    </div>
  );
}
