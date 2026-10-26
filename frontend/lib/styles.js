export const colors = {
  // Brand: blue
  primary: '#2563EB',
  primaryDark: '#1D4ED8',
  primaryLight: '#EFF6FF',

  // Accent: orange (CTAs, deals, sale)
  accent: '#F97316',
  accentDark: '#EA580C', // use for filled buttons with white text
  accentLight: '#FFF7ED',

  // Neutrals
  dark: '#111111',
  navy: '#0F172A',
  muted: '#6B7280',
  border: '#E5E7EB',
  surface: '#F9FAFB',
  white: '#FFFFFF',

  // Status
  green: '#22C55E',
  red: '#EF4444',
  yellow: '#FBBF24',
}

export const gradients = {
  hero: 'linear-gradient(145deg, #1D4ED8 0%, #3B82F6 60%, #60A5FA 100%)',
  dark: 'linear-gradient(135deg, #0F172A 0%, #1E3A8A 100%)',
  brandButton: 'linear-gradient(135deg, #2563EB, #3B82F6)',
  accentButton: 'linear-gradient(135deg, #EA580C, #F97316)',
}

export const radius = {
  sm: '8px',
  md: '10px',
  lg: '14px',
  xl: '16px',
  xxl: '20px',
  full: '99px',
}

export const font = {
  family: 'Inter, sans-serif',
  xs: '11px',
  sm: '12px',
  base: '14px',
  md: '15px',
  lg: '18px',
  xl: '22px',
  xxl: '28px',
}

export const shadow = {
  card: '0 1px 3px rgba(0,0,0,0.06)',
  hover: '0 8px 24px rgba(37,99,235,0.12)',
}

export const transition = {
  fast: 'all 0.15s ease',
  base: 'all 0.2s ease',
  slow: 'all 0.3s ease',
}

// CSS variables generated from the palette above, so colours live in ONE place.
// Inject once in any <style> tag: ${cssVars}
export const cssVars = `
:root {
  --hs-primary: ${colors.primary};
  --hs-primary-dark: ${colors.primaryDark};
  --hs-primary-light: ${colors.primaryLight};
  --hs-accent: ${colors.accent};
  --hs-accent-dark: ${colors.accentDark};
  --hs-accent-light: ${colors.accentLight};
  --hs-navy: ${colors.navy};
  --hs-border: ${colors.border};
  --hs-hero: ${gradients.hero};
  --hs-dark: ${gradients.dark};
  --hs-brand-btn: ${gradients.brandButton};
  --hs-accent-btn: ${gradients.accentButton};
}
`