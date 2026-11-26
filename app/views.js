// NationScope views: every page of the site as a function of the data.
// Pages are reached by hash routes, so each one is a link:
//   #/                     home — the world at a glance, ten countries
//   #/country/<slug>       one country's full profile
//   #/compare              two countries side by side
//   #/rankings             all ten countries, sortable by any indicator
//   #/sources              where every figure comes from
// Nothing is a placeholder: every figure shown is a real, sourced value
// from data.js, and every control on a page works.

import { COUNTRIES, INDICATORS, WORLD, countryBySlug, indicatorByKey, sortedBy } from './data.js';
import { barChart, rankStrip } from './charts.js';

function fmt(indicator, value) {
  return indicator.format(value);
}

function sourceLine(indicator) {
  return `${indicator.source}, ${indicator.year}`;
}

function countryLink(c) {
  return `#/country/${c.slug}`;
}

function rankOf(key, slug, descending = true) {
  const order = sortedBy(key, descending);
  return order.findIndex((c) => c.slug === slug) + 1;
}

export function home() {
  const topGdp = sortedBy('gdp').slice(0, 3);
  const cards = COUNTRIES.map((c) => {
    const pop = indicatorByKey('population');
    const gdp = indicatorByKey('gdp');
    const life = indicatorByKey('lifeExpectancy');
    return `<a class="country-card" href="${countryLink(c)}" style="--accent:${c.accent}">
      <div class="name">${c.name}</div>
      <div class="meta">${c.region} · Capital ${c.capital}</div>
      <div class="figures">
        <div><b>${fmt(pop, c.population)}</b><span>people</span></div>
        <div><b>${fmt(gdp, c.gdp)}</b><span>GDP, 2024</span></div>
        <div><b>${fmt(life, c.lifeExpectancy)}</b><span>life expectancy</span></div>
      </div>
    </a>`;
  }).join('\n');
  const gdpList = topGdp
    .map((c, i) => `<li><strong>${i + 1}. ${c.name}</strong> — $${c.gdp.toLocaleString('en-US')}bn GDP (World Bank, 2024)</li>`)
    .join('\n');
  return `
<p class="kicker">National statistics · 2024 edition</p>
<h1>Ten countries, nine indicators,<br>every figure sourced.</h1>
<p class="lede">NationScope is a plain-English atlas of national statistics. Pick a
country to see its people, economy, health and climate numbers — each
with its source and year — compare any two side by side, or rank all ten
on any indicator.</p>
<div class="stat-grid">
  <div class="stat-card"><div class="value">${WORLD.populationBillion} <small>billion</small></div><div class="label">People on Earth</div><div class="sub">United Nations, ${WORLD.year}</div></div>
  <div class="stat-card"><div class="value">$${WORLD.gdpTrillion} <small>trillion</small></div><div class="label">World GDP</div><div class="sub">World Bank, ${WORLD.year}</div></div>
  <div class="stat-card"><div class="value">${WORLD.lifeExpectancy} <small>years</small></div><div class="label">World life expectancy</div><div class="sub">World Bank, ${WORLD.year}</div></div>
</div>
<h2>Explore a country</h2>
<div class="country-grid">${cards}</div>
<h2>The largest economies, 2024</h2>
<ol>${gdpList}</ol>
<p class="source-note">GDP at current prices, nominal US dollars. Source: World Bank, World Development Indicators NY.GDP.MKTP.CD, 2024.</p>
<div class="callout"><strong>How to use this site:</strong> open a country for its full
profile and charts, use <a href="#/compare">Compare</a> to put any two countries
head to head, or open <a href="#/rankings">Rankings</a> and click any column
to sort all ten. Every figure names its source — see <a href="#/sources">Sources &amp; methods</a>.</div>`;
}

