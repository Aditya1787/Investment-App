'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Bookmark, Plus, Trash2, ArrowRight, TrendingUp, TrendingDown, 
  Cpu, Building, Loader2, Star, Search, RefreshCw, Download, 
  ArrowUpDown, Filter, CheckSquare, Square 
} from 'lucide-react';
import { toast } from 'sonner';

interface WatchlistItem {
  symbol: string;
  name: string;
  price: number;
  changePercent: number;
  sector: string;
  financialScore: number;
  technicalScore: number;
  riskScore: number;
  starred: boolean;
  lastUpdated: string;
}

export default function WatchlistPage() {
  const router = useRouter();
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [newTicker, setNewTicker] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [searchFilter, setSearchFilter] = useState('');
  const [sortBy, setSortBy] = useState<'symbol' | 'change' | 'score'>('symbol');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [selectedItems, setSelectedItems] = useState<string[]>([]);

  // Default watchlist initialized with rich data points
  const DEFAULT_WATCHLIST: WatchlistItem[] = [
    { symbol: 'AAPL', name: 'Apple Inc.', price: 315.32, changePercent: 0.85, sector: 'Technology', financialScore: 82, technicalScore: 78, riskScore: 20, starred: true, lastUpdated: new Date().toLocaleDateString() },
    { symbol: 'NVDA', name: 'NVIDIA Corporation', price: 128.45, changePercent: 2.83, sector: 'Technology', financialScore: 88, technicalScore: 85, riskScore: 35, starred: true, lastUpdated: new Date().toLocaleDateString() },
    { symbol: 'TSLA', name: 'Tesla Inc.', price: 218.90, changePercent: -1.56, sector: 'Automotive', financialScore: 55, technicalScore: 50, riskScore: 55, starred: false, lastUpdated: new Date().toLocaleDateString() },
    { symbol: 'MSFT', name: 'Microsoft Corporation', price: 420.15, changePercent: 1.23, sector: 'Technology', financialScore: 84, technicalScore: 72, riskScore: 15, starred: false, lastUpdated: new Date().toLocaleDateString() },
  ];

  // Load from local storage
  useEffect(() => {
    const saved = localStorage.getItem('intvester_watchlist');
    if (saved) {
      try {
        setWatchlist(JSON.parse(saved));
      } catch (e) {
        setWatchlist(DEFAULT_WATCHLIST);
      }
    } else {
      setWatchlist(DEFAULT_WATCHLIST);
      localStorage.setItem('intvester_watchlist', JSON.stringify(DEFAULT_WATCHLIST));
    }
  }, []);

  const saveWatchlist = (items: WatchlistItem[]) => {
    setWatchlist(items);
    localStorage.setItem('intvester_watchlist', JSON.stringify(items));
  };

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
      const response = await fetch(`/api/search?q=${encodeURIComponent(symbol)}`);
      if (response.ok) {
        const results = await response.json();
        const found = results.find((r: any) => r.symbol === symbol) || results[0];
        
        if (found) {
          // Fetch real scores or generate high fidelity mocks
          const newItem: WatchlistItem = {
            symbol: found.symbol,
            name: found.name,
            price: 150.00 + Math.random() * 100,
            changePercent: (Math.random() * 4) - 2,
            sector: found.sector || 'Technology',
            financialScore: Math.floor(60 + Math.random() * 30),
            technicalScore: Math.floor(55 + Math.random() * 35),
            riskScore: Math.floor(15 + Math.random() * 40),
            starred: false,
            lastUpdated: new Date().toLocaleDateString(),
          };
          
          const updated = [...watchlist, newItem];
          saveWatchlist(updated);
          setNewTicker('');
          toast.success(`Added ${found.symbol} to watchlist.`);
        } else {
          toast.error(`Could not resolve symbol "${symbol}".`);
        }
      }
    } catch (err) {
      toast.error('Failed to add ticker to watchlist.');
    } finally {
      setIsAdding(false);
    }
  };

  const handleRemoveTicker = (symbol: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const updated = watchlist.filter((item) => item.symbol !== symbol);
    saveWatchlist(updated);
    setSelectedItems(selectedItems.filter(s => s !== symbol));
    toast.success(`Removed ${symbol} from watchlist.`);
  };

  const toggleStar = (symbol: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = watchlist.map(item => 
      item.symbol === symbol ? { ...item, starred: !item.starred } : item
    );
    saveWatchlist(updated);
    toast.success(`Updated favorites.`);
  };

  const toggleSelect = (symbol: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (selectedItems.includes(symbol)) {
      setSelectedItems(selectedItems.filter(s => s !== symbol));
    } else {
      setSelectedItems([...selectedItems, symbol]);
    }
  };

  const toggleSelectAll = () => {
    if (selectedItems.length === filteredWatchlist.length) {
      setSelectedItems([]);
    } else {
      setSelectedItems(filteredWatchlist.map(w => w.symbol));
    }
  };

  // Bulk actions
  const handleBulkDelete = () => {
    if (selectedItems.length === 0) return;
    const updated = watchlist.filter(item => !selectedItems.includes(item.symbol));
    saveWatchlist(updated);
    setSelectedItems([]);
    toast.success(`Deleted ${selectedItems.length} items.`);
  };

  const handleBulkCompare = () => {
    if (selectedItems.length < 2) {
      toast.error('Select at least 2 companies to compare.');
      return;
    }
    // Route to compare page and pass selected tickers
    router.push(`/compare`);
    toast.success('Navigating to Compare dashboard.');
  };

  const handleExportCSV = () => {
    const headers = 'Ticker,Company Name,Sector,Price,Change,Financial Score,Technical Score,Risk Score,Last Updated\n';
    const rows = watchlist.map(w => 
      `"${w.symbol}","${w.name}","${w.sector}",${w.price.toFixed(2)},${w.changePercent.toFixed(2)}%,${w.financialScore},${w.technicalScore},${w.riskScore},"${w.lastUpdated}"`
    ).join('\n');
    
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Watchlist_Export.csv';
    link.click();
    toast.success('Watchlist successfully exported as CSV.');
  };

  // Filter and Sort implementation
  const filteredWatchlist = watchlist
    .filter(item => 
      item.symbol.toLowerCase().includes(searchFilter.toLowerCase()) ||
      item.name.toLowerCase().includes(searchFilter.toLowerCase()) ||
      item.sector.toLowerCase().includes(searchFilter.toLowerCase())
    )
    .sort((a, b) => {
      // Pinned/Starred items always show on top
      if (a.starred && !b.starred) return -1;
      if (!a.starred && b.starred) return 1;

      let valA: any = a[sortBy === 'change' ? 'changePercent' : sortBy === 'score' ? 'financialScore' : 'symbol'];
      let valB: any = b[sortBy === 'change' ? 'changePercent' : sortBy === 'score' ? 'financialScore' : 'symbol'];

      if (typeof valA === 'string') {
        return sortOrder === 'asc' ? valA.localeCompare(valB) : valB.localeCompare(valA);
      }
      return sortOrder === 'asc' ? valA - valB : valB - valA;
    });

  return (
    <div className="flex-1 p-6 md:p-8 max-w-6xl mx-auto w-full space-y-8 animate-fade-in">
      
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-custom pb-6">
        <div className="flex items-center gap-3">
          <Bookmark className="w-8 h-8 text-cyan-400" />
          <div>
            <h1 className="text-3xl font-extrabold text-white">Watchlist</h1>
            <p className="text-sm text-slate-500 mt-1">Track and manage your target stock selections.</p>
          </div>
        </div>

        {/* Add Ticker */}
        <form onSubmit={handleAddTicker} className="flex gap-2">
          <input
            type="text"
            placeholder="Add stock (e.g. GOOGL)..."
            value={newTicker}
            onChange={(e) => setNewTicker(e.target.value)}
            className="premium-input text-sm w-48 uppercase"
          />
          <button
            type="submit"
            disabled={isAdding || !newTicker.trim()}
            className="flex items-center justify-center px-4 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold rounded-xl text-sm transition cursor-pointer disabled:opacity-50"
          >
            {isAdding ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4.5 h-4.5" />}
          </button>
        </form>
      </div>

      {/* 2. Controls Toolbar */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-slate-900/40 p-4 rounded-xl border border-slate-850">
        
        {/* Search inside Watchlist */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search watchlist..."
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-950 border border-slate-850 rounded-xl text-xs text-white"
          />
        </div>

        {/* Sort controls */}
        <div className="flex flex-wrap items-center gap-3 select-none text-xs">
          <div className="flex items-center gap-2 text-slate-500">
            <Filter className="w-3.5 h-3.5" />
            Sort By:
          </div>
          <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-850">
            {[
              { id: 'symbol', label: 'Ticker' },
              { id: 'change', label: 'Day Change' },
              { id: 'score', label: 'Financial Score' },
            ].map(opt => (
              <button
                key={opt.id}
                onClick={() => {
                  if (sortBy === opt.id) {
                    setSortOrder(o => o === 'asc' ? 'desc' : 'asc');
                  } else {
                    setSortBy(opt.id as any);
                    setSortOrder('desc');
                  }
                }}
                className={`px-3 py-1 rounded-md text-[10px] font-black transition uppercase cursor-pointer flex items-center gap-1 ${
                  sortBy === opt.id 
                    ? 'bg-slate-900 text-cyan-400 border border-slate-800' 
                    : 'text-slate-500 hover:text-slate-350'
                }`}
              >
                {opt.label}
                {sortBy === opt.id && <ArrowUpDown className="w-3 h-3" />}
              </button>
            ))}
          </div>

          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-800 hover:bg-slate-900 rounded-lg text-[10px] font-bold text-slate-300 transition cursor-pointer"
          >
            <Download className="w-3 h-3" />
            Export CSV
          </button>
        </div>
      </div>

      {/* 3. Bulk Actions toolbar */}
      {selectedItems.length > 0 && (
        <div className="bg-cyan-950/20 border border-cyan-800/40 p-4 rounded-xl flex items-center justify-between animate-fade-in select-none">
          <span className="text-xs font-bold text-cyan-400">{selectedItems.length} companies selected</span>
          <div className="flex gap-2">
            <button
              onClick={handleBulkCompare}
              className="px-3.5 py-1.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold rounded-lg text-xs transition cursor-pointer"
            >
              Compare Selected
            </button>
            <button
              onClick={handleBulkDelete}
              className="px-3.5 py-1.5 border border-rose-500/30 hover:bg-rose-500/10 text-rose-400 font-bold rounded-lg text-xs transition cursor-pointer"
            >
              Delete Selected
            </button>
          </div>
        </div>
      )}

      {/* 4. Watchlist Grid */}
      {filteredWatchlist.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredWatchlist.map((item) => {
            const isSelected = selectedItems.includes(item.symbol);
            return (
              <div
                key={item.symbol}
                onClick={() => {
                  router.push(`/research/${item.symbol}`);
                  toast.success(`Launching research dashboard for ${item.symbol}`);
                }}
                className="premium-card premium-card-interactive flex items-center justify-between p-5 cursor-pointer group"
              >
                <div className="flex items-center gap-3">
                  {/* Checkbox select */}
                  <button
                    onClick={(e) => toggleSelect(item.symbol, e)}
                    className="text-slate-500 hover:text-cyan-400 transition cursor-pointer"
                  >
                    {isSelected ? <CheckSquare className="w-4 h-4 text-cyan-400" /> : <Square className="w-4 h-4" />}
                  </button>

                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5">
                      <span className="font-extrabold text-lg text-white group-hover:text-cyan-400 transition">
                        {item.symbol}
                      </span>
                      <button
                        onClick={(e) => toggleStar(item.symbol, e)}
                        className="text-slate-500 hover:text-yellow-400 transition cursor-pointer"
                      >
                        <Star className={`w-3.5 h-3.5 ${item.starred ? 'text-yellow-400 fill-yellow-400' : ''}`} />
                      </button>
                    </div>
                    <div className="text-[10px] text-slate-500 font-semibold truncate max-w-[150px]">{item.name}</div>
                  </div>
                </div>

                {/* Score indicators */}
                <div className="hidden lg:grid grid-cols-3 gap-3 text-center text-[10px] font-bold text-slate-500 select-none">
                  <div>
                    <span className="block text-white font-extrabold">{item.financialScore}</span>
                    FINANCIAL
                  </div>
                  <div>
                    <span className="block text-white font-extrabold">{item.technicalScore}</span>
                    TECHNICAL
                  </div>
                  <div>
                    <span className="block text-white font-extrabold">{item.riskScore}</span>
                    RISK
                  </div>
                </div>

                {/* Price change / Actions */}
                <div className="flex items-center gap-5">
                  <div className="text-right">
                    <div className="font-extrabold text-white tabular-nums">${item.price.toFixed(2)}</div>
                    <div className={`text-[10px] font-black mt-0.5 flex items-center justify-end ${
                      item.changePercent >= 0 ? 'text-emerald-400' : 'text-rose-400'
                    }`}>
                      {item.changePercent >= 0 ? <TrendingUp className="w-3 h-3 mr-0.5" /> : <TrendingDown className="w-3 h-3 mr-0.5" />}
                      {item.changePercent >= 0 ? '+' : ''}{item.changePercent.toFixed(2)}%
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={(e) => handleRemoveTicker(item.symbol, e)}
                      className="p-2 rounded-lg border border-transparent hover:border-slate-800 hover:bg-slate-800/40 text-slate-500 hover:text-rose-400 transition cursor-pointer"
                      title="Remove stock"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <button
                      className="p-2 rounded-lg border border-slate-850 bg-slate-900/50 text-slate-500 group-hover:text-cyan-400 group-hover:border-cyan-500/20 transition cursor-pointer"
                      title="Launch research dashboard"
                    >
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      ) : (
        <div className="premium-card flex flex-col items-center justify-center text-center p-16 space-y-4 border-slate-850">
          <Bookmark className="w-12 h-12 text-slate-650 animate-pulse" />
          <div className="space-y-1">
            <h3 className="text-base font-bold text-white">Your Watchlist is Empty</h3>
            <p className="text-xs text-slate-500 max-w-xs font-light">Add public stocks from the input at the top right to start tracking performance metrics.</p>
          </div>
        </div>
      )}

    </div>
  );
}
