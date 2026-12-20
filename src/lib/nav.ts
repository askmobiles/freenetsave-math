// Simple navigation for math (20 Dec 2026).
// - Grade pages: units become cards with "Start lessons", "Quick practice" and "Worksheet".
// - Every grade / unit / lesson page gets the same path at the top: Math › Grade 4 › Number sense › Rounding.
// - The practice app now lives at /practice/ (old "/#g4" links are sent there).
// All the facts (unit names, lesson titles, practice groups) are read from the pages themselves and topics.js,
// so nothing here needs updating when lessons are added.
import topicsSrc from '../../public/topics.js?raw';

const mains = import.meta.glob('../content/pages/**/main.html', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
const main = (dir: string) => mains[`../content/pages/${dir}/main.html`];

const strip = (s: string) => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#x27;/g, "'").replace(/&quot;/g, '"').trim();
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

export type Unit = { g: number; slug: string; num: string; name: string; desc: string; li: string };

// Units listed on each grade page: <li><a href="/grade-4/number-sense/"><span class="num">1</span><span><b>Number sense</b><span class="d">…</span></span></a></li>
const UNIT_LI = /<li><a href="\/grade-(\d+)\/([^/"]+)\/"><span class="num">([^<]*)<\/span><span><b>([^<]+)<\/b>(?:<span class="d">([^<]*)<\/span>)?<\/span><\/a><\/li>/g;

export function unitsOf(g: number): Unit[] {
  const m = main(`grade-${g}`);
  if (!m) return [];
  return [...m.matchAll(UNIT_LI)].filter((x) => +x[1] === g).map((x) => ({ g, slug: x[2], num: x[3], name: strip(x[4]), desc: strip(x[5] || ''), li: x[0] }));
}

// Lessons listed on a unit page: <a href="/grade-4/number-sense/rounding/" data-id="…"><span class="num">1</span><span><b>Title</b>
export function lessonsOf(g: number, slug: string) {
  const m = main(`grade-${g}/${slug}`);
  if (!m) return [] as { url: string; title: string }[];
  const re = new RegExp(`<a href="(/grade-${g}/${slug}/[^"/]+/)"[^>]*><span class="num">[^<]*</span><span><b>([^<]+)</b>`, 'g');
  return [...m.matchAll(re)].map((x) => ({ url: x[1], title: strip(x[2]) }));
}

// Practice groups per grade, read from the real practice data (topics.js)
const practiceGroups: Record<number, Set<string>> = (() => {
  const out: Record<number, Set<string>> = {};
  try {
    const win: any = {};
    new Function('window', topicsSrc)(win);
    const G = win.FNS_MATH && win.FNS_MATH.G;
    for (let g = 1; g <= 12; g++) out[g] = new Set((G && G[g] ? G[g] : []).map((t: any) => t.c));
  } catch (e) {
    for (let g = 1; g <= 12; g++) out[g] = new Set();
  }
  return out;
})();

const unitCache: Record<number, Unit[]> = {};
const units = (g: number) => (unitCache[g] ||= unitsOf(g));

function card(u: Unit) {
  const ls = lessonsOf(u.g, u.slug);
  const titles = ls.slice(0, 3).map((l) => l.title).join(', ') + (ls.length > 3 ? ' and more' : '');
  const count = ls.length ? `${ls.length} lesson${ls.length === 1 ? '' : 's'}` : u.desc;
  const desc = titles ? `${esc(titles)} · ${esc(count)}` : esc(count);
  const btns = [`<a class="u1" href="/grade-${u.g}/${u.slug}/">Start lessons</a>`];
  if (practiceGroups[u.g].has(u.name)) {
    const c = encodeURIComponent(u.name);
    btns.push(`<a class="u2" href="/practice/#c=${u.g}/${c}&amp;m=practice">Quick practice</a>`);
    btns.push(`<a class="u2" href="/practice/#c=${u.g}/${c}&amp;m=sheet">Worksheet</a>`);
  } else {
    btns.push(`<a class="u2" href="/practice/#g${u.g}">Grade ${u.g} practice</a>`);
  }
  return `<li class="unit"><h3><i>${esc(u.num)}.</i> <a href="/grade-${u.g}/${u.slug}/">${esc(u.name)}</a></h3><p>${desc}</p><div class="ub">${btns.join('')}</div></li>`;
}

