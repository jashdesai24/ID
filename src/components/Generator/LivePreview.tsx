import React, { useEffect, useRef, useState } from 'react';
import { renderCardToCanvas, type CardRenderOptions } from '../../utils/canvasRenderer';
import { Move } from 'lucide-react';
import type { GeneratorMode } from './ModeSelector';

interface LivePreviewProps {
  options: CardRenderOptions;
  mode: GeneratorMode;
  onGenerateClick: () => void;
  onDownloadClick: (canvas: HTMLCanvasElement) => void;
  onShareClick: (canvas: HTMLCanvasElement) => void;
  onPanChange: (pan: { x: number; y: number }) => void;
}

export const LivePreview: React.FC<LivePreviewProps> = ({
  options,
  mode,
  onGenerateClick: _onGenerateClick,
  onDownloadClick,
  onShareClick,
  onPanChange,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isRendering, setIsRendering] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  // Re-render canvas whenever options change
  useEffect(() => {
    let isMounted = true;

    async function draw() {
      setIsRendering(true);
      try {
        const renderedCanvas = await renderCardToCanvas(options);
        if (!isMounted || !canvasRef.current) return;

        const mainCanvas = canvasRef.current;
        mainCanvas.width = renderedCanvas.width;
        mainCanvas.height = renderedCanvas.height;
        const ctx = mainCanvas.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, mainCanvas.width, mainCanvas.height);
          ctx.drawImage(renderedCanvas, 0, 0);
        }
      } catch (err) {
        console.error('Preview render error:', err);
      } finally {
        if (isMounted) setIsRendering(false);
      }
    }

    draw();

    return () => {
      isMounted = false;
    };
  }, [options]);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!options.imageElement) return;
    setIsDragging(true);
    setDragStart({ x: e.clientX - options.pan.x, y: e.clientY - options.pan.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    const newX = e.clientX - dragStart.x;
    const newY = e.clientY - dragStart.y;
    onPanChange({ x: newX, y: newY });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const getAspectRatioClass = () => {
    if (mode === 'landscape') return 'max-w-[620px] aspect-[16/9]';
    if (mode === 'pfp') return 'max-w-[440px] aspect-square';
    return 'max-w-[440px] aspect-[2/3]';
  };

  return (
    <div className="w-full flex flex-col items-center">
      {/* Canvas Live Container */}
      <div className={`relative group w-full ${getAspectRatioClass()} bg-[#044326] border-4 border-[#ffe500] rounded-3xl p-2 shadow-[0_20px_50px_rgba(0,0,0,0.6)] overflow-hidden transition-transform duration-300 transform group-hover:scale-[1.01]`}>
        <canvas
          ref={canvasRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          className={`w-full h-full object-contain rounded-2xl ${
            options.imageElement ? 'cursor-grab active:cursor-grabbing' : ''
          }`}
        />

        {options.imageElement && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-[#044326]/90 border border-[#ffe500]/40 text-[#ffe500] font-mono-tech text-[10px] px-3 py-1 rounded-full shadow-md pointer-events-none opacity-80 group-hover:opacity-100 transition-opacity flex items-center gap-1">
            <Move className="w-3 h-3" />
            <span>Drag photo to adjust position</span>
          </div>
        )}

        {isRendering && (
          <div className="absolute inset-0 bg-[#044326]/60 backdrop-blur-xs flex items-center justify-center rounded-2xl pointer-events-none">
            <div className="bg-[#ffe500] text-[#044326] font-mono-tech font-bold text-xs px-3 py-1.5 rounded-full animate-pulse">
              SYNCING GRAPHIC...
            </div>
          </div>
        )}
      </div>

      {/* Action Buttons Below Preview */}
      <div className="w-full max-w-[440px] mt-6 space-y-3 font-mono-tech">
        <button
          onClick={() => canvasRef.current && onShareClick(canvasRef.current)}
          className="w-full bg-[#ffe500] hover:bg-[#e6ce00] text-[#044326] font-extrabold text-sm py-4 rounded-xl shadow-md transition-all uppercase tracking-wider flex items-center justify-center gap-2"
        >
          <span>SHARE TO X</span>
        </button>

        <button
          onClick={() => canvasRef.current && onDownloadClick(canvasRef.current)}
          className="w-full bg-[#064e2e] hover:bg-[#095232] text-[#ffe500] font-extrabold text-sm py-3.5 rounded-xl border-2 border-[#ffe500] transition-all uppercase tracking-wider flex items-center justify-center gap-2"
        >
          <span>DOWNLOAD PNG</span>
        </button>
      </div>
    </div>
  );
};
