'use client';

import React from 'react';
import { Info, Sparkles, Brain, Code, Cpu, Database, Network } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="flex-1 p-6 md:p-8 max-w-4xl mx-auto w-full space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-custom pb-6">
        <Info className="w-8 h-8 text-cyan-400" />
        <div>
          <h1 className="text-3xl font-extrabold text-white">About the Project</h1>
          <p className="text-sm text-slate-500 mt-1">Learn about the technology stack and AI orchestration behind this research terminal.</p>
        </div>
      </div>

      {/* Grid of details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Core Architecture */}
        <div className="premium-card space-y-3">
          <Brain className="w-6 h-6 text-cyan-400" />
          <h3 className="text-lg font-bold text-white">Multi-Agent AI Orchestration</h3>
          <p className="text-xs text-slate-400 font-light leading-relaxed">
            The platform uses a modular, sequential agent execution network modeled on LangGraph. 
            Instead of executing one giant completion query, the system launches multiple specialized, independent agents:
          </p>
          <ul className="text-xs text-slate-500 space-y-1.5 list-disc list-inside font-light">
            <li><strong className="text-slate-350">Company Agent:</strong> Maps business overview and moats.</li>
            <li><strong className="text-slate-350">Financial Agent:</strong> Interprets margins and balance sheets.</li>
            <li><strong className="text-slate-350">Technical Agent:</strong> Analyzes trend directions and indicators.</li>
            <li><strong className="text-slate-350">News Agent:</strong> Crawls headlines and computes sentiment.</li>
            <li><strong className="text-slate-350">Risk Agent:</strong> Audits enterprise exposures (macro, execution, financial).</li>
            <li><strong className="text-slate-350">Decision Agent:</strong> Synthesizes reports to make a unified INVEST/PASS stance.</li>
          </ul>
        </div>

        {/* Technical stack */}
        <div className="premium-card space-y-3">
          <Code className="w-6 h-6 text-cyan-400" />
          <h3 className="text-lg font-bold text-white">Modern Fintech Tech Stack</h3>
          <p className="text-xs text-slate-400 font-light leading-relaxed">
            Built using industry-standard Fintech software development paradigms:
          </p>
          <ul className="text-xs text-slate-500 space-y-1.5 list-disc list-inside font-light">
            <li><strong className="text-slate-350">Core:</strong> Next.js 16/15 (App Router), React 19, TypeScript.</li>
            <li><strong className="text-slate-350">Styling:</strong> Tailwind CSS v4 featuring CSS-variable color custom mapping.</li>
            <li><strong className="text-slate-350">Visualizations:</strong> Recharts SVG charts with gradient overlays.</li>
            <li><strong className="text-slate-350">State:</strong> TanStack React Query for browser data caching.</li>
            <li><strong className="text-slate-350">Data sources:</strong> Yahoo Finance API for time-series details and autocomplete suggestions.</li>
            <li><strong className="text-slate-350">PDF Exporter:</strong> jsPDF for vector-aligned multipage report formatting.</li>
          </ul>
        </div>

        {/* Data processing workflow */}
        <div className="premium-card md:col-span-2 space-y-4">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Network className="w-5 h-5 text-cyan-400" />
            Deterministic Data Workflow
          </h3>
          <p className="text-xs text-slate-400 font-light leading-relaxed">
            Every quote search triggers a multi-stage validation pipeline:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs font-semibold">
            <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl space-y-1">
              <span className="text-[10px] text-cyan-400 font-bold uppercase tracking-wider block">Stage 1</span>
              <span className="text-white">Ticker Resolution</span>
              <span className="text-[10px] text-slate-500 font-light block">Resolves company name to public ticker symbols.</span>
            </div>
            <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl space-y-1">
              <span className="text-[10px] text-cyan-400 font-bold uppercase tracking-wider block">Stage 2</span>
              <span className="text-white">Statement Mining</span>
              <span className="text-[10px] text-slate-500 font-light block">Fetches balance sheets and stock quotes.</span>
            </div>
            <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl space-y-1">
              <span className="text-[10px] text-cyan-400 font-bold uppercase tracking-wider block">Stage 3</span>
              <span className="text-white">Ratios Analysis</span>
              <span className="text-[10px] text-slate-500 font-light block">Computes 15+ profitability and indicator scores.</span>
            </div>
            <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl space-y-1">
              <span className="text-[10px] text-cyan-400 font-bold uppercase tracking-wider block">Stage 4</span>
              <span className="text-white">Agent Verdict</span>
              <span className="text-[10px] text-slate-500 font-light block">Synthesizes reports into an INVEST/PASS output.</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
