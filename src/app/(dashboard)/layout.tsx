'use client';

import React, { useState, useEffect, useRef } from 'react';
import { usePathname, useRouter, useParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Home, Activity, BarChart2, Bookmark, History, Settings, 
  Info, Search, Bell, Download, RefreshCw, ChevronRight,
  Menu, X, Sparkles, Command, Sun, Moon, ArrowRight, CornerDownLeft,
  Loader2
} from 'lucide-react';
import { toast } from 'sonner';
import { useTheme } from '@/components/ThemeProvider';
import ThemeToggle from '@/components/ThemeToggle';

interface SearchResult {
  symbol: string;
  name: string;
  exchange: string;
  sector: string;
  industry: string;
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || '';
  const router = useRouter();
  const params = useParams();
  const { theme } = useTheme();

  // Navigation states
  const [isSidebarExpanded, setIsSidebarExpanded] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  // Search Modal states
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isSearchLoading, setIsSearchLoading] = useState(false);
  const [selectedResultIndex, setSelectedResultIndex] = useState(-1);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);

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

  // Keyboard Shortcuts Listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl + K to Open Search
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen(true);
      }
      
      // Escape to Close Modal
      if (e.key === 'Escape') {
        setIsSearchOpen(false);
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Focus search input when modal opens
  useEffect(() => {
    if (isSearchOpen) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 100);
      setSearchQuery('');
      setSearchResults([]);
      setSelectedResultIndex(-1);
    }
  }, [isSearchOpen]);

  // Autocomplete fetch for search modal
  useEffect(() => {
    if (searchQuery.trim().length < 2) {
      setSearchResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearchLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(searchQuery)}`);
        if (res.ok) {
          const data = await res.json();
          setSearchResults(data.slice(0, 5));
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsSearchLoading(false);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Navigate suggestions with arrow keys
  const handleSearchKeyDown = (e: React.KeyboardEvent) => {
    if (searchResults.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedResultIndex(prev => (prev + 1) % searchResults.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedResultIndex(prev => (prev - 1 + searchResults.length) % searchResults.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (selectedResultIndex >= 0 && selectedResultIndex < searchResults.length) {
        handleNavigateToTicker(searchResults[selectedResultIndex].symbol);
      } else if (searchQuery.trim()) {
        handleNavigateToTicker(searchQuery.trim());
      }
    }
  };

  const handleNavigateToTicker = (symbol: string) => {
    const cleanSymbol = symbol.toUpperCase().trim();
    setIsSearchOpen(false);
    
    // Save to recents
    const updated = [cleanSymbol, ...recentSearches.filter(s => s !== cleanSymbol)].slice(0, 5);
    setRecentSearches(updated);
    localStorage.setItem('antigravity_recent_searches', JSON.stringify(updated));
    
    router.push(`/research/${cleanSymbol}`);
    toast.success(`Launching agent report for ${cleanSymbol}`);
  };

  // Build breadcrumbs dynamically from pathname
  const getBreadcrumbs = () => {
    const parts = pathname.split('/').filter(Boolean);
    const breadcrumbsList = [{ label: 'Home', href: '/' }];
    
    let currentPath = '';
    parts.forEach((part, idx) => {
      currentPath += `/${part}`;
      // Map names
      let label = part.charAt(0).toUpperCase() + part.slice(1);
      if (part === 'research') label = 'Research';
      else if (part === 'compare') label = 'Compare';
      else if (part === 'watchlist') label = 'Watchlist';
      else if (part === 'history') label = 'History';
      else if (part === 'settings') label = 'Settings';
      else if (part === 'about') label = 'About';
      
      // If it is the actual ticker (parameterized)
      if (params.ticker && part.toUpperCase() === (params.ticker as string).toUpperCase()) {
        label = (params.ticker as string).toUpperCase();
      }

      breadcrumbsList.push({
        label,
        href: currentPath,
      });
    });

    return breadcrumbsList;
  };

  const navItems = [
    { label: 'Home', href: '/', icon: Home },
    { label: 'Research', href: `/research/${(params.ticker as string)?.toUpperCase() || 'AAPL'}`, icon: Activity },
    { label: 'Compare', href: '/compare', icon: BarChart2 },
    { label: 'Watchlist', href: '/watchlist', icon: Bookmark },
    { label: 'History', href: '/history', icon: History },
    { label: 'Settings', href: '/settings', icon: Settings },
    { label: 'About', href: '/about', icon: Info },
  ];

  const activeBreadcrumbs = getBreadcrumbs();

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100 relative">
      
      {/* 1. SIDEBAR (Desktop) */}
      <aside 
        className={`hidden md:flex flex-col border-r border-custom bg-slate-900/60 backdrop-blur-xl sticky top-0 h-screen transition-all duration-300 z-30 select-none ${
          isSidebarExpanded ? 'w-[280px]' : 'w-[88px]'
        }`}
      >
        {/* Sidebar Header / Logo */}
        <div className="h-[72px] border-b border-custom flex items-center px-5 gap-3 justify-between overflow-hidden">
          <div 
            onClick={() => router.push('/')} 
            className="flex items-center gap-2.5 cursor-pointer hover:opacity-80 transition min-w-[180px]"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center font-extrabold text-slate-950 text-lg shadow-[0_0_15px_rgba(6,182,212,0.25)]">
              A
            </div>
            {isSidebarExpanded && (
              <div className="flex flex-col">
                <span className="font-bold text-white leading-tight text-sm tracking-wide">AI Research</span>
                <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Research. Analyze. Decide.</span>
              </div>
            )}
          </div>
          
          {/* Collapse toggle */}
          {isSidebarExpanded && (
            <button 
              onClick={() => setIsSidebarExpanded(false)}
              className="text-slate-500 hover:text-white p-1 rounded hover:bg-slate-800 transition"
            >
              <CornerDownLeft className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Sidebar Nav Items */}
        <nav className="flex-1 py-6 px-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            // Check active (precise path matching)
            const isActive = pathname.startsWith(item.href) && item.href !== '/' || (pathname === '/' && item.href === '/');
            
            return (
              <button
                key={item.href}
                onClick={() => router.push(item.href)}
                className={`w-full flex items-center gap-3 py-3 px-3.5 rounded-xl text-sm font-semibold transition group relative cursor-pointer ${
                  isActive 
                    ? 'bg-blue-600/10 border border-blue-500/20 text-blue-400 font-bold' 
                    : 'text-slate-400 border border-transparent hover:text-white hover:bg-slate-800/30'
                }`}
              >
                {/* Active Indicator Bar */}
                {isActive && (
                  <motion.div 
                    layoutId="activeIndicator"
                    className="absolute left-0 w-1 h-6 rounded-r bg-blue-500" 
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
                
                <Icon className={`w-4 h-4 transition ${isActive ? 'text-blue-400' : 'text-slate-400 group-hover:text-white'}`} />
                
                {isSidebarExpanded ? (
                  <span>{item.label}</span>
                ) : (
                  <div className="absolute left-[92px] bg-slate-900 border border-slate-800 rounded-lg px-2 py-1 text-xs opacity-0 pointer-events-none group-hover:opacity-100 transition whitespace-nowrap z-50">
                    {item.label}
                  </div>
                )}
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-custom space-y-3 flex flex-col justify-end">
          {isSidebarExpanded ? (
            <>
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-slate-500 font-bold">VERSION 1.0.0</span>
                <ThemeToggle />
              </div>
              <a 
                href="https://github.com/Aditya1787/Investment-App" 
                target="_blank" 
                rel="noreferrer"
                className="w-full flex items-center justify-center gap-2 py-2 border border-slate-800 hover:bg-slate-900 rounded-xl text-xs font-semibold text-slate-400 hover:text-white transition"
              >
                View GitHub
              </a>
            </>
          ) : (
            <div className="flex justify-center">
              <button 
                onClick={() => setIsSidebarExpanded(true)}
                className="w-9 h-9 rounded-xl border border-slate-800 flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-900 transition"
              >
                <CornerDownLeft className="w-4 h-4 rotate-180" />
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* 2. MAIN LAYOUT (Header + Content) */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Sticky Header */}
        <header className="h-[72px] border-b border-custom bg-slate-950/80 backdrop-blur-md sticky top-0 z-20 flex items-center justify-between px-4 md:px-8 select-none">
          {/* Left: Breadcrumbs */}
          <div className="flex items-center gap-2 text-xs md:text-sm font-semibold">
            {activeBreadcrumbs.map((crumb, idx) => (
              <React.Fragment key={crumb.href}>
                {idx > 0 && <ChevronRight className="w-3.5 h-3.5 text-slate-600" />}
                <button
                  onClick={() => router.push(crumb.href)}
                  className={`hover:text-white transition cursor-pointer ${
                    idx === activeBreadcrumbs.length - 1 ? 'text-white font-bold' : 'text-slate-500'
                  }`}
                >
                  {crumb.label}
                </button>
              </React.Fragment>
            ))}
          </div>

          {/* Center: Global Search Bar */}
          <div className="hidden md:flex flex-1 max-w-md mx-6">
            <button
              onClick={() => setIsSearchOpen(true)}
              className="w-full flex items-center justify-between bg-slate-900/50 hover:bg-slate-900 border border-slate-850 hover:border-slate-800 text-slate-500 px-4 py-2.5 rounded-xl transition text-sm cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <Search className="w-4 h-4 text-slate-500" />
                <span>Search ticker or company name...</span>
              </div>
              <div className="flex items-center gap-1.5 px-2 py-0.5 rounded border border-slate-800 text-[10px] font-bold text-slate-500">
                <Command className="w-3 h-3" />
                <span>K</span>
              </div>
            </button>
          </div>

          {/* Right: Actions / Mobile Menu Button */}
          <div className="flex items-center gap-3">
            <button 
              onClick={() => toast.success('Notifications: System metrics optimal.')}
              className="w-10 h-10 rounded-xl border border-slate-800 bg-slate-900/50 hover:bg-slate-900 flex items-center justify-center text-slate-400 hover:text-white transition relative cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
            </button>
            
            {/* Mobile Menu toggler */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden w-10 h-10 rounded-xl border border-slate-800 bg-slate-900/50 hover:bg-slate-900 flex items-center justify-center text-slate-400 hover:text-white transition cursor-pointer"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </header>

        {/* Mobile Header Search (shown only on mobile top) */}
        <div className="md:hidden px-4 py-2 border-b border-custom bg-slate-950/90 z-10 flex">
          <button
            onClick={() => setIsSearchOpen(true)}
            className="w-full flex items-center gap-2 bg-slate-900 border border-slate-800 text-slate-500 px-4 py-2.5 rounded-xl text-sm"
          >
            <Search className="w-4 h-4" />
            <span>Search ticker or company...</span>
          </button>
        </div>

        {/* Scrollable Content Container */}
        <main className="flex-1 flex flex-col overflow-y-auto">
          {children}
        </main>
      </div>

      {/* 3. GLOBAL SEARCH OVERLAY MODAL */}
      <AnimatePresence>
        {isSearchOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex justify-center items-start pt-20 px-4 select-none"
            onClick={() => setIsSearchOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.96, y: -10 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.96, y: -10 }}
              transition={{ duration: 0.15 }}
              className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl shadow-3xl overflow-hidden flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Input block */}
              <div className="flex items-center border-b border-slate-800 p-4">
                <Search className="w-5 h-5 text-cyan-400 mr-3" />
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="Type company name or ticker (e.g. Apple, TSLA)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={handleSearchKeyDown}
                  className="w-full bg-transparent text-white focus:outline-none text-base placeholder-slate-500"
                />
                <button
                  onClick={() => setIsSearchOpen(false)}
                  className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition text-xs"
                >
                  ESC
                </button>
              </div>

              {/* Body */}
              <div className="p-4 max-h-[350px] overflow-y-auto divide-y divide-slate-800/40 text-sm">
                
                {/* Loader */}
                {isSearchLoading && (
                  <div className="flex items-center justify-center py-8 text-slate-400 gap-2">
                    <Loader2 className="w-5 h-5 animate-spin text-cyan-400" />
                    Searching matching tickers...
                  </div>
                )}

                {/* Suggestions List */}
                {!isSearchLoading && searchResults.length > 0 && (
                  <div className="py-2 space-y-1">
                    <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest px-3 mb-2">Search Results</div>
                    {searchResults.map((item, index) => (
                      <button
                        key={item.symbol + index}
                        onClick={() => handleNavigateToTicker(item.symbol)}
                        className={`w-full flex items-center justify-between p-3 rounded-xl transition text-left cursor-pointer ${
                          index === selectedResultIndex 
                            ? 'bg-blue-600/10 border border-blue-500/20 text-blue-400' 
                            : 'hover:bg-slate-800/40 text-slate-350 hover:text-white'
                        }`}
                      >
                        <div>
                          <div className="font-bold flex items-center gap-1.5">
                            {item.symbol}
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700 uppercase">{item.exchange}</span>
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5">{item.name}</div>
                        </div>
                        <div className="text-xs text-slate-500 italic">{item.sector}</div>
                      </button>
                    ))}
                  </div>
                )}

                {/* Empty State / Defaults */}
                {!isSearchLoading && searchResults.length === 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-2">
                    {/* Recent Searches */}
                    <div className="space-y-2">
                      <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest block px-2">Recent Searches</span>
                      {recentSearches.length > 0 ? (
                        <div className="space-y-1">
                          {recentSearches.map((term) => (
                            <button
                              key={term}
                              onClick={() => handleNavigateToTicker(term)}
                              className="w-full text-left p-2 hover:bg-slate-800/40 text-slate-300 rounded-lg flex items-center gap-2 text-xs"
                            >
                              <History className="w-3.5 h-3.5 text-slate-500" />
                              {term}
                            </button>
                          ))}
                        </div>
                      ) : (
                        <span className="text-xs text-slate-600 italic block px-2">No recent searches.</span>
                      )}
                    </div>

                    {/* Popular Tickers */}
                    <div className="space-y-2">
                      <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest block px-2">Popular Stocks</span>
                      <div className="grid grid-cols-2 gap-2">
                        {['AAPL', 'NVDA', 'TSLA', 'MSFT', 'AMZN', 'GOOGL'].map((sym) => (
                          <button
                            key={sym}
                            onClick={() => handleNavigateToTicker(sym)}
                            className="p-2 border border-slate-800 hover:border-cyan-500/20 hover:bg-cyan-500/5 text-slate-300 hover:text-cyan-400 rounded-xl text-center text-xs font-bold transition flex items-center justify-between"
                          >
                            <span>{sym}</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 4. MOBILE BOTTOM NAVIGATION (Mobile layout footer overlay) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 border-t border-custom bg-slate-900/90 backdrop-blur-xl z-30 flex justify-around items-center px-2">
        {navItems.slice(0, 5).map((item) => {
          const Icon = item.icon;
          const isActive = pathname.startsWith(item.href) && item.href !== '/' || (pathname === '/' && item.href === '/');
          return (
            <button
              key={item.href}
              onClick={() => router.push(item.href)}
              className={`flex flex-col items-center justify-center flex-1 py-1 text-[10px] font-bold ${
                isActive ? 'text-blue-500' : 'text-slate-500'
              }`}
            >
              <Icon className="w-5 h-5 mb-0.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

    </div>
  );
}
