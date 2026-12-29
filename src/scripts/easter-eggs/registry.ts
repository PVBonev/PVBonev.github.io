import { houseEgg } from './house-egg';
import { terminalEgg } from './terminal-egg';
import type { EasterEgg } from './types';

/**
 * Central list of active Easter Eggs.
 *
 * To add a new Easter Egg:
 * 1. Create a new file in `src/scripts/easter-eggs/` implementing `EasterEgg`.
 * 2. Import it and append it to `REGISTERED_EGGS` below.
 */
const REGISTERED_EGGS: readonly EasterEgg[] = [terminalEgg, houseEgg];

let initialized = false;

/**
 * Activates all registered Easter Eggs once per page load.
 */
export function initEasterEggs(): void {
  if (initialized) return;
  initialized = true;

  for (const egg of REGISTERED_EGGS) {
    egg.init();
  }

  // Subtle hint for fellow developers who open browser DevTools
  console.log(
    '%c// Curious? Try the Konami code, click © five times, or look closely for a blue word.',
    'color: #63b3ed; font-family: monospace;',
  );
}
