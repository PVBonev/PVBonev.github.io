/**
 * Central site configuration — single source of truth for personal details.
 *
 * Update `displayName`, `handle`, or `links` here and they automatically propagate
 * to page titles, the navbar, hero header, footer, and the easter egg terminal.
 */
export const SITE = {
  /** Shown in the navbar logo, hero heading, footer, and terminal */
  displayName: 'Petko Bonev',
  /** Short username used in terminal prompt & GitHub references */
  handle: 'pvbonev',
  /** Default meta description for search engines and link previews */
  description:
    'Personal portfolio of Petko Bonev — software engineer building web applications, backend services, and C++/Java software.',
  /** Short hero role/subtitle */
  role: 'Software Engineer · C++, Java & Web',
  /** Social & contact links rendered across the site */
  links: {
    github: 'https://github.com/PVBonev',
    linkedin: 'https://www.linkedin.com/in/petko-bonev-801209252/',
    email: 'mailto:petkovbonev@gmail.com',
    cv: '/cv.pdf',
  },
} as const;