export function country(slug) {
  const c = countryBySlug(slug);
  if (!c) return missing();
  const figures = INDICATORS.map((ind) => {
    const value = c[ind.key];
    const lowerIsBetter = ['unemployment', 'inflation', 'co2PerCapita'].includes(ind.key);
    const rank = rankOf(ind.key, c.slug, !lowerIsBetter);
    const rankText = `#${rank} of 10`;
    const growthClass = ind.key === 'gdpGrowth' ? (value >= 0 ? 'positive' : 'negative') : '';
    return `<div class="figure-card">
      <div class="num ${growthClass}">${fmt(ind, value)}</div>
      <div class="name">${ind.label}</div>
      <div class="src">${sourceLine(ind)} · ${rankText}</div>
      <div class="why">${ind.blurb}</div>
    </div>`;
  }).join('\n');
  const gdpCap = indicatorByKey('gdpPerCapita');
  const gdpRows = sortedBy('gdpPerCapita').map((o) => ({
    label: o.name,
    value: o.gdpPerCapita,
    display: fmt(gdpCap, o.gdpPerCapita),
    highlight: o.slug === c.slug,
    accent: o.accent,
  }));
  const life = indicatorByKey('lifeExpectancy');
  return `
<p class="kicker">${c.region}</p>
<div class="country-hero" style="--accent:${c.accent}">
  <h1>${c.name}</h1>
  <p class="lede">${c.note}</p>
  <div class="facts">
    <div><span>Capital</span><b>${c.capital}</b></div>
    <div><span>Region</span><b>${c.region}</b></div>
    <div><span>Population rank</span><b>${rankOf('population', c.slug)} of 10</b></div>
    <div><span>GDP rank</span><b>${rankOf('gdp', c.slug)} of 10</b></div>
  </div>
</div>
<h2>Key figures, 2024</h2>
<div class="figure-grid">${figures}</div>
<div class="chart-box">
  <h3>GDP per person — all ten countries</h3>
  <p class="chart-sub">Nominal US dollars, 2024. ${c.name} is highlighted.</p>
  ${barChart(gdpRows, { ariaLabel: 'GDP per person by country, 2024' })}
  <p class="source-note">Source: World Bank, WDI NY.GDP.PCAP.CD, 2024. GDP per person is GDP divided by mid-year population.</p>
</div>
<div class="chart-box">
  <h3>Life expectancy — where ${c.name} sits</h3>
  <p class="chart-sub">Years at birth, 2024, lowest to highest across the ten countries.</p>
  ${rankStrip(COUNTRIES, 'lifeExpectancy', c.slug, (o) => fmt(life, o.lifeExpectancy))}
  <p class="source-note">Source: World Bank, WDI SP.DYN.LE00.IN, 2024.</p>
</div>
<p><a href="#/compare">Compare ${c.name} with another country →</a> · <a href="#/rankings">See all rankings →</a></p>`;
}

export function compare(aSlug, bSlug) {
  const a = countryBySlug(aSlug) ?? COUNTRIES[0];
  const b = countryBySlug(bSlug) ?? COUNTRIES[1];
  const options = (selected) =>
    COUNTRIES.map((c) => `<option value="${c.slug}"${c.slug === selected ? ' selected' : ''}>${c.name}</option>`).join('\n');
  const column = (c, other) => {
    const rows = INDICATORS.map((ind) => {
      const mine = c[ind.key];
      const theirs = other[ind.key];
      const better = ind.key === 'unemployment' || ind.key === 'inflation' || ind.key === 'co2PerCapita'
        ? mine < theirs
        : mine > theirs;
      const max = Math.max(...COUNTRIES.map((o) => o[ind.key]));
      const pct = Math.max(1, Math.round((mine / max) * 100));
      return `<div class="bar-row">
        <div class="bar-label"><span>${ind.label} <span class="small">(${ind.year})</span></span><b>${fmt(ind, mine)}</b></div>
        <div class="bar-track"><div class="bar-fill" style="width:${pct}%;--accent:${c.accent};background:${c.accent}"></div></div>
        <div class="small">${better ? '<span class="winner">▲ Leads here</span>' : 'Behind on this one'}</div>
      </div>`;
    }).join('\n');
    return `<div class="compare-col" style="--accent:${c.accent}">
      <h3>${c.name}</h3>
      <p class="small">${c.region} · Capital ${c.capital} · Population ${fmt(indicatorByKey('population'), c.population)}</p>
      ${rows}
      <p><a href="${countryLink(c)}">Full profile →</a></p>
    </div>`;
  };
  return `
<p class="kicker">Head to head</p>
<h1>Compare two countries</h1>
<p class="lede">Pick any two of the ten countries. Each bar is drawn against the
highest value of the ten, so the lengths are directly comparable — and the
note under each bar says which country leads on that indicator.</p>
<div class="compare-controls">
  <div><label for="country-a">First country</label><select id="country-a">${options(a.slug)}</select></div>
  <div class="vs">vs</div>
  <div><label for="country-b">Second country</label><select id="country-b">${options(b.slug)}</select></div>
</div>
<div class="compare-bars">${column(a, b)}${column(b, a)}</div>
<p class="source-note">“Leads here” means the higher value, except for unemployment,
inflation and CO2 per person, where lower is better. Sources and years are
listed on the <a href="#/sources">Sources &amp; methods</a> page.</p>`;
}

