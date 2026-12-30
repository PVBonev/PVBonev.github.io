import { STARTUP_BANNER } from './ascii';
import { COMMAND_NAMES, runConsoleCommand } from './commands';
import type { ConsoleApp, Direction, OutputLine } from './types';

export interface SecretUnlockDetail {
  trigger: 'konami' | 'copyright';
}

let initialized = false;

/**
 * Wires up the persistent sticky right-side Console widget:
 * - Minimal `>_` prompt with compact startup ASCII banner
 * - Command execution, Tab autocomplete, ↑/↓ history, Ctrl+L clear, Ctrl+C cancel
 * - Inline stage lifecycle for interactive ConsoleApps (`snake`, `matrix`, `coffee`)
 * - Async command support (`weather`, `news`) with clickable links
 * - Listens for `console:secret` events from easter egg triggers
 */
export function initConsoleWidget(): void {
  if (initialized) return;

  const root = document.querySelector<HTMLElement>('[data-console-root]');
  if (!root) return;

  const openTriggers = root.querySelectorAll<HTMLElement>('[data-console-open]');
  const minimizeBtn = root.querySelector<HTMLButtonElement>('[data-console-minimize]');
  const panel = root.querySelector<HTMLDivElement>('[data-console-panel]');
  const closeBtn = root.querySelector<HTMLButtonElement>('[data-console-close]');
  const output = root.querySelector<HTMLDivElement>('[data-console-output]');
  const form = root.querySelector<HTMLFormElement>('[data-console-form]');
  const input = root.querySelector<HTMLInputElement>('[data-console-input]');
  const miniStatus = root.querySelector<HTMLElement>('[data-console-mini-status]');

  const stageWrap = root.querySelector<HTMLDivElement>('[data-console-stage-wrap]');
  const stagePre = root.querySelector<HTMLPreElement>('[data-console-stage]');
  const stageStatus = root.querySelector<HTMLElement>('[data-console-stage-status]');
  const stageQuitBtn = root.querySelector<HTMLButtonElement>('[data-console-stage-quit]');
  const dpadWrap = root.querySelector<HTMLDivElement>('[data-console-dpad]');
  const dpadBtns = root.querySelectorAll<HTMLButtonElement>('[data-dpad-dir]');

  if (!panel || !output || !form || !input || !stageWrap || !stagePre || !stageStatus) {
    return;
  }

  initialized = true;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let isOpen = false;
  let activeApp: ConsoleApp | null = null;
  const history: string[] = [];
  let historyIndex = -1;

  const appendOutput = (item: string | OutputLine): HTMLParagraphElement => {
    const normalized: OutputLine =
      typeof item === 'string' ? { text: item } : item;

    const line = document.createElement('p');
    line.className =
      normalized.variant && normalized.variant !== 'default'
        ? `term-line term-line--${normalized.variant}`
        : 'term-line';

    if (normalized.href) {
      const link = document.createElement('a');
      link.href = normalized.href;
      link.className = 'term-link';
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = normalized.text;
      line.appendChild(link);
    } else {
      line.textContent = normalized.text;
    }

    output.appendChild(line);
    output.scrollTop = output.scrollHeight;
    return line;
  };

  const stopActiveApp = (finalMessage?: string): void => {
    if (!activeApp) return;
    const app = activeApp;
    activeApp = null;
    app.stop();

    stageWrap.hidden = true;
    delete stagePre.dataset.app;
    output.hidden = false;
    form.hidden = false;
    if (dpadWrap) dpadWrap.hidden = true;

    if (finalMessage) {
      appendOutput({ text: finalMessage, variant: 'muted' });
    }
    if (isOpen) {
      input.focus();
    }
  };

  const startApp = (app: ConsoleApp): void => {
    stopActiveApp();
    activeApp = app;

    output.hidden = true;
    form.hidden = true;
    stagePre.dataset.app = app.name;
    stageWrap.hidden = false;
    if (dpadWrap) {
      dpadWrap.hidden = !app.needsControls;
    }

    const measureStage = (): { cols: number; rows: number } => {
      const style = window.getComputedStyle(stagePre);
      const fontSize = Number.parseFloat(style.fontSize) || 13.5;
      const lineHeight = Number.parseFloat(style.lineHeight) || fontSize * 1.25;
      const padX =
        (Number.parseFloat(style.paddingLeft) || 0) +
        (Number.parseFloat(style.paddingRight) || 0);
      const padY =
        (Number.parseFloat(style.paddingTop) || 0) +
        (Number.parseFloat(style.paddingBottom) || 0);

      const innerW = Math.max(0, stagePre.clientWidth - padX);
      const innerH = Math.max(0, stagePre.clientHeight - padY);
      const charWidth = fontSize * 0.605;

      return {
        cols: Math.max(24, Math.floor(innerW / charWidth)),
        rows: Math.max(12, Math.floor(innerH / lineHeight)),
      };
    };

    app.start({
      reducedMotion,
      getStageSize: measureStage,
      render(frame: string) {
        stagePre.textContent = frame;
      },
      setStatus(text: string) {
        stageStatus.textContent = text;
      },
      exit(finalMessage?: string) {
        stopActiveApp(finalMessage);
      },
    });
  };

  const openConsole = (secretMessage?: string): void => {
    if (!isOpen) {
      isOpen = true;
      panel.hidden = false;
      root.dataset.expanded = 'true';
    }

    if (secretMessage) {
      if (activeApp) stopActiveApp();
      appendOutput({ text: secretMessage, variant: 'bright' });
    }

    if (!activeApp) {
      input.focus();
    }
  };

  const closeConsole = (): void => {
    if (!isOpen) return;
    if (activeApp) {
      stopActiveApp();
    }
    isOpen = false;
    panel.hidden = true;
    root.dataset.expanded = 'false';
  };

  // Seed startup ASCII banner & hint
  for (const bannerLine of STARTUP_BANNER) {
    appendOutput({ text: bannerLine, variant: 'bright' });
  }
  appendOutput('');
  appendOutput({
    text: 'Type "help" to explore · Tab autocompletes · try "snake" or "weather"',
    variant: 'muted',
  });

  for (const trigger of openTriggers) {
    trigger.addEventListener('click', () => openConsole());
  }

  minimizeBtn?.addEventListener('click', (event) => {
    event.stopPropagation();
    root.dataset.minimized = 'true';
  });

  closeBtn?.addEventListener('click', closeConsole);
  stageQuitBtn?.addEventListener('click', () => {
    stopActiveApp('Returned to console.');
  });

  for (const btn of dpadBtns) {
    btn.addEventListener('click', () => {
      const dir = btn.dataset.dpadDir as Direction | undefined;
      if (dir && activeApp?.onDirection) {
        activeApp.onDirection(dir);
      }
    });
  }

  // Clicking inside the terminal body focuses the command input when in shell mode
  panel.addEventListener('click', (event) => {
    if (activeApp) return;
    if (
      event.target instanceof HTMLButtonElement ||
      event.target instanceof HTMLAnchorElement
    ) {
      return;
    }
    input.focus();
  });

  // Submit command
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const raw = input.value;
    const trimmed = raw.trim();
    input.value = '';

    if (trimmed) {
      history.push(trimmed);
      historyIndex = history.length;
      if (miniStatus) {
        miniStatus.textContent = `last: ${trimmed}`;
      }
    }

    appendOutput({ text: `>_ ${raw}`, variant: 'muted' });
    const result = runConsoleCommand(raw);

    if (result.action === 'clear') {
      output.innerHTML = '';
      return;
    }
    if (result.action === 'close') {
      closeConsole();
      return;
    }

    if (result.lines) {
      for (const line of result.lines) {
        appendOutput(line);
      }
    }

    if (result.navigate) {
      const { url, external } = result.navigate;
      if (external) {
        window.open(url, '_blank', 'noopener,noreferrer');
      } else {
        window.location.href = url;
      }
      return;
    }

    if (result.app) {
      startApp(result.app);
      return;
    }

    if (result.asyncTask) {
      const loadingEl = appendOutput({
        text: result.asyncTask.loadingText,
        variant: 'muted',
      });
      const asyncLines = await result.asyncTask.run();
      loadingEl.remove();
      for (const line of asyncLines) {
        appendOutput(line);
      }
    }
  });

  // Shell input shortcuts: Tab autocomplete, ↑/↓ history, Ctrl+L clear, Ctrl+C cancel line
  input.addEventListener('keydown', (event: KeyboardEvent) => {
    if (event.key === 'Tab') {
      event.preventDefault();
      const val = input.value.trim().toLowerCase();
      if (!val || val.includes(' ')) return;

      const matches = COMMAND_NAMES.filter((name) => name.startsWith(val));
      if (matches.length === 1) {
        input.value = matches[0];
      } else if (matches.length > 1) {
        appendOutput({ text: matches.join('  '), variant: 'muted' });
      }
      return;
    }

    if (event.ctrlKey && event.key.toLowerCase() === 'l') {
      event.preventDefault();
      output.innerHTML = '';
      return;
    }

    if (event.ctrlKey && event.key.toLowerCase() === 'c') {
      event.preventDefault();
      if (input.value) {
        appendOutput({ text: `>_ ${input.value}^C`, variant: 'muted' });
        input.value = '';
      }
      return;
    }

    if (event.key === 'ArrowUp') {
      if (history.length === 0) return;
      event.preventDefault();
      historyIndex = Math.max(0, historyIndex - 1);
      input.value = history[historyIndex] ?? '';
    } else if (event.key === 'ArrowDown') {
      if (history.length === 0) return;
      event.preventDefault();
      historyIndex = Math.min(history.length, historyIndex + 1);
      input.value = history[historyIndex] ?? '';
    }
  });

  // Global keyboard handler while console is open (Escape, Ctrl+C, or active app keys)
  window.addEventListener('keydown', (event: KeyboardEvent) => {
    if (!isOpen) return;

    if (activeApp) {
      if (event.ctrlKey && event.key.toLowerCase() === 'c') {
        event.preventDefault();
        stopActiveApp(`Stopped ${activeApp.name}.`);
        return;
      }
      if (event.key === 'Escape') {
        event.preventDefault();
        stopActiveApp(`Stopped ${activeApp.name}.`);
        return;
      }
      if (activeApp.onKeyDown?.(event)) {
        return;
      }
    }

    if (event.key === 'Escape') {
      closeConsole();
    }
  });

  // Easter egg secret unlock hook (Konami code or 5x footer copyright clicks)
  window.addEventListener('console:secret', (event: Event) => {
    const detail = (event as CustomEvent<SecretUnlockDetail>).detail;
    const label =
      detail?.trigger === 'konami'
        ? '[secret] Konami sequence accepted.'
        : '[secret] Hidden footer trigger accepted.';
    openConsole(label);
  });
}
