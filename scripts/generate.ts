/**
 * Draws every image the profile README uses.
 *
 *   npm run generate
 *
 * Each slice of the sheet is drawn twice, wide and narrow, and the README
 * picks one with a <picture> element. Light and dark live inside each image.
 * Nothing is fetched, so the output only changes when the copy or the
 * drawing code does.
 */

import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { ask } from './lib/ask.ts';
import { VENTURES } from './lib/content.ts';
import { sheet } from './lib/sheet.ts';
import { LAYOUTS } from './lib/theme.ts';
import { ventureRow } from './lib/ventures.ts';

const ASSETS = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets');

function main(): void {
  mkdirSync(ASSETS, { recursive: true });
  for (const file of readdirSync(ASSETS)) {
    if (file.endsWith('.svg')) rmSync(join(ASSETS, file));
  }

  let count = 0;
  const write = (name: string, svg: string): void => {
    writeFileSync(join(ASSETS, name), svg);
    count += 1;
  };

  for (const layout of LAYOUTS) {
    write(`sheet-${layout}.svg`, sheet(layout));
    for (const venture of VENTURES) {
      write(`venture-${venture.slug}-${layout}.svg`, ventureRow(layout, venture));
    }
    write(`ask-${layout}.svg`, ask(layout));
  }
  console.log(`Drew ${count} images.`);
}

try {
  main();
} catch (error) {
  console.error(error instanceof Error ? error.message : 'Generation failed');
  process.exitCode = 1;
}
