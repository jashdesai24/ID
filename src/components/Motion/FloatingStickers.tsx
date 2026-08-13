import React from 'react';
import { motion } from 'framer-motion';

export const FloatingStickers: React.FC = () => {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-10">
      {/* 1. Devanagari Goa Sticker Top Left */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8, rotate: -15 }}
        animate={{ opacity: 1, scale: 1, rotate: -12, y: [0, -10, 0] }}
        transition={{ duration: 4, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
        className="absolute top-12 left-[5%] md:left-[10%] bg-[#ff007f] text-[#ffe500] border-2 border-[#ffe500] px-4 py-2 rounded-2xl shadow-xl pointer-events-auto cursor-pointer"
      >
        <span className="font-display-hh font-extrabold text-2xl md:text-3xl tracking-wide">गोवा 🌴</span>
      </motion.div>

      {/* 2. Postal Stamp Top Right */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8, rotate: 12 }}
        animate={{ opacity: 1, scale: 1, rotate: 15, y: [0, 12, 0] }}
        transition={{ duration: 5, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut', delay: 0.5 }}
        className="absolute top-20 right-[5%] md:right-[12%] bg-[#fcf8ec] text-[#ff007f] border-2 border-[#ff007f] p-3 rounded-lg shadow-lg text-center pointer-events-auto cursor-pointer"
      >
        <div className="font-mono-tech font-bold text-xs">GOA INDIA</div>
        <div className="font-mono-tech text-[10px] text-[#064e2e]">28-31 OCT 2026</div>
        <div className="text-xl mt-1">🌊</div>
      </motion.div>

      {/* 3. Check Hype Badge Left Middle */}
      <motion.div
        initial={{ opacity: 0, x: -30 }}
        animate={{ opacity: 1, x: 0, rotate: [-5, 5, -5] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
        className="hidden lg:flex absolute top-1/2 left-[3%] bg-[#ffe500] text-[#064e2e] font-mono-tech font-bold text-xs px-3 py-1.5 rounded-full border-2 border-[#064e2e] shadow-md items-center gap-1.5"
      >
        <span>★ CHECK HYPE</span>
      </motion.div>

      {/* 4. Less Noise More Signal Badge Right Middle */}
      <motion.div
        initial={{ opacity: 0, x: 30 }}
        animate={{ opacity: 1, x: 0, rotate: [8, -4, 8] }}
        transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}
        className="hidden lg:flex absolute top-1/2 right-[3%] bg-[#ff007f] text-[#ffe500] font-mono-tech font-bold text-xs px-3 py-1.5 rounded-full border-2 border-[#ffe500] shadow-md items-center gap-1.5"
      >
        <span>⚡ LESS NOISE. MORE SIGNAL.</span>
      </motion.div>

      {/* 5. Tropical Sun Star Bottom Center */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0, scale: [1, 1.05, 1] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute bottom-8 left-1/2 transform -translate-x-1/2 text-center pointer-events-auto"
      >
        <div className="inline-block bg-[#095232] border border-[#ffe500]/30 text-[#ffe500] font-mono-tech text-xs px-4 py-1.5 rounded-full shadow-inner">
          ✦ #FRAMEINGOA RADAR READY ✦
        </div>
      </motion.div>
    </div>
  );
};
