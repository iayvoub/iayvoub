/**
 * Ink and paper.
 *
 * The profile is a printed one-pager, so there are no cards: the paper
 * matches GitHub's own page colour and the README itself reads as the sheet.
 * Each image carries both palettes and switches on the viewer's colour
 * scheme, so the README only has to choose between the wide and the narrow
 * drawing. The paper is still painted, so a viewer whose GitHub theme and
 * system theme disagree gets a readable sheet.
 *
 * Blue is spent in three places only: the one figure, the action, and the
 * single moving part of each exhibit.
 */

export type Layout = 'wide' | 'narrow';

const PALETTE = {
  paper: ['#ffffff', '#0d1117'],
  ink: ['#101214', '#f0f3f6'],
  /** Reading text beside a heavier name. */
  soft: ['#434a54', '#b1bac4'],
  /** Column heads. Still passes 4.5:1 on paper. */
  faint: ['#626a75', '#8d96a0'],
  /** Hairlines between table rows. */
  hair: ['#d7dce2', '#2a313b'],
  /** The figure and the moving parts. */
  blue: ['#0b5cff', '#6da0ff'],
} as const;

type Role = keyof typeof PALETTE;

function declarations(index: 0 | 1): string {
  return (Object.keys(PALETTE) as Role[]).map((role) => `--${role}:${PALETTE[role][index]}`).join(';');
}

/** Custom properties for both colour schemes. */
export const PALETTE_CSS = `:root{${declarations(0)}}
@media (prefers-color-scheme:dark){:root{${declarations(1)}}}`;

/** Colour roles, as references the drawing code can put straight into attributes. */
export const INK = {
  paper: 'var(--paper)',
  ink: 'var(--ink)',
  soft: 'var(--soft)',
  faint: 'var(--faint)',
  hair: 'var(--hair)',
  blue: 'var(--blue)',
  /** The action block is the same blue in both schemes, with white on it. */
  action: '#0b5cff',
  onAction: '#ffffff',
} as const;

export const LAYOUTS: Layout[] = ['wide', 'narrow'];

/**
 * View-box width for each layout. GitHub's README column runs from about
 * 650px to 850px on a desktop, so the wide drawing is kept to 960 units:
 * small labels stay above 11px at the narrow end of that range.
 */
export const WIDTH: Record<Layout, number> = { wide: 960, narrow: 600 };

/** Embedded faces first, then the platform's own if the data fonts are refused. */
export const SANS_STACK =
  "'Hanken Grotesk', -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif";
export const MONO_STACK = "'Geist Mono', ui-monospace, 'SF Mono', Menlo, Consolas, monospace";

/** One easing for every entrance: fast out, long settle. */
export const EASE_OUT = 'cubic-bezier(.16,1,.3,1)';
