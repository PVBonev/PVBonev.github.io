import { SITE } from '../../config/site';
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
const STYLE_ELEMENT_ID = 'egg-terminal-styles';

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
 * Injects self-contained styles for the terminal overlay only on first open,
 * keeping the normal page stylesheet clean.
 */
function ensureTerminalStyles(): void {
  if (document.getElementById(STYLE_ELEMENT_ID)) return;

  const style = document.createElement('style');
  style.id = STYLE_ELEMENT_ID;
  style.textContent = `
    .egg-term-backdrop {
      position: fixed;
      inset: 0;
      z-index: 1000;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 1rem;
      background: rgba(15, 22, 30, 0.78);
      backdrop-filter: blur(4px);
    }
    .egg-term-window {
      width: min(640px, 100%);
      max-height: 78vh;
      display: flex;
      flex-direction: column;
      background: #141d27;
      border: 1px solid #3a4e66;
      border-radius: 10px;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.45);
      overflow: hidden;
      font-family: var(--font-mono);
      font-size: 0.875rem;
      color: #edf2f7;
    }
    .egg-term-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0.65rem 1rem;
      background: #1e2a38;
      border-bottom: 1px solid #3a4e66;
      color: #8898aa;
      font-size: 0.8rem;
    }
    .egg-term-close {
      background: none;
      border: none;
      color: #8898aa;
      font-size: 1.15rem;
      cursor: pointer;
      line-height: 1;
      padding: 0.1rem 0.35rem;
      border-radius: 4px;
    }
    .egg-term-close:hover {
      color: #edf2f7;
      background: rgba(136, 152, 170, 0.16);
    }
    .egg-term-output {
      flex: 1;
      overflow-y: auto;
      padding: 1rem;
      display: flex;
      flex-direction: column;
      gap: 0.45rem;
      min-height: 240px;
    }
    .egg-term-line {
      margin: 0;
      white-space: pre-wrap;
      word-break: break-word;
      line-height: 1.5;
    }
    .egg-term-line--muted {
      color: #8898aa;
    }
    .egg-term-line--accent {
      color: #4fd1c5;
    }
    .egg-term-form {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.75rem 1rem;
      border-top: 1px solid rgba(136, 152, 170, 0.2);
      background: #182330;
    }
    .egg-term-prompt {
      color: #4fd1c5;
      white-space: nowrap;
    }
    .egg-term-input {
      flex: 1;
      background: transparent;
      border: none;
      color: #edf2f7;
      font: inherit;
      outline: none;
    }
  `;
  document.head.appendChild(style);
}

/**
 * Evaluates a built-in mini-terminal command and returns output lines.
 */
function runCommand(rawCommand: string): { lines: string[]; action?: 'clear' | 'close' } {
  const cmd = rawCommand.trim().toLowerCase();

  switch (cmd) {
    case '':
      return { lines: [] };
    case 'help':
      return {
        lines: [
          'Available commands:',
          '  help      - Show this command list',
          '  whoami    - About the site author',
          '  skills    - Core languages & tools',
          '  neofetch  - Compact portfolio system info',
          '  house     - A faint whisper about another secret',
          '  clear     - Clear terminal output',
          '  exit      - Close this terminal (or press Esc)',
        ],
      };
    case 'whoami':
      return {
        lines: [
          `${SITE.displayName} (${SITE.role})`,
          'Prefers clean abstractions, static types, and minimal dependencies.',
        ],
      };
    case 'skills':
      return {
        lines: [
          'Core:     C++, Java (Spring Boot / Security), PHP, Python (Flask)',
          'Web:      React, Astro, TypeScript, HTML, Scoped CSS',
          'Data/Ops: PostgreSQL, MySQL, Docker, Maven, Git, GitHub Actions',
        ],
      };
    case 'neofetch':
      return {
        lines: [
          `   ____  _   __   ${SITE.handle}@github.io`,
          '  |  _ \\| | / /   -------------------------',
          '  | |_) | |/ /    Stack:   Astro + TypeScript',
          '  |  __/|   /     Theme:   Slate Blue (#1e2a38)',
          '  |_|   |__/      Hosting: GitHub Pages (Static)',
          '                  Status:  0 backend, 0 bloat',
        ],
      };
    case 'house':
      return {
        lines: [
          'Look closely at the introduction on the home page.',
          'Some words are colored a slightly different shade of blue.',
        ],
      };
    case 'clear':
      return { lines: [], action: 'clear' };
    case 'exit':
    case 'quit':
      return { lines: [], action: 'close' };
    default:
      return {
        lines: [`Command not found: "${cmd}". Type "help" for available commands.`],
      };
  }
}

