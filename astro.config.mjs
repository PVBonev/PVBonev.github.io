import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  // Your GitHub Pages user site URL (matches PVBonev.github.io).
  site: 'https://pvbonev.github.io',

  integrations: [
    sitemap({
      // Keep all unlisted Easter egg routes out of the generated sitemap
      filter: (page) => !page.includes('/easter-eggs/'),
    }),
  ],

  // Because this repository is `<username>.github.io`, GitHub Pages serves it
  // at the domain root (`/`) and `base` should remain omitted.
  //
  // If you ever deploy to a project repository instead
  // (e.g., https://pvbonev.github.io/my-portfolio), uncomment and set:
  // base: '/my-portfolio',
});
