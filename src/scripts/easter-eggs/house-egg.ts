import type { EasterEgg } from './types';

const DISCOVERY_STORAGE_KEY = 'egg:house:discovered';

/**
 * Second Easter Egg: The Blue `house`.
 *
 * Enhances any `[data-egg="house"]` anchor on the site (which navigates to
 * the unlisted `/easter-eggs/house` page) and records discovery in
 * `sessionStorage` so future features can react to it if desired.
 */
export const houseEgg: EasterEgg = {
  id: 'blue-house',
  description: 'Subtle blue "house" link leading to /easter-eggs/house',

  init() {
    const houseLinks = Array.from(
      document.querySelectorAll<HTMLAnchorElement>('[data-egg="house"]'),
    );

    const handleClick = (): void => {
      try {
        sessionStorage.setItem(DISCOVERY_STORAGE_KEY, 'true');
      } catch {
        // Ignore storage errors in restricted browsing modes
      }
    };

    for (const link of houseLinks) {
      link.addEventListener('click', handleClick);
    }

    return () => {
      for (const link of houseLinks) {
        link.removeEventListener('click', handleClick);
      }
    };
  },
};
