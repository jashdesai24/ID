import React from 'react';
import { ExternalLink, Sparkles } from 'lucide-react';

interface HeaderProps {
  onStartClick: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onStartClick }) => {
  return (
    <header className="w-full border-b border-[#ffe500]/20 bg-[#044326]/90 backdrop-blur-md sticky top-0 z-50 px-4 lg:px-8 py-3.5 flex items-center justify-between">
      {/* Brand Logo */}
      <div className="flex items-center gap-3">
        <a href="https://hhgoa.com/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 group">
          <div className="bg-[#ffe500] text-[#044326] px-2.5 py-1 rounded font-mono-tech font-bold text-xs tracking-wider transform group-hover:scale-105 transition-transform">
            2:47PM
          </div>
          <span className="font-display-hh font-extrabold text-lg tracking-tight text-[#ffe500] group-hover:text-[#ff007f] transition-colors">
            STUDIO
          </span>
        </a>
        <span className="hidden sm:inline-block text-[#ffe500]/40 text-sm">|</span>
        <span className="hidden sm:inline-block font-mono-tech text-xs text-[#fcf8ec]/80">
          GOA 28-31 OCT 2026
        </span>
      </div>

      {/* Nav Actions */}
      <div className="flex items-center gap-3 sm:gap-4">
        <a
          href="https://hhgoa.com/#check-hype"
          target="_blank"
          rel="noopener noreferrer"
          className="hidden md:inline-flex items-center gap-1.5 font-mono-tech text-xs text-[#fcf8ec] hover:text-[#ffe500] tracking-wider transition-colors"
        >
          CHECK HYPE
          <ExternalLink className="w-3 h-3" />
        </a>

        <button
          onClick={onStartClick}
          className="inline-flex items-center gap-2 bg-[#ff007f] hover:bg-[#e60073] text-[#ffe500] font-mono-tech text-xs font-bold px-3.5 py-2 rounded-full border border-[#ffe500]/40 shadow-sm transition-all transform hover:scale-105"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>#FrameInGoa</span>
        </button>

        <a
          href="https://hacker-house-goa-2026.devfolio.co/"
          target="_blank"
          rel="noopener noreferrer"
          className="ticket-border bg-[#ffe500] hover:bg-[#e6ce00] text-[#044326] font-mono-tech font-bold text-xs px-4 py-1.5 transition-all transform hover:-translate-y-0.5"
        >
          APPLY
        </a>
      </div>
    </header>
  );
};