function crumb(parts: string[]) {
  return `<p class="crumb">${parts.join(' › ')}</p>`;
}

// row of grade buttons under the path, to jump to another grade (20 Dec 2026)
function gradeRow(g: number) {
  let h = '<nav class="gpick" aria-label="Change grade"><span>Grade</span>';
  for (let k = 1; k <= 12; k++) h += k === g ? `<a class="on" href="/grade-${k}/" aria-current="page">${k}</a>` : `<a href="/grade-${k}/">${k}</a>`;
  return h + '</nav>';
}

export function applyNav(dir: string, head: string, mainHtml: string, tail: string) {
  // the shared look for the new navigation
  head = head + '<link rel="stylesheet" href="/nav.css?v=3">\n';
  // the practice app moved from "/" to "/practice/"
  mainHtml = mainHtml.replace(/href="\/#(g\d+|topics)"/g, 'href="/practice/#$1"');
  tail = tail.replace(/lesson\.js\?v=5/g, 'lesson.js?v=6');

  const m = dir.match(/^grade-(\d+)(?:\/([^/]+))?(?:\/([^/]+))?$/);
  if (!m) return { head, main: mainHtml, tail };
  const g = +m[1];
  const us = units(g);
  const unit = m[2] ? us.find((u) => u.slug === m[2]) : undefined;
  const math = '<a href="/">Math</a>';
  const gl = `<a href="/grade-${g}/">Grade ${g}</a>`;

  if (!m[2]) {
    // grade page: path + unit cards + "all of this grade" row
    mainHtml = mainHtml.replace(/<p class="crumb">[\s\S]*?<\/p>/, crumb([math, `Grade ${g}`]) + gradeRow(g));
    let replaced = false;
    mainHtml = mainHtml.replace(/<ol class="ul">([\s\S]*?)<\/ol>/g, (whole, inner) => {
      const lis = [...inner.matchAll(UNIT_LI)];
      if (!lis.length || lis.length !== (inner.match(/<li>/g) || []).length) return whole;
      replaced = true;
      return '<ol class="units">' + lis.map((x) => {
        const u = us.find((y) => y.slug === x[2]);
        return u ? card(u) : x[0];
      }).join('') + '</ol>';
    });
    if (replaced) {
      const row = `<div class="gall"><b>All of Grade ${g}:</b><a href="/practice/#g${g}">Quick practice</a><a href="/quiz/">Make a quiz or test</a></div>`;
      const at = mainHtml.lastIndexOf('</ol>');
      if (at > 0) mainHtml = mainHtml.slice(0, at + 5) + row + mainHtml.slice(at + 5);
    }
  } else if (unit && !m[3]) {
    mainHtml = mainHtml.replace(/<p class="crumb">[\s\S]*?<\/p>/, crumb([math, gl, esc(unit.name)]) + gradeRow(g));
  } else if (unit && m[3]) {
    const h1 = (mainHtml.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1];
    if (h1) {
      mainHtml = mainHtml.replace(/<p class="crumb">[\s\S]*?<\/p>/, crumb([math, gl, `<a href="/grade-${g}/${unit.slug}/">${esc(unit.name)}</a>`, esc(strip(h1))]) + gradeRow(g));
    }
  }
  return { head, main: mainHtml, tail };
}

// For the search box on the home page
export function searchIndex() {
  const out: { t: string; u: string; s: string }[] = [];
  for (let g = 1; g <= 12; g++) {
    for (const u of units(g)) {
      out.push({ t: u.name, u: `/grade-${g}/${u.slug}/`, s: `Grade ${g} · unit` });
      for (const l of lessonsOf(g, u.slug)) out.push({ t: l.title, u: l.url, s: `Grade ${g} · ${u.name}` });
    }
  }
  return out;
}
