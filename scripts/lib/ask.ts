import { ACTION, BOOKING_LABEL } from './content.ts';
import { arrow, svgDocument, text } from './svg.ts';
import { INK, WIDTH, type Layout } from './theme.ts';

/**
 * The foot of the sheet: the action, as the only full block of colour on the
 * page. The whole band is the link. Its arrow, the live-status marks and the
 * exhibits are the only things that keep moving.
 */
export function ask(layout: Layout): string {
  const width = WIDTH[layout];
  const wide = layout === 'wide';
  const height = wide ? 164 : 236;
  const white = INK.onAction;
  const body = wide
    ? text(36, 104, ACTION, { size: 64, weight: 800, tracking: -0.03, fill: white }) +
      text(820, 93, BOOKING_LABEL, { size: 24, weight: 500, fill: white, anchor: 'end' }) +
      arrow(852, 84, 70, white, 5, 'go')
    : text(34, 116, ACTION, { size: 78, weight: 800, tracking: -0.03, fill: white }) +
      text(38, 184, BOOKING_LABEL, { size: 28, weight: 500, fill: white }) +
      arrow(486, 174, 76, white, 5, 'go');

  return svgDocument({
    width,
    height,
    ground: INK.action,
    title: ACTION,
    description: `${ACTION} with Ayoub Chalabi at ${BOOKING_LABEL}.`,
    css: `@keyframes go{0%,70%,100%{transform:translateX(0)}82%{transform:translateX(7px)}}
.go{animation:go 3.2s cubic-bezier(.16,1,.3,1) infinite}`,
    body,
  });
}
