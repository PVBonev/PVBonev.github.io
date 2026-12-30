import { SITE } from '../../config/site';
import { createCoffeeApp, createMatrixApp } from './animations';
import { ASCII_GALLERY, renderUnknownCommandRobot } from './ascii';
import { fetchTechNews, fetchWeather } from './live';
import { createSnakeApp } from './snake';
import type { CommandResult } from './types';

/** Exported for Tab autocomplete in the console controller */
export const COMMAND_NAMES: readonly string[] = [
  'help',
  'whoami',
  'skills',
  'projects',
  'neofetch',
  'ls',
  'cd',
  'cv',
  'art',
  'matrix',
  'coffee',
  'snake',
  'weather',
  'news',
  'house',
  'clear',
  'exit',
];

let artCycleIndex = 0;

/**
 * Evaluates a console command and returns output lines, navigation,
 * interactive apps, async tasks, or the friendly ASCII robot on unknown input.
 */
export function runConsoleCommand(rawInput: string): CommandResult {
  const trimmed = rawInput.trim();
  if (!trimmed) return { lines: [] };

  const parts = trimmed.split(/\s+/);
  const cmd = parts[0].toLowerCase();
  const argStr = parts.slice(1).join(' ');
  const argLower = argStr.toLowerCase();

  switch (cmd) {
    case 'help':
      return {
        lines: [
          { text: 'Portfolio & Navigation:', variant: 'bright' },
          '  whoami          About the site author',
          '  skills          Languages, frameworks & tools',
          '  projects        Selected work & personal builds',
          '  neofetch        Compact system info card',
          '  ls [-a]         List site pages',
          '  cd <page>       Go to home, about, or hobbies',
          '  cv              Preview CV in a new tab',
          '',
          { text: 'Fun, Visuals & Live:', variant: 'bright' },
          '  snake           Play ASCII Snake',
          '  art [name]      ASCII gallery (mountain|bike|...)',
          '  matrix          Digital rain animation',
          '  coffee          Steaming coffee break animation',
          '  weather [city]  Live weather (default: Sofia)',
          '  news            Live top 5 tech headlines',
          '',
          { text: 'System:', variant: 'bright' },
          '  clear | exit    Clear (Ctrl+L) or close (Esc)',
        ],
      };

    case 'whoami':
      return {
        lines: [
          { text: `${SITE.displayName} — ${SITE.role}`, variant: 'bright' },
          'Back-end focused engineer in Sofia, Bulgaria.',
          'Strong foundation in C++, Java, OOP & databases.',
        ],
      };

    case 'skills':
      return {
        lines: [
          { text: 'Languages:', variant: 'bright' },
          '  C++, Java, SQL, Haskell, PHP, HTML, CSS,',
          '  Python, JavaScript, Go',
          { text: 'Frameworks & Data:', variant: 'bright' },
          '  Spring Boot, Spring Security, PostgreSQL,',
          '  MySQL, MongoDB, Flask, React, Astro',
          { text: 'Tools:', variant: 'bright' },
          '  Git, Docker, AWS, Linux/Bash, DBeaver, Postman',
        ],
      };

    case 'projects':
      return {
        lines: [
          { text: 'Work:', variant: 'bright' },
          {
            text: '  * Early Trade Signals  [Go 1.26+, MongoDB 7+]',
            href: 'https://www.dolcealpha.com/app/home',
          },
          {
            text: '  * FrisBee Platform     [Java 17, Spring 3.1.3]',
            href: 'https://www.frisbee.services/',
          },
          { text: 'Personal:', variant: 'bright' },
          {
            text: '  * CoinCollector        [PHP 8.2, MySQL, Docker]',
            href: 'https://github.com/PVBonev/Coin_Collector',
          },
          {
            text: '  * Spring Boot Chat App [Java 11, Spring 3.3.3]',
            href: 'https://github.com/PVBonev/chat-app',
          },
          {
            text: '  * SpreadSheet Engine   [C++, OOP, CLI]',
            href: 'https://github.com/PVBonev/SpreadSheet',
          },
          {
            text: '  * Image Converter      [React, Python, Flask]',
            href: 'https://github.com/PVBonev/Image-converter',
          },
          { text: 'Click any project to open its link.', variant: 'muted' },
        ],
      };

    case 'neofetch':
      return {
        lines: [
          { text: `   ____  _   __   ${SITE.handle}@github.io`, variant: 'bright' },
          '  |  _ \\| | / /   ------------------------',
          '  | |_) | |/ /    Stack:   Astro + TS',
          '  |  __/|   /     Theme:   Slate (#1e2a38)',
          '  |_|   |__/      City:    Sofia, Bulgaria',
          '                  Host:    GitHub Pages',
        ],
      };

    case 'ls': {
      const showHidden = argLower.includes('-a');
      return {
        lines: [
          showHidden
            ? 'home/   about/   hobbies/   cv.pdf   .house'
            : 'home/   about/   hobbies/   cv.pdf',
          {
            text: showHidden
              ? 'Tip: try "cd about" or "cd .house"'
              : 'Tip: try "cd about", "cd hobbies", or "cv"',
            variant: 'muted',
          },
        ],
      };
    }

    case 'cd': {
      const dest = argLower.replace(/^\/+|\/+$/g, '');
      if (!dest || dest === '~' || dest === 'home' || dest === '..') {
        return {
          lines: ['Navigating to / ...'],
          navigate: { url: '/' },
        };
      }
      if (dest === 'about' || dest === 'about-me') {
        return {
          lines: ['Navigating to /about ...'],
          navigate: { url: '/about' },
        };
      }
      if (dest === 'hobbies') {
        return {
          lines: ['Navigating to /hobbies ...'],
          navigate: { url: '/hobbies' },
        };
      }
      if (dest === '.house') {
        return {
          lines: ['Opening unlisted room...'],
          navigate: { url: '/easter-eggs/house' },
        };
      }
      return {
        lines: [
          `cd: no such page "${argStr}".`,
          { text: 'Try: cd home, cd about, or cd hobbies', variant: 'muted' },
        ],
      };
    }

    case 'cv':
      return {
        lines: ['Opening CV in a new tab...'],
        navigate: { url: SITE.links.cv, external: true },
      };

    case 'open':
      if (argLower === 'cv' || argLower === 'cv.pdf') {
        return {
          lines: ['Opening CV in a new tab...'],
          navigate: { url: SITE.links.cv, external: true },
        };
      }
      return {
        lines: ['Usage: open cv (or just type "cv").'],
      };

    case 'art': {
      const requested = argLower
        ? ASCII_GALLERY.find((piece) => piece.id === argLower)
        : ASCII_GALLERY[artCycleIndex++ % ASCII_GALLERY.length];

      if (!requested) {
        const names = ASCII_GALLERY.map((p) => p.id).join(', ');
        return {
          lines: [
            `Unknown art "${argStr}".`,
            { text: `Available: ${names}`, variant: 'muted' },
          ],
        };
      }

      return {
        lines: [
          ...requested.lines,
          {
            text: `Tip: run "art" again or "art ${ASCII_GALLERY.map((p) => p.id).join('|')}"`,
            variant: 'muted',
          },
        ],
      };
    }

    case 'matrix':
      return { app: createMatrixApp() };

    case 'coffee':
      return { app: createCoffeeApp() };

    case 'snake':
      return { app: createSnakeApp() };

    case 'weather': {
      const targetCity = argStr || 'Sofia';
      return {
        asyncTask: {
          loadingText: `Fetching live weather for ${targetCity}...`,
          run: () => fetchWeather(targetCity),
        },
      };
    }

    case 'news':
      return {
        asyncTask: {
          loadingText: 'Fetching live top tech headlines...',
          run: () => fetchTechNews(),
        },
      };

    case 'house':
      return {
        lines: [
          'Look closely at the introduction on the home page.',
          'Some words are colored a slightly different shade of blue.',
        ],
      };

    case 'clear':
    case 'cls':
      return { action: 'clear' };

    case 'exit':
    case 'quit':
      return { action: 'close' };

    default:
      return {
        lines: renderUnknownCommandRobot(trimmed),
      };
  }
}
