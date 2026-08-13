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

      if (canvas) {
        canvas.toBlob(async (blob) => {
          if (blob) {
            const file = new File([blob], 'hhgoa-builder-pass.png', { type: 'image/png' });

            // 1. Try Native Web Share API first (Attaches image directly on mobile & supported platforms)
            if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
              try {
                await navigator.share({
                  title: 'Hacker House Goa 2026 Pass',
                  text: caption,
                  files: [file],
                });
                triggerConfetti();
                setIsSharing(false);
                return;
              } catch (shareErr) {
                console.log('Native share bypassed or cancelled:', shareErr);
              }
            }

            // 2. Auto Copy Image to Clipboard for 1-Click Paste (Ctrl + V)
            try {
              if (navigator.clipboard && window.ClipboardItem) {
                await navigator.clipboard.write([
                  new ClipboardItem({ 'image/png': blob }),
                ]);
              }
            } catch (clipErr) {
              console.log('Clipboard write failed:', clipErr);
            }
          }

          // 3. Open X Post Intent URL
          window.open(xIntentUrl, '_blank', 'noopener,noreferrer');
          triggerConfetti();
          setIsSharing(false);
        }, 'image/png');
      } else {
        window.open(xIntentUrl, '_blank', 'noopener,noreferrer');
        triggerConfetti();
        setIsSharing(false);
      }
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
