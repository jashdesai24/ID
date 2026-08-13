import { RoleType, ThemePreset } from './types';

export const C = {
  greenDeep: '#066436',   // Rich vibrant tropical leaf green
  greenDark: '#044A27',   // Deep green shadow
  greenLight: '#0B8A4B',  // Lighter palm green
  yellow: '#FFEE00',      // Electric bright sunshine yellow
  yellowLight: '#FFF566', // Soft light yellow
  yellowDark: '#C7B800',  // Dark yellow
  pink: '#FF007F',        // Hot neon pink
  pinkLight: '#FF4D9E',   // Light hot pink
  pinkDark: '#C70063',    // Shadow pink
  white: '#FFFFFF',
  cream: '#FFFBE6',
  sand: '#F2E8C9',
  ocean: '#0C7C7B',       // Teal ocean blue
  oceanLight: '#18A09E',
  black: '#060F08',
  terracotta: '#D6552B',  // Goa villa roof tiles
};

export const ROLE_COLORS: Record<RoleType, { bg: string; text: string; border: string }> = {
  Product: { bg: '#FFEE00', text: '#060F08', border: '#FF007F' },
  'Full Stack': { bg: '#FF007F', text: '#FFFFFF', border: '#FFEE00' },
  Frontend: { bg: '#0C7C7B', text: '#FFFFFF', border: '#FFEE00' },
  Backend: { bg: '#9B51E0', text: '#FFFFFF', border: '#FF007F' },
  Design: { bg: '#066436', text: '#FFFFFF', border: '#FFEE00' },
  DevRel: { bg: '#2F80ED', text: '#FFFFFF', border: '#FFEE00' },
  'AI / ML': { bg: '#D6552B', text: '#FFFFFF', border: '#FFEE00' },
  'Smart Contracts': { bg: '#E2B93B', text: '#060F08', border: '#FF007F' },
  Founder: { bg: '#FFEE00', text: '#060F08', border: '#FF007F' },
};

export const THEMES: Record<ThemePreset, { primary: string; secondary: string; accent: string; bg: string }> = {
  'goa-sunset': { primary: '#066436', secondary: '#FF007F', accent: '#FFEE00', bg: '#044A27' },
  'palm-emerald': { primary: '#044A27', secondary: '#066436', accent: '#34D399', bg: '#022C22' },
  'ocean-teal': { primary: '#0C7C7B', secondary: '#18A09E', accent: '#FFEE00', bg: '#042F2C' },
  'neon-cyber': { primary: '#312E81', secondary: '#FF007F', accent: '#FFEE00', bg: '#0F172A' },
};
