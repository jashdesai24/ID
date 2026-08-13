import React from 'react';
import { Ticket, User, Layout } from 'lucide-react';

export type GeneratorMode = 'portrait' | 'landscape' | 'pfp';

interface ModeSelectorProps {
  mode: GeneratorMode;
  onModeChange: (mode: GeneratorMode) => void;
}

export const ModeSelector: React.FC<ModeSelectorProps> = ({ mode, onModeChange }) => {
  return (
    <div className="w-full bg-[#064e2e] p-1.5 rounded-2xl border-2 border-[#ffe500]/40 flex items-center justify-between gap-1.5 shadow-md mb-6">
      <button
        onClick={() => onModeChange('portrait')}
        className={`flex-1 flex items-center justify-center gap-2 py-3 px-3 rounded-xl font-mono-tech font-bold text-xs sm:text-sm transition-all ${
          mode === 'portrait'
            ? 'bg-[#ffe500] text-[#044326] shadow-md scale-[1.02]'
            : 'text-[#fcf8ec]/80 hover:text-[#ffe500] hover:bg-[#095232]'
        }`}
      >
        <Ticket className="w-4 h-4" />
        <span>PORTRAIT PASS</span>
      </button>

      <button
        onClick={() => onModeChange('landscape')}
        className={`flex-1 flex items-center justify-center gap-2 py-3 px-3 rounded-xl font-mono-tech font-bold text-xs sm:text-sm transition-all ${
          mode === 'landscape'
            ? 'bg-[#ffe500] text-[#044326] shadow-md scale-[1.02]'
            : 'text-[#fcf8ec]/80 hover:text-[#ffe500] hover:bg-[#095232]'
        }`}
      >
        <Layout className="w-4 h-4" />
        <span>LANDSCAPE PASS</span>
      </button>

      <button
        onClick={() => onModeChange('pfp')}
        className={`flex-1 flex items-center justify-center gap-2 py-3 px-3 rounded-xl font-mono-tech font-bold text-xs sm:text-sm transition-all ${
          mode === 'pfp'
            ? 'bg-[#ff007f] text-[#ffe500] shadow-md scale-[1.02]'
            : 'text-[#fcf8ec]/80 hover:text-[#ff007f] hover:bg-[#095232]'
        }`}
      >
        <User className="w-4 h-4" />
        <span>PFP FRAME</span>
      </button>
    </div>
  );
};
