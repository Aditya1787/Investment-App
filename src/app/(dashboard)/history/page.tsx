'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  History, Trash2, ArrowRight, Activity, Clock, Search, 
  Cpu, Star, Download, Sparkles, AlertTriangle, RefreshCw 
} from 'lucide-react';
import { toast } from 'sonner';

interface HistoryItem {
  symbol: string;
  name: string;
  date: string;
  score: number;
  verdict: 'INVEST' | 'PASS';
  duration: string;
  model: string;
  starred: boolean;
}

export default function HistoryPage() {
  const router = useRouter();
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'today' | 'week' | 'favorites' | 'invest' | 'pass'>('all');

  // Realistic mock research history for fallback
  const DEFAULT_HISTORY: HistoryItem[] = [
    { symbol: 'AAPL', name: 'Apple Inc.', date: new Date().toLocaleDateString(), score: 82, verdict: 'INVEST', duration: '18s', model: 'DeepSeek V3', starred: true },
    { symbol: 'NVDA', name: 'NVIDIA Corporation', date: new Date(Date.now() - 24 * 60 * 60 * 1000).toLocaleDateString(), score: 88, verdict: 'INVEST', duration: '16s', model: 'DeepSeek V3', starred: true },
    { symbol: 'TSLA', name: 'Tesla Inc.', date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toLocaleDateString(), score: 62, verdict: 'PASS', duration: '20s', model: 'Llama 3.3 70B', starred: false },
    { symbol: 'MSFT', name: 'Microsoft Corporation', date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toLocaleDateString(), score: 80, verdict: 'INVEST', duration: '17s', model: 'DeepSeek V3', starred: false },
  ];

  // Load from local storage
  useEffect(() => {
    const saved = localStorage.getItem('intvester_research_history');
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        setHistory(DEFAULT_HISTORY);
      }
    } else {
      // Migrate old string searches if any
      const legacySearches = localStorage.getItem('antigravity_recent_searches');
      if (legacySearches) {
        try {
          const list: string[] = JSON.parse(legacySearches);
          const migrated: HistoryItem[] = list.map((sym, idx) => ({
            symbol: sym,
            name: `${sym} Corporation`,
            date: new Date(Date.now() - idx * 24 * 60 * 60 * 1000).toLocaleDateString(),
            score: sym === 'TSLA' ? 62 : 82,
            verdict: sym === 'TSLA' ? 'PASS' : 'INVEST',
            duration: '18s',
            model: 'DeepSeek V3',
            starred: false,
          }));
          setHistory(migrated);
          localStorage.setItem('intvester_research_history', JSON.stringify(migrated));
          return;
        } catch (err) {}
      }
      setHistory(DEFAULT_HISTORY);
      localStorage.setItem('intvester_research_history', JSON.stringify(DEFAULT_HISTORY));
    }
  }, []);

  const saveHistory = (items: HistoryItem[]) => {
    setHistory(items);
    localStorage.setItem('intvester_research_history', JSON.stringify(items));
    
    // Keep legacy searches in sync for autocomplete/home lists
    const symbolsOnly = items.map(i => i.symbol);
    localStorage.setItem('antigravity_recent_searches', JSON.stringify(symbolsOnly));
  };

  const handleClearHistory = () => {
    saveHistory([]);
    toast.success('Search and research history successfully cleared.');
  };

  const handleRemoveItem = (symbol: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = history.filter((item) => item.symbol !== symbol);
    saveHistory(updated);
    toast.success(`Removed ${symbol} from history logs.`);
  };

  const toggleStar = (symbol: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = history.map(item => 
      item.symbol === symbol ? { ...item, starred: !item.starred } : item
    );
    saveHistory(updated);
    toast.success(`Updated favorites.`);
  };

  const handleNavigate = (symbol: string) => {
    router.push(`/research/${symbol}`);
    toast.success(`Opening report for ${symbol}...`);
  };

  const handleExportHistory = () => {
    const headers = 'Ticker,Company Name,Analysis Date,Score,Verdict,Model Used,Analysis Time\n';
    const rows = history.map(h => 
      `"${h.symbol}","${h.name}","${h.date}",${h.score},${h.verdict},"${h.model}","${h.duration}"`
    ).join('\n');
    
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Research_History_Export.csv';
    link.click();
    toast.success('History log successfully exported.');
  };

  // Filter and Search logic
  const filteredHistory = history
    .filter(item => {
      // Search
      const matchesSearch = 
        item.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.model.toLowerCase().includes(searchQuery.toLowerCase());
      
      if (!matchesSearch) return false;

      // Filter
      if (activeFilter === 'favorites') return item.starred;
      if (activeFilter === 'invest') return item.verdict === 'INVEST';
      if (activeFilter === 'pass') return item.verdict === 'PASS';
      if (activeFilter === 'today') return item.date === new Date().toLocaleDateString();
      if (activeFilter === 'week') {
        const itemTime = new Date(item.date).getTime();
        const oneWeekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
        return itemTime >= oneWeekAgo;
      }
      return true;
    });

  return (
    <div className="flex-1 p-6 md:p-8 max-w-5xl mx-auto w-full space-y-8 animate-fade-in">
      
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-custom pb-6">
        <div className="flex items-center gap-3">
          <History className="w-8 h-8 text-cyan-400" />
          <div>
            <h1 className="text-3xl font-extrabold text-white">Research History</h1>
            <p className="text-sm text-slate-500 mt-1">Review recently analyzed stocks and rerun multi-agent state calculations.</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {history.length > 0 && (
            <>
              <button
                onClick={handleExportHistory}
                className="flex items-center gap-1.5 px-4.5 py-2.5 border border-slate-800 hover:bg-slate-900 rounded-xl text-xs font-semibold text-slate-300 transition cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Export History
              </button>
              <button
                onClick={handleClearHistory}
                className="flex items-center gap-1.5 px-4.5 py-2.5 border border-slate-800 hover:border-rose-500/30 hover:bg-rose-500/5 text-slate-400 hover:text-rose-400 rounded-xl transition text-xs font-semibold cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear Logs
              </button>
            </>
          )}
        </div>
      </div>

      {/* 2. Search & Filters Bar */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-slate-900/40 p-4 rounded-xl border border-slate-850">
        
        {/* Search Input */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search history by symbol or model..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-950 border border-slate-850 rounded-xl text-xs text-white"
          />
        </div>

        {/* Filter tags */}
        <div className="flex flex-wrap gap-2.5 select-none text-xs">
          {[
            { id: 'all', label: 'All Queries' },
            { id: 'today', label: 'Today' },
            { id: 'week', label: 'Past 7 Days' },
            { id: 'favorites', label: 'Starred' },
            { id: 'invest', label: 'INVEST only' },
            { id: 'pass', label: 'PASS only' },
          ].map(tag => (
            <button
              key={tag.id}
              onClick={() => setActiveFilter(tag.id as any)}
              className={`px-3 py-1.5 rounded-lg border text-[10px] font-black transition uppercase cursor-pointer ${
                activeFilter === tag.id
                  ? 'bg-slate-900 text-cyan-400 border-slate-800'
                  : 'border-slate-850 text-slate-500 hover:text-slate-350'
              }`}
            >
              {tag.label}
            </button>
          ))}
        </div>
      </div>

      {/* 3. History List */}
      {filteredHistory.length > 0 ? (
        <div className="premium-card divide-y divide-slate-850 overflow-hidden p-0">
          {filteredHistory.map((item, idx) => (
            <div
              key={item.symbol + idx}
              onClick={() => handleNavigate(item.symbol)}
              className="flex flex-col sm:flex-row sm:items-center justify-between p-5 gap-4 hover:bg-slate-800/10 transition cursor-pointer group"
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-slate-800/60 border border-slate-700 flex items-center justify-center text-slate-400 group-hover:text-cyan-400 group-hover:border-cyan-500/20 transition font-black text-sm select-none">
                  {item.symbol.substring(0, 2)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-white group-hover:text-cyan-400 transition">{item.symbol}</span>
                    <button
                      onClick={(e) => toggleStar(item.symbol, e)}
                      className="text-slate-500 hover:text-yellow-400 transition cursor-pointer"
                    >
                      <Star className={`w-3.5 h-3.5 ${item.starred ? 'text-yellow-400 fill-yellow-400' : ''}`} />
                    </button>
                    <span className="text-[9px] text-slate-500 bg-slate-900 px-2 py-0.5 rounded border border-slate-800 font-bold uppercase">{item.model}</span>
                  </div>
                  <div className="text-[10px] text-slate-500 font-bold flex items-center gap-2 mt-1 select-none">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-500" />
                      Analysed: {item.date}
                    </span>
                    <span>•</span>
                    <span>Time: {item.duration}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-6 select-none">
                {/* Score and Recommendation */}
                <div className="text-right">
                  <div className="text-xs font-bold text-white">Score: {item.score}/100</div>
                  <div className={`text-[10px] font-black mt-0.5 uppercase ${
                    item.verdict === 'INVEST' ? 'text-emerald-400' : 'text-rose-400'
                  }`}>
                    {item.verdict}
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={(e) => handleRemoveItem(item.symbol, e)}
                    className="p-2.5 rounded-lg border border-transparent hover:border-slate-800 hover:bg-slate-800/40 text-slate-500 hover:text-rose-400 transition cursor-pointer"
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
            </div>
          ))}
        </div>
      ) : (
        <div className="premium-card flex flex-col items-center justify-center text-center p-16 space-y-4 border-slate-850">
          <History className="w-12 h-12 text-slate-650 animate-pulse" />
          <div className="space-y-1">
            <h3 className="text-base font-bold text-white">No History Log Found</h3>
            <p className="text-xs text-slate-500 max-w-xs font-light">Search and analyze a stock from the homepage or search terminal to register search logs.</p>
          </div>
        </div>
      )}

    </div>
  );
}
