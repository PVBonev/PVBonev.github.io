export type Direction = 'up' | 'down' | 'left' | 'right';

export interface OutputLine {
  text: string;
  variant?: 'default' | 'bright' | 'muted';
  /** Optional clickable URL rendered cleanly on this line */
  href?: string;
}

export interface ConsoleAppContext {
  /** Renders a complete multi-line ASCII frame into the live stage */
  render(frame: string): void;
  /** Updates the single-line hint/status bar beneath the stage */
  setStatus(text: string): void;
  /** Estimates available monospace columns & rows inside the live stage */
  getStageSize(): { cols: number; rows: number };
  /** Cleanly exits the active interactive app and restores the `>_` prompt */
  exit(finalMessage?: string): void;
  /** True when the user prefers reduced motion */
  readonly reducedMotion: boolean;
}

/**
 * Contract for interactive in-console apps (animations & games).
 * Similar to an interface in Java/C++: each app manages its own state and
 * cleans up any timers inside `stop()`.
 */
export interface ConsoleApp {
  readonly name: string;
  /** Show compact touch D-pad buttons while running on touch/narrow screens */
  readonly needsControls?: boolean;
  start(ctx: ConsoleAppContext): void;
  onKeyDown?(event: KeyboardEvent): boolean;
  onDirection?(dir: Direction): void;
  stop(): void;
}

export interface CommandResult {
  lines?: (string | OutputLine)[];
  action?: 'clear' | 'close';
  /** Navigates to a site route or opens a URL in a new tab */
  navigate?: { url: string; external?: boolean };
  /** Launches an interactive ConsoleApp (snake, matrix, coffee) */
  app?: ConsoleApp;
  /** Runs an asynchronous command (e.g., live weather or tech news) */
  asyncTask?: {
    loadingText: string;
    run: () => Promise<(string | OutputLine)[]>;
  };
}