export function rankings(sortKey = 'gdp', descending = true) {
  const ind = indicatorByKey(sortKey) ?? indicatorByKey('gdp');
  const rows = sortedBy(sortKey, descending);
  const header = (key, label) => {
    const arrow = key === sortKey ? (descending ? ' ▼' : ' ▲') : '';
    return `<th><button type="button" data-sort="${key}">${label}${arrow}</button></th>`;
  };
  const body = rows.map((c, i) => {
    const cells = INDICATORS.map((x) => `<td>${fmt(x, c[x.key])}</td>`).join('');
    return `<tr><td class="country"><span class="rank-badge">${i + 1}</span><a href="${countryLink(c)}">${c.name}</a></td>${cells}</tr>`;
  }).join('\n');
  return `
<p class="kicker">All ten countries</p>
<h1>Rankings</h1>
<p class="lede">Every country in this atlas, ranked on ${ind.label}
(${ind.year}). Click any column heading to sort by that indicator — click
again to reverse the order.</p>
<div class="table-wrap"><table>
<thead><tr><th>Country</th>${INDICATORS.map((x) => header(x.key, x.label)).join('')}</tr></thead>
<tbody>${body}</tbody>
</table></div>
<p class="source-note">Figures are rounded for display; full sources and years are on the
<a href="#/sources">Sources &amp; methods</a> page. GDP per person is GDP divided
by population, so the three columns always agree.</p>`;
}

export function sources() {
  const rows = INDICATORS.map((ind) => `<tr>
    <td>${ind.label}</td><td>${ind.blurb}</td><td>${ind.source}</td><td>${ind.year}</td>
  </tr>`).join('\n');
  return `
<p class="kicker">Sources &amp; methods</p>
<h1>Where every figure comes from</h1>
<p class="lede">NationScope reports published statistics only. Nothing here is
estimated by this site, and nothing is fetched live: the figures below are
the values as published, rounded for display, and the site works entirely
offline from its own files.</p>
<div class="callout"><strong>How to read a figure:</strong> each indicator names its
source and reference year wherever it appears. “2024” means the value the
source published for the year 2024. GDP per person is the site’s own
division of its GDP and population figures, so those three columns always
agree with each other.</div>
<h2>Indicators</h2>
<div class="table-wrap"><table class="source-table">
<thead><tr><th>Indicator</th><th>What it measures</th><th>Source</th><th>Year</th></tr></thead>
<tbody>${rows}</tbody>
</table></div>
<h2>Methods &amp; limits</h2>
<ul>
  <li><strong>Rounding.</strong> Populations are shown to one decimal place in millions; GDP to the nearest billion dollars; GDP per person to the nearest hundred dollars. Rounding can make a derived figure differ by a dollar from the source’s own per-person value.</li>
  <li><strong>Unemployment</strong> is the World Bank’s modelled ILO estimate — the share of the labour force without work but available for it. National statistical offices sometimes publish a different figure using their own survey.</li>
  <li><strong>CO2 per person</strong> is the latest published year, 2023, because the 2024 carbon accounts were not final when this edition was compiled.</li>
  <li><strong>Coverage.</strong> This edition covers ten countries — the six largest economies plus Brazil, Indonesia, Nigeria and Australia — chosen to span every inhabited continent. It is a selection, not a world ranking.</li>
  <li><strong>Checking.</strong> Headline figures (population, GDP, life expectancy) were re-checked against World Bank 2024 releases on 26 November 2026.</li>
</ul>
<p><a href="#/">Back to the home page →</a></p>`;
}

export function missing() {
  return `<div class="missing">
<p class="kicker">Not found</p>
<h1>There is no page here.</h1>
<p class="lede">The link may name a country this edition does not cover. The atlas
covers ten countries — pick one from the <a href="#/">home page</a>.</p>
</div>`;
}
