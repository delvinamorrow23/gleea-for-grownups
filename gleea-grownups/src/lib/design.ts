/**
 * Gleea for Grownups — "Warm Paper / Clay" design tokens.
 *
 * PROPOSED brand system (labelled proposed per the build handoff — no official
 * Gleea brand assets were provided). Cream paper, terracotta/clay accent, warm
 * ink, a literary Spectral serif over Hanken Grotesk. Reads grown-up and calm —
 * "a kind friend who texts you", distinct from the kids' golden-hour look.
 *
 * These values are mirrored as CSS custom properties in globals.css; keep the
 * two in sync. Import from here for inline style objects in components.
 */

export const color = {
  // surfaces
  ink: '#33302A', // primary text + dark surfaces
  cream: '#F6F0E6', // page background (light)
  card: '#FDFAF4', // raised card surface
  paper: '#EDE7DD', // phone screen paper

  // clay accent
  clay: '#C05B3B',
  clayDark: '#A2482D', // hover / pressed
  clayLight: '#E08A63', // on dark backgrounds
  clayTint: '#FBECE4', // faint accent wash
  claySelection: '#EBD3C4',

  // borders
  border: '#E7DECF',
  borderSoft: '#EDE4D6',
  borderStrong: '#D8CAB4',
  inkBorder: '#4A443B', // border on ink surface

  // muted text
  muted: '#736A5E',
  muted2: '#5f574c',
  faint: '#A69A87',
  faint2: '#8f8778',
  faint3: '#9c9384',
  faint4: '#B4A995',
  onInk: '#C9BFB0', // muted text on ink

  // sage (the "other person" / calm confirmations)
  sage: '#77856A',
  sageTint: '#DDE6D2',
  sageTint2: '#DDE3D2',
} as const;

export const font = {
  serif: "'Spectral', Georgia, 'Times New Roman', serif",
  sans: "'Hanken Grotesk', system-ui, -apple-system, sans-serif",
} as const;

export type Color = keyof typeof color;
