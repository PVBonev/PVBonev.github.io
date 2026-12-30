import type { EasterEgg } from './types';

const KONAMI_SEQUENCE = [
  'ArrowUp',
  'ArrowUp',
  'ArrowDown',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ArrowLeft',
  'ArrowRight',
  'b',
  'a',
] as const;

const CLICK_TARGET_COUNT = 5;
const CLICK_WINDOW_MS = 2000;

/**
 * Checks whether the user is currently typing inside an editable element
 * so keyboard triggers never interfere with normal input.
 */
function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || target.isContentEditable;
}

/**
 * Easter Egg triggers that open the portfolio Console with a secret message:
 * 1. Typing the Konami code on desktop (↑ ↑ ↓ ↓ ← → ← → B A)
 * 2. Clicking the footer copyright symbol (©) 5 times within 2 seconds
 */
export const terminalEgg: EasterEgg = {
  id: 'dev-terminal',
  description: 'Secret triggers that unlock the portfolio console with a bonus message',

  init() {
    let keyProgress = 0;
    let clickTimestamps: number[] = [];

    const triggerSecret = (trigger: 'konami' | 'copyright'): void => {
      window.dispatchEvent(
        new CustomEvent('console:secret', {
          detail: { trigger },
        }),
      );
    };

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (isEditableTarget(event.target)) return;

      const expected = KONAMI_SEQUENCE[keyProgress];
      const pressed = event.key.length === 1 ? event.key.toLowerCase() : event.key;

      if (pressed === expected) {
        keyProgress += 1;
        if (keyProgress === KONAMI_SEQUENCE.length) {
          keyProgress = 0;
          triggerSecret('konami');
        }
      } else {
        keyProgress = pressed === KONAMI_SEQUENCE[0] ? 1 : 0;
      }
    };

    const handleFooterClick = (): void => {
      const now = Date.now();
      clickTimestamps = clickTimestamps.filter((ts) => now - ts <= CLICK_WINDOW_MS);
      clickTimestamps.push(now);

      if (clickTimestamps.length >= CLICK_TARGET_COUNT) {
        clickTimestamps = [];
        triggerSecret('copyright');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    const triggerEl = document.querySelector('[data-egg-trigger="copyright"]');
    triggerEl?.addEventListener('click', handleFooterClick);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      triggerEl?.removeEventListener('click', handleFooterClick);
    };
  },
};
