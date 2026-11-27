import React, { useEffect, useMemo, useRef, useState } from 'react';
import { MODULES } from '../data/modules';
import { PYQ } from '../data/pyq';
import { Md } from '../lib/md';
import { go } from '../lib/store';
import { ChevronLeft, ChevronRight, Maximize2, Minimize2, BookOpen } from '../components/Icon';
import Diagram from '../components/Diagrams';

type S = { kind: 'cover' | 'topic' | 'glance' | 'exam'; title: string; label: string; points: string[]; topicId?: string; diagram?: string; counts?: number[]; part?: string };
const DIAG: Record<string, string> = { 'java-intro': 'jdk-jre-jvm', 'classes-objects': 'access-matrix', 'inheritance': 'inheritance-types', 'overriding': 'uml-figure', 'exceptions': 'exception-hierarchy', 'events': 'delegation', 'jdbc': 'jdbc-arch', 'swing': 'mvc', 'oop-concepts': 'oop-pillars' };

function buildDeck(n: number): S[] {
  const m = MODULES.find(x => x.n === n)!;
  const deck: S[] = [{ kind: 'cover', title: m.title, label: 'Overview', points: m.topics.map(t => t.title) }];
  m.topics.forEach((t, ti) => {
    deck.push({ kind: 'topic', title: t.title, label: t.title, part: `Topic ${ti + 1} of ${m.topics.length}`, points: t.takeaways, topicId: t.id });
    if (DIAG[t.id]) deck.push({ kind: 'glance', title: t.title, label: 'Diagram', part: 'At a glance', points: [], topicId: t.id, diagram: DIAG[t.id] });
  });
  const top = PYQ.filter(p => p.m === n).sort((a, b) => b.questions.length - a.questions.length).slice(0, 5);
  deck.push({ kind: 'exam', title: 'Exam focus', label: 'Exam focus', part: 'Most repeated', points: top.map(p => `**${p.title}** — ${p.tip}`), counts: top.map(p => p.questions.length) });
  return deck;
}

const numeral = (i: number) => String(i + 1).padStart(2, '0');

