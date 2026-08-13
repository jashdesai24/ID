import React from 'react';
import { Sparkles, ArrowDown, MapPin, Calendar } from 'lucide-react';

interface HeroSectionProps {
  onStartClick: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onStartClick }) => {
  return (
    <section className="relative min-h-[85vh] flex flex-col justify-center items-center text-center px-4 py-16 overflow-hidden bg-[#066436]">
      {/* Background Radial Glow */}
      <div className="absolute inset-0 bg-radial from-[#0B8A4B]/40 via-[#066436] to-[#044A27] -z-20" />
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-[#FFEE00]/15 rounded-full blur-[150px] -z-10 animate-pulse-glow" />

      {/* Floating Header Badges */}
      <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#044A27]/80 text-[#FFEE00] font-bold text-sm mb-6 border-2 border-[#FFEE00] shadow-xl animate-float">
        <Sparkles className="w-4 h-4 text-[#FFEE00]" />
        <span>HACKER HOUSE GOA 2026</span>
        <span className="bg-[#FF007F] text-white px-3 py-0.5 rounded-full text-xs font-black font-['Noto_Sans_Devanagari'] border border-[#FFEE00]">
          गोवा
        </span>
      </div>

      {/* Hero Title */}
      <h1 className="text-6xl sm:text-8xl lg:text-9xl font-black tracking-tight text-[#FFEE00] mb-6 leading-none font-['Playfair_Display'] drop-shadow-[0_5px_15px_rgba(0,0,0,0.5)]">
        HACKER <span className="text-white">HOUSE</span>
      </h1>

      {/* Event Meta */}
      <div className="flex flex-wrap justify-center items-center gap-6 text-[#FFFBE6] text-base sm:text-lg font-bold mb-8">
        <div className="flex items-center gap-2 bg-[#044A27]/60 px-4 py-2 rounded-xl border border-[#FFEE00]/30">
          <MapPin className="w-5 h-5 text-[#FF007F]" />
          <span>GOA, INDIA</span>
        </div>
        <span className="text-[#FFEE00]">•</span>
        <div className="flex items-center gap-2 bg-[#044A27]/60 px-4 py-2 rounded-xl border border-[#FFEE00]/30">
          <Calendar className="w-5 h-5 text-[#FFEE00]" />
          <span>28–31 OCT 2026</span>
        </div>
      </div>

      {/* Tagline */}
      <p className="max-w-2xl text-lg sm:text-2xl text-white font-medium mb-10 leading-relaxed drop-shadow-md">
        × Less Noise. More Signal. ×<br />
        Turn your photo into an official <strong className="text-[#FFEE00]">#FrameInGoa</strong> pass.
      </p>

      {/* CTA Button */}
      <button
        onClick={onStartClick}
        className="group relative inline-flex items-center gap-3 bg-[#FFEE00] hover:bg-[#FFF566] text-[#060F08] font-black text-xl px-10 py-5 rounded-2xl shadow-[0_12px_40px_rgba(255,238,0,0.4)] border-4 border-[#FF007F] transition-all duration-300 transform hover:-translate-y-1 active:translate-y-0 cursor-pointer"
      >
        <Sparkles className="w-6 h-6 transition-transform group-hover:rotate-12 text-[#FF007F]" />
        <span>GET YOUR #FRAMEINGOA</span>
        <ArrowDown className="w-6 h-6 transition-transform group-hover:translate-y-1 text-[#FF007F]" />
      </button>
    </section>
  );
};
