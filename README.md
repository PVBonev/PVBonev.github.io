# PVBonev.github.io

Personal static portfolio website built with **Astro**, **TypeScript**, and **scoped CSS**, deployed automatically to GitHub Pages.

---

## Local Development

Make sure [Node.js](https://nodejs.org/) (v18+ or v20+) is installed, then run:

```bash
# Install dependencies
npm install

# Start the local dev server (hot-reloads on save)
npm run dev

# Run strict TypeScript + Astro schema checks
npm run check

# Build the production static site into ./dist
npm run build

# Preview the production build locally
npm run preview
```

---

## Updating Your Personal Details (`PVBonev` Placeholder)

Personal branding and contact links live in a single configuration file:

- **`src/config/site.ts`** — Update `displayName`, `handle`, `description`, `role`, and `links` (`github`, `linkedin`, `email`).

Changes there automatically propagate to:
- Browser tab `<title>` tags (`BaseLayout.astro`)
- Top navigation bar brand (`Navbar.astro`)
- Home page hero heading (`src/pages/index.astro`)
- Footer copyright & social links (`Footer.astro`)
- Easter egg terminal prompt & `whoami` / `neofetch` output (`terminal-egg.ts`)

*(The only other places `PVBonev` appears are the placeholder project `repoUrl` links in `src/content/projects/*.md` and the deployment URL in `astro.config.mjs`.)*

---

## Adding a New Project

Projects are data-driven via an Astro Content Collection validated by the Zod schema in `src/content.config.ts`. You never need to edit page HTML to add a project.

1. Create a new `.md` file inside `src/content/projects/` (for example, `my-new-project.md`).
2. Add the required YAML frontmatter at the top:

```markdown
---
title: "My Project Title"
summary: "A concise 1–2 sentence overview of what it does and why it's interesting."
techStack:
  - "C++20"
  - "CMake"
date: 2026-01-15
dateLabel: "Current"           # optional (overrides formatted date on the card)
category: "personal"           # "personal" (default) or "work"
repoUrl: "https://github.com/PVBonev/my-new-project" # optional
liveUrl: "https://example.com" # optional
featured: false                # optional (defaults to false)
---

Optional extended notes can go here.
```

3. Save the file. Projects automatically sort with **featured** entries first, then by **newest date**. Running `npm run check` or `npm run build` will catch any missing or malformed frontmatter fields at build time.

---

## Customizing the Hobbies Page (`/hobbies`)

The Interests / Hobbies page is intentionally isolated so you can redesign or rewrite it freely without affecting the main portfolio:

- **`src/pages/hobbies.astro`** — Page layout, data array, and scoped CSS
- **`src/components/hobbies/HobbyCard.astro`** — Isolated card component used only on `/hobbies`

---

## Easter Egg System

All easter egg logic lives in **`src/scripts/easter-eggs/`**:

- `types.ts` — The `EasterEgg` interface every egg implements (`id`, `description`, `init()`).
- `registry.ts` — Central registry initialized once in `BaseLayout.astro`.
- `terminal-egg.ts` — Hidden developer mini-terminal triggered by the Konami code (`↑ ↑ ↓ ↓ ← → ← → B A`) or clicking the footer `©` symbol 5 times in 2 seconds.
- `house-egg.ts` — Tracks the subtle blue `house` link on `/` that opens the unlisted page at `src/pages/easter-eggs/house.astro` (`/easter-eggs/house`).

### How to Add Another Easter Egg
1. Create a new file in `src/scripts/easter-eggs/my-egg.ts` that exports an object implementing `EasterEgg`.
2. Import it in `src/scripts/easter-eggs/registry.ts` and add it to the `REGISTERED_EGGS` array.

---

## Deploying to GitHub Pages

1. **Verify `astro.config.mjs`:**
   - `site` is configured to `https://pvbonev.github.io`.
   - Because this repository is named `PVBonev.github.io` (a User Site), `base` is intentionally omitted. If you ever deploy under a project sub-path (e.g., `https://pvbonev.github.io/portfolio`), uncomment and set `base` in `astro.config.mjs`.
2. **One-time GitHub Repository Setting:**
   - Open your repository on GitHub → **Settings** → **Pages**.
   - Under **Build and deployment → Source**, select **GitHub Actions**.
3. **Push to `main`:**
   - The workflow in `.github/workflows/deploy.yml` automatically builds and publishes the site on every push to `main`.
