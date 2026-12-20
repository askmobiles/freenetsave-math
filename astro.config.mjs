import { defineConfig } from 'astro/config';
// math.freenetsave.com: plain HTML pages, same addresses as before (folder/index.html)
export default defineConfig({
  site: 'https://math.freenetsave.com',
  build: { format: 'directory' },
  compressHTML: false,
});
