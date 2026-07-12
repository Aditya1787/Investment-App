'use client';

import React from 'react';
import { useTheme } from './ThemeProvider';
import { Sun, Moon } from 'lucide-react';

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className="p-2.5 rounded-xl border border-custom bg-custom-main hover:bg-custom-secondary text-custom-secondary transition cursor-pointer flex items-center justify-center"
      title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
    >
      {theme === 'dark' ? (
        <Sun className="w-4 h-4 text-yellow-400 fill-yellow-400/20" />
      ) : (
        <Moon className="w-4 h-4 text-slate-800 fill-slate-800/10" />
      )}
    </button>
  );
}
