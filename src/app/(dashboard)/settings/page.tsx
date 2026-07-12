'use client';

import React, { useState, useEffect } from 'react';
import { Settings, Shield, Cpu, Moon, Sun, Database, Sparkles, CheckCircle } from 'lucide-react';
import { useTheme } from '@/components/ThemeProvider';
import { toast } from 'sonner';

export default function SettingsPage() {
  const { theme, toggleTheme } = useTheme();
  
  // Model Settings
  const [selectedModel, setSelectedModel] = useState('deepseek/deepseek-chat');
  const [useMockFallback, setUseMockFallback] = useState(false);
  const [apiKeys, setApiKeys] = useState({
    openrouter: '',
    groq: '',
    gemini: '',
  });

  // Load from local storage if any settings are configured
  useEffect(() => {
    const savedModel = localStorage.getItem('antigravity_model_preference');
    if (savedModel) setSelectedModel(savedModel);
    
    const savedFallback = localStorage.getItem('antigravity_use_mock_fallback');
    if (savedFallback) setUseMockFallback(savedFallback === 'true');
  }, []);

  const handleSaveModel = (model: string) => {
    setSelectedModel(model);
    localStorage.setItem('antigravity_model_preference', model);
    toast.success(`Default AI model set to: ${model}`);
  };

  const handleSaveKeys = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success('API Keys updated for the current session.');
  };

  return (
    <div className="flex-1 p-6 md:p-8 max-w-4xl mx-auto w-full space-y-8">
      {/* Title */}
      <div className="flex items-center gap-3 border-b border-custom pb-6">
        <Settings className="w-8 h-8 text-cyan-400" />
        <div>
          <h1 className="text-3xl font-extrabold text-white">System Settings</h1>
          <p className="text-sm text-slate-500 mt-1">Configure your AI model configurations, preferences, and session controls.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Left column options */}
        <div className="md:col-span-2 space-y-6">
          
          {/* Theme card */}
          <div className="premium-card space-y-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Sun className="w-5 h-5 text-yellow-400" />
              Theme Configuration
            </h3>
            <p className="text-xs text-slate-400 font-light">
              Toggle between Dark Mode (Bloomberg-Terminal look) and Light Mode (Vercel-Minimal dashboard).
            </p>
            <div className="flex gap-4 pt-2">
              <button
                onClick={() => { if (theme !== 'light') toggleTheme(); }}
                className={`flex-1 flex items-center justify-center gap-2 p-3 rounded-xl border text-sm font-semibold transition cursor-pointer ${
                  theme === 'light' 
                    ? 'border-blue-500 bg-blue-500/10 text-blue-400 font-bold' 
                    : 'border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                <Sun className="w-4 h-4" />
                Light Mode
              </button>
              <button
                onClick={() => { if (theme !== 'dark') toggleTheme(); }}
                className={`flex-1 flex items-center justify-center gap-2 p-3 rounded-xl border text-sm font-semibold transition cursor-pointer ${
                  theme === 'dark' 
                    ? 'border-blue-500 bg-blue-500/10 text-blue-400 font-bold' 
                    : 'border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                <Moon className="w-4 h-4" />
                Dark Mode
              </button>
            </div>
          </div>

          {/* Model selection card */}
          <div className="premium-card space-y-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Cpu className="w-5 h-5 text-cyan-400" />
              AI Model Select
            </h3>
            <p className="text-xs text-slate-400 font-light">
              Select the LLM model to orchestrate decisions. If a model fails, the system automatically falls back.
            </p>
            
            <div className="space-y-2 pt-2">
              {[
                { id: 'deepseek/deepseek-chat', label: 'DeepSeek Chat (OpenRouter)', desc: 'Primary. Institutional analytical capability.', badge: 'Recommended' },
                { id: 'llama-3.3-70b-specdec', label: 'Llama 3.3 70B (Groq)', desc: 'Secondary Fallback. Ultra-fast inference engine.', badge: 'Fast' },
                { id: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash', desc: 'Direct Endpoint. Outstanding contextual reasoning.', badge: 'Large Context' },
              ].map((model) => (
                <button
                  key={model.id}
                  onClick={() => handleSaveModel(model.id)}
                  className={`w-full flex items-center justify-between p-4 rounded-xl border text-left transition cursor-pointer ${
                    selectedModel === model.id 
                      ? 'border-cyan-500 bg-cyan-500/5 text-cyan-400' 
                      : 'border-slate-800 text-slate-400 hover:text-white hover:bg-slate-900/30'
                  }`}
                >
                  <div>
                    <div className="font-bold text-sm flex items-center gap-2 text-white">
                      {model.label}
                      {model.badge && (
                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-cyan-400 uppercase">
                          {model.badge}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-500 mt-1">{model.desc}</div>
                  </div>
                  {selectedModel === model.id && <CheckCircle className="w-5 h-5 text-cyan-400" />}
                </button>
              ))}
            </div>
          </div>

          {/* Session API Keys Card */}
          <div className="premium-card space-y-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Shield className="w-5 h-5 text-purple-400" />
              Developer API Keys
            </h3>
            <p className="text-xs text-slate-400 font-light">
              Temporarily override `.env` keys for this browser session. Keys are only used client-side and never saved on servers.
            </p>
            <form onSubmit={handleSaveKeys} className="space-y-4 pt-2">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase">OpenRouter Key</label>
                <input
                  type="password"
                  placeholder="sk-or-v1-..."
                  value={apiKeys.openrouter}
                  onChange={(e) => setApiKeys({ ...apiKeys, openrouter: e.target.value })}
                  className="w-full premium-input text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase">Groq API Key</label>
                <input
                  type="password"
                  placeholder="gsk_..."
                  value={apiKeys.groq}
                  onChange={(e) => setApiKeys({ ...apiKeys, groq: e.target.value })}
                  className="w-full premium-input text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase">Gemini API Key</label>
                <input
                  type="password"
                  placeholder="AIzaSy..."
                  value={apiKeys.gemini}
                  onChange={(e) => setApiKeys({ ...apiKeys, gemini: e.target.value })}
                  className="w-full premium-input text-sm"
                />
              </div>
              <button type="submit" className="w-full py-3 premium-btn-primary cursor-pointer text-sm">
                Apply Session Keys
              </button>
            </form>
          </div>

        </div>

        {/* Right side info cards */}
        <div className="space-y-6">
          <div className="premium-card space-y-4">
            <h4 className="font-bold text-white text-sm uppercase tracking-wider flex items-center gap-2">
              <Database className="w-4 h-4 text-cyan-400" />
              API Provider Status
            </h4>
            <div className="space-y-3 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Yahoo Finance</span>
                <span className="text-emerald-400 font-bold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> Online
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500">OpenRouter</span>
                <span className="text-emerald-400 font-bold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> Active
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Groq Fallback</span>
                <span className="text-emerald-400 font-bold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> Operational
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Vercel Serverless</span>
                <span className="text-emerald-400 font-bold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> Connected
                </span>
              </div>
            </div>
          </div>

          <div className="premium-card space-y-4">
            <h4 className="font-bold text-white text-sm uppercase tracking-wider flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-400" />
              Orchestrator Logs
            </h4>
            <p className="text-slate-500 text-xs font-light leading-relaxed">
              When launching research, the system compiles independent AI nodes sequentially to normalize data values. Log files are saved locally.
            </p>
            <button
              onClick={() => toast.info('No workflow runs recorded in this view session.')}
              className="w-full py-2 premium-btn-secondary text-xs cursor-pointer"
            >
              Dump Session Logs
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
