// Builds one finished page from the shared parts + the page's own parts.
// Shared parts (edit once, every page changes): src/partials/*.html
// Page parts: src/content/pages/<address>/head.html, main.html, tail.html
import top from '../partials/top.html?raw';
import header from '../partials/header.html?raw';
import footer from '../partials/footer.html?raw';
import langScript from '../partials/lang-script.html?raw';

const heads = import.meta.glob('../content/pages/**/head.html', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
const mains = import.meta.glob('../content/pages/**/main.html', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
const tails = import.meta.glob('../content/pages/**/tail.html', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

export function allPages() {
  return Object.keys(heads).map((k) => {
    const dir = k.replace('../content/pages/', '').replace('/head.html', '');
    return { slug: dir === '_home' ? undefined : dir, dir };
  });
}

export function buildPage(dir: string) {
  const b = `../content/pages/${dir}/`;
  const head = heads[b + 'head.html'];
  const main = mains[b + 'main.html'];
  const tail = tails[b + 'tail.html'].replace('<!--FNS_LANG-->', langScript);
  return top + head + '</head>\n<body>\n' + header + main + footer + tail;
}
