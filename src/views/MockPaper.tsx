import React, { useEffect, useMemo, useState } from 'react';
import { PAPERS, PAPER_QS } from '../data/papers';
import type { PaperQ } from '../data/papers';
import { paperAnswer, patternAnswer } from '../data/pyqAnswers';
import Answer from '../components/Answer';
import { usePersist } from '../lib/store';
import { Clock, Play, RotateCcw, Trophy, ChevronDown, Shuffle } from '../components/Icon';

// ---------- paper generation (seeded, so a refresh gives the same paper) ----------
const rng = (seed: number) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const shuffle = <T,>(a: T[], r: () => number) => { const x = a.slice(); for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };

type Unit = { id: string; module: number; parts: PaperQ[]; from: string; adapted: boolean };
const short = (id: string) => PAPERS.find(p => p.id === id)!.short;

// Part A in KTU is short concept questions, so drop the internal-exam program-writing ones
const PART_A = PAPER_QS.filter(q => q.part === 'A' && !(/^(write|create|design|define a java class)\b/i.test(q.text) || /\bwrite a short java program\b/i.test(q.text)) && q.text.length < 330);
const UNITS: Unit[] = (() => {
  const out: Unit[] = [];
  for (const pid of ['sem25', 'model24']) {
    const b = PAPER_QS.filter(q => q.paper === pid && q.part === 'B');
    for (const n of new Set(b.map(q => parseInt(q.no)))) {
      const parts = b.filter(q => parseInt(q.no) === n);
      if (parts.reduce((s, q) => s + q.marks, 0) === 6) out.push({ id: pid + n, module: parts[0].module, parts, from: short(pid) + ' · Q' + n, adapted: false });
    }
  }
  for (const q of PAPER_QS.filter(q => q.part === 'B' && PAPERS.find(p => p.id === q.paper)!.kind === 'series'))
    out.push({ id: q.paper + q.no, module: q.module, parts: [{ ...q, marks: 6 }], from: short(q.paper) + ' · Q' + q.no, adapted: q.marks !== 6 });
  return out;
})();

type Paper = { a: PaperQ[]; b: { module: number; options: Unit[] }[] };
function makePaper(seed: number): Paper {
  const r = rng(seed);
  const a: PaperQ[] = [];
  for (const m of [1, 2, 3, 4]) {
    const pool = shuffle(PART_A.filter(q => q.module === m), r); const used = new Set<string>();
    for (const q of pool) { if (used.has(q.pattern)) continue; used.add(q.pattern); a.push({ ...q, marks: 2 }); if (used.size === 2) break; }
  }
  const b = [1, 2, 3, 4].map(m => {
    const pool = shuffle(UNITS.filter(u => u.module === m), r); const used = new Set<string>(); const options: Unit[] = [];
    for (const u of pool) { const sig = u.parts[0].pattern; if (used.has(sig)) continue; used.add(sig); options.push(u); if (options.length === 2) break; }
    return { module: m, options };
  });
  return { a, b };
}

// ---------- session ----------
type Session = { phase: 'intro' | 'exam' | 'review'; seed: number; start: number; timed: boolean; pick: Record<number, number>; text: Record<string, string>; marks: Record<string, number> };
const FRESH: Session = { phase: 'intro', seed: 1, start: 0, timed: true, pick: {}, text: {}, marks: {} };
const DURATION = 150 * 60 * 1000;
const fmt = (ms: number) => { const s = Math.max(0, Math.floor(ms / 1000)); return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map(v => String(v).padStart(2, '0')).join(':'); };
const answerOf = (q: PaperQ) => paperAnswer(q.key) || patternAnswer(q.pattern);

function Code({ code }: { code?: string }) { return code ? <pre className="mt-2 text-[0.8rem] leading-relaxed rounded-lg border border-line p-3 overflow-x-auto" style={{ background: 'var(--code-bg)' }}><code>{code}</code></pre> : null; }

function Sheet({ children }: { children: React.ReactNode }) {
  return <div className="card p-5 sm:p-7">{children}</div>;
}

