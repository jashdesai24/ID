import React, { useRef, useState } from 'react';
import { Upload, Image as ImageIcon, RefreshCw, ZoomIn, Move } from 'lucide-react';
import heic2any from 'heic2any';

interface UploadZoneProps {
  userImage: HTMLImageElement | null;
  onImageSelected: (img: HTMLImageElement, url: string) => void;
  onImageReset: () => void;
  scale: number;
  onScaleChange: (scale: number) => void;
  offsetX: number;
  onOffsetXChange: (offset: number) => void;
  offsetY: number;
  onOffsetYChange: (offset: number) => void;
  onToast: (msg: string, type: 'info' | 'success' | 'error') => void;
}

export const UploadZone: React.FC<UploadZoneProps> = ({
  userImage,
  onImageSelected,
  onImageReset,
  scale,
  onScaleChange,
  offsetX,
  onOffsetXChange,
  offsetY,
  onOffsetYChange,
  onToast,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const processFile = async (file: File) => {
    if (!file) return;

    if (file.size > 25 * 1024 * 1024) {
      onToast('File too large. Please choose an image under 25MB.', 'error');
      return;
    }

    setIsLoading(true);
    onToast('Processing photo…', 'info');

    try {
      let blob: Blob = file;
      const fileName = file.name.toLowerCase();
      const isHeic =
        fileName.endsWith('.heic') ||
        fileName.endsWith('.heif') ||
        file.type === 'image/heic' ||
        file.type === 'image/heif';

      if (isHeic) {
        onToast('Converting iPhone HEIC image…', 'info');
        const converted = await heic2any({ blob: file, toType: 'image/png', quality: 0.9 });
        blob = Array.isArray(converted) ? converted[0] : converted;
      }

      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        setPreviewUrl(url);
        onImageSelected(img, url);
        setIsLoading(false);
        onToast('Photo loaded successfully!', 'success');
      };
      img.onerror = () => {
        setIsLoading(false);
        onToast('Failed to load image. Try another file.', 'error');
      };
      img.src = url;
    } catch (err) {
      setIsLoading(false);
      onToast('Error processing image file.', 'error');
      console.error(err);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="glass-panel p-6 rounded-3xl mb-6 text-left border border-[#F5C500]/20">
      <h3 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
        <ImageIcon className="w-5 h-5 text-[#F5C500]" />
        <span>1. Upload Your Photo</span>
      </h3>

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,.heic,.heif"
        className="hidden"
        onChange={(e) => {
          if (e.target.files && e.target.files[0]) {
            processFile(e.target.files[0]);
          }
          e.target.value = '';
        }}
      />

      {!userImage ? (
        <div
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all duration-300 ${
            isDragging
              ? 'border-[#F5C500] bg-[#F5C500]/10 scale-[1.01]'
              : 'border-[#F5C500]/30 bg-[#073D1E]/40 hover:border-[#F5C500]/70 hover:bg-[#073D1E]/70'
          }`}
        >
          {isLoading ? (
            <div className="flex flex-col items-center gap-3">
              <RefreshCw className="w-8 h-8 text-[#F5C500] animate-spin" />
              <p className="text-sm font-semibold text-[#FFF8E7]">Converting & loading photo…</p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3">
              <div className="w-14 h-14 rounded-full bg-[#F5C500]/10 flex items-center justify-center text-[#F5C500]">
                <Upload className="w-6 h-6" />
              </div>
              <div>
                <p className="text-base font-bold text-white mb-1">
                  Click or Drag & Drop your photo here
                </p>
                <p className="text-xs text-[#E8D9A0]/70">
                  Supports PNG, JPG, WebP, iPhone HEIC (Max 25MB)
                </p>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between bg-[#073D1E]/60 p-3 rounded-2xl border border-[#F5C500]/20">
            <div className="flex items-center gap-3">
              {previewUrl && (
                <img
                  src={previewUrl}
                  alt="Thumbnail"
                  className="w-12 h-12 rounded-xl object-cover border border-[#F5C500]/40"
                />
              )}
              <div>
                <p className="text-sm font-bold text-white">Photo Loaded</p>
                <p className="text-xs text-[#E8D9A0]/80">Use sliders below to adjust zoom & position</p>
              </div>
            </div>
            <button
              onClick={() => {
                setPreviewUrl(null);
                onImageReset();
              }}
              className="px-3 py-1.5 rounded-xl bg-red-500/20 text-red-300 text-xs font-bold hover:bg-red-500/30 transition-all cursor-pointer"
            >
              Change
            </button>
          </div>

          {/* Controls: Zoom & Offsets */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-[#060F08]/60 p-4 rounded-2xl border border-white/5">
            <div>
              <label className="flex items-center justify-between text-xs font-bold text-[#E8D9A0] mb-1">
                <span className="flex items-center gap-1">
                  <ZoomIn className="w-3.5 h-3.5 text-[#F5C500]" /> Zoom Scale
                </span>
                <span>{Math.round(scale * 100)}%</span>
              </label>
              <input
                type="range"
                min="0.5"
                max="2.5"
                step="0.05"
                value={scale}
                onChange={(e) => onScaleChange(parseFloat(e.target.value))}
                className="w-full accent-[#F5C500] cursor-pointer"
              />
            </div>

            <div>
              <label className="flex items-center justify-between text-xs font-bold text-[#E8D9A0] mb-1">
                <span className="flex items-center gap-1">
                  <Move className="w-3.5 h-3.5 text-[#F5C500]" /> Horizontal Shift
                </span>
                <span>{Math.round(offsetX * 100)}%</span>
              </label>
              <input
                type="range"
                min="-0.5"
                max="0.5"
                step="0.02"
                value={offsetX}
                onChange={(e) => onOffsetXChange(parseFloat(e.target.value))}
                className="w-full accent-[#F5C500] cursor-pointer"
              />
            </div>

            <div>
              <label className="flex items-center justify-between text-xs font-bold text-[#E8D9A0] mb-1">
                <span className="flex items-center gap-1">
                  <Move className="w-3.5 h-3.5 text-[#F5C500]" /> Vertical Shift
                </span>
                <span>{Math.round(offsetY * 100)}%</span>
              </label>
              <input
                type="range"
                min="-0.5"
                max="0.5"
                step="0.02"
                value={offsetY}
                onChange={(e) => onOffsetYChange(parseFloat(e.target.value))}
                className="w-full accent-[#F5C500] cursor-pointer"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
