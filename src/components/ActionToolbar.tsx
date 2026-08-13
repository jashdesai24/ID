import React from 'react';
import { Download, Share2 } from 'lucide-react';
import confetti from 'canvas-confetti';
import { RenderFormat } from '../engine/types';

interface ActionToolbarProps {
  format: RenderFormat;
  onToast: (msg: string, type: 'info' | 'success' | 'error') => void;
}

export const ActionToolbar: React.FC<ActionToolbarProps> = ({
  format,
  onToast,
}) => {
  const triggerConfetti = () => {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#FFEE00', '#FF007F', '#066436', '#FFFFFF'],
    });
  };

  const handleDownload = () => {
    const canvas = document.querySelector('canvas');
    if (!canvas) {
      onToast('Canvas not ready for download.', 'error');
      return;
    }

    try {
      const dataUrl = canvas.toDataURL('image/png', 1.0);
      const link = document.createElement('a');
      link.download = format === 'pfp' ? 'HH-Goa-2026-PFP.png' : 'HH-Goa-2026-Builder-Pass.png';
      link.href = dataUrl;
      link.click();

      triggerConfetti();
      onToast('Downloaded HD PNG! Ready to post on X.', 'success');
    } catch (err) {
      console.error(err);
      onToast('Failed to download image.', 'error');
    }
  };

  const handleShareOnX = () => {
    const text = encodeURIComponent(
      'Just created my official Hacker House Goa 2026 Builder ID pass! See you in Goa 🌴 28–31 OCT. #FrameInGoa'
    );
    const url = encodeURIComponent(window.location.href);
    window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`, '_blank');
  };

  return (
    <div className="w-full space-y-3 font-mono mt-6">
      {/* SHARE TO X - Solid Bright Yellow Button (Matching Screenshots 1 & 2) */}
      <button
        onClick={handleShareOnX}
        className="w-full flex items-center justify-center gap-2 bg-[#FFEE00] hover:bg-[#FFF566] text-[#060F08] font-black text-sm py-4 px-6 rounded-xl border-2 border-[#FF007F] shadow-lg transition-all transform hover:-translate-y-0.5 cursor-pointer"
      >
        <Share2 className="w-4 h-4 text-[#FF007F]" />
        <span>SHARE TO X</span>
      </button>

      {/* DOWNLOAD PNG - Green Outline Button (Matching Screenshots 1 & 2) */}
      <button
        onClick={handleDownload}
        className="w-full flex items-center justify-center gap-2 bg-[#044A27] hover:bg-[#066436] text-[#FFEE00] font-black text-sm py-4 px-6 rounded-xl border-2 border-[#FFEE00] shadow-lg transition-all transform hover:-translate-y-0.5 cursor-pointer"
      >
        <Download className="w-4 h-4 text-[#FFEE00]" />
        <span>DOWNLOAD PNG</span>
      </button>
    </div>
  );
};