function Slide({ s, n, mod, jump, deck }: { s: S; n: number; mod: number; jump: (k: number) => void; deck: S[] }) {
  const size = (min: number, vw: number, max: number) => ({ fontSize: `clamp(${min}rem, ${vw}cqw, ${max}rem)` });
  if (s.kind === 'cover') {
    return (
      <div className="slide grid md:grid-cols-[2fr_3fr] h-full">
        <div className="bg-accent-strong text-white p-6 sm:p-10 flex flex-col justify-between gap-6">
          <div className="text-sm text-white/80">PBCST304 · Object-Oriented Programming</div>
          <div>
            <div className="font-mono leading-none text-white/35" style={size(3.5, 11, 7)}>M{mod}</div>
            <h2 className="mt-3 font-semibold leading-[1.08] [text-wrap:balance]" style={size(1.6, 4.2, 3)}>{s.title}</h2>
          </div>
        </div>
        <div className="p-6 sm:p-10 flex flex-col justify-center min-h-0 overflow-y-auto">
          <div className="label mb-3">In this module</div>
          <ol className="divide-y divide-line border-y border-line">
            {s.points.map((p, i) => {
              const target = deck.findIndex(d => d.kind === 'topic' && d.title === p);
              return <li key={p}><button className="w-full flex items-baseline gap-4 py-3 text-left group" onClick={() => jump(target)}><span className="font-mono text-sm text-subtle tabular-nums">{numeral(i)}</span><span className="text-fg group-hover:text-accent transition-colors" style={size(1, 1.9, 1.35)}>{p}</span></button></li>;
            })}
          </ol>
        </div>
      </div>
    );
  }
  if (s.kind === 'glance') {
    return (
      <div className="slide h-full flex flex-col p-6 sm:p-10 gap-4">
        <div><div className="label">{s.part}</div><h2 className="font-semibold text-fg leading-tight mt-1" style={size(1.4, 3.2, 2.4)}>{s.title}</h2></div>
        <div className="flex-1 min-h-0 overflow-auto flex items-center"><div className="w-full"><Diagram id={s.diagram!} /></div></div>
      </div>
    );
  }
  const exam = s.kind === 'exam';
  const maxC = Math.max(...(s.counts || [1]));
  return (
    <div className="slide grid md:grid-cols-[2fr_3fr] h-full">
      <div className="p-6 sm:p-10 flex flex-col gap-4 border-b md:border-b-0 md:border-r border-line bg-surface">
        <div className="label">Module {mod} · {s.part}</div>
        <h2 className="font-semibold text-fg leading-[1.1] [text-wrap:balance]" style={size(1.5, 3.6, 2.6)}>{s.title}</h2>
        {s.topicId && <button className="btn btn-sm self-start mt-auto" onClick={() => go('topic-' + s.topicId)}><BookOpen size={14} />Open notes</button>}
        {exam && <button className="btn btn-sm self-start mt-auto" onClick={() => go('pyq')}><BookOpen size={14} />Open PYQ answers</button>}
      </div>
      <div className="p-6 sm:p-10 overflow-y-auto min-h-0">
        <ol className="space-y-3.5">
          {s.points.map((p, j) => (
            <li key={j} className="flex gap-4 items-start">
              <span className="font-mono text-sm text-accent tabular-nums pt-[0.35em] w-6 shrink-0">{numeral(j)}</span>
              <div className="min-w-0 flex-1">
                <div className="text-fg leading-snug [&_code]:font-mono [&_code]:text-accent [&_strong]:font-semibold" style={size(0.95, 1.75, 1.3)}><Md text={p} /></div>
                {exam && s.counts && <div className="mt-2 flex items-center gap-3"><div className="h-1 flex-1 max-w-[14rem] rounded-full bg-surface-2 overflow-hidden"><div className="h-full bg-accent rounded-full" style={{ width: `${(s.counts[j] / maxC) * 100}%` }} /></div><span className="text-xs text-muted tabular-nums">asked {s.counts[j]} times</span></div>}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

export default function Slides({ route }: { route: string }) {
  const mod = Math.min(4, Math.max(1, parseInt(route.split('-')[1] || '1') || 1));
  const deck = useMemo(() => buildDeck(mod), [mod]);
  const [i, setI] = useState(0);
  const [full, setFull] = useState(false);
  const touch = useRef<number | null>(null);
  useEffect(() => setI(0), [mod]);
  const goTo = (k: number) => setI(Math.max(0, Math.min(deck.length - 1, k)));
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('input,textarea,select')) return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); goTo(i + 1); }
      if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); goTo(i - 1); }
      if (e.key === 'Home') goTo(0);
      if (e.key === 'End') goTo(deck.length - 1);
      if (e.key === 'Escape') setFull(false);
    };
    addEventListener('keydown', k); return () => removeEventListener('keydown', k);
  });
  const rail = useRef<HTMLOListElement>(null);
  useEffect(() => { (rail.current?.children[i] as HTMLElement | undefined)?.scrollIntoView({ block: 'nearest' }); }, [i]);
  const m = MODULES.find(x => x.n === mod)!;
  return (
    <div className={full ? 'fixed inset-0 z-50 bg-[color:var(--bg)] p-3 sm:p-5 flex flex-col' : 'max-w-[1240px] mx-auto px-4 sm:px-6 py-8'}>
      <div className="flex flex-wrap items-end gap-x-6 gap-y-3 mb-5">
        {!full && <div className="mr-auto"><div className="label">High-yield revision</div><h1 className="text-3xl font-semibold text-fg tracking-tight">Slides</h1></div>}
        <div className="flex gap-1 overflow-x-auto no-scrollbar" role="tablist" aria-label="Module">{MODULES.map(x => <button key={x.n} role="tab" aria-selected={mod === x.n} className={`tab ${mod === x.n ? 'tab-active' : ''}`} onClick={() => location.replace('#slides-' + x.n)}>Module {x.n}</button>)}</div>
        <button className="btn btn-icon" onClick={() => setFull(!full)} aria-label={full ? 'Exit full screen' : 'Full screen'}>{full ? <Minimize2 size={16} /> : <Maximize2 size={16} />}</button>
      </div>
      <div className={`grid gap-5 ${full ? 'flex-1 min-h-0 lg:grid-cols-[220px_minmax(0,1fr)]' : 'lg:grid-cols-[240px_minmax(0,1fr)]'} items-start`}>
        <aside className={`hidden lg:block ${full ? 'h-full' : 'max-h-[560px]'} overflow-y-auto scrollbar-thin pr-1`} aria-label="Slides in this module">
          <div className="label mb-2 px-3">{m.short}</div>
          <ol ref={rail}>{deck.map((s, k) => (
            <li key={k}><button onClick={() => goTo(k)} aria-current={k === i ? 'true' : undefined} className={`w-full flex items-baseline gap-3 pl-3 pr-2 py-2 text-left border-l-2 transition-colors ${k === i ? 'border-accent' : 'border-line hover:border-subtle'}`}>
              <span className="font-mono text-xs text-subtle tabular-nums">{numeral(k)}</span>
              <span className={`text-sm leading-snug ${k === i ? 'text-fg font-medium' : 'text-muted'}`}>{s.kind === 'glance' ? s.title + ' · diagram' : s.label}</span>
            </button></li>
          ))}</ol>
        </aside>
        <div className={`min-w-0 flex flex-col ${full ? 'h-full' : ''}`}>
          <div className={`card overflow-hidden ${full ? 'flex-1 min-h-0' : 'md:aspect-[16/9] min-h-[460px]'} [container-type:inline-size]`}
            onTouchStart={e => { touch.current = e.touches[0].clientX; }}
            onTouchEnd={e => { if (touch.current === null) return; const dx = e.changedTouches[0].clientX - touch.current; touch.current = null; if (Math.abs(dx) > 50) goTo(i + (dx < 0 ? 1 : -1)); }}
            aria-roledescription="slide" aria-label={`${i + 1} of ${deck.length}`}>
            <div key={mod + '-' + i} className="h-full fade-up"><Slide s={deck[i]} n={i} mod={mod} jump={goTo} deck={deck} /></div>
          </div>
          <div className="mt-3 flex items-center gap-3">
            <button className="btn btn-icon" onClick={() => goTo(i - 1)} disabled={i === 0} aria-label="Previous slide"><ChevronLeft size={18} /></button>
            <div className="flex-1 h-1 rounded-full bg-surface-2 overflow-hidden" role="progressbar" aria-valuemin={1} aria-valuemax={deck.length} aria-valuenow={i + 1}><div className="h-full w-full bg-accent rounded-full origin-left transition-transform duration-300" style={{ transform: `scaleX(${(i + 1) / deck.length})` }} /></div>
            <span className="text-sm text-muted tabular-nums w-12 text-center">{i + 1} / {deck.length}</span>
            <button className="btn btn-icon" onClick={() => goTo(i + 1)} disabled={i === deck.length - 1} aria-label="Next slide"><ChevronRight size={18} /></button>
          </div>
          {!full && <p className="text-xs text-subtle mt-3">Arrow keys move between slides. On a phone, swipe.</p>}
        </div>
      </div>
    </div>
  );
}
