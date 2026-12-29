/**
 * Central site configuration — single source of truth for personal details.
 *
 * Update `handle` / `displayName` / links here and they automatically propagate
 * to page titles, the navbar, hero header, footer, and the easter egg terminal.
 */
export const SITE = {
  /** Shown in the navbar logo, hero heading, footer copyright, and terminal */
  displayName: 'PVBonev',
  /** Short username used in terminal prompt & page title suffix */
  handle: 'pvbonev',
  /** Default meta description for search engines and link previews */
  description:
    'Personal portfolio of PVBonev — software engineer focused on C++, Java, and reliable systems.',
  /** Short hero role/subtitle */
  role: 'Software Engineer · C++ & Java',
  /** Social & contact links rendered in the shared footer */
  links: {
    github: 'https://github.com/PVBonev',
    linkedin: 'https://www.linkedin.com/in/your-handle',
    email: 'mailto:hello@example.com',
  },
} as const;
