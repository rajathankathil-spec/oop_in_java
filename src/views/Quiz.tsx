import React, { useMemo, useState } from 'react';
import { QUIZ } from '../data/practice';
import { MODULES, ALL_TOPICS } from '../data/modules';
import type { QuizQ } from '../data/types';
import { HL } from '../lib/highlight';
import { Md } from '../lib/md';
import { usePersist, openInCompiler } from '../lib/store';
import { CircleCheck, CircleX, Flame, Trophy, RotateCcw, ArrowRight, Play, Shuffle } from '../components/Icon';
import { SectionTitle } from '../components/ui';
import MockPaper from './MockPaper';

export function QuizCard({ q, n, total, onAnswer, picked: pickedProp }: { q: QuizQ; n: number; total: number; onAnswer?: (ok: boolean, idx: number) => void; picked?: number | null }) {
  const [own, setOwn] = useState<number | null>(null);
  const picked = pickedProp !== undefined ? pickedProp : own;
  const choose = (i: number) => { if (picked !== null) return; setOwn(i); onAnswer?.(i === q.answer, i); };
  const topic = ALL_TOPICS.find(t => t.id === q.topic);
  return (
    <div className="card p-5">
      <div className="flex items-center gap-2 text-xs text-muted mb-2"><span className="chip">{q.kind === 'output' ? 'Predict the output' : 'Concept'}</span><span>Q{n}/{total}</span><span className="ml-auto truncate">{topic?.title}</span></div>
      <div className="font-semibold text-fg text-[1.05rem]"><Md text={q.q} /></div>
      {q.code && <pre className="code-pre code-surface bg-code-bg p-3 mt-3 overflow-x-auto scrollbar-thin text-[0.78rem]"><HL code={q.code} /></pre>}
      <div className="grid gap-2 mt-4">
        {q.options.map((o, i) => {
          const isAns = i === q.answer, isPick = i === picked;
          const state = picked === null ? '' : isAns ? 'border-[color:var(--good)] bg-good-soft' : isPick ? 'border-[color:var(--bad)] bg-bad-soft' : 'opacity-60';
          return (
            <button key={i} disabled={picked !== null} onClick={() => choose(i)} className={`text-left rounded-xl border border-line px-3 py-2.5 transition-colors ${picked === null ? 'hover:border-accent hover:bg-accent-soft' : ''} ${state}`}>
              <span className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-md border border-line bg-elevated text-xs font-semibold flex items-center justify-center shrink-0">{String.fromCharCode(65 + i)}</span>
                <span className={`min-w-0 ${q.kind === 'output' ? 'font-mono text-[0.85rem] whitespace-pre-wrap' : 'text-sm'} text-fg`}>{o}</span>
                {picked !== null && isAns && <CircleCheck size={18} className="ml-auto text-good shrink-0" />}
                {picked !== null && isPick && !isAns && <CircleX size={18} className="ml-auto text-bad shrink-0" />}
              </span>
            </button>
          );
        })}
      </div>
      {picked !== null && (
        <div className={`mt-4 rounded-xl px-4 py-3 fade-up ${picked === q.answer ? 'bg-good-soft' : 'bg-bad-soft'}`}>
          <div className={`font-semibold text-sm ${picked === q.answer ? 'text-good' : 'text-bad'}`}>{picked === q.answer ? 'Correct!' : `Not quite — the answer is ${String.fromCharCode(65 + q.answer)}.`}</div>
          <p className="text-sm text-fg mt-1"><Md text={q.explain} /></p>
          {q.code && <button className="btn btn-sm mt-3" onClick={() => openInCompiler({ code: q.code!, title: 'Quiz Q' + n, visualize: q.kind === 'output' })}><Play size={13} />Run it step by step</button>}
        </div>
      )}
    </div>
  );
}

export default function Quiz() {
  const [mode, setMode] = usePersist<'quiz' | 'mock'>('quiz-mode', 'quiz');
  if (mode === 'mock') return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
      <SectionTitle eyebrow="Exam practice" title="Quiz" />
      <ModeTabs mode={mode} setMode={setMode} />
      <MockPaper />
    </div>
  );
  return <QuizPractice mode={mode} setMode={setMode} />;
}