function Header({ paper, timer }: { paper?: Paper; timer?: React.ReactNode }) {
  return (
    <div className="text-center border-b border-line pb-4 mb-5">
      <div className="label">Practice paper · KTU pattern, 2024 scheme</div>
      <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-fg mt-1">PBCST304 Object Oriented Programming</h2>
      <div className="flex flex-wrap justify-between gap-x-6 gap-y-1 mt-3 text-sm text-muted"><span>Max. marks: <b className="text-fg">40</b></span><span>Duration: <b className="text-fg">2 hours 30 minutes</b></span>{timer}</div>
    </div>
  );
}

function Intro({ s, set }: { s: Session; set: (v: Session) => void }) {
  return (
    <Sheet>
      <Header />
      <div className="grid sm:grid-cols-2 gap-4 text-sm">
        <div className="rounded-xl border border-line p-4"><div className="font-semibold text-fg">Part A · 16 marks</div><p className="text-muted mt-1">Eight short questions of 2 marks each, two from every module. All are compulsory.</p></div>
        <div className="rounded-xl border border-line p-4"><div className="font-semibold text-fg">Part B · 24 marks</div><p className="text-muted mt-1">Each module gives two questions of 6 marks, and you answer any one from each module. A question can be split into parts such as 4 + 2.</p></div>
      </div>
      <ul className="text-sm text-muted mt-4 space-y-1.5 list-disc pl-5">
        <li>The paper is built from real questions of the model paper, the semester exam and the internal exams, so each attempt is different.</li>
        <li>Write your answers in the boxes, or on paper. When you submit, you see the model answers and mark yourself.</li>
        <li>Questions taken from internal exams are scaled to the KTU marks, and a small tag tells you where each came from.</li>
      </ul>
      <label className="flex items-center gap-2 text-sm text-fg mt-5"><input type="checkbox" checked={s.timed} onChange={e => set({ ...s, timed: e.target.checked })} />Run the 2 hour 30 minute timer</label>
      <div className="flex flex-wrap gap-2 mt-5">
        <button className="btn btn-primary" onClick={() => set({ ...FRESH, phase: 'exam', seed: Math.floor(Math.random() * 1e9) + 1, start: Date.now(), timed: s.timed })}><Play size={15} />Start the paper</button>
      </div>
    </Sheet>
  );
}

