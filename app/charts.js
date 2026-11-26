// NationScope charts: small SVG bar charts drawn from the site's own
// data. No library is loaded — the charts are plain functions of the
// dataset, so the first load stays light and the dossier shows the
// site's own code, not a framework's.

function escapeXml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

// A horizontal bar chart: one bar per row, label on the left, value on
// the right, the highlighted row in its country's accent colour.
export function barChart(rows, options = {}) {
  const width = options.width ?? 760;
  const rowHeight = options.rowHeight ?? 34;
  const labelWidth = options.labelWidth ?? 150;
  const valueWidth = options.valueWidth ?? 110;
  const max = Math.max(...rows.map((r) => r.value), 0.0001);
  const height = rows.length * rowHeight + 8;
  const barArea = width - labelWidth - valueWidth;
  const parts = [];
  parts.push(
    `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeXml(options.ariaLabel ?? 'Bar chart')}">`,
  );
  rows.forEach((row, i) => {
    const y = 8 + i * rowHeight;
    const barWidth = Math.max(2, (row.value / max) * barArea);
    const fill = row.highlight ? row.accent || '#0e7490' : '#c8cfdb';
    const textFill = row.highlight ? '#1a2332' : '#44506a';
    parts.push(
      `<text x="0" y="${y + 15}" font-size="13" font-weight="${row.highlight ? 700 : 400}" fill="${textFill}">${escapeXml(row.label)}</text>`,
      `<rect x="${labelWidth}" y="${y + 4}" width="${barWidth}" height="16" rx="3" fill="${fill}"/>`,
      `<text x="${labelWidth + barWidth + 8}" y="${y + 17}" font-size="13" font-weight="${row.highlight ? 700 : 400}" fill="${textFill}">${escapeXml(row.display)}</text>`,
    );
  });
  parts.push('</svg>');
  return parts.join('\n');
}

// A compact dot strip: where one country sits among all ten on one
// indicator, from lowest to highest. Used on country pages.
export function rankStrip(countries, key, focusSlug, display) {
  const sorted = [...countries].sort((a, b) => a[key] - b[key]);
  const width = 760;
  const height = 64;
  const pad = 24;
  const span = width - pad * 2;
  const parts = [];
  parts.push(
    `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Where this country ranks">`,
    `<line x1="${pad}" y1="34" x2="${width - pad}" y2="34" stroke="#d9d2c2" stroke-width="3" stroke-linecap="round"/>`,
  );
  sorted.forEach((c, i) => {
    const x = pad + (i / (sorted.length - 1)) * span;
    const focus = c.slug === focusSlug;
    parts.push(
      `<circle cx="${x}" cy="34" r="${focus ? 9 : 5}" fill="${focus ? c.accent : '#9aa5b5'}" stroke="#fff" stroke-width="2"/>`,
    );
    if (focus) {
      parts.push(
        `<text x="${x}" y="14" font-size="13" font-weight="700" fill="#1a2332" text-anchor="middle">${escapeXml(c.name)}: ${escapeXml(display(c))}</text>`,
      );
    }
  });
  const lowest = sorted[0];
  const highest = sorted[sorted.length - 1];
  parts.push(
    `<text x="${pad}" y="58" font-size="12" fill="#6b7688">Lowest: ${escapeXml(lowest.name)} ${escapeXml(display(lowest))}</text>`,
    `<text x="${width - pad}" y="58" font-size="12" fill="#6b7688" text-anchor="end">Highest: ${escapeXml(highest.name)} ${escapeXml(display(highest))}</text>`,
    '</svg>',
  );
  return parts.join('\n');
}
