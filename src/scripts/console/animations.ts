import type { ConsoleApp, ConsoleAppContext } from './types';

const MATRIX_CHARS = '01<>/{}[]$#*+=:;abcdefghijklmnopqrstuvwxyz';

/**
 * Full-screen ASCII Matrix digital rain animation.
 * Dynamically sizes its character grid to fill the entire console stage.
 */
export function createMatrixApp(): ConsoleApp {
  let timer: number | null = null;
  let context: ConsoleAppContext | null = null;

  const stopTimer = (): void => {
    if (timer !== null) {
      window.clearInterval(timer);
      timer = null;
    }
  };

  return {
    name: 'matrix',

    start(ctx) {
      context = ctx;
      const { cols, rows } = ctx.getStageSize();
      const width = Math.max(30, cols);
      const height = Math.max(14, rows);

      const drops = Array.from({ length: width }, () =>
        Math.floor(Math.random() * height),
      );
      const grid: string[][] = Array.from({ length: height }, () =>
        Array.from({ length: width }, () => ' '),
      );

      const step = (): void => {
        for (let r = 0; r < height; r++) {
          for (let c = 0; c < width; c++) {
            if (grid[r][c] !== ' ' && Math.random() < 0.22) {
              grid[r][c] = ' ';
            }
          }
        }

        for (let c = 0; c < width; c++) {
          const row = drops[c];
          if (row >= 0 && row < height) {
            const ch = MATRIX_CHARS[Math.floor(Math.random() * MATRIX_CHARS.length)];
            grid[row][c] = ch;
          }
          drops[c] = row + 1;
          if (drops[c] >= height && Math.random() > 0.7) {
            drops[c] = -Math.floor(Math.random() * 6);
          }
        }

        ctx.render(grid.map((row) => row.join('')).join('\n'));
      };

      // Pre-warm several ticks so the screen starts full of falling rain
      for (let i = 0; i < Math.min(height, 14); i++) step();

      ctx.setStatus('matrix rain · press Q or Ctrl+C to return');
      timer = window.setInterval(step, 90);
    },

    onKeyDown(event) {
      if (event.key.toLowerCase() === 'q') {
        context?.exit('Disconnected from the Matrix.');
        return true;
      }
      return false;
    },

    stop() {
      stopTimer();
      context = null;
    },
  };
}

/**
 * Left-trimmed (zero outer margin) frames so CSS flex centering places
 * the steaming mug dead-center in the console stage.
 */
const COFFEE_FRAMES: readonly string[] = [
  [
    '      (   (   (       ',
    '       )   )   )      ',
    '      (   (   (       ',
    '  .---------------.   ',
    '  |               |__ ',
    '  |    J A V A    |  |',
    '  |               |  |',
    '  |               |--\'',
    '  \\               /   ',
    '   `-------------`    ',
    '======================',
  ].join('\n'),
  [
    '       )   )   )      ',
    '      (   (   (       ',
    '       )   )   )      ',
    '  .---------------.   ',
    '  |               |__ ',
    '  |    J A V A    |  |',
    '  |               |  |',
    '  |               |--\'',
    '  \\               /   ',
    '   `-------------`    ',
    '======================',
  ].join('\n'),
  [
    '     (    )    (      ',
    '      )  (    )       ',
    '     (    )  (        ',
    '  .---------------.   ',
    '  |               |__ ',
    '  |    J A V A    |  |',
    '  |               |  |',
    '  |               |--\'',
    '  \\               /   ',
    '   `-------------`    ',
    '======================',
  ].join('\n'),
];

/**
 * Centered animated steaming ASCII coffee cup.
 */
export function createCoffeeApp(): ConsoleApp {
  let timer: number | null = null;
  let context: ConsoleAppContext | null = null;

  const stopTimer = (): void => {
    if (timer !== null) {
      window.clearInterval(timer);
      timer = null;
    }
  };

  return {
    name: 'coffee',

    start(ctx) {
      context = ctx;
      let frameIndex = 0;
      ctx.render(COFFEE_FRAMES[0]);

      ctx.setStatus('brewing... press Q or Ctrl+C to return');
      timer = window.setInterval(() => {
        frameIndex = (frameIndex + 1) % COFFEE_FRAMES.length;
        ctx.render(COFFEE_FRAMES[frameIndex]);
      }, 380);
    },

    onKeyDown(event) {
      if (event.key.toLowerCase() === 'q') {
        context?.exit('Coffee break complete.');
        return true;
      }
      return false;
    },

    stop() {
      stopTimer();
      context = null;
    },
  };
}
