import React from 'react';
import { RenderFormat } from '../engine/types';

interface FormatTabsProps {
  currentFormat: RenderFormat;
  onFormatChange: (format: RenderFormat) => void;
}

export const FormatTabs: React.FC<FormatTabsProps> = ({ currentFormat, onFormatChange }) => {
  return (
    <div className="w-full max-w-xl mx-auto mb-8 px-4 text-center">
      <p className="font-mono text-xs font-bold text-[#FFEE00] tracking-widest uppercase mb-2">
        01 — BUILD YOUR PASS
      </p>
      <h2 className="text-3xl sm:text-5xl font-black text-white font-['Playfair_Display'] tracking-tight mb-3">
        BUILDER ID STUDIO
      </h2>
      <p className="text-sm sm:text-base text-[#FFFBE6]/80 font-medium mb-6 max-w-lg mx-auto">
        {currentFormat === 'card'
          ? 'Drop in a photo, pick your stack, and the pass builds itself – QR, barcode and all.'
          : 'Turn your photo into a shareable circular profile frame for X & Farcaster.'}
      </p>

      {/* Pill Toggle Container matching Screenshots 1 & 2 */}
      <div className="inline-flex bg-[#044A27] p-1.5 rounded-full border-2 border-[#FFEE00]/40 shadow-inner">
        <button
          onClick={() => onFormatChange('card')}
          className={`py-2.5 px-8 rounded-full font-black text-xs sm:text-sm tracking-wider uppercase transition-all duration-300 cursor-pointer ${
            currentFormat === 'card'
              ? 'bg-[#FFEE00] text-[#060F08] shadow-lg border-2 border-[#FF007F] scale-[1.03]'
              : 'text-[#FFFBE6]/80 hover:text-white'
          }`}
        >
          BUILDER ID
        </button>

        <button
          onClick={() => onFormatChange('pfp')}
          className={`py-2.5 px-8 rounded-full font-black text-xs sm:text-sm tracking-wider uppercase transition-all duration-300 cursor-pointer ${
            currentFormat === 'pfp'
              ? 'bg-[#FFEE00] text-[#060F08] shadow-lg border-2 border-[#FF007F] scale-[1.03]'
              : 'text-[#FFFBE6]/80 hover:text-white'
          }`}
        >
          PFP FRAME
        </button>
      </div>
    </div>
  );
};
