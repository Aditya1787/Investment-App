'use client';

import React from 'react';
import { useTheme } from './ThemeProvider';
import { Sun, Moon } from 'lucide-react';

export default function ThemeToggle() {
  return (
    <div 
      className="p-2.5 rounded-xl border border-slate-800 bg-slate-900/60 text-cyan-400 flex items-center justify-center select-none" 
      title="Dark Mode Locked"
    >
      <Moon className="w-4 h-4 text-cyan-400 fill-cyan-400/10" />
    </div>
  );
}