function Exam({ s, set, paper }: { s: Session; set: (v: Session) => void; paper: Paper }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const left = DURATION - (now - s.start);
  useEffect(() => { if (s.timed && left <= 0) set({ ...s, phase: 'review' }); }, [left <= 0]);
  const box = (k: string, rows = 4) => <textarea className="input w-full mt-2 py-2 text-sm" rows={rows} placeholder="Write your answer here (optional)" value={s.text[k] || ''} onChange={e => set({ ...s, text: { ...s.text, [k]: e.target.value } })} aria-label="Your answer" />;
  const picked = Object.keys(s.pick).length;
  return (
    <Sheet>
      <Header timer={s.timed ? <span className={`inline-flex items-center gap-1.5 font-mono tabular-nums ${left < 600000 ? 'text-bad' : 'text-fg'}`}><Clock size={14} />{fmt(left)}</span> : <span>Untimed</span>} />
      <h3 className="font-semibold text-fg">Part A <span className="text-muted font-normal text-sm">Answer all questions. Each carries 2 marks.</span></h3>
      <ol className="mt-3 divide-y divide-line border-y border-line">
        {paper.a.map((q, i) => (
          <li key={i} className="py-3">
            <div className="flex gap-3"><span className="font-semibold text-fg w-6 shrink-0 tabular-nums">{i + 1}</span>
              <div className="flex-1 min-w-0 text-[0.93rem] text-fg leading-snug">{q.text}<Code code={q.code} />{box('a' + i, 3)}</div>
              <span className="text-xs text-muted shrink-0 tabular-nums">{q.co} · 2</span></div>
          </li>
        ))}
      </ol>
      <h3 className="font-semibold text-fg mt-8">Part B <span className="text-muted font-normal text-sm">Answer any one full question from each module. Each carries 6 marks.</span></h3>
      <div className="mt-3 space-y-6">
        {paper.b.map((blk, bi) => (
          <div key={bi}>
            <div className="label mb-2">Module {blk.module}</div>
            <div className="space-y-3">
              {blk.options.map((u, oi) => {
                const on = s.pick[bi] === oi; const num = 9 + bi * 2 + oi;
                return (
                  <div key={u.id} className={`rounded-xl border p-4 transition-colors ${on ? 'border-accent bg-accent-soft' : 'border-line'}`}>
                    <div className="flex items-start gap-3">
                      <span className="font-semibold text-fg w-6 shrink-0 tabular-nums">{num}</span>
                      <div className="flex-1 min-w-0 space-y-3">
                        {u.parts.map((p, pi) => (
                          <div key={pi} className="text-[0.93rem] text-fg leading-snug">
                            <div className="flex gap-2">{u.parts.length > 1 && <span className="text-muted">({String.fromCharCode(97 + pi)})</span>}<div className="flex-1 min-w-0">{p.text}<Code code={p.code} /></div><span className="text-xs text-muted tabular-nums shrink-0">{p.marks} marks</span></div>
                            {on && box(`b${bi}.${oi}.${pi}`, p.marks >= 4 || p.code !== undefined || /program|code/i.test(p.text) ? 8 : 4)}
                          </div>
                        ))}
                        {u.adapted && <div className="text-xs text-subtle">Adapted from {u.from}, which carried more marks.</div>}
                      </div>
                    </div>
                    <div className="mt-3 ml-9"><button className={`btn btn-sm ${on ? 'btn-primary' : ''}`} onClick={() => set({ ...s, pick: { ...s.pick, [bi]: oi } })} aria-pressed={on}>{on ? 'Attempting this question' : 'Attempt this question'}</button></div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-3 mt-8 pt-5 border-t border-line">
        <span className="text-sm text-muted">{picked} of 4 Part B questions chosen</span>
        <button className="btn btn-primary ml-auto" onClick={() => { if (picked < 4 && !confirm('You have not chosen a question in every module. Submit anyway?')) return; set({ ...s, phase: 'review' }); }}>Submit and see answers</button>
      </div>
    </Sheet>
  );
}

function MarkInput({ id, max, s, set }: { id: string; max: number; s: Session; set: (v: Session) => void }) {
  return (
    <label className="inline-flex items-center gap-1.5 text-xs text-muted">Your marks
      <input type="number" min={0} max={max} step={0.5} className="input w-16 h-8 px-2 text-sm tabular-nums" value={s.marks[id] ?? ''} onChange={e => { const v = e.target.value === '' ? undefined : Math.min(max, Math.max(0, Number(e.target.value))); const m = { ...s.marks }; if (v === undefined) delete m[id]; else m[id] = v; set({ ...s, marks: m }); }} />
      <span className="tabular-nums">/ {max}</span>
    </label>
  );
}

function Review({ s, set, paper }: { s: Session; set: (v: Session) => void; paper: Paper }) {
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const aTotal = paper.a.reduce((t, _, i) => t + (s.marks['a' + i] || 0), 0);
  const bTotal = paper.b.reduce((t, blk, bi) => { const oi = s.pick[bi]; if (oi === undefined) return t; return t + blk.options[oi].parts.reduce((x, _, pi) => x + (s.marks[`b${bi}.${oi}.${pi}`] || 0), 0); }, 0);
  const total = aTotal + bTotal;
  const Ans = ({ id, q }: { id: string; q: PaperQ }) => { const a = answerOf(q); return a ? <div className="mt-2"><button className="text-sm font-medium text-accent hover:underline underline-offset-4 inline-flex items-center gap-1" onClick={() => setOpen({ ...open, [id]: !open[id] })} aria-expanded={!!open[id]}>{open[id] ? 'Hide model answer' : 'Model answer'}<ChevronDown size={14} className={open[id] ? 'rotate-180' : ''} /></button>{open[id] && <div className="mt-2 rounded-xl border border-line bg-elevated p-4 fade-up"><Answer src={a} /></div>}</div> : null; };
  return (
    <div className="space-y-5">
      <div className="card-soft p-6 text-center pop">
        <Trophy size={32} className="mx-auto text-accent" />
        <div className="text-3xl font-semibold text-fg mt-2 tabular-nums">{total} / 40</div>
        <p className="text-sm text-muted mt-1 tabular-nums">Part A {aTotal} / 16 · Part B {bTotal} / 24</p>
        <p className="text-sm text-muted mt-2">Compare your answer with the model answer under each question, then enter the marks you would give yourself. KTU marks the way you do here: points for each correct step, not an all or nothing mark.</p>
        <div className="flex flex-wrap justify-center gap-2 mt-4">
          <button className="btn" onClick={() => set({ ...s, phase: 'exam' })}>Back to the paper</button>
          <button className="btn btn-primary" onClick={() => set({ ...FRESH, phase: 'exam', seed: Math.floor(Math.random() * 1e9) + 1, start: Date.now(), timed: s.timed })}><Shuffle size={15} />New paper</button>
          <button className="btn" onClick={() => set({ ...FRESH, timed: s.timed })}><RotateCcw size={15} />Exit</button>
        </div>
      </div>
      <Sheet>
        <h3 className="font-semibold text-fg">Part A</h3>
        <ol className="mt-3 divide-y divide-line border-y border-line">
          {paper.a.map((q, i) => (
            <li key={i} className="py-3">
              <div className="flex gap-3"><span className="font-semibold w-6 shrink-0 tabular-nums">{i + 1}</span><div className="flex-1 min-w-0 text-[0.93rem] leading-snug">{q.text}<Code code={q.code} />
                {s.text['a' + i] && <div className="mt-2 text-sm rounded-lg bg-surface p-3 whitespace-pre-wrap"><div className="label mb-1">Your answer</div>{s.text['a' + i]}</div>}
                <Ans id={'a' + i} q={q} />
                <div className="mt-2"><MarkInput id={'a' + i} max={2} s={s} set={set} /></div></div></div>
            </li>
          ))}
        </ol>
        <h3 className="font-semibold text-fg mt-7">Part B</h3>
        <div className="mt-3 space-y-5">
          {paper.b.map((blk, bi) => {
            const oi = s.pick[bi]; const u = blk.options[oi ?? 0];
            return (
              <div key={bi} className="rounded-xl border border-line p-4">
                <div className="label mb-2">Module {blk.module} · {oi === undefined ? 'no question chosen' : 'question ' + (9 + bi * 2 + oi) + ' attempted'}</div>
                {oi === undefined && <p className="text-sm text-muted mb-3">You did not choose a question here. Try the first one below as a practice run.</p>}
                {u.parts.map((p, pi) => { const id = `b${bi}.${oi ?? 0}.${pi}`; return (
                  <div key={pi} className="py-2">
                    <div className="flex gap-2 text-[0.93rem] leading-snug">{u.parts.length > 1 && <span className="text-muted">({String.fromCharCode(97 + pi)})</span>}<div className="flex-1 min-w-0">{p.text}<Code code={p.code} /></div><span className="text-xs text-muted shrink-0">{p.marks} marks</span></div>
                    {s.text[id] && <div className="mt-2 text-sm rounded-lg bg-surface p-3 whitespace-pre-wrap"><div className="label mb-1">Your answer</div>{s.text[id]}</div>}
                    <Ans id={id} q={p} />
                    {oi !== undefined && <div className="mt-2"><MarkInput id={id} max={p.marks} s={s} set={set} /></div>}
                  </div>
                ); })}
                <div className="text-xs text-subtle mt-1">{u.from}{u.adapted ? ' (marks adapted)' : ''}</div>
              </div>
            );
          })}
        </div>
      </Sheet>
    </div>
  );
}

export default function MockPaper() {
  const [s, setS] = usePersist<Session>('mock-session', FRESH);
  const paper = useMemo(() => makePaper(s.seed), [s.seed]);
  const set = (v: Session) => setS(v);
  if (s.phase === 'intro') return <Intro s={s} set={set} />;
  if (s.phase === 'exam') return <Exam s={s} set={set} paper={paper} />;
  return <Review s={s} set={set} paper={paper} />;
}
