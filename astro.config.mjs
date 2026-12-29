import { defineConfig } from 'astro/config';

export default defineConfig({
  // Your GitHub Pages user site URL (matches PVBonev.github.io).
  site: 'https://pvbonev.github.io',

  // Because this repository is `<username>.github.io`, GitHub Pages serves it
  // at the domain root (`/`) and `base` should remain omitted.
  //
  // If you ever deploy to a project repository instead
  // (e.g., https://pvbonev.github.io/my-portfolio), uncomment and set:
  // base: '/my-portfolio',
});
