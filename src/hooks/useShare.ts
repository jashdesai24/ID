import { useState, useCallback } from 'react';
import confetti from 'canvas-confetti';

export interface UseShareReturn {
  isSharing: boolean;
  copiedToClipboard: boolean;
  downloadImage: (canvas: HTMLCanvasElement, filename?: string) => void;
  shareToX: (canvas: HTMLCanvasElement, customCaption?: string) => Promise<void>;
  copyImageToClipboard: (canvas: HTMLCanvasElement) => Promise<boolean>;
}

export function useShare(): UseShareReturn {
  const [isSharing, setIsSharing] = useState(false);
  const [copiedToClipboard, setCopiedToClipboard] = useState(false);

  const triggerConfetti = () => {
    confetti({
      particleCount: 80,
      spread: 70,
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
    async (canvas: HTMLCanvasElement, customCaption?: string) => {
      setIsSharing(true);
      const defaultCaption = `Just framed up for Hacker House Goa 2026 🌴⚡\nBuilding something crazy in Goa.\n\n#FrameInGoa #HackerHouseGoa https://hhgoa.com`;
      const tweetText = customCaption || defaultCaption;

      try {
        canvas.toBlob(async (blob) => {
          if (!blob) {
            setIsSharing(false);
            return;
          }

          const file = new File([blob], 'hhgoa-builder-pass.png', { type: 'image/png' });

          if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
            try {
              await navigator.share({
                title: 'Hacker House Goa 2026 Pass',
                text: tweetText,
                files: [file],
              });
              triggerConfetti();
              setIsSharing(false);
              return;
            } catch (shareErr) {
              console.log('User cancelled or Web Share failed:', shareErr);
            }
          }

          await copyImageToClipboard(canvas);
          const encodedText = encodeURIComponent(tweetText);
          const twitterUrl = `https://twitter.com/intent/tweet?text=${encodedText}`;
          window.open(twitterUrl, '_blank', 'noopener,noreferrer');
          triggerConfetti();
          setIsSharing(false);
        }, 'image/png');
      } catch (err) {
        console.error('Share to X error:', err);
        const encodedText = encodeURIComponent(tweetText);
        window.open(`https://twitter.com/intent/tweet?text=${encodedText}`, '_blank');
        setIsSharing(false);
      }
    },
    [copyImageToClipboard]
  );

  return {
    isSharing,
    copiedToClipboard,
    downloadImage,
    shareToX,
    copyImageToClipboard,
  };
}
