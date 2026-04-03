"use client";

import { useState } from "react";

interface AdminTopbarProps {
  placeholder?: string;
  onSearch?: (query: string) => void;
}

export default function AdminTopbar({
  placeholder = "TÌM KIẾM...",
  onSearch,
}: AdminTopbarProps) {
  const [query, setQuery] = useState("");

  return (
    <header className="sticky top-0 w-full z-40 bg-white/80 backdrop-blur-xl flex justify-between items-center px-12 py-4 shadow-sm shadow-emerald-900/5">
      <div className="flex items-center flex-1">
        <div className="relative w-80">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 text-sm">
            search
          </span>
          <input
            className="w-full pl-10 pr-4 py-2 bg-transparent border-none border-b border-outline-variant/30 focus:outline-none focus:border-b-2 focus:border-primary font-body text-sm transition-all duration-300"
            placeholder={placeholder}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              onSearch?.(e.target.value);
            }}
          />
        </div>
      </div>

      <div className="flex items-center gap-8">
        <div className="flex gap-4">
          <button className="text-stone-400 hover:text-emerald-600 transition-colors">
            <span className="material-symbols-outlined">notifications</span>
          </button>
          <button className="text-stone-400 hover:text-emerald-600 transition-colors">
            <span className="material-symbols-outlined">help_outline</span>
          </button>
        </div>
        <div className="h-4 w-px bg-stone-200" />
        <span className="text-[10px] tracking-widest uppercase font-bold text-emerald-800">
          The Zen Curator Admin
        </span>
      </div>
    </header>
  );
}
