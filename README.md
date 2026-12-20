# math.freenetsave.com

Free math lessons and practice for Grades 1 to 12.

Built with Astro. The finished pages are plain HTML at the same addresses as before.

- Shared parts used by every page: `src/partials/` (top, header, footer, language picker)
- Each page's own parts: `src/content/pages/<address>/` (head, main, tail)
- Scripts, styles, pictures and other files: `public/`
- Build: `npm run build` (output in `dist/`)
