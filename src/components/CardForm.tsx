import React, { useRef, useState } from 'react';
import { CardData, PhotoEffect, RoleType } from '../engine/types';
import { Upload, RefreshCw } from 'lucide-react';
import heic2any from 'heic2any';

interface CardFormProps {
  cardData: CardData;
  onChange: (updated: Partial<CardData>) => void;
  userImage: HTMLImageElement | null;
  onImageSelected: (img: HTMLImageElement) => void;
  onToast: (msg: string, type: 'info' | 'success' | 'error') => void;
}

const ROLES: RoleType[] = [
  'Product',
  'Full Stack',
  'Frontend',
  'Backend',
  'Design',
  'DevRel',
  'AI / ML',
  'Smart Contracts',
  'Founder',
];

const PHOTO_EFFECTS: { id: PhotoEffect; label: string }[] = [
  { id: 'normal', label: 'NORMAL' },
  { id: 'pop', label: 'POP' },
  { id: 'pixel', label: 'PIXEL' },
  { id: 'duotone', label: 'DUOTONE' },
];

export const CardForm: React.FC<CardFormProps> = ({
  cardData,
  onChange,
  userImage,
  onImageSelected,
  onToast,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isLoading, setIsLoading] = useState(false);

  const processFile = async (file: File) => {
    if (!file) return;

    if (file.size > 25 * 1024 * 1024) {
      onToast('File too large. Please use a photo under 25MB.', 'error');
      return;
    }

    setIsLoading(true);
    onToast('Loading photo…', 'info');

    try {
      let blob: Blob = file;
      const lname = file.name.toLowerCase();
      const isHeic =
        lname.endsWith('.heic') ||
        lname.endsWith('.heif') ||
        file.type === 'image/heic' ||
        file.type === 'image/heif';

      if (isHeic) {
        onToast('Converting iPhone HEIC image…', 'info');
        const result = await heic2any({ blob: file, toType: 'image/png', quality: 0.9 });
        blob = Array.isArray(result) ? result[0] : result;
      }

      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        onImageSelected(img);
        setIsLoading(false);
        onToast('Photo loaded!', 'success');
      };
      img.onerror = () => {
        setIsLoading(false);
        onToast('Failed to load image.', 'error');
      };
      img.src = url;
    } catch (err) {
      setIsLoading(false);
      onToast('Error processing file.', 'error');
      console.error(err);
    }
  };

  return (
    <div className="space-y-5 text-left font-mono">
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

      {/* Change Photo Dotted Dropzone Button (Matching Screenshots 1 & 2) */}
      <div
        onClick={() => fileInputRef.current?.click()}
        className="border-2 border-dashed border-[#FFEE00]/40 rounded-xl p-5 text-center cursor-pointer hover:border-[#FFEE00] hover:bg-[#FFEE00]/5 transition-all"
      >
        {isLoading ? (
          <div className="flex items-center justify-center gap-2 text-xs font-bold text-[#FFEE00]">
            <RefreshCw className="w-4 h-4 animate-spin" /> Loading Photo…
          </div>
        ) : (
          <div className="flex flex-col items-center gap-1">
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <Upload className="w-4 h-4 text-[#FFEE00]" />
              <span>{userImage ? 'Change photo' : 'Upload photo'}</span>
            </div>
            <p className="text-[11px] text-[#FFFBE6]/60">JPG · PNG · WEBP · HEIC</p>
          </div>
        )}
      </div>

      {/* Full Name Input */}
      <div>
        <label className="block text-xs font-bold text-[#FFFBE6]/80 uppercase tracking-wider mb-1.5">
          FULL NAME
        </label>
        <input
          type="text"
          placeholder="Enter name"
          value={cardData.name}
          onChange={(e) => onChange({ name: e.target.value })}
          className="w-full bg-[#044A27] border border-[#FFEE00]/40 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-[#FFEE00] transition-all"
        />
      </div>

      {/* Stack / Role Dropdown */}
      <div>
        <label className="block text-xs font-bold text-[#FFFBE6]/80 uppercase tracking-wider mb-1.5">
          STACK / ROLE
        </label>
        <select
          value={cardData.role}
          onChange={(e) => onChange({ role: e.target.value as RoleType })}
          className="w-full bg-[#044A27] border border-[#FFEE00]/40 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-[#FFEE00] transition-all cursor-pointer"
        >
          {ROLES.map((r) => (
            <option key={r} value={r} className="bg-[#044A27] text-white">
              {r}
            </option>
          ))}
        </select>
      </div>

      {/* Team Name Input */}
      <div>
        <label className="block text-xs font-bold text-[#FFFBE6]/80 uppercase tracking-wider mb-1.5">
          TEAM NAME
        </label>
        <input
          type="text"
          placeholder="Team name"
          value={cardData.teamName}
          onChange={(e) => onChange({ teamName: e.target.value })}
          className="w-full bg-[#044A27] border border-[#FFEE00]/40 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-[#FFEE00] transition-all"
        />
        <p className="text-[10px] text-[#FFFBE6]/50 mt-1">
          Optional – shows on the card and on the verify page. Leave blank for Solo Builder.
        </p>
      </div>

      {/* Builder ID & Team Readonly Badges */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-[#044A27]/80 p-3 rounded-xl border border-[#FFEE00]/20">
          <span className="block text-[10px] text-[#FFFBE6]/60 font-bold">BUILDER ID</span>
          <span className="text-xs font-bold text-[#FFEE00]">{cardData.builderId}</span>
        </div>
        <div className="bg-[#044A27]/80 p-3 rounded-xl border border-[#FFEE00]/20">
          <span className="block text-[10px] text-[#FFFBE6]/60 font-bold">TEAM</span>
          <span className="text-xs font-bold text-white">{cardData.teamName || 'Solo Builder'}</span>
        </div>
      </div>

      {/* Photo Effect Pills (NORMAL, POP, PIXEL, DUOTONE) */}
      <div>
        <label className="block text-xs font-bold text-[#FFFBE6]/80 uppercase tracking-wider mb-2">
          PHOTO EFFECT
        </label>
        <div className="grid grid-cols-4 gap-2">
          {PHOTO_EFFECTS.map((eff) => (
            <button
              key={eff.id}
              type="button"
              onClick={() => onChange({ photoEffect: eff.id })}
              className={`py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                cardData.photoEffect === eff.id
                  ? 'bg-[#FFEE00] text-[#060F08] border-[#FFEE00] shadow-md font-black'
                  : 'bg-[#044A27]/60 text-white border-[#FFEE00]/30 hover:border-[#FFEE00]'
              }`}
            >
              {eff.label}
            </button>
          ))}
        </div>
      </div>

      {/* Zoom Slider */}
      <div>
        <div className="flex justify-between items-center mb-1.5">
          <label className="text-xs font-bold text-[#FFFBE6]/80 uppercase tracking-wider">ZOOM</label>
          <span className="text-xs font-bold text-[#FFEE00]">{Math.round(cardData.zoom * 100)}%</span>
        </div>
        <input
          type="range"
          min="0.6"
          max="2.2"
          step="0.05"
          value={cardData.zoom}
          onChange={(e) => onChange({ zoom: parseFloat(e.target.value) })}
          className="w-full accent-[#FFEE00] cursor-pointer"
        />
        <p className="text-[10px] text-[#FFFBE6]/50 mt-1">Drag the photo in the preview to reposition it.</p>
      </div>
    </div>
  );
};
