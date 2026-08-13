import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowDown, Sparkles } from 'lucide-react';

interface ScrollExpandMediaProps {
  bgImageSrc: string;
  cardImageSrc?: string;
  onMakeMyIdClick: () => void;
}

export const ScrollExpandMedia: React.FC<ScrollExpandMediaProps> = ({
  bgImageSrc,
  onMakeMyIdClick,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  });

  const hackerX = useTransform(scrollYProgress, [0, 1], ['0px', '-180px']);
  const houseX = useTransform(scrollYProgress, [0, 1], ['0px', '180px']);
  const goaScale = useTransform(scrollYProgress, [0, 1], [1, 1.35]);
  const goaOpacity = useTransform(scrollYProgress, [0, 0.8, 1], [1, 1, 0.6]);

  return (
    <div ref={containerRef} className="relative w-full min-h-[100dvh] bg-[#066436] overflow-hidden select-none flex flex-col justify-between">
      {/* Background Graphic Layer */}
      <div className="absolute inset-0 z-0 h-full w-full">
        <img
          src={bgImageSrc}
          alt="Goa Beach Sunset"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#044A27]/80 via-transparent to-[#066436]" />
      </div>

      {/* Top Floating Studio Nav Bar */}
      <div className="relative z-30 pt-6 px-6 flex items-center justify-between font-mono text-xs font-bold text-[#FFEE00]">
        <span className="tracking-widest opacity-80">2:47 PM STUDIO</span>
        <a
          href="https://hhgoa.com"
          target="_blank"
          rel="noreferrer"
          className="px-4 py-1.5 rounded-full bg-[#FFEE00] text-[#060F08] font-black border-2 border-[#FF007F] hover:scale-105 transition-transform"
        >
          HHGOA.COM
        </a>
      </div>

      {/* Hero Typography & Content */}
      <div className="relative z-10 container mx-auto flex flex-col items-center justify-center flex-1 py-12 px-4 text-center">
        <p className="font-mono text-xs sm:text-sm font-bold tracking-widest text-[#FFFBE6] mb-3">
          GOA, INDIA &nbsp;·&nbsp; 28–31 OCT 2026
        </p>

        <div className="relative mb-6">
          <motion.h1
            style={{ x: hackerX }}
            className="text-6xl sm:text-8xl lg:text-9xl font-black text-[#FFEE00] font-['Playfair_Display'] tracking-tight leading-none drop-shadow-[0_6px_20px_rgba(0,0,0,0.6)]"
          >
            HACKER
          </motion.h1>
          <motion.h1
            style={{ x: houseX }}
            className="text-6xl sm:text-8xl lg:text-9xl font-black text-[#FFEE00] font-['Playfair_Display'] tracking-tight leading-none drop-shadow-[0_6px_20px_rgba(0,0,0,0.6)] mt-[-10px]"
          >
            HOUSE
          </motion.h1>

          {/* Overlapping Goa Devanagari Badge */}
          <motion.div
            style={{ scale: goaScale, opacity: goaOpacity }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-30 pointer-events-none"
          >
            <span className="inline-block text-5xl sm:text-7xl font-black text-[#FFEE00] font-['Noto_Sans_Devanagari'] drop-shadow-[0_4px_15px_rgba(255,0,127,0.9)] stroke-pink">
              गोवा
            </span>
          </motion.div>
        </div>

        <p className="max-w-xl text-sm sm:text-base text-white/90 font-medium mb-8 leading-relaxed">
          Upload a photo. Get a branded Builder ID with a QR code anyone can verify.<br />
          No login, no wait – it all happens in your browser.
        </p>

        {/* MAKE MY ID ↓ CTA */}
        <button
          onClick={onMakeMyIdClick}
          className="group inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-[#FFEE00] text-[#060F08] font-black text-sm border-2 border-[#FF007F] shadow-[0_10px_30px_rgba(255,238,0,0.4)] hover:bg-[#FFF566] transition-all transform hover:scale-105 cursor-pointer"
        >
          <Sparkles className="w-4 h-4 text-[#FF007F]" />
          <span>MAKE MY ID ↓</span>
          <ArrowDown className="w-4 h-4 text-[#FF007F] group-hover:translate-y-1 transition-transform" />
        </button>
      </div>
    </div>
  );
};


