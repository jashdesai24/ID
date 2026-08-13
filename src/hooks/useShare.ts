import { useState, useCallback } from 'react';
import confetti from 'canvas-confetti';

export interface ShareOptions {
  name?: string;
  title?: string;
  id?: string;
  team?: string;
}

export interface UseShareReturn {
  isSharing: boolean;
  copiedToClipboard: boolean;
  downloadImage: (canvas: HTMLCanvasElement, filename?: string) => void;
  shareToX: (canvas: HTMLCanvasElement | null, options?: ShareOptions) => void;
  copyImageToClipboard: (canvas: HTMLCanvasElement) => Promise<boolean>;
}

export function useShare(): UseShareReturn {
  const [isSharing, setIsSharing] = useState(false);
  const [copiedToClipboard, setCopiedToClipboard] = useState(false);

  const triggerConfetti = () => {
    confetti({
      particleCount: 100,
      spread: 80,
      origin: { y: 0.6 },
      colors: ['#ffe500', '#ff007f', '#064e2e', '#fcf8ec'],
    });
  };

  const downloadImage = useCallback((canvas: HTMLCanvasElement, filename = 'hhgoa-builder-pass-2026.png') => {
    try {
      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = filename;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      triggerConfetti();
    } catch (err) {
      console.error('Download error:', err);
    }
  }, []);

  const copyImageToClipboard = useCallback(async (canvas: HTMLCanvasElement): Promise<boolean> => {
    try {
      return new Promise((resolve) => {
        canvas.toBlob(async (blob) => {
          if (!blob) return resolve(false);
          try {
            await navigator.clipboard.write([
              new ClipboardItem({
                'image/png': blob,
              }),
            ]);
            setCopiedToClipboard(true);
            setTimeout(() => setCopiedToClipboard(false), 3000);
            resolve(true);
          } catch {
            resolve(false);
          }
        }, 'image/png');
      });
    } catch {
      return false;
    }
  }, []);

  const shareToX = useCallback(
    (canvas: HTMLCanvasElement | null, options?: ShareOptions) => {
      setIsSharing(true);

      const builderName = options?.name || 'Jash Desai';
      const builderTitle = options?.title || 'CODE WIZARD';
      const builderId = options?.id || 'HH-GOA-FS-1746';
      const team = options?.team?.trim() ? options.team : 'Solo Builder';

      const caption = `Just minted my Official Builder ID Pass for Hacker House Goa 2026! 🌴⚡\n\n👤 Builder: ${builderName}\n🎟️ Title: ${builderTitle}\n🆔 ID: ${builderId}\n🚀 Team: ${team}\n\nBuilding & shipping live in Goa (28–31 OCT 2026). See you there! 🌴\n\n@247pmstudio #FrameInGoa #HackerHouseGoa\nhttps://hhgoa.com`;

      const encodedText = encodeURIComponent(caption);
      const xIntentUrl = `https://x.com/intent/post?text=${encodedText}`;

      // Auto copy PNG image to clipboard so user can press Ctrl+V to attach photo on X
      if (canvas) {
        try {
          canvas.toBlob(async (blob) => {
            if (blob && navigator.clipboard && window.ClipboardItem) {
              try {
                await navigator.clipboard.write([
                  new ClipboardItem({ 'image/png': blob }),
                ]);
              } catch (clipErr) {
                console.log('Clipboard write failed:', clipErr);
              }
            }
          }, 'image/png');
        } catch (err) {
          console.log('Blob conversion failed:', err);
        }
      }

      // Directly open X (Twitter) composer in new tab with pre-filled caption
      window.open(xIntentUrl, '_blank', 'noopener,noreferrer');
      triggerConfetti();
      setIsSharing(false);
    },
    []
  );

  return {
    isSharing,
    copiedToClipboard,
    downloadImage,
    shareToX,
    copyImageToClipboard,
  };
}
