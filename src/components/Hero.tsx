import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Camera, Sparkles, Trophy } from 'lucide-react';
import { FloatingStickers } from './Motion/FloatingStickers';

interface HeroProps {
  onStartClick: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onStartClick }) => {
  return (
    <section className="relative min-h-[85vh] flex flex-col items-center justify-center text-center px-4 py-16 bg-grain overflow-hidden">
      {/* Dynamic Floating Stickers & Badges */}
      <FloatingStickers />

      {/* Decorative Background Rays */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#ffe500]/5 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-20 max-w-5xl mx-auto flex flex-col items-center">
        {/* Small Event Pill Label */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 bg-[#064e2e] border-2 border-[#ffe500] text-[#ffe500] font-mono-tech font-bold text-xs uppercase px-4 py-1.5 rounded-full mb-8 shadow-md"
        >
          <Trophy className="w-3.5 h-3.5 text-[#ff007f]" />
          <span>HACKER HOUSE GOA 2026 — TASK 1</span>
        </motion.div>

        {/* Main Official Poster Headline */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="relative max-w-5xl w-full mx-auto my-4 flex flex-col items-center select-none"
        >
          {/* Main Title Container */}
          <div className="relative inline-flex items-center justify-center w-full">
            <h1 className="text-6xl sm:text-8xl md:text-9xl font-serif-header font-black tracking-tighter text-[#ffe500] uppercase drop-shadow-[0_8px_16px_rgba(0,0,0,0.7)] leading-none flex items-center justify-center gap-2 sm:gap-6">
              <span>HACKER</span>
              <span className="w-12 sm:w-24 md:w-32 inline-block" /> {/* Spacer for central Goa sticker */}
              <span>HOUSE</span>
            </h1>

            {/* Overlaid Animated Hanging "गोवा" Badge */}
            <motion.div
              animate={{
                rotate: [-7, 7, -7],
                y: [0, -8, 0],
              }}
              transition={{
                duration: 4,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              whileHover={{ scale: 1.2, rotate: 15 }}
              style={{ transformOrigin: 'top center' }}
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-30 cursor-pointer"
            >
              {/* Decorative Hanging String/Pin */}
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-2 h-4 bg-[#ffe500] rounded-full border border-[#044326] shadow-md" />

              <div className="bg-[#ff007f] border-3 sm:border-4 border-[#ffe500] px-4 py-1 sm:px-6 sm:py-2 rounded-3xl shadow-[0_12px_30px_rgba(0,0,0,0.8)] -rotate-6 transform">
                <span className="font-devanagari font-black text-3xl sm:text-6xl md:text-7xl text-[#ffe500] tracking-wider leading-none block drop-shadow-md">
                  गोवा
                </span>
              </div>
            </motion.div>
          </div>

          {/* Subtitle Details Line */}
          <div className="w-full flex items-center justify-between font-mono-tech text-xs sm:text-sm text-[#ffe500] border-t border-b border-[#ffe500]/30 py-2.5 px-4 mt-6">
            <span className="font-bold tracking-widest">GOA, INDIA   •   28 – 31 OCT 2026</span>
            <span className="font-bold tracking-widest hidden sm:inline-block">2:47 PM STUDIO</span>
          </div>
        </motion.div>

        {/* Subtext */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="text-lg sm:text-2xl font-mono-tech text-[#fcf8ec]/90 max-w-2xl mx-auto mb-10 leading-relaxed"
        >
          Upload your photo. Build your identity. Frame yourself for Goa & share your pass with the world.
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="flex flex-col sm:flex-row items-center gap-4"
        >
          <button
            onClick={onStartClick}
            className="group relative inline-flex items-center gap-3 bg-[#ffe500] hover:bg-[#ff007f] text-[#044326] hover:text-[#ffe500] font-mono-tech font-black text-lg px-8 py-4 rounded-2xl border-4 border-[#044326] shadow-[6px_6px_0px_0px_rgba(0,0,0,0.8)] transition-all transform hover:-translate-y-1 active:translate-y-0"
          >
            <Camera className="w-6 h-6 transition-transform group-hover:scale-110" />
            <span>CREATE MY FRAME</span>
            <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
          </button>

          <div className="flex items-center gap-2 text-xs font-mono-tech text-[#ffe500]/90 bg-[#064e2e]/80 border border-[#ffe500]/30 px-4 py-3 rounded-2xl">
            <Sparkles className="w-4 h-4 text-[#ff007f]" />
            <span>Use hashtag #FrameInGoa</span>
          </div>
        </motion.div>

        {/* Feature Pills */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.8 }}
          className="mt-16 grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-3xl w-full"
        >
          {[
            { label: 'JPG / PNG / HEIC', sub: 'Any format photo' },
            { label: 'Instant 2x HD', sub: '1-Click PNG Download' },
            { label: 'Zero Cropping', sub: 'Drag & Zoom Studio' },
            { label: 'Share to X', sub: 'Pre-filled Caption' },
          ].map((item, idx) => (
            <div key={idx} className="bg-[#064e2e]/60 border border-[#ffe500]/20 rounded-xl p-3 text-center">
              <div className="font-mono-tech font-bold text-xs text-[#ffe500]">{item.label}</div>
              <div className="text-[10px] text-[#fcf8ec]/70 mt-0.5">{item.sub}</div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};
