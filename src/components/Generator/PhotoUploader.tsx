import React, { useRef, useState } from 'react';
import { RefreshCw, ZoomIn } from 'lucide-react';
import { PHOTO_FILTERS, type PhotoFilter } from '../../data/presets';

interface PhotoUploaderProps {
  imageUrl: string | null;
  isLoading: boolean;
  error: string | null;
  zoom: number;
  filter: 'normal' | 'pop' | 'pixel' | 'duotone';
  onFileUpload: (file: File) => void;
  onZoomChange: (zoom: number) => void;
  onFilterChange: (filter: 'normal' | 'pop' | 'pixel' | 'duotone') => void;
  onReset: () => void;
  onClear: () => void;
}

export const PhotoUploader: React.FC<PhotoUploaderProps> = ({
  imageUrl,
  isLoading,
  error,
  zoom,
  filter,
  onFileUpload,
  onZoomChange,
  onFilterChange,
  onReset,
  onClear,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  return (
    <div className="w-full font-mono-tech space-y-4">
      {/* Drop Zone */}
      {!imageUrl ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragOver(true);
          }}
          onDragLeave={(e) => {
            e.preventDefault();
            setIsDragOver(false);
          }}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragOver(false);
            if (e.dataTransfer.files && e.dataTransfer.files[0]) {
              onFileUpload(e.dataTransfer.files[0]);
            }
          }}
          onClick={() => fileInputRef.current?.click()}
          className={`w-full border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all ${
            isDragOver
              ? 'border-[#ffe500] bg-[#064e2e]'
              : 'border-[#ffe500]/40 bg-[#064e2e]/40 hover:bg-[#064e2e]/80 hover:border-[#ffe500]'
          }`}
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={(e) => e.target.files && e.target.files[0] && onFileUpload(e.target.files[0])}
            accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
            className="hidden"
          />

          {isLoading ? (
            <div className="flex flex-col items-center py-2">
              <RefreshCw className="w-6 h-6 text-[#ffe500] animate-spin mb-2" />
              <p className="text-xs text-[#ffe500]">Processing Photo...</p>
            </div>
          ) : (
            <div className="flex flex-col items-center">
              <p className="font-bold text-sm text-[#fcf8ec] mb-1">
                Drop a photo or tap to upload
              </p>
              <p className="text-[11px] text-[#fcf8ec]/60">
                JPG • PNG • WEBP • HEIC
              </p>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center justify-between bg-[#064e2e]/90 p-3 rounded-lg border border-[#ffe500]/30">
            <div className="flex items-center gap-2 flex-1 mr-2">
              <ZoomIn className="w-4 h-4 text-[#ffe500]" />
              <input
                type="range"
                min="0.8"
                max="2.5"
                step="0.05"
                value={zoom}
                onChange={(e) => onZoomChange(parseFloat(e.target.value))}
                className="w-full accent-[#ffe500] cursor-pointer"
              />
            </div>
            <button
              onClick={onReset}
              className="text-[10px] text-[#ffe500] hover:underline px-2"
            >
              Reset
            </button>
            <button
              onClick={onClear}
              className="text-[10px] text-[#ff007f] hover:underline font-bold"
            >
              Change Photo
            </button>
          </div>
        </div>
      )}

      {/* PHOTO EFFECT BUTTONS */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-[#fcf8ec]/90 mb-2">
          PHOTO EFFECT
        </label>
        <div className="grid grid-cols-4 gap-2">
          {PHOTO_FILTERS.map((f: PhotoFilter) => (
            <button
              key={f.id}
              onClick={() => onFilterChange(f.id)}
              className={`py-2.5 px-2 rounded-lg font-bold text-xs transition-all uppercase ${
                filter === f.id
                  ? 'bg-[#ffe500] text-[#044326] shadow-sm font-black'
                  : 'bg-[#064e2e]/80 text-[#ffe500] border border-[#ffe500]/40 hover:border-[#ffe500]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="p-3 bg-[#ff007f]/20 border border-[#ff007f] rounded-lg text-xs text-[#ff007f]">
          {error}
        </div>
      )}
    </div>
  );
};
