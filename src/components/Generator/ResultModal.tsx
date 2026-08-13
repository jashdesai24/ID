import React from 'react';
import { motion } from 'framer-motion';
import { Download, Share2, Edit, CheckCircle2, Sparkles, Copy, X } from 'lucide-react';

interface ResultModalProps {
  canvas: HTMLCanvasElement | null;
  copiedToClipboard: boolean;
  onDownload: () => void;
  onShareToX: () => void;
  onCopyClipboard: () => void;
  onClose: () => void;
}

export const ResultModal: React.FC<ResultModalProps> = ({
  canvas,
  copiedToClipboard,
  onDownload,
  onShareToX,
  onCopyClipboard,
  onClose,
}) => {
  if (!canvas) return null;
  const dataUrl = canvas.toDataURL('image/png');

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-[#044326]/95 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
    >
      <motion.div
        initial={{ scale: 0.8, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        className="relative max-w-lg w-full bg-[#064e2e] border-4 border-[#ffe500] rounded-3xl p-6 shadow-[0_25px_60px_rgba(0,0,0,0.8)] text-center my-8"
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-[#fcf8ec]/70 hover:text-[#ffe500] p-2 rounded-full hover:bg-[#044326] transition-colors"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="inline-flex items-center gap-2 bg-[#ff007f] text-[#ffe500] font-mono-tech font-extrabold text-xs px-4 py-1.5 rounded-full border border-[#ffe500] mb-4 shadow-md">
          <Sparkles className="w-4 h-4" />
          <span>PASS GENERATED • SEE YOU AT HH GOA!</span>
        </div>

        <div className="relative mx-auto max-w-[320px] sm:max-w-[360px] aspect-[2/3] rounded-2xl overflow-hidden border-2 border-[#ffe500]/60 shadow-2xl mb-6">
          <img src={dataUrl} alt="HH Goa Builder Pass" className="w-full h-full object-contain bg-[#044326]" />
        </div>

        <div className="space-y-3">
          <button
            onClick={onShareToX}
            className="w-full bg-[#ffe500] hover:bg-[#e6ce00] text-[#044326] font-mono-tech font-black text-base py-4 rounded-2xl border-2 border-[#ffe500] shadow-[4px_4px_0px_0px_rgba(0,0,0,0.8)] transition-all transform hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-2"
          >
            <Share2 className="w-5 h-5 text-[#ff007f]" />
            <span>SHARE TO X (#FrameInGoa)</span>
          </button>

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={onDownload}
              className="bg-[#044326] hover:bg-[#095232] text-[#ffe500] font-mono-tech font-bold text-xs py-3 px-4 rounded-xl border-2 border-[#ffe500] transition-all flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4" />
              <span>DOWNLOAD PNG</span>
            </button>

            <button
              onClick={onCopyClipboard}
              className="bg-[#ff007f]/20 hover:bg-[#ff007f]/40 text-[#ffe500] font-mono-tech font-bold text-xs py-3 px-4 rounded-xl border border-[#ff007f] transition-all flex items-center justify-center gap-2"
            >
              {copiedToClipboard ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-[#ffe500]" />
                  <span>COPIED!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-[#ff007f]" />
                  <span>COPY IMAGE</span>
                </>
              )}
            </button>
          </div>

          <button
            onClick={onClose}
            className="w-full text-[#fcf8ec]/70 hover:text-[#ffe500] font-mono-tech text-xs py-2 flex items-center justify-center gap-1 hover:underline"
          >
            <Edit className="w-3.5 h-3.5" />
            <span>Edit Information / Photo</span>
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};
