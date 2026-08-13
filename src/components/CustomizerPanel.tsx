import React from 'react';
import { CustomizerOptions, ThemePreset } from '../engine/types';
import { Palette, Sparkles, Sticker, Sliders } from 'lucide-react';

interface CustomizerPanelProps {
  options: CustomizerOptions;
  onChange: (updated: Partial<CustomizerOptions>) => void;
}

const THEME_PRESETS: { id: ThemePreset; name: string; color: string }[] = [
  { id: 'goa-sunset', name: 'Goa Sunset', color: 'from-[#0B5C2E] to-[#F5C500]' },
  { id: 'palm-emerald', name: 'Palm Emerald', color: 'from-[#064E3B] to-[#34D399]' },
  { id: 'ocean-teal', name: 'Ocean Teal', color: 'from-[#134E4A] to-[#2DD4BF]' },
  { id: 'neon-cyber', name: 'Neon Cyber', color: 'from-[#312E81] to-[#F43F5E]' },
];

export const CustomizerPanel: React.FC<CustomizerPanelProps> = ({
  options,
  onChange,
}) => {
  return (
    <div className="glass-panel p-6 rounded-3xl mb-6 text-left border border-[#F5C500]/20 space-y-4">
      <h3 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
        <Sliders className="w-5 h-5 text-[#F5C500]" />
        <span>3. Customizer & Visual FX</span>
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Theme Presets */}
        <div>
          <label className="block text-xs font-bold text-[#E8D9A0] mb-2 flex items-center gap-1.5">
            <Palette className="w-4 h-4 text-[#F5C500]" />
            <span>Theme Colors</span>
          </label>
          <div className="grid grid-cols-2 gap-2">
            {THEME_PRESETS.map((t) => (
              <button
                key={t.id}
                onClick={() => onChange({ theme: t.id })}
                type="button"
                className={`flex items-center gap-2 p-2 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                  options.theme === t.id
                    ? 'border-[#F5C500] bg-[#F5C500]/20 text-white shadow-md'
                    : 'border-white/10 bg-[#073D1E]/40 text-[#E8D9A0]/70 hover:border-white/30'
                }`}
              >
                <div className={`w-3.5 h-3.5 rounded-full bg-gradient-to-r ${t.color}`} />
                <span>{t.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Sticker Text */}
        <div>
          <label className="block text-xs font-bold text-[#E8D9A0] mb-2 flex items-center gap-1.5">
            <Sticker className="w-4 h-4 text-[#E8186D]" />
            <span>Sticker Badge</span>
          </label>
          <input
            type="text"
            placeholder="e.g. BUILDER, VIP"
            value={options.stickerText || ''}
            onChange={(e) => onChange({ stickerText: e.target.value })}
            className="w-full bg-[#073D1E]/60 border border-[#F5C500]/30 rounded-xl px-4 py-2 text-white placeholder-white/30 text-sm focus:outline-none focus:border-[#F5C500] focus:ring-1 focus:ring-[#F5C500] transition-all"
          />
        </div>

        {/* Holographic & Texture Toggles */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-[#E8D9A0] mb-1 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-[#F5C500]" />
            <span>Special Effects</span>
          </label>
          
          <label className="flex items-center justify-between p-2.5 rounded-xl bg-[#073D1E]/40 border border-white/10 cursor-pointer hover:border-white/20 transition-all">
            <span className="text-xs font-semibold text-white">Holographic Foil Shimmer</span>
            <input
              type="checkbox"
              checked={options.showFoil}
              onChange={(e) => onChange({ showFoil: e.target.checked })}
              className="w-4 h-4 accent-[#F5C500] cursor-pointer"
            />
          </label>

          <label className="flex items-center justify-between p-2.5 rounded-xl bg-[#073D1E]/40 border border-white/10 cursor-pointer hover:border-white/20 transition-all">
            <span className="text-xs font-semibold text-white">Security Scanlines Texture</span>
            <input
              type="checkbox"
              checked={options.showScanlines}
              onChange={(e) => onChange({ showScanlines: e.target.checked })}
              className="w-4 h-4 accent-[#F5C500] cursor-pointer"
            />
          </label>
        </div>
      </div>
    </div>
  );
};
