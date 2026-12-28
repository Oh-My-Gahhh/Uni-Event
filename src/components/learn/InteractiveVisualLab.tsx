import { useState } from 'react';
import { LessonChapter } from '@/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { RotateCcw, Sparkles, StepForward, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';

interface InteractiveVisualLabProps {
  visualType: LessonChapter['visualType'];
}

function QuadraticExplorer() {
  const [a, setA] = useState(1);
  const [b, setB] = useState(-2);
  const [c, setC] = useState(-2);

  const w = 360;
  const h = 210;
  const cx = w / 2;
  const cy = h / 2 + 12;
  const scale = 20;

  const points: string[] = [];
  for (let px = -9; px <= 9; px += 0.25) {
    const py = a * px * px + b * px + c;
    const sx = cx + px * scale;
    const sy = cy - py * scale;
    if (sy >= -20 && sy <= h + 20) {
      points.push(`${sx.toFixed(1)},${sy.toFixed(1)}`);
    }
  }

  const safeA = Math.abs(a) < 0.05 ? 0.05 : a;
  const vx = -b / (2 * safeA);
  const vy = a * vx * vx + b * vx + c;
  const disc = b * b - 4 * a * c;
  const rootLabel =
    disc > 0.01 ? '2 Real Roots' : Math.abs(disc) <= 0.01 ? '1 Equal Root' : 'Complex Roots';

  return (
    <div className="rounded-2xl border border-brand-200 bg-gradient-to-br from-violet-50 via-white to-fuchsia-50 p-4 sm:p-5 dark:border-brand-500/25 dark:from-[#211740] dark:via-[#17102E] dark:to-[#28163A]">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-brand-600 dark:text-brand-300" />
          <span className="font-display text-sm font-bold text-brand-900 dark:text-brand-50">
            Live Parabola Lab
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="solid">Δ = {disc.toFixed(1)}</Badge>
          <Badge variant={disc >= 0 ? 'emerald' : 'rose'}>{rootLabel}</Badge>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-[1.2fr_1fr] items-center">
        <svg viewBox={`0 0 ${w} ${h}`} className="w-full rounded-xl bg-[#1A1035] border border-brand-300/40 shadow-inner">
          {/* Grid */}
          {Array.from({ length: 19 }, (_, i) => i - 9).map((gx) => (
            <line
              key={`gx-${gx}`}
              x1={cx + gx * scale}
              y1={0}
              x2={cx + gx * scale}
              y2={h}
              stroke="rgba(255,255,255,0.06)"
            />
          ))}
          {Array.from({ length: 11 }, (_, i) => i - 5).map((gy) => (
            <line
              key={`gy-${gy}`}
              x1={0}
              y1={cy - gy * scale}
              x2={w}
              y2={cy - gy * scale}
              stroke="rgba(255,255,255,0.06)"
            />
          ))}
          {/* Axes */}
          <line x1={0} y1={cy} x2={w} y2={cy} stroke="#a78bfa" strokeWidth={1.5} strokeOpacity={0.7} />
          <line x1={cx} y1={0} x2={cx} y2={h} stroke="#a78bfa" strokeWidth={1.5} strokeOpacity={0.7} />
          {/* Curve */}
          <polyline
            fill="none"
            stroke="#fbbf24"
            strokeWidth={3.2}
            strokeLinecap="round"
            points={points.join(' ')}
          />
          {/* Vertex dot */}
          <circle
            cx={cx + vx * scale}
            cy={cy - vy * scale}
            r={5.5}
            fill="#34d399"
            stroke="#ffffff"
            strokeWidth={2}
          />
        </svg>

        <div className="space-y-3">
          <div className="rounded-xl bg-brand-900 px-3 py-2 text-center font-mono text-sm font-bold text-amber-300">
            y = {a.toFixed(1)}x² {b >= 0 ? '+' : '−'} {Math.abs(b).toFixed(1)}x {c >= 0 ? '+' : '−'}{' '}
            {Math.abs(c).toFixed(1)}
          </div>
          {[
            { label: 'a (Curvature)', val: a, min: -2, max: 2, step: 0.5, set: setA, color: 'accent-violet-600' },
            { label: 'b (Tilt)', val: b, min: -4, max: 4, step: 0.5, set: setB, color: 'accent-fuchsia-600' },
            { label: 'c (Height)', val: c, min: -4, max: 4, step: 0.5, set: setC, color: 'accent-amber-500' },
          ].map((ctrl) => (
            <label key={ctrl.label} className="block text-xs font-semibold text-brand-900 dark:text-brand-100">
              <div className="flex justify-between mb-1">
                <span>{ctrl.label}</span>
                <span className="font-mono text-brand-600 dark:text-brand-300">{ctrl.val.toFixed(1)}</span>
              </div>
              <input
                type="range"
                min={ctrl.min}
                max={ctrl.max}
                step={ctrl.step}
                value={ctrl.val}
                onChange={(e) => ctrl.set(parseFloat(e.target.value))}
                className={cn('w-full cursor-pointer', ctrl.color)}
              />
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}

function AtomExplorer() {
  const [selected, setSelected] = useState<'proton' | 'neutron' | 'electron'>('electron');
  const info = {
    proton: {
      title: 'Proton (+1 Charge)',
      desc: 'Lives tightly packed inside the nucleus. The proton count gives each element its unique atomic number!',
      color: 'from-rose-500 to-orange-500',
    },
    neutron: {
      title: 'Neutron (0 Charge)',
      desc: 'Neutral stabilizer sitting next to protons so positive charges don’t tear the nucleus apart!',
      color: 'from-slate-500 to-indigo-600',
    },
    electron: {
      title: 'Electron (−1 Charge)',
      desc: 'Zips around energy shells near the speed of light and forms chemical bonds with neighboring atoms!',
      color: 'from-sky-500 to-cyan-500',
    },
  }[selected];

  return (
    <div className="rounded-2xl border border-sky-200 bg-gradient-to-br from-sky-50 via-white to-cyan-50 p-5 dark:border-sky-500/25 dark:from-[#0F223A] dark:via-[#17102E] dark:to-[#102938]">
      <div className="grid gap-5 md:grid-cols-[200px_1fr] items-center">
        <div className="relative mx-auto flex h-44 w-44 items-center justify-center rounded-full bg-[#0C1D3A] shadow-inner">
          <div className="absolute h-36 w-36 rounded-full border border-sky-400/45 animate-spin" style={{ animationDuration: '9s' }}>
            <span className="absolute -top-2 left-1/2 h-4 w-4 -translate-x-1/2 rounded-full bg-cyan-400 shadow-[0_0_12px_#22d3ee]" />
          </div>
          <div className="absolute h-24 w-24 rounded-full border border-violet-400/50 animate-spin" style={{ animationDuration: '5.5s', animationDirection: 'reverse' }}>
            <span className="absolute -bottom-1.5 left-1/2 h-3.5 w-3.5 -translate-x-1/2 rounded-full bg-amber-300 shadow-[0_0_10px_#fde047]" />
          </div>
          <div className="relative flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-rose-500 to-purple-600 text-xs font-bold text-white shadow-[0_0_20px_#f43f5e]">
            +p / n
          </div>
        </div>
        <div className="space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-sky-600">
            Click a Particle to Inspect
          </p>
          <div className="flex flex-wrap gap-2">
            {(['proton', 'neutron', 'electron'] as const).map((p) => (
              <button
                key={p}
                onClick={() => setSelected(p)}
                className={cn(
                  'rounded-full px-3.5 py-1.5 text-xs font-bold capitalize transition-all',
                  selected === p
                    ? 'bg-sky-600 text-white shadow-md scale-105'
                    : 'bg-white border border-sky-200 text-sky-800 hover:bg-sky-100 dark:border-sky-500/30 dark:bg-[#20173D] dark:text-sky-200 dark:hover:bg-sky-500/20'
                )}
              >
                {p}
              </button>
            ))}
          </div>
          <div className={cn('rounded-2xl bg-gradient-to-r p-4 text-white shadow-md', info.color)}>
            <h4 className="font-display text-base font-bold">{info.title}</h4>
            <p className="mt-1 text-sm text-white/95 leading-relaxed">{info.desc}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function BinarySearchExplorer() {
  const arr = [4, 11, 18, 23, 31, 42, 56, 68, 79, 91];
  const [target, setTarget] = useState(56);
  const [low, setLow] = useState(0);
  const [high, setHigh] = useState(arr.length - 1);
  const [steps, setSteps] = useState(0);
  const [found, setFound] = useState(false);

  const mid = Math.floor((low + high) / 2);

  const reset = (newTarget = target) => {
    setTarget(newTarget);
    setLow(0);
    setHigh(arr.length - 1);
    setSteps(0);
    setFound(false);
  };

  const stepSearch = () => {
    if (found || low > high) return;
    setSteps((s) => s + 1);
    if (arr[mid] === target) {
      setFound(true);
    } else if (arr[mid] < target) {
      setLow(mid + 1);
    } else {
      setHigh(mid - 1);
    }
  };

  return (
    <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-teal-50 p-5 dark:border-emerald-500/25 dark:from-[#0E2823] dark:via-[#17102E] dark:to-[#0F2A2B]">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <h4 className="font-display text-sm font-bold text-emerald-950 dark:text-emerald-200">
            Interactive Binary Search Stepper
          </h4>
          <p className="text-xs text-emerald-700 dark:text-emerald-300/90">
            Click any value as target, then watch the search space cut in half!
          </p>
        </div>
        <Badge variant="emerald">Steps: {steps}</Badge>
      </div>

      <div className="grid grid-cols-5 sm:grid-cols-10 gap-2 mb-4">
        {arr.map((num, idx) => {
          const outOfRange = idx < low || idx > high;
          const isMid = idx === mid && !outOfRange;
          const isFound = found && idx === mid;
          return (
            <button
              key={num}
              onClick={() => reset(num)}
              className={cn(
                'relative flex flex-col items-center justify-center rounded-xl py-2.5 text-sm font-bold transition-all border-2',
                isFound
                  ? 'bg-emerald-500 border-emerald-600 text-white scale-110 shadow-lg'
                  : isMid
                    ? 'bg-amber-400 border-amber-500 text-brand-900 scale-105 shadow-md'
                    : outOfRange
                      ? 'bg-slate-100 border-slate-200 text-slate-400 opacity-50 dark:bg-slate-800/50 dark:border-slate-700 dark:text-slate-500'
                      : num === target
                        ? 'bg-white border-brand-500 text-brand-700 dark:bg-[#20173D] dark:text-brand-200'
                        : 'bg-white border-emerald-200 text-emerald-900 hover:border-emerald-400 dark:bg-[#20173D] dark:border-emerald-500/30 dark:text-emerald-200 dark:hover:border-emerald-400'
              )}
            >
              <span>{num}</span>
              <span className="text-[9px] font-medium opacity-75">[{idx}]</span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
          Target: <span className="font-mono font-bold text-brand-700 dark:text-brand-300">{target}</span> • Mid check:{' '}
          <span className="font-mono font-bold text-amber-700 dark:text-amber-300">{arr[mid]}</span>
          {found && <span className="ml-2 text-emerald-600 font-bold">✓ Found in {steps} steps!</span>}
        </p>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" onClick={() => reset()}>
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </Button>
          <Button size="sm" variant="emerald" onClick={stepSearch} disabled={found}>
            <StepForward className="h-3.5 w-3.5" /> Step
          </Button>
        </div>
      </div>
    </div>
  );
}

function CircuitExplorer() {
  const [voltage, setVoltage] = useState(12);
  const [resistance, setResistance] = useState(4);
  const current = voltage / resistance;
  const glow = Math.min(1, current / 6);

  return (
    <div className="rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 via-white to-orange-50 p-5 dark:border-amber-500/25 dark:from-[#2C1F0E] dark:via-[#17102E] dark:to-[#2C1810]">
      <div className="grid gap-5 md:grid-cols-[160px_1fr] items-center">
        <div className="mx-auto flex h-36 w-36 flex-col items-center justify-center rounded-2xl bg-[#1E1433] p-4 shadow-inner">
          <div
            className="flex h-16 w-16 items-center justify-center rounded-full transition-all duration-200"
            style={{
              backgroundColor: `rgba(251, 191, 36, ${0.22 + glow * 0.78})`,
              boxShadow: `0 0 ${14 + glow * 38}px rgba(251, 191, 36, ${glow})`,
            }}
          >
            <Zap className="h-8 w-8 text-white" />
          </div>
          <span className="mt-3 font-mono text-xs font-bold text-amber-300">
            I = {current.toFixed(2)} A
          </span>
        </div>

        <div className="space-y-3">
          <h4 className="font-display text-sm font-bold text-amber-950 dark:text-amber-200">
            Interactive Ohm’s Law Bulb Lab (V = I × R)
          </h4>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            <div className="flex justify-between mb-1">
              <span>Voltage (V)</span>
              <span className="font-mono text-amber-700 dark:text-amber-300">{voltage} V</span>
            </div>
            <input
              type="range"
              min={3}
              max={24}
              value={voltage}
              onChange={(e) => setVoltage(Number(e.target.value))}
              className="w-full accent-amber-500 cursor-pointer"
            />
          </label>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            <div className="flex justify-between mb-1">
              <span>Resistance (Ω)</span>
              <span className="font-mono text-rose-600 dark:text-rose-400">{resistance} Ω</span>
            </div>
            <input
              type="range"
              min={1}
              max={12}
              value={resistance}
              onChange={(e) => setResistance(Number(e.target.value))}
              className="w-full accent-rose-500 cursor-pointer"
            />
          </label>
        </div>
      </div>
    </div>
  );
}

function TrigExplorer() {
  const [deg, setDeg] = useState(35);
  const rad = (deg * Math.PI) / 180;
  const sinV = Math.sin(rad);
  const cosV = Math.cos(rad);
  const tanV = deg === 90 ? '∞' : Math.tan(rad).toFixed(2);
  const r = 74;
  const x = 90 + cosV * r;
  const y = 115 - sinV * r;

  return (
    <div className="rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50 via-white to-sky-50 p-5 dark:border-indigo-500/25 dark:from-[#16173B] dark:via-[#17102E] dark:to-[#10253B]">
      <div className="grid gap-5 md:grid-cols-[200px_1fr] items-center">
        <svg viewBox="0 0 185 135" className="w-full rounded-xl bg-[#181038] shadow-inner">
          <circle cx={90} cy={115} r={r} fill="none" stroke="rgba(255,255,255,0.12)" strokeDasharray="4 4" />
          <line x1={12} y1={115} x2={175} y2={115} stroke="rgba(255,255,255,0.3)" />
          <line x1={90} y1={115} x2={x} y2={115} stroke="#38bdf8" strokeWidth={3} />
          <line x1={x} y1={115} x2={x} y2={y} stroke="#fb7185" strokeWidth={3} />
          <line x1={90} y1={115} x2={x} y2={y} stroke="#fbbf24" strokeWidth={3} />
          <circle cx={x} cy={y} r={5} fill="#fde047" />
        </svg>
        <div className="space-y-3">
          <h4 className="font-display text-sm font-bold text-indigo-950 dark:text-indigo-200">
            Right Triangle & Unit Angle Explorer
          </h4>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            <div className="flex justify-between mb-1">
              <span>Angle θ</span>
              <span className="font-mono font-bold text-indigo-700 dark:text-indigo-300">{deg}°</span>
            </div>
            <input
              type="range"
              min={5}
              max={85}
              value={deg}
              onChange={(e) => setDeg(Number(e.target.value))}
              className="w-full accent-indigo-600 cursor-pointer"
            />
          </label>
          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-xl bg-rose-50 border border-rose-200 p-2 text-center dark:bg-rose-500/15 dark:border-rose-500/30">
              <p className="text-[10px] font-bold text-rose-600 dark:text-rose-300">sin θ</p>
              <p className="font-mono text-sm font-extrabold text-rose-800 dark:text-rose-200">{sinV.toFixed(2)}</p>
            </div>
            <div className="rounded-xl bg-sky-50 border border-sky-200 p-2 text-center dark:bg-sky-500/15 dark:border-sky-500/30">
              <p className="text-[10px] font-bold text-sky-600 dark:text-sky-300">cos θ</p>
              <p className="font-mono text-sm font-extrabold text-sky-800 dark:text-sky-200">{cosV.toFixed(2)}</p>
            </div>
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-2 text-center dark:bg-amber-500/15 dark:border-amber-500/30">
              <p className="text-[10px] font-bold text-amber-600 dark:text-amber-300">tan θ</p>
              <p className="font-mono text-sm font-extrabold text-amber-800 dark:text-amber-200">{tanV}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StageExplorer({ type }: { type: 'story-arc' | 'ecosystem' }) {
  const stages =
    type === 'story-arc'
      ? [
          { label: 'Hook', desc: 'Open with curiosity, motion, or an unexpected problem.', icon: '🪝' },
          { label: 'Rising', desc: 'Stakes climb as characters face tougher choices.', icon: '📈' },
          { label: 'Climax', desc: 'The decisive turning point with peak emotional energy.', icon: '⚡' },
          { label: 'Resolve', desc: 'Echo the opening with growth and clarity.', icon: '🌅' },
        ]
      : [
          { label: 'Sun Energy', desc: 'Powers photosynthesis as Earth’s primary energy source.', icon: '☀️' },
          { label: 'Producers', desc: 'Plants convert light into 100% stored food energy.', icon: '🌿' },
          { label: 'Herbivores', desc: 'Receive ~10% of the energy from plants they eat.', icon: '🦓' },
          { label: 'Predators', desc: 'Top level retains ~1% — that’s why they are fewer!', icon: '🦁' },
        ];
  const [idx, setIdx] = useState(0);

  return (
    <div className="rounded-2xl border border-brand-200 bg-gradient-to-br from-brand-50 via-white to-rose-50 p-5 dark:border-brand-500/25 dark:from-[#211740] dark:via-[#17102E] dark:to-[#2B1426]">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
        {stages.map((s, i) => (
          <button
            key={s.label}
            onClick={() => setIdx(i)}
            className={cn(
              'rounded-xl border-2 p-2.5 text-center transition-all',
              idx === i
                ? 'border-brand-600 bg-brand-600 text-white shadow-md scale-[1.03]'
                : 'border-brand-100 bg-white text-brand-900 hover:bg-brand-50 dark:border-brand-500/25 dark:bg-[#20173D] dark:text-brand-100 dark:hover:bg-[#2B1F50]'
            )}
          >
            <div className="text-xl mb-0.5">{s.icon}</div>
            <div className="text-xs font-bold">{s.label}</div>
          </button>
        ))}
      </div>
      <div className="rounded-xl bg-white border border-brand-100 p-3.5 text-sm text-slate-700 font-medium dark:border-brand-500/20 dark:bg-[#20173D] dark:text-slate-200">
        <span className="font-bold text-brand-700 dark:text-brand-300">{stages[idx].label}:</span> {stages[idx].desc}
      </div>
    </div>
  );
}

export function InteractiveVisualLab({ visualType }: InteractiveVisualLabProps) {
  switch (visualType) {
    case 'quadratic':
      return <QuadraticExplorer />;
    case 'atom':
      return <AtomExplorer />;
    case 'binary-search':
      return <BinarySearchExplorer />;
    case 'circuit':
      return <CircuitExplorer />;
    case 'trig':
      return <TrigExplorer />;
    case 'story-arc':
      return <StageExplorer type="story-arc" />;
    case 'ecosystem':
      return <StageExplorer type="ecosystem" />;
    default:
      return <QuadraticExplorer />;
  }
}
