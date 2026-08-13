export interface BuilderPreset {
  id: string;
  title: string;
  badgeColor: string;
  textColor: string;
}

export const BUILDER_TITLES: string[] = [
  'CODE WIZARD',
  'SHIPMASTER',
  'PRODUCT ALCHEMIST',
  'AI BUILDER',
  'MIDNIGHT SHIPPER',
  'FULL STACK FREAK',
  '10X SOLOPRENEUR',
  'SMART CONTRACT ARCHITECT',
  'DESIGN ALCHEMIST',
  'RAG ENGINEER',
];

export const STACK_OPTIONS: string[] = [
  'Full Stack',
  'Frontend',
  'Backend',
  'AI / ML',
  'Smart Contracts',
  'UI / UX Design',
  'Systems & Infra',
  'Mobile Dev',
  'DevRel / Growth',
];

export interface PhotoFilter {
  id: 'normal' | 'pop' | 'pixel' | 'duotone';
  label: string;
}

export const PHOTO_FILTERS: PhotoFilter[] = [
  { id: 'normal', label: 'NORMAL' },
  { id: 'pop', label: 'POP' },
  { id: 'pixel', label: 'PIXEL' },
  { id: 'duotone', label: 'DUOTONE' },
];
