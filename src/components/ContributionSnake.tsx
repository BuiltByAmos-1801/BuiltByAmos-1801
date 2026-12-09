import { useEffect, useMemo, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';

const COLS = 44;
const ROWS = 7;

// Palette matching .github/workflows/snake.yml:
// #161b22,#30363d,#58a6ff,#7c3aed,#00e5ff
const LEVEL_COLORS = ['#161b22', '#30363d', '#58a6ff', '#7c3aed', '#00e5ff'];

interface Point {
  x: number;
  y: number;
}

function generateContributionGrid(): number[][] {
  const grid: number[][] = [];
  for (let y = 0; y < ROWS; y++) {
    const row: number[] = [];
    for (let x = 0; x < COLS; x++) {
      // Deterministic pseudo-random pattern with realistic contribution clusters
      const seed = Math.sin((x + 1) * 12.9898 + (y + 1) * 78.233) * 43758.5453;
      const frac = seed - Math.floor(seed);
      const level = frac < 0.34 ? 0 : frac < 0.56 ? 1 : frac < 0.76 ? 2 : frac < 0.9 ? 3 : 4;
      row.push(level);
    }
    grid.push(row);
  }
  return grid;
}

function buildSerpentinePath(): Point[] {
  const path: Point[] = [];
  for (let x = 0; x < COLS; x++) {
    if (x % 2 === 0) {
      for (let y = 0; y < ROWS; y++) path.push({ x, y });
    } else {
      for (let y = ROWS - 1; y >= 0; y--) path.push({ x, y });
    }
  }
  return path;
}

export function ContributionSnake() {
  const baseGrid = useMemo(() => generateContributionGrid(), []);
  const path = useMemo(() => buildSerpentinePath(), []);
  const [step, setStep] = useState(0);
  const [running, setRunning] = useState(true);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setStep((prev) => (prev + 1) % path.length);
    }, 95);
    return () => window.clearInterval(timer);
  }, [running, path.length]);

  const snakeBody = useMemo(() => {
    const len = 7;
    const body: Point[] = [];
    for (let i = 0; i < len; i++) {
      const idx = (step - i + path.length) % path.length;
      body.push(path[idx]);
    }
    return body;
  }, [step, path]);

  const eatenSet = useMemo(() => {
    const set = new Set<string>();
    for (let i = 0; i <= step; i++) {
      const p = path[i];
      set.add(`${p.x},${p.y}`);
    }
    return set;
  }, [step, path]);

  const eatenCount = useMemo(() => {
    let count = 0;
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        if (baseGrid[y][x] > 0 && eatenSet.has(`${x},${y}`)) {
          count++;
        }
      }
    }
    return count;
  }, [baseGrid, eatenSet]);

  return (
    <div className="rounded-xl border border-slate-800 bg-[#0d1117] p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#00e5ff] shadow-[0_0_8px_#00e5ff]" />
          <span className="font-mono text-xs font-medium text-slate-300">
            Contribution Flow Snake · Platane/snk Dark Palette
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs text-slate-400">
            {eatenCount} cells cleared
          </span>
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs font-medium text-slate-200 transition hover:border-blue-500/60 hover:text-blue-300"
          >
            {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {running ? 'Pause' : 'Play'}
          </button>
          <button
            type="button"
            onClick={() => setStep(0)}
            className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs font-medium text-slate-200 transition hover:border-violet-500/60 hover:text-violet-300"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>

      <div className="overflow-x-auto pb-1">
        <svg
          viewBox={`0 0 ${COLS * 14} ${ROWS * 14}`}
          className="mx-auto w-full min-w-[540px] max-w-4xl"
          role="img"
          aria-label="Animated contribution snake grid"
        >
          {baseGrid.map((row, y) =>
            row.map((level, x) => {
              const snakeIdx = snakeBody.findIndex((p) => p.x === x && p.y === y);
              const isEaten = eatenSet.has(`${x},${y}`);
              let fill = isEaten ? '#0f141c' : LEVEL_COLORS[level];
              let rx = 2.5;

              if (snakeIdx === 0) {
                fill = '#00e5ff';
                rx = 4;
              } else if (snakeIdx > 0) {
                fill = snakeIdx < 3 ? '#58a6ff' : '#7c3aed';
                rx = 3;
              }

              return (
                <rect
                  key={`${x}-${y}`}
                  x={x * 14 + 1}
                  y={y * 14 + 1}
                  width={11}
                  height={11}
                  rx={rx}
                  fill={fill}
                  opacity={snakeIdx > 0 ? Math.max(0.45, 1 - snakeIdx * 0.08) : 1}
                />
              );
            }),
          )}
        </svg>
      </div>
    </div>
  );
}
