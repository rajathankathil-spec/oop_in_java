import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Play, Pause, StepBack, StepForward, RotateCcw } from './Icon';

export function useStepper(n: number, baseMs = 1100) {
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const t = useRef<number | null>(null);
  useEffect(() => { setI(0); setPlaying(false); }, [n]);
  useEffect(() => {
    if (!playing) return;
    if (i >= n - 1) { setPlaying(false); return; }
    t.current = window.setTimeout(() => setI(x => Math.min(n - 1, x + 1)), baseMs / speed);
    return () => { if (t.current) clearTimeout(t.current); };
  }, [playing, i, n, speed, baseMs]);
  const next = useCallback(() => { setPlaying(false); setI(x => Math.min(n - 1, x + 1)); }, [n]);
  const prev = useCallback(() => { setPlaying(false); setI(x => Math.max(0, x - 1)); }, []);
  const reset = useCallback(() => { setPlaying(false); setI(0); }, []);
  const toggle = useCallback(() => { setPlaying(p => { if (!p && i >= n - 1) setI(0); return !p; }); }, [i, n]);
  return { i, setI: (v: number) => { setPlaying(false); setI(v); }, playing, toggle, next, prev, reset, speed, setSpeed, n };
}
export type StepperState = ReturnType<typeof useStepper>;

export function StepControls({ s, label }: { s: StepperState; label?: string }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current?.closest('[data-stepper]') as HTMLElement | null;
    if (!el) return;
    const k = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('textarea,input,select')) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); s.next(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); s.prev(); }
      else if (e.key === ' ') { e.preventDefault(); s.toggle(); }
    };
    el.addEventListener('keydown', k);
    return () => el.removeEventListener('keydown', k);
  }, [s]);
  const pct = s.n > 1 ? (s.i / (s.n - 1)) * 100 : 100;
  return (
    <div ref={root} className="flex flex-wrap items-center gap-2">
      <button className="btn btn-icon btn-primary" onClick={s.toggle} aria-label={s.playing ? 'Pause' : 'Play'}>{s.playing ? <Pause size={16} /> : <Play size={16} />}</button>
      <button className="btn btn-icon" onClick={s.prev} disabled={s.i === 0} aria-label="Step back"><StepBack size={16} /></button>
      <button className="btn btn-icon" onClick={s.next} disabled={s.i >= s.n - 1} aria-label="Step forward"><StepForward size={16} /></button>
      <button className="btn btn-icon btn-ghost" onClick={s.reset} aria-label="Restart"><RotateCcw size={15} /></button>
      <div className="flex items-center gap-1 rounded-[10px] border border-line p-0.5" role="group" aria-label="Speed">
        {[0.5, 1, 2].map(v => <button key={v} className={`px-2 h-7 rounded-md text-xs font-medium ${s.speed === v ? 'bg-accent-soft text-accent' : 'text-muted hover:text-fg'}`} onClick={() => s.setSpeed(v)}>{v}×</button>)}
      </div>
      <div className="flex items-center gap-2 flex-1 min-w-[140px]">
        <input type="range" min={0} max={Math.max(0, s.n - 1)} value={s.i} onChange={e => s.setI(+e.target.value)} className="flex-1 accent-[color:var(--accent)]" aria-label="Scrub steps" style={{ background: 'transparent' }} />
        <span className="text-xs text-muted tabular-nums whitespace-nowrap">{label ?? 'Step'} {s.i + 1}/{s.n}</span>
      </div>
      <div className="sr-only" aria-live="polite">{Math.round(pct)}%</div>
    </div>
  );
}
