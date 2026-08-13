export type RenderFormat = 'card' | 'pfp';

export type RoleType =
  | 'Product'
  | 'Full Stack'
  | 'Frontend'
  | 'Backend'
  | 'Design'
  | 'DevRel'
  | 'AI / ML'
  | 'Smart Contracts'
  | 'Founder';

export type PhotoEffect = 'normal' | 'pop' | 'pixel' | 'duotone';

export type ThemePreset = 'goa-sunset' | 'palm-emerald' | 'ocean-teal' | 'neon-cyber';

export interface SmartCropResult {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
}

export interface CardData {
  name: string;
  role: RoleType;
  teamName: string;
  builderId: string;
  handle: string;
  title: string;
  photoEffect: PhotoEffect;
  zoom: number;
  offsetX: number;
  offsetY: number;
  isFlipped: boolean;
}

export interface CustomizerOptions {
  theme?: ThemePreset;
  showFoil?: boolean;
  stickerText?: string;
  showScanlines?: boolean;
}
