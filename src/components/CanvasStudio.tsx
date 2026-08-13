import React, { useEffect, useRef, useState } from 'react';
import { CardData, CustomizerOptions, RenderFormat } from '../engine/types';
import { renderPfpFormat } from '../engine/renderPfp';
import { renderCardFormat } from '../engine/renderCard';
import { RefreshCw, RotateCcw } from 'lucide-react';

interface CanvasStudioProps {
  format: RenderFormat;
  userImage: HTMLImageElement | null;
  cardData: CardData;
  options: CustomizerOptions;
  onCardDataChange: (updated: Partial<CardData>) => void;
}

export const CanvasStudio: React.FC<CanvasStudioProps> = ({
  format,
  userImage,
  cardData,
  options,
  onCardDataChange,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isRendering, setIsRendering] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  useEffect(() => {
    let isCancelled = false;

    const doRender = async () => {
      if (!canvasRef.current) return;
      setIsRendering(true);

      try {
        if (format === 'pfp') {
          await renderPfpFormat(canvasRef.current, userImage, options, cardData);
        } else {
          await renderCardFormat(canvasRef.current, userImage, options, cardData);
        }
      } catch (err) {
        console.error('Canvas render error:', err);
      } finally {
        if (!isCancelled) {
          setIsRendering(false);
        }
      }
    };

    doRender();

    return () => {
      isCancelled = true;
    };
  }, [format, userImage, cardData, options]);

  // Pointer & Touch Handlers for Drag Repositioning
  const handlePointerDown = (e: React.PointerEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX, y: e.clientY });
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return;
    const dx = (e.clientX - dragStart.x) * 0.002;
    const dy = (e.clientY - dragStart.y) * 0.002;

    onCardDataChange({
      offsetX: Math.min(0.6, Math.max(-0.6, cardData.offsetX + dx)),
      offsetY: Math.min(0.6, Math.max(-0.6, cardData.offsetY + dy)),
    });
    setDragStart({ x: e.clientX, y: e.clientY });
  };

  const handlePointerUp = () => {
    setIsDragging(false);
  };

  const handleFlipCard = () => {
    if (format === 'card') {
      onCardDataChange({ isFlipped: !cardData.isFlipped });
    }
  };

  return (
    <div className="flex flex-col items-center justify-center font-mono">
      {/* Rendering Status */}
      {isRendering && (
        <div className="flex items-center gap-1.5 text-xs text-[#FFEE00] font-bold mb-2 animate-pulse">
          <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Rendering Canvas…
        </div>
      )}

      {/* Interactive Canvas Viewport */}
      <div
        onClick={handleFlipCard}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        className="relative w-full flex items-center justify-center p-2 cursor-grab active:cursor-grabbing transition-transform duration-300"
      >
        <canvas
          ref={canvasRef}
          className={`max-w-full h-auto rounded-2xl shadow-2xl transition-all duration-300 ${
            format === 'pfp' ? 'max-h-[480px] aspect-square' : 'max-h-[560px] aspect-[14/21]'
          }`}
        />
      </div>

      {/* Instruction Subtext matching Screenshots 1 & 2 */}
      <div className="mt-4 flex items-center gap-3 text-[11px] font-bold text-[#FFFBE6]/70 uppercase tracking-widest">
        <span>
          {format === 'card'
            ? 'DRAG PHOTO TO REPOSITION · TAP CARD TO FLIP'
            : 'DRAG PHOTO TO REPOSITION · SCROLL TO ZOOM'}
        </span>
        {format === 'card' && (
          <button
            onClick={handleFlipCard}
            type="button"
            className="flex items-center gap-1 text-[#FFEE00] hover:underline cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" /> Flip
          </button>
        )}
      </div>

      {format === 'card' && (
        <p className="text-[10px] text-[#FFEE00]/80 font-bold uppercase tracking-wider mt-2">
          {cardData.isFlipped ? 'SHOWING BACK – TAP TO FLIP TO FRONT' : 'SHOWING FRONT – FLIP TO BACK'}
        </p>
      )}
    </div>
  );
};
