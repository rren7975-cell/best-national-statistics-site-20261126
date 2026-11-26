// NationScope router: hash routes, one page per route, and the wiring
// for the controls that need it — the two country pickers on Compare
// and the sortable column headings on Rankings. Pages render
// synchronously, so window.__shotReady flips true once the page is on
// screen and a screenshot script knows when to capture.
//
//   #/                     home
//   #/country/<slug>       one country
//   #/compare?a=<slug>&b=<slug>   two countries side by side
//   #/rankings?sort=<key>&dir=<asc|desc>
//   #/sources              sources & methods

import { countryBySlug } from './data.js';
import { compare, country, home, missing, rankings, sources } from './views.js';

const app = document.getElementById('app');
const navLinks = [...document.querySelectorAll('.site-nav a')];

let compareA = 'united-states';
let compareB = 'china';
let rankKey = 'gdp';
let rankDescending = true;

function parseRoute() {
  const raw = location.hash.replace(/^#/, '') || '/';
  const [pathPart, queryPart] = raw.split('?');
  const query = new URLSearchParams(queryPart ?? '');
  return { path: pathPart, query };
}

function setActiveNav(path) {
  const key = path.startsWith('/country') ? 'country' : path === '/' ? 'home' : path.slice(1);
  navLinks.forEach((a) => {
    a.classList.toggle('active', a.dataset.page === key);
  });
}

function render() {
  window.__shotReady = false;
  const { path, query } = parseRoute();
  let title = 'NationScope — National statistics, in plain sight';
  let html;
  if (path === '/' || path === '') {
    html = home();
    setActiveNav('/');
  } else if (path.startsWith('/country/')) {
    const slug = decodeURIComponent(path.slice('/country/'.length));
    const found = countryBySlug(slug);
    html = country(slug);
    title = found ? `${found.name} — NationScope` : title;
    setActiveNav('/country');
  } else if (path === '/compare') {
    compareA = query.get('a') ?? compareA;
    compareB = query.get('b') ?? compareB;
    if (!countryBySlug(compareA)) compareA = 'united-states';
    if (!countryBySlug(compareB) || compareB === compareA) compareB = 'china';
    html = compare(compareA, compareB);
    title = 'Compare countries — NationScope';
    setActiveNav('/compare');
  } else if (path === '/rankings') {
    rankKey = query.get('sort') ?? rankKey;
    rankDescending = (query.get('dir') ?? (rankDescending ? 'desc' : 'asc')) !== 'asc';
    html = rankings(rankKey, rankDescending);
    title = 'Rankings — NationScope';
    setActiveNav('/rankings');
  } else if (path === '/sources') {
    html = sources();
    title = 'Sources & methods — NationScope';
    setActiveNav('/sources');
  } else {
    html = missing();
    setActiveNav('/');
  }
  document.title = title;
  app.innerHTML = html;
  wireControls();
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

function wireControls() {
  const selectA = document.getElementById('country-a');
  const selectB = document.getElementById('country-b');
  if (selectA && selectB) {
    selectA.addEventListener('change', () => {
      compareA = selectA.value;
      location.hash = `#/compare?a=${compareA}&b=${compareB}`;
    });
    selectB.addEventListener('change', () => {
      compareB = selectB.value;
      location.hash = `#/compare?a=${compareA}&b=${compareB}`;
    });
  }
}

// One delegated listener for the Rankings sort buttons: a click on a
// column heading re-renders the table sorted by that indicator, and a
// second click on the same heading reverses the order.
app.addEventListener('click', (event) => {
  const button = event.target.closest('[data-sort]');
  if (!button) return;
  const key = button.dataset.sort;
  if (key === rankKey) {
    rankDescending = !rankDescending;
  } else {
    rankKey = key;
    rankDescending = true;
  }
  location.hash = `#/rankings?sort=${rankKey}&dir=${rankDescending ? 'desc' : 'asc'}`;
});

window.addEventListener('hashchange', render);
render();
