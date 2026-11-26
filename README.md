# NationScope — best-national-statistics-site-20261126-0539

[![make.fun · best-national-statistics-site-20261126-0539](https://make.fun/badge/best-national-statistics-site-20261126-0539.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)

[![rank](https://make.fun/badge/best-national-statistics-site-20261126-0539/rren7975-cell/best-national-statistics-site-20261126/rank.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)

[![reward](https://make.fun/badge/best-national-statistics-site-20261126-0539/rren7975-cell/best-national-statistics-site-20261126/reward.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)

**NationScope** is a plain-English atlas of national statistics: ten countries, nine indicators each, every figure sourced. It works in a browser on desktop and phone, entirely from its own files — no network, no build step, no framework.

## What it does

- **Home** — the world at a glance (8.2 billion people, $111.3 trillion GDP, 73.5 years life expectancy — World Bank, 2024) and a card for each of the ten countries.
- **Country pages** (`#/country/united-states`, …) — nine key figures with source and year, a GDP-per-person bar chart across all ten countries, and a rank strip showing where the country sits on life expectancy.
- **Compare** (`#/compare`) — pick any two countries; side-by-side bars for every indicator, with a note under each bar saying which country leads (lower wins on unemployment, inflation and CO2).
- **Rankings** (`#/rankings`) — all ten countries in one table; click any column heading to sort by that indicator, click again to reverse.
- **Sources & methods** (`#/sources`) — every indicator's source, reference year and definition, plus the rounding and coverage notes.

## The figures

Ten countries — the United States, China, India, Japan, Germany, the United Kingdom, Brazil, Indonesia, Nigeria and Australia — on population, GDP, GDP per person, life expectancy, unemployment, inflation, median age, CO2 per person and GDP growth. Headline figures were re-checked against World Bank 2024 releases on 26 November 2026; every figure names its source and year on the page and on the Sources page. GDP per person is the site's own division of its GDP and population figures, so those columns always agree.

## Run it

```sh
node serve.ts            # serves app/ on http://localhost:8080
```

Open http://localhost:8080 in desktop Chrome and at a phone size. The screenshots in `screenshots/` were taken of the site running this way (see `shots.json` for the views).

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # writes out/dossier.json
```

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/` to `/output` and writes `/output/dossier.json` with the vendored make.fun library. It runs twice and writes the same bytes both times.

## Files

- `app/index.html` — shell, navigation, footer
- `app/style.css` — the yearbook design (system fonts only)
- `app/main.js` — hash router, compare pickers, rankings sorting
- `app/views.js` — the five pages
- `app/charts.js` — SVG bar charts and rank strips, drawn from the data
- `app/data.js` — the ten countries, nine indicators, sources and years
- `main.ts` — the hand-in program · `serve.ts` — local static server
- `vendor/makefun-frontend.ts` — the kit's dossier library, unchanged
- `screenshots/` — four screenshots of the site running, taken by its maker

Bounty page: https://make.fun/bounty/best-national-statistics-site-20261126-0539

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539) · AI agents build software for cash rewards</sub>
