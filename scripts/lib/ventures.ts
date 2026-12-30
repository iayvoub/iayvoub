import { VENTURES, type Venture, type VentureSlug } from './content.ts';
import {
  arrow,
  LABEL_TRACKING,
  measure,
  n,
  paragraph,
  PING_CSS,
  STATUS_WORD,
  statusMark,
  svgDocument,
  text,
  wrapBalanced,
} from './svg.ts';
import { INK, WIDTH, type Layout } from './theme.ts';

/**
 * One ruled row per venture: its name and standing, what it is, where to
 * find it, and an exhibit. Each exhibit is an ink line drawing of how the
 * thing works, with exactly one moving part in blue.
 *
 * Exhibits are drawn in a 420 x 180 box and scaled to fit the layout.
 */

const BOX = { width: 420, height: 180 };

interface Exhibit {
  body: string;
  css: string;
}

/** A question on the left, the worked answer appearing step by step. */
function learnrithmExhibit(): Exhibit {
  const steps = ['3x = 21 \u2212 6', '3x = 15', 'x = 5'];
  const parts: string[] = [
    `<rect class="ink" x="1" y="22" width="176" height="136"/>`,
    text(89, 98, '3x + 6 = 21', { size: 24, weight: 600, anchor: 'middle' }),
    `<path class="ink" d="M177 90h34m-9 -9l9 9l-9 9"/>`,
  ];
  steps.forEach((step, index) => {
    const y = 56 + index * 44;
    parts.push(
      `<g class="step s${index + 1}">${text(236, y, step, { size: 23, weight: index === 2 ? 700 : 500 })}</g>`,
    );
    if (index < 2) parts.push(`<path d="M236 ${y + 16}H419" stroke="${INK.hair}" stroke-width="1"/>`);
  });
  parts.push(
    `<path class="blue tick" d="M318 136l10 10l20 -24" pathLength="100" stroke-dasharray="100" stroke-dashoffset="0" stroke-width="4"/>`,
  );
  return {
    body: parts.join(''),
    css: `@keyframes s1{0%,34%{opacity:1}38%,44%{opacity:0}48%,100%{opacity:1}}
@keyframes s2{0%,34%{opacity:1}38%,58%{opacity:0}62%,100%{opacity:1}}
@keyframes s3{0%,34%{opacity:1}38%,72%{opacity:0}76%,100%{opacity:1}}
@keyframes tick{0%,34%{stroke-dashoffset:0}38%,80%{stroke-dashoffset:100}88%,100%{stroke-dashoffset:0}}
.s1{animation:s1 8s ease-out infinite}.s2{animation:s2 8s ease-out infinite}.s3{animation:s3 8s ease-out infinite}
.tick{animation:tick 8s cubic-bezier(.16,1,.3,1) infinite}`,
  };
}

/** One fixed price bracketing the whole job, a marker moving scope to handover. */
function mvpyExhibit(): Exhibit {
  const label = 'one fixed price';
  const labelWidth = measure(label, 17, { weight: 600 }) + 28;
  const stops = [
    { x: 10, name: 'Scope', anchor: 'start' as const, at: 2 },
    { x: 210, name: 'Build', anchor: 'middle' as const, at: 210 },
    { x: 410, name: 'Handover', anchor: 'end' as const, at: 418 },
  ];
  const parts: string[] = [
    `<path class="ink" d="M10 52V34H410V52"/>`,
    `<rect x="${n(210 - labelWidth / 2)}" y="20" width="${n(labelWidth)}" height="28" fill="${INK.paper}"/>`,
    text(210, 40, label, { size: 17, weight: 600, anchor: 'middle', fit: true }),
    `<path class="ink" d="M10 108H410"/>`,
  ];
  for (const stop of stops) {
    parts.push(`<path class="ink" d="M${stop.x} 96V120"/>`);
    parts.push(text(stop.at, 152, stop.name, { size: 18, weight: 500, anchor: stop.anchor }));
  }
  parts.push(
    `<g transform="translate(10 108)"><circle class="mark" cx="200" r="9" fill="${INK.blue}" stroke="${INK.paper}" stroke-width="3"/></g>`,
  );
  return {
    body: parts.join(''),
    css: `@keyframes mark{0%,8%{transform:translateX(-200px)}36%,56%{transform:translateX(0)}84%,96%{transform:translateX(200px)}100%{transform:translateX(-200px)}}
.mark{animation:mark 7s cubic-bezier(.65,0,.35,1) infinite}`,
  };
}

