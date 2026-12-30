import type { ConsoleApp, ConsoleAppContext, Direction } from './types';

interface Point {
  x: number;
  y: number;
}

const BOARD_W = 24;
const BOARD_H = 12;
const TICK_MS = 130;
const BEST_SCORE_KEY = 'console:snake:best';

function loadBestScore(): number {
  try {
    const raw = localStorage.getItem(BEST_SCORE_KEY);
    const parsed = raw ? Number.parseInt(raw, 10) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

function saveBestScore(score: number): void {
  try {
    localStorage.setItem(BEST_SCORE_KEY, String(score));
  } catch {
    // Ignore storage failures in restricted browsing modes
  }
}

function isOpposite(a: Direction, b: Direction): boolean {
  return (
    (a === 'up' && b === 'down') ||
    (a === 'down' && b === 'up') ||
    (a === 'left' && b === 'right') ||
    (a === 'right' && b === 'left')
  );
}

/**
 * Playable retro ASCII Snake running directly inside the portfolio console.
 * Controls: Arrow keys / WASD (or inline mobile D-pad), P pause, R restart, Q quit.
 */
export function createSnakeApp(): ConsoleApp {
  let timer: number | null = null;
  let context: ConsoleAppContext | null = null;

  let snake: Point[] = [];
  let dir: Direction = 'right';
  let queuedDir: Direction = 'right';
  let food: Point = { x: 14, y: 6 };
  let score = 0;
  let best = loadBestScore();
  let paused = false;
  let gameOver = false;

  const stopTimer = (): void => {
    if (timer !== null) {
      window.clearInterval(timer);
      timer = null;
    }
  };

  const spawnFood = (): Point => {
    const occupied = new Set(snake.map((p) => `${p.x},${p.y}`));
    const free: Point[] = [];
    for (let y = 0; y < BOARD_H; y++) {
      for (let x = 0; x < BOARD_W; x++) {
        if (!occupied.has(`${x},${y}`)) {
          free.push({ x, y });
        }
      }
    }
    if (free.length === 0) return { x: 0, y: 0 };
    return free[Math.floor(Math.random() * free.length)];
  };

  const draw = (): void => {
    if (!context) return;

    const grid: string[][] = Array.from({ length: BOARD_H }, () =>
      Array.from({ length: BOARD_W }, () => ' '),
    );

    grid[food.y][food.x] = '*';
    for (let i = snake.length - 1; i >= 0; i--) {
      const seg = snake[i];
      grid[seg.y][seg.x] = i === 0 ? '@' : 'o';
    }

    const topBorder = `+${'-'.repeat(BOARD_W)}+`;
    const header = `SNAKE   SCORE: ${String(score).padStart(3, '0')}   BEST: ${String(best).padStart(3, '0')}`;

    const rows = [header, topBorder];
    for (let y = 0; y < BOARD_H; y++) {
      rows.push(`|${grid[y].join('')}|`);
    }
    rows.push(topBorder);

    if (gameOver) {
      rows.push('  GAME OVER! Press R to restart or Q to quit.');
    } else if (paused) {
      rows.push('  PAUSED — press P to resume.');
    }

    context.render(rows.join('\n'));
  };

  const tick = (): void => {
    if (paused || gameOver) return;

    dir = queuedDir;
    const head = snake[0];
    const next: Point = {
      x: head.x + (dir === 'right' ? 1 : dir === 'left' ? -1 : 0),
      y: head.y + (dir === 'down' ? 1 : dir === 'up' ? -1 : 0),
    };

    const hitWall =
      next.x < 0 || next.x >= BOARD_W || next.y < 0 || next.y >= BOARD_H;
    const willEat = next.x === food.x && next.y === food.y;

    // Exclude tail if it's moving away on this tick
    const bodyToCheck = willEat ? snake : snake.slice(0, -1);
    const hitSelf = bodyToCheck.some((seg) => seg.x === next.x && seg.y === next.y);

    if (hitWall || hitSelf) {
      gameOver = true;
      stopTimer();
      draw();
      return;
    }

    snake.unshift(next);
    if (willEat) {
      score += 10;
      if (score > best) {
        best = score;
        saveBestScore(best);
      }
      food = spawnFood();
    } else {
      snake.pop();
    }

    draw();
  };

  const resetGame = (): void => {
    stopTimer();
    snake = [
      { x: 6, y: 6 },
      { x: 5, y: 6 },
      { x: 4, y: 6 },
    ];
    dir = 'right';
    queuedDir = 'right';
    score = 0;
    paused = false;
    gameOver = false;
    food = spawnFood();
    draw();
    timer = window.setInterval(tick, TICK_MS);
  };

  const steer = (nextDir: Direction): void => {
    if (gameOver || paused) return;
    if (!isOpposite(dir, nextDir)) {
      queuedDir = nextDir;
    }
  };

  return {
    name: 'snake',
    needsControls: true,

    start(ctx) {
      context = ctx;
      ctx.setStatus('WASD / Arrows: move · P: pause · R: restart · Q: quit');
      resetGame();
    },

    onDirection(nextDir) {
      steer(nextDir);
    },

    onKeyDown(event) {
      const key = event.key.toLowerCase();

      if (key === 'arrowup' || key === 'w') {
        event.preventDefault();
        steer('up');
        return true;
      }
      if (key === 'arrowdown' || key === 's') {
        event.preventDefault();
        steer('down');
        return true;
      }
      if (key === 'arrowleft' || key === 'a') {
        event.preventDefault();
        steer('left');
        return true;
      }
      if (key === 'arrowright' || key === 'd') {
        event.preventDefault();
        steer('right');
        return true;
      }
      if (key === 'p' && !gameOver) {
        paused = !paused;
        draw();
        return true;
      }
      if (key === 'r') {
        resetGame();
        return true;
      }
      if (key === 'q') {
        context?.exit(`Snake exited. Final score: ${score} (Best: ${best}).`);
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
