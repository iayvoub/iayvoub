import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { INK, MONO_STACK, PALETTE_CSS, SANS_STACK } from './theme.ts';

const FONT_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'fonts');

/**
 * Two faces: Hanken Grotesk for everything read, Geist Mono for data labels. Both are under the SIL Open Font License (see
 * scripts/fonts/OFL-*.txt), cut down to basic Latin and kept variable.
 *
 * GitHub blocks external fonts inside README images, but a font embedded as
 * data loads. If a browser refuses it, the platform faces take over, and the
 * measured runs carry a textLength so marks and underlines stay registered.
 */
const SANS_DATA = readFileSync(join(FONT_DIR, 'hanken-grotesk-latin.woff')).toString('base64');
const MONO_DATA = readFileSync(join(FONT_DIR, 'geist-mono-latin.woff')).toString('base64');

interface Metrics {
  capHeight: number;
  sans: Record<string, Record<string, number>>;
  mono: Record<string, Record<string, number>>;
}

/** Advance widths per em, read from the fonts, so layout is measured and not guessed. */
const METRICS = JSON.parse(readFileSync(join(FONT_DIR, 'metrics.json'), 'utf8')) as Metrics;

export type Weight = 400 | 500 | 600 | 700 | 800;

/** Height of a capital letter as a share of the font size. */
export const CAP_HEIGHT = METRICS.capHeight;

/** Tracking for the small mono capitals. */
export const LABEL_TRACKING = 0.06;

