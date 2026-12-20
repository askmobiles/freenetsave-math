// Builds one finished page from the shared parts + the page's own parts.
// Shared parts (edit once, every page changes): src/partials/*.html
// Page parts: src/content/pages/<address>/head.html, main.html, tail.html
// Worldwide labels (Grade / Year / Class) are added here for every grade page.
import top from '../partials/top.html?raw';
import header from '../partials/header.html?raw';
import footer from '../partials/footer.html?raw';
import langScript from '../partials/lang-script.html?raw';
import { sameLevelText, shortTitleBit, worldLine } from './world';
import { applyNav } from './nav';

const heads = import.meta.glob('../content/pages/**/head.html', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
const mains = import.meta.glob('../content/pages/**/main.html', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
const tails = import.meta.glob('../content/pages/**/tail.html', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

export function allPages() {
  return Object.keys(heads).map((k) => {
    const dir = k.replace('../content/pages/', '').replace('/head.html', '');
    return { slug: dir === '_home' ? undefined : dir, dir };
  });
}

const WORLD_SCRIPT = '<script src="/world.js?v=4" defer></script>\n';

function addWorld(dir: string, head: string, main: string, tail: string) {
  const m = dir.match(/^grade-(\d+)(\/|$)/);
  if (!m) return { head, main, tail };
  const g = Number(m[1]);
  const isHub = dir === `grade-${g}`;
  if (isHub) {
    head = head.replace(/<title>Grade (\d+) Math Lessons:/, `<title>Grade $1 Math Lessons (${shortTitleBit(g)}):`);
  }
  head = head.replace(/(<meta name="description" content="[^"]*?)(\.?)"/, (_s, a, dot) => `${a}${dot || '.'} Same level as ${sameLevelText(g)}."`);
  // put the line right after the first lede paragraph (or after the h1 if there is none)
  if (/<p class="lede">[\s\S]*?<\/p>/.test(main)) {
    main = main.replace(/(<p class="lede">[\s\S]*?<\/p>)/, `$1${worldLine(g)}`);
  } else {
    main = main.replace(/(<\/h1>)/, `$1${worldLine(g)}`);
  }
  tail = tail.replace('<script src="/sitenav.js', WORLD_SCRIPT + '<script src="/sitenav.js');
  return { head, main, tail };
}

export function buildPage(dir: string) {
  const b = `../content/pages/${dir}/`;
  let head = heads[b + 'head.html'];
  let main = mains[b + 'main.html'];
  let tail = tails[b + 'tail.html'];
  ({ head, main, tail } = addWorld(dir, head, main, tail));
  ({ head, main, tail } = applyNav(dir, head, main, tail));
  tail = tail.replace('<!--FNS_LANG-->', langScript);
  return top + head + '</head>\n<body>\n' + header + main + footer + tail;
}