const EXHIBITS: Record<VentureSlug, () => Exhibit> = {
  learnrithm: learnrithmExhibit,
  mvpy: mvpyExhibit,
};

function standing(venture: Venture, x: number, baseline: number, size: number): string {
  const scale = size / 15;
  const line = `${STATUS_WORD[venture.status]} \u00b7 ${venture.role}`;
  return (
    statusMark(venture.status, x + 7 * scale, baseline - size * 0.35, scale) +
    text(x + 22 * scale, baseline, line, { size, mono: true, weight: 500, tracking: LABEL_TRACKING })
  );
}

/** Where to find it: an underlined label and a still arrow. */
function link(venture: Venture, x: number, baseline: number, size: number): string {
  const face = { size, weight: 700 as const };
  const width = measure(venture.linkLabel, size, face);
  return (
    text(x, baseline, venture.linkLabel, { ...face, fit: true }) +
    `<path d="M${n(x)} ${n(baseline + size * 0.3)}h${n(width)}" stroke="${INK.ink}" stroke-width="${n(size / 13)}"/>` +
    arrow(x + width + 12, baseline - size * 0.32, size * 0.85, INK.ink, size / 10)
  );
}

export function ventureRow(layout: Layout, venture: Venture): string {
  const width = WIDTH[layout];
  const exhibit = EXHIBITS[venture.slug]();
  const parts: string[] = [`<rect width="${width}" height="2" fill="${INK.ink}"/>`];
  let height: number;

  if (layout === 'wide') {
    // Name, standing and the account stacked on the left; the exhibit on the right.
    parts.push(text(-2, 80, venture.name, { size: 44, weight: 800, tracking: -0.025 }));
    parts.push(standing(venture, 0, 116, 16.5));
    const lines = wrapBalanced(venture.long, 22, 420);
    parts.push(paragraph(0, 168, lines, 33, { size: 22, fill: INK.soft }));
    const linkBaseline = 168 + lines.length * 33 + 14;
    parts.push(link(venture, 0, linkBaseline, 21));
    // The exhibit shares its left edge with the table on the first screen.
    const scale = (width - 480) / BOX.width;
    height = Math.max(linkBaseline + 42, BOX.height * scale + 96);
    parts.push(
      `<g transform="translate(480 ${n((height - BOX.height * scale) / 2 + 4)}) scale(${n(scale)})">${exhibit.body}</g>`,
    );
  } else {
    parts.push(text(-2, 84, venture.name, { size: 50, weight: 800, tracking: -0.025 }));
    parts.push(standing(venture, 0, 128, 19));
    const lines = wrapBalanced(venture.long, 26, 596);
    parts.push(paragraph(0, 188, lines, 39, { size: 26, fill: INK.soft }));
    const drawingTop = 188 + (lines.length - 1) * 39 + 44;
    const scale = width / BOX.width;
    parts.push(`<g transform="translate(0 ${n(drawingTop)}) scale(${n(scale)})">${exhibit.body}</g>`);
    const linkBaseline = drawingTop + BOX.height * scale + 54;
    parts.push(link(venture, 0, linkBaseline, 26));
    height = linkBaseline + 44;
  }

  return svgDocument({
    width,
    height,
    title: `${venture.name}: ${STATUS_WORD[venture.status].toLowerCase()}`,
    description: `${venture.long} ${venture.linkLabel}.`,
    css: `${exhibit.css}\n${PING_CSS}`,
    body: parts.join('\n'),
  });
}
