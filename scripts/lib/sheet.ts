import {
  ACTION,
  ASK,
  BOOKING_LABEL,
  FIGURE,
  FIGURE_CAPTION,
  NAME,
  PLACE,
  THESIS,
  VENTURES,
} from './content.ts';
import {
  arrow,
  CAP_HEIGHT,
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
import { EASE_OUT, INK, WIDTH, type Layout } from './theme.ts';

/**
 * The first screen: the one page an investor reads before a meeting.
 *
 * Wide, it is two columns under one masthead rule: who he is and the single
 * figure on the left, the ventures and the ask on the right. Narrow, the same
 * parts stack in reading order with type sized for a phone.
 *
 * The sheet sets itself once on load: the rules draw, the lines settle into
 * place and the figure rolls a full turn back to 10+. Every word is on the
 * page from the first frame; after the entrance only the live marks move.
 */

interface Geometry {
  label: number;
  mastBaseline: number;
  ruleY: number;
  ruleH: number;
  nameSize: number;
  nameBaselines: [number, number];
  thesisSize: number;
  thesisLeading: number;
  thesisY: number;
  thesisWidth: number;
  figureSize: number;
  /** Narrow only: space between the thesis and the top of the figure. */
  figureGap: number;
  captionSize: number;
  tableX: number;
  tableWidth: number;
  /** Baseline of the column heads. Narrow layouts place it after the figure. */
  headBaseline: number | null;
  rowPitch: number;
  rowName: number;
  rowNameSize: number;
  rowRole: number;
  rowDesc: number;
  rowDescSize: number;
  rowDescLeading: number;
  askHeight: number;
  askTextSize: number;
  askLeading: number;
  blockWidth: number;
  blockHeight: number;
  actionSize: number;
}

const GEOMETRY: Record<Layout, Geometry> = {
  wide: {
    label: 16.5,
    mastBaseline: 26,
    ruleY: 42,
    ruleH: 4,
    nameSize: 112,
    nameBaselines: [164, 276],
    thesisSize: 25,
    thesisLeading: 37,
    thesisY: 334,
    thesisWidth: 400,
    figureSize: 164,
    figureGap: 0,
    captionSize: 22,
    tableX: 480,
    tableWidth: 480,
    headBaseline: 100,
    rowPitch: 192,
    rowName: 50,
    rowNameSize: 30,
    rowRole: 82,
    rowDesc: 122,
    rowDescSize: 20.5,
    rowDescLeading: 29,
    askHeight: 100,
    askTextSize: 24,
    askLeading: 31,
    blockWidth: 200,
    blockHeight: 68,
    actionSize: 21,
  },
  narrow: {
    label: 19,
    mastBaseline: 28,
    ruleY: 46,
    ruleH: 5,
    nameSize: 140,
    nameBaselines: [204, 340],
    thesisSize: 30,
    thesisLeading: 44,
    thesisY: 412,
    thesisWidth: 592,
    figureSize: 190,
    figureGap: 56,
    captionSize: 28,
    tableX: 0,
    tableWidth: 600,
    headBaseline: null,
    rowPitch: 198,
    rowName: 52,
    rowNameSize: 34,
    rowRole: 88,
    rowDesc: 130,
    rowDescSize: 24,
    rowDescLeading: 34,
    askHeight: 132,
    askTextSize: 31,
    askLeading: 40,
    blockWidth: 250,
    blockHeight: 86,
    actionSize: 26,
  },
};

export function sheet(layout: Layout): string {
  const g = GEOMETRY[layout];
  const width = WIDTH[layout];
  const wide = layout === 'wide';
  const parts: string[] = [];
  const label = { size: g.label, mono: true, weight: 500 as const, tracking: LABEL_TRACKING };

  // Masthead: where to book and where he is, over the one heavy rule.
  parts.push(text(0, g.mastBaseline, BOOKING_LABEL.toUpperCase(), label));
  parts.push(text(width, g.mastBaseline, PLACE, { ...label, anchor: 'end' }));
  parts.push(`<rect class="draw" y="${g.ruleY}" width="${width}" height="${g.ruleH}" fill="${INK.ink}"/>`);

  // Name.
  NAME.forEach((line, index) => {
    parts.push(
      text(-3, g.nameBaselines[index] ?? 0, line, {
        size: g.nameSize,
        weight: 800,
        tracking: -0.035,
        cls: 'rise',
        delay: index * 0.07,
      }),
    );
  });

  // Thesis.
  const thesisLines = wrapBalanced(THESIS, g.thesisSize, g.thesisWidth);
  parts.push(
    paragraph(0, g.thesisY, thesisLines, g.thesisLeading, {
      size: g.thesisSize,
      fill: INK.soft,
      cls: 'rise',
      delay: 0.16,
    }),
  );
  const thesisBottom = g.thesisY + (thesisLines.length - 1) * g.thesisLeading;

  // Ventures table. Wide: beside the name. Narrow: after the figure.
  const figureCap = g.figureSize * CAP_HEIGHT;
  const narrowFigureBaseline = thesisBottom + g.figureGap + figureCap;
  const narrowCaption = narrowFigureBaseline + g.captionSize + 18;
  const headBaseline = g.headBaseline ?? narrowCaption + 84;
  const tableTop = headBaseline + 14;
  const tableRight = g.tableX + g.tableWidth;
  const faint = { ...label, fill: INK.faint };
  parts.push(text(g.tableX, headBaseline, 'VENTURE', faint));
  parts.push(text(tableRight, headBaseline, 'STATUS', { ...faint, anchor: 'end' }));
  parts.push(
    `<g transform="translate(${g.tableX} ${tableTop})"><rect class="draw" width="${g.tableWidth}" height="2" fill="${INK.ink}" style="animation-delay:.1s"/></g>`,
  );

  VENTURES.forEach((venture, index) => {
    const top = tableTop + index * g.rowPitch;
    const delay = 0.18 + index * 0.07;
    const word = STATUS_WORD[venture.status];
    const wordWidth = measure(word, g.label, label);
    const markScale = g.label / 15;
    const statusBaseline = top + g.rowName - 2;
    const row = [
      text(g.tableX, top + g.rowName, venture.name, { size: g.rowNameSize, weight: 700, tracking: -0.01 }),
      text(tableRight, statusBaseline, word, { ...label, anchor: 'end', fit: true }),
      statusMark(venture.status, tableRight - wordWidth - 15 * markScale, statusBaseline - g.label * 0.35, markScale),
      text(g.tableX, top + g.rowRole, venture.role, faint),
      paragraph(g.tableX, top + g.rowDesc, wrapBalanced(venture.short, g.rowDescSize, g.tableWidth - 8), g.rowDescLeading, {
        size: g.rowDescSize,
        fill: INK.soft,
      }),
    ].join('');
    parts.push(`<g class="rise" style="animation-delay:${n(delay)}s">${row}</g>`);
    parts.push(
      `<g transform="translate(${g.tableX} ${top + g.rowPitch})"><rect class="draw" width="${g.tableWidth}" height="1" fill="${INK.hair}" style="animation-delay:${n(delay)}s"/></g>`,
    );
  });
  const tableBottom = tableTop + VENTURES.length * g.rowPitch;

  // The ask: a ruled box that ends in the one solid block of colour.
  const askTop = tableBottom + (wide ? 26 : 44);
  const askBottom = askTop + g.askHeight;
  const inset = (g.askHeight - g.blockHeight) / 2;
  const blockX = tableRight - inset - g.blockWidth;
  const blockY = askTop + inset;
  const askFirst = askTop + g.askHeight / 2 - g.askLeading / 2 + g.askTextSize * 0.34;
  const actionFace = { size: g.actionSize, weight: 700 as const };
  const actionWidth = measure(ACTION, g.actionSize, actionFace);
  const arrowSize = g.actionSize * 0.9;
  const actionX = blockX + (g.blockWidth - actionWidth - 14 - arrowSize) / 2;
  parts.push(
    `<g class="rise" style="animation-delay:.5s">` +
      `<rect x="${n(g.tableX + 1)}" y="${n(askTop + 1)}" width="${n(g.tableWidth - 2)}" height="${n(g.askHeight - 2)}" fill="none" stroke="${INK.ink}" stroke-width="2"/>` +
      paragraph(g.tableX + 24, askFirst, [...ASK], g.askLeading, { size: g.askTextSize, weight: 700, tracking: -0.015 }) +
      `<rect x="${n(blockX)}" y="${n(blockY)}" width="${g.blockWidth}" height="${g.blockHeight}" fill="${INK.action}"/>` +
      text(actionX, blockY + g.blockHeight / 2 + g.actionSize * 0.35, ACTION, { ...actionFace, fill: INK.onAction, fit: true }) +
      arrow(actionX + actionWidth + 14, blockY + g.blockHeight / 2, arrowSize, INK.onAction, 2.4) +
      `</g>`,
  );

  // The one figure. Wide: it sits on the same foot as the ask box.
  const captionBaseline = wide ? askBottom - 6 : narrowCaption;
  const figureBaseline = wide ? captionBaseline - g.captionSize - 18 : narrowFigureBaseline;
  const pitch = g.figureSize;
  const strip = [FIGURE, '9', '8', '7', '6', '5', '4', '3', '2', '1', FIGURE]
    .map((value, index) =>
      text(-2, figureBaseline + index * pitch, value, {
        size: g.figureSize,
        weight: 800,
        tracking: -0.04,
        fill: INK.blue,
      }),
    )
    .join('');
  parts.push(`<g clip-path="url(#figure)"><g class="roll">${strip}</g></g>`);
  parts.push(text(0, captionBaseline, FIGURE_CAPTION, { size: g.captionSize, weight: 500, fill: INK.soft }));
  const clip = `<clipPath id="figure"><rect x="-10" y="${n(figureBaseline - figureCap - g.figureSize * 0.1)}" width="${wide ? g.tableX - 10 : width + 10}" height="${n(figureCap + g.figureSize * 0.2)}"/></clipPath>`;

  const height = askBottom + 12;

  // No keyframe hides content: every word is there in the first frame, and only the rules are still drawing.
  const css = `@keyframes draw{from{transform:scaleX(.04)}}
@keyframes rise{from{transform:translateY(14px)}}
@keyframes roll{from{transform:translateY(${n(-10 * pitch)}px)}}
.draw{animation:draw .9s ${EASE_OUT} both}
.rise{animation:rise .8s ${EASE_OUT} both}
.roll{animation:roll 1.9s ${EASE_OUT} .2s both}
${PING_CSS}`;

  const ventureList = VENTURES.map(
    (venture) => `${venture.name} (${STATUS_WORD[venture.status].toLowerCase()}): ${venture.short}`,
  ).join('. ');

  return svgDocument({
    width,
    height,
    title: `${NAME.join(' ')}, founder`,
    description: `${THESIS} ${FIGURE} ${FIGURE_CAPTION}. Ventures: ${ventureList}. ${ASK.join(' ')}: ${ACTION.toLowerCase()} at ${BOOKING_LABEL}.`,
    css,
    defs: clip,
    body: parts.join('\n'),
  });
}
