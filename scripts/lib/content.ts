import type { Status } from './svg.ts';

/**
 * Every word the sheet prints, in one place.
 *
 * Only claims Ayoub approved for public use belong here. The single figure
 * is "10+ products shipped". Where a line states a fact about a venture, its
 * source is noted beside it. Private work is never listed here.
 */

export const NAME = ['Ayoub', 'Chalabi'] as const;
export const PLACE = 'LUTON, UK';
export const THESIS =
  'Founder and CTO. I build what I start: AI products and digital twins of real machines.';
export const FIGURE = '10+';
export const FIGURE_CAPTION = 'products shipped';

export const ASK = ['Talk to me about', "what's next"] as const;
export const ACTION = 'Book a call';
export const BOOKING_URL = 'https://cal.com/iayvob';
export const BOOKING_LABEL = 'cal.com/iayvob';

export type VentureSlug = 'learnrithm' | 'mvpy';

export interface Venture {
  slug: VentureSlug;
  name: string;
  role: string;
  status: Status;
  /** The table entry on the first screen. It wraps to two lines. */
  short: string;
  /** The fuller account beside the exhibit. */
  long: string;
  linkLabel: string;
  url: string;
}

export const VENTURES: Venture[] = [
  {
    slug: 'learnrithm',
    name: 'Learnrithm AI',
    role: 'CO-FOUNDER',
    status: 'live',
    short: 'An AI tutor and study helper for students, on web and mobile',
    long: 'An AI tutor and study helper for students. I co-founded it and work on the product across web, mobile and the backend.',
    linkLabel: 'learnrithm.com',
    url: 'https://learnrithm.com',
  },
  {
    // Source: iamamdfile.com ("fixed-price engagements with a written scope,
    // milestones and full code and IP handover").
    slug: 'mvpy',
    name: 'MVPY',
    role: 'FOUNDER',
    status: 'live',
    short: 'MVP builds for early founders, at a price fixed before work starts',
    long: 'MVP builds for early founders. The scope and the price are fixed before work starts, and the code and IP are handed over at the end.',
    linkLabel: 'iamamdfile.com',
    url: 'https://iamamdfile.com',
  },
];