function ModeTabs({ mode, setMode }: { mode: 'quiz' | 'mock'; setMode: (m: 'quiz' | 'mock') => void }) {
  return <div className="flex gap-1 mb-5 border-b border-line" role="tablist">{([['quiz', 'Practice quiz'], ['mock', 'Mock paper']] as const).map(([k, l]) => <button key={k} role="tab" aria-selected={mode === k} className={`tab-line ${mode === k ? 'tab-line-active' : ''}`} onClick={() => setMode(k)}>{l}</button>)}</div>;
}

function QuizPractice({ mode, setMode }: { mode: 'quiz' | 'mock'; setMode: (m: 'quiz' | 'mock') => void }) {
  const [mod, setMod] = useState(0);
  const [seed, setSeed] = useState(0);
  const list = useMemo(() => { const l = QUIZ.filter(q => !mod || q.m === mod); return seed ? l.slice().sort(() => Math.random() - 0.5) : l; }, [mod, seed]);
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [streak, setStreak] = useState(0);
  const [best, setBest] = usePersist('quiz-best-streak', 0);
  const reset = (m = mod, s = seed) => { setMod(m); setSeed(s); setI(0); setAnswers({}); setStreak(0); };
  const q = list[i];
  const score = list.filter(x => answers[x.id] === x.answer).length;
  const finished = i >= list.length;
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
      <SectionTitle eyebrow="Active recall" title="Quiz" right={<div className="flex items-center gap-3 text-sm"><span className="flex items-center gap-1 text-warn"><Flame size={16} />{streak}</span><span className="flex items-center gap-1 text-muted"><Trophy size={15} />best {best}</span></div>} />
      <ModeTabs mode={mode} setMode={setMode} />
      <div className="flex flex-wrap gap-2 mb-5">
        <div className="flex gap-1 overflow-x-auto no-scrollbar">{[0, ...MODULES.map(m => m.n)].map(n => <button key={n} className={`tab ${mod === n ? 'tab-active' : ''}`} onClick={() => reset(n)}>{n ? 'Module ' + n : 'All'}</button>)}</div>
        <button className="btn btn-sm ml-auto" onClick={() => reset(mod, seed + 1)}><Shuffle size={14} />Shuffle</button>
      </div>
      <div className="h-2 rounded-full bg-surface-2 overflow-hidden mb-5"><div className="h-full w-full bg-accent origin-left transition-transform duration-300" style={{ transform: `scaleX(${Math.min(i, list.length) / list.length})` }} /></div>
      {finished ? (
        <div className="card-soft p-8 text-center pop">
          <Trophy size={36} className="mx-auto text-accent" />
          <div className="text-3xl font-semibold text-fg mt-3 tabular-nums">{score} / {list.length}</div>
          <p className="text-muted mt-1">{score === list.length ? 'Perfect score!' : score >= list.length * 0.7 ? 'Strong work — review the ones you missed.' : 'Keep going — revisit the notes for the topics you missed.'}</p>
          <button className="btn btn-primary mt-5" onClick={() => reset()}><RotateCcw size={15} />Try again</button>
        </div>
      ) : (
        <>
          <QuizCard key={q.id + seed} q={q} n={i + 1} total={list.length} picked={answers[q.id] ?? null} onAnswer={(ok, idx) => {
            setAnswers(a => ({ ...a, [q.id]: idx }));
            if (ok) { const s = streak + 1; setStreak(s); if (s > best) setBest(s); } else setStreak(0);
          }} />
          <div className="flex justify-between items-center mt-4">
            <span className="text-sm text-muted tabular-nums">Score {score}</span>
            <button className="btn btn-primary" disabled={answers[q.id] === undefined} onClick={() => { setI(i + 1); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>{i === list.length - 1 ? 'See result' : 'Next question'}<ArrowRight size={15} /></button>
          </div>
        </>
      )}
    </div>
  );
}