/**
 * First Easter Egg: Hidden Developer Mini-Terminal.
 *
 * Triggers:
 * 1. Typing the Konami code on desktop (↑ ↑ ↓ ↓ ← → ← → B A)
 * 2. Clicking the footer copyright symbol (©) 5 times within 2 seconds
 */
export const terminalEgg: EasterEgg = {
  id: 'dev-terminal',
  description: 'Hidden interactive developer terminal overlay',

  init() {
    let keyProgress = 0;
    let clickTimestamps: number[] = [];
    let overlay: HTMLDivElement | null = null;

    const closeTerminal = (): void => {
      if (!overlay) return;
      overlay.remove();
      overlay = null;
    };

    const openTerminal = (): void => {
      if (overlay) return;
      ensureTerminalStyles();

      const backdrop = document.createElement('div');
      backdrop.className = 'egg-term-backdrop';
      backdrop.setAttribute('role', 'dialog');
      backdrop.setAttribute('aria-modal', 'true');
      backdrop.setAttribute('aria-label', 'Hidden developer terminal');

      const win = document.createElement('div');
      win.className = 'egg-term-window';

      const bar = document.createElement('div');
      bar.className = 'egg-term-bar';

      const barTitle = document.createElement('span');
      barTitle.textContent = `${SITE.handle}@portfolio:~`;

      const closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'egg-term-close';
      closeBtn.setAttribute('aria-label', 'Close terminal');
      closeBtn.textContent = '×';
      closeBtn.addEventListener('click', closeTerminal);

      bar.append(barTitle, closeBtn);

      const output = document.createElement('div');
      output.className = 'egg-term-output';

      const appendLine = (text: string, variant?: 'muted' | 'accent'): void => {
        const line = document.createElement('p');
        line.className = variant ? `egg-term-line egg-term-line--${variant}` : 'egg-term-line';
        line.textContent = text;
        output.appendChild(line);
        output.scrollTop = output.scrollHeight;
      };

      appendLine('Secret terminal unlocked.', 'accent');
      appendLine('Type "help" to see available commands, or press Esc to close.', 'muted');

      const form = document.createElement('form');
      form.className = 'egg-term-form';

      const promptLabel = document.createElement('span');
      promptLabel.className = 'egg-term-prompt';
      promptLabel.textContent = `${SITE.handle}@site:~$`;

      const input = document.createElement('input');
      input.type = 'text';
      input.className = 'egg-term-input';
      input.autocomplete = 'off';
      input.spellcheck = false;
      input.setAttribute('aria-label', 'Terminal command input');

      form.addEventListener('submit', (event) => {
        event.preventDefault();
        const value = input.value;
        input.value = '';

        appendLine(`${SITE.handle}@site:~$ ${value}`, 'muted');
        const result = runCommand(value);

        if (result.action === 'clear') {
          output.innerHTML = '';
          return;
        }
        if (result.action === 'close') {
          closeTerminal();
          return;
        }
        for (const line of result.lines) {
          appendLine(line);
        }
      });

      form.append(promptLabel, input);
      win.append(bar, output, form);
      backdrop.appendChild(win);

      backdrop.addEventListener('click', (event) => {
        if (event.target === backdrop) {
          closeTerminal();
        }
      });

      document.body.appendChild(backdrop);
      overlay = backdrop;
      input.focus();
    };

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape' && overlay) {
        closeTerminal();
        return;
      }

      if (overlay || isEditableTarget(event.target)) return;

      const expected = KONAMI_SEQUENCE[keyProgress];
      const pressed = event.key.length === 1 ? event.key.toLowerCase() : event.key;

      if (pressed === expected) {
        keyProgress += 1;
        if (keyProgress === KONAMI_SEQUENCE.length) {
          keyProgress = 0;
          openTerminal();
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
        openTerminal();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    const triggerEl = document.querySelector('[data-egg-trigger="copyright"]');
    triggerEl?.addEventListener('click', handleFooterClick);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      triggerEl?.removeEventListener('click', handleFooterClick);
      closeTerminal();
    };
  },
};
