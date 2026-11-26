// NationScope hand-in (Node 22, standard library only).
//
// The site is plain static files under app/ — an index.html shell, one
// stylesheet, and four small modules that render its pages from the
// dataset in data.js. Nothing loads over the network, so the site runs
// from any static server with app/ at its root.
//
// This program hands the site in: it copies app/ and screenshots/ from
// beside this file into /output and writes /output/dossier.json, the
// summary the judge reads (the screenshots, the first load's files and
// bytes, and the site's source), using the vendored make.fun library.
// vendor/makefun-frontend.ts is the kit's copy, unchanged: the scorer
// rebuilds the dossier with its own copy and compares the two byte
// for byte.
//
// Run it outside the grader with MAKEFUN_OUTPUT_DIR standing in for
// /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// It runs twice and writes the same bytes both times.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's own caps: at most 4 screenshots, each at most 256 KiB;
// app/ at most 993 files and directories and 16 MiB in all. The text
// cap shapes the dossier's bytes; the other limits refuse an entry the
// scorer would refuse, so they are checked here first.
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