/** Escape text for use inside SVG text nodes and attribute values. */
export function esc(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** Round to two decimals so the files stay small and diff cleanly. */
export function n(value: number): string {
  return String(Math.round(value * 100) / 100);
}

interface Face {
  weight?: Weight;
  /** Letter spacing in em. */
  tracking?: number;
  mono?: boolean;
}

/** Width of a run of text in the embedded face. */
export function measure(content: string, size: number, face: Face = {}): number {
  const family = face.mono ? METRICS.mono : METRICS.sans;
  const weight = face.mono ? Math.min(600, Math.max(500, face.weight ?? 500)) : (face.weight ?? 400);
  const widths = family[String(weight)] ?? {};
  const tracking = face.tracking ?? 0;
  let em = 0;
  for (const char of content) em += (widths[char] ?? 0.6) + tracking;
  return (em - tracking) * size;
}

/** Greedy word wrap against a measured width. */
export function wrap(content: string, size: number, maxWidth: number, face: Face = {}): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of content.split(' ')) {
    const candidate = line ? `${line} ${word}` : word;
    if (line && measure(candidate, size, face) > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/**
 * Wraps to the fewest lines that fit, then narrows the measure until the
 * lines are as even as they can be, so a paragraph never ends on one word.
 */
export function wrapBalanced(
  content: string,
  size: number,
  maxWidth: number,
  face: Face = {},
): string[] {
  const target = wrap(content, size, maxWidth, face).length;
  let best = maxWidth;
  for (let width = maxWidth; width > maxWidth * 0.5; width -= 4) {
    if (wrap(content, size, width, face).length !== target) break;
    best = width;
  }
  return wrap(content, size, best, face);
}

interface TextOptions extends Face {
  size: number;
  fill?: string;
  anchor?: 'start' | 'middle' | 'end';
  cls?: string;
  /** Animation delay in seconds, for the staged entrance. */
  delay?: number;
  /**
   * Pin the run to its measured width. Use it wherever something else is
   * placed from that width (a mark, an underline, an arrow), so a fallback
   * face cannot push them apart.
   */
  fit?: boolean;
}

export function text(x: number, y: number, content: string, options: TextOptions): string {
  const weight = options.weight ?? (options.mono ? 500 : 400);
  const attrs = [`x="${n(x)}"`, `y="${n(y)}"`, `font-size="${n(options.size)}"`, `font-weight="${weight}"`];
  if (options.fill) attrs.push(`fill="${options.fill}"`);
  if (options.anchor && options.anchor !== 'start') attrs.push(`text-anchor="${options.anchor}"`);
  if (options.tracking) attrs.push(`letter-spacing="${n(options.tracking)}em"`);
  if (options.fit) {
    attrs.push(`textLength="${n(measure(content, options.size, options))}"`, 'lengthAdjust="spacing"');
  }
  const classes = [options.mono ? 'm' : '', options.cls ?? ''].filter(Boolean).join(' ');
  if (classes) attrs.push(`class="${classes}"`);
  if (options.delay !== undefined) attrs.push(`style="animation-delay:${n(options.delay)}s"`);
  return `<text ${attrs.join(' ')}>${esc(content)}</text>`;
}

/** Several lines of running text on a fixed leading. */
export function paragraph(
  x: number,
  y: number,
  lines: string[],
  leading: number,
  options: TextOptions,
): string {
  return lines.map((line, index) => text(x, y + index * leading, line, options)).join('\n');
}

interface DocumentOptions {
  width: number;
  height: number;
  title: string;
  description: string;
  /** Painted behind everything. Defaults to the paper colour. */
  ground?: string;
  css?: string;
  defs?: string;
  body: string;
}

/**
 * Wraps a slice of the sheet: accessible title, both colour schemes, the
 * embedded faces and a reduced-motion rule.
 *
 * GitHub serves README images through an <img> tag, which means no scripts
 * and nothing loaded from outside the file. Every animation starts from and
 * returns to a complete, readable frame, so a paused or frozen image never
 * shows a half-built sheet.
 */
export function svgDocument(options: DocumentOptions): string {
  const { width, height, title, description, body } = options;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${n(height)}" width="${width}" height="${n(height)}" role="img" aria-labelledby="t d">
<title id="t">${esc(title)}</title>
<desc id="d">${esc(description)}</desc>
<style>
@font-face{font-family:'Hanken Grotesk';font-weight:400 800;src:url(data:font/woff;base64,${SANS_DATA}) format('woff')}
@font-face{font-family:'Geist Mono';font-weight:500 600;src:url(data:font/woff;base64,${MONO_DATA}) format('woff')}
${PALETTE_CSS}
text{font-family:${SANS_STACK};font-kerning:normal}
.m{font-family:${MONO_STACK}}
.ink{stroke:${INK.ink};stroke-width:2;fill:none;stroke-linecap:round;stroke-linejoin:round}
.blue{stroke:${INK.blue};stroke-width:3;fill:none;stroke-linecap:round;stroke-linejoin:round}
${options.css ?? ''}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
${options.defs ? `<defs>${options.defs}</defs>` : ''}
<rect width="${width}" height="${n(height)}" fill="${options.ground ?? INK.paper}"/>
<g fill="${INK.ink}">
${body}
</g>
</svg>
`;
}

/** Where a venture stands. Each has its own drawn mark, so it never relies on colour. */
export type Status = 'live' | 'building' | 'shipped';

export const STATUS_WORD: Record<Status, string> = {
  live: 'LIVE',
  building: 'BUILDING',
  shipped: 'SHIPPED',
};

/** The mark is drawn about 11 units across, centred on (x, y), then scaled with the text beside it. */
export function statusMark(status: Status, x: number, y: number, scale = 1): string {
  const open = `<g transform="translate(${n(x)} ${n(y)}) scale(${n(scale)})">`;
  if (status === 'live') {
    return `${open}<circle class="ping" r="5" fill="none" stroke="${INK.ink}" stroke-width="1.5" opacity="0"/><circle r="5" fill="${INK.ink}"/></g>`;
  }
  if (status === 'building') {
    return `${open}<circle r="5.25" fill="none" stroke="${INK.ink}" stroke-width="1.5"/><path d="M0 -5.25A5.25 5.25 0 0 1 0 5.25Z" fill="${INK.ink}"/></g>`;
  }
  return `${open}<path d="M-5.5 0.5L-1.5 4.5L6 -4.5" fill="none" stroke="${INK.ink}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g>`;
}

export const PING_CSS = `@keyframes ping{0%{transform:scale(1);opacity:.7}70%,100%{transform:scale(2.8);opacity:0}}
.ping{animation:ping 2.6s cubic-bezier(.2,.6,.3,1) infinite}`;

/** Right-pointing arrow with the same round stroke as the drawings. */
export function arrow(x: number, y: number, size: number, stroke: string, weight = 2, cls = ''): string {
  const head = size * 0.36;
  return `<path${cls ? ` class="${cls}"` : ''} d="M${n(x)} ${n(y)}h${n(size)}m${n(-head)} ${n(-head)}l${n(head)} ${n(head)}l${n(-head)} ${n(head)}" fill="none" stroke="${stroke}" stroke-width="${n(weight)}" stroke-linecap="round" stroke-linejoin="round"/>`;
}
