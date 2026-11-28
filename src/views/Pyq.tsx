import React, { useEffect, useMemo, useState } from 'react';
import { PYQ, PYQ_SOURCE } from '../data/pyq';
import { MODULES, ALL_TOPICS } from '../data/modules';
import { go } from '../lib/store';
import Answer from '../components/Answer';
import { patternAnswer, questionAnswer, paperAnswer } from '../data/pyqAnswers';
import { PAPERS, PAPER_QS } from '../data/papers';
import type { PyqCluster } from '../data/types';
import { Chip } from '../components/ui';
import { ChartColumn, ListChecks, Search, Target, Repeat, BookOpen, ChevronDown, Layers } from '../components/Icon';

const byTopic = ALL_TOPICS.map(t => {
  const cl = PYQ.filter(p => p.topic === t.id);
  const qs = cl.flatMap(c => c.questions);
  return { t, count: qs.length, marks: qs.reduce((s, q) => s + (q.marks || 0), 0) };
});
const MAX = Math.max(...byTopic.map(x => x.count));
const TOTAL = PYQ.reduce((s, p) => s + p.questions.length, 0);

const EXTRA_KW: Record<string, string> = {
  'java-intro': 'jvm jdk jre bytecode platform independent jit buzzword robust compile compilation main public static void structure write once run anywhere',
  'data-types': 'data type primitive literal wrapper casting autoboxing operator precedence int double char bitwise shift ternary',
  'control': 'switch while do-while loop for break continue palindrome reverse month control statement iteration',
  'arrays-strings': 'array matrix string vector arraylist sort substring stringbuffer stringbuilder duplicate permutation character',
  'functions': 'command line argument varargs variable length function method',
  'oop-concepts': 'oop concept abstraction encapsulation inheritance polymorphism procedural function oriented object oriented design microservice',
  'classes-objects': 'class object constructor access modifier private public protected this garbage collection instantiation abstract class',
  'overloading': 'overloading compile time polymorphism passing objects parameter argument returning recursion recursive',
  'static-final-inner': 'static final inner nested anonymous class block',
  'inheritance': 'inheritance super multilevel hierarchical multiple single protected constructor order',
  'overriding': 'overriding dynamic method dispatch run time polymorphism final method',
  'packages': 'package classpath import access protection built-in',
  'interfaces': 'interface implements extends abstract class vs',
  'exceptions': 'exception try catch finally throw throws checked unchecked custom user defined arithmetic nullpointer numberformat',
  'patterns': 'design pattern singleton adapter',
  'solid': 'solid single responsibility open closed liskov substitution interface segregation dependency inversion',
  'swing': 'swing awt jframe jlabel jbutton jtextfield layout manager flowlayout borderlayout gridlayout mvc model view controller component container gui frame calculator',
  'events': 'event delegation listener actionlistener adapter source actionperformed mouse window',
  'jdbc': 'jdbc database driver connection statement preparedstatement resultset sql query insert crud login table',
};
function mapTopics(text: string) {
  const words = text.toLowerCase();
  return ALL_TOPICS.map(t => {
    const kws = (t.title + ' ' + t.subtopics.join(' ') + ' ' + (EXTRA_KW[t.id] || '')).toLowerCase().split(/[^a-z\-]+/).filter(w => w.length > 2 && !['and', 'the', 'with', 'using', 'java', 'introduction', 'class'].includes(w));
    const uniq = Array.from(new Set(kws));
    const score = uniq.reduce((s, k) => s + (words.includes(k) ? (k.length > 6 ? 2 : 1) : 0), 0);
    return { t, score };
  }).filter(x => x.score > 0).sort((a, b) => b.score - a.score).slice(0, 3);
}


const paperOf = (id: string) => PAPERS.find(p => p.id === id);
const clustersOf = (topicId: string) => PYQ.filter(p => p.topic === topicId);
const STATS = (topicId: string) => { const cl = clustersOf(topicId); const qs = cl.flatMap(c => c.questions); return { patterns: cl.length, questions: qs.length, marks: qs.reduce((s, q) => s + (q.marks || 0), 0) }; };

function Toggle({ open, onClick, children }: { open: boolean; onClick: () => void; children: React.ReactNode }) {
  return <button className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline underline-offset-4" onClick={onClick} aria-expanded={open}>{children}<ChevronDown size={14} className={`transition-transform ${open ? 'rotate-180' : ''}`} /></button>;
}

function Pattern({ c, n, open: forced }: { c: PyqCluster; n?: number; open?: boolean }) {
  const [open, setOpen] = useState(!!forced);
  const [own, setOwn] = useState<Record<number, boolean>>({});
  useEffect(() => { if (forced !== undefined) setOpen(forced); }, [forced]);
  const model = patternAnswer(c.id);
  return (
    <section id={c.id} className="card p-4 sm:p-5 scroll-mt-28">
      <div className="flex flex-wrap items-start gap-x-3 gap-y-1">
        <h3 className="font-semibold text-fg text-[1.05rem] leading-snug flex-1 min-w-[12rem]">{n ? <span className="text-subtle tabular-nums mr-2">{String(n).padStart(2, '0')}</span> : null}{c.title}</h3>
        <span className="text-xs text-muted tabular-nums pt-1">Asked {c.questions.length} {c.questions.length === 1 ? 'time' : 'times'}</span>
      </div>
      <p className="text-sm text-muted mt-2 flex gap-2"><span className="text-accent font-medium shrink-0">How to answer</span><span>{c.tip}</span></p>
      <div className="label mt-4 mb-1.5">How it is asked</div>
      <ol className="divide-y divide-line border-y border-line">
        {c.questions.map((x, i) => {
          const a = x.paper ? paperAnswer(x.key) : questionAnswer(c.id, i);
          return (
            <li key={i} className="py-2.5">
              <div className="flex items-start gap-3">
                <span className="text-xs text-subtle tabular-nums w-5 pt-[3px] shrink-0">{i + 1}</span>
                <div className="flex-1 min-w-0 text-[0.93rem] text-fg leading-snug">
                  {x.paper && <div className="flex flex-wrap items-center gap-1.5 mb-1"><span className="text-[0.7rem] font-medium px-1.5 py-0.5 rounded-md bg-accent-soft text-accent-strong">{paperOf(x.paper)?.short} · Q{x.no}</span>{x.co && <span className="text-[0.7rem] text-subtle">{x.co}{x.k ? ' · ' + x.k : ''}</span>}</div>}
                  {x.q}
                  {x.code && <pre className="mt-2 text-[0.8rem] leading-relaxed rounded-lg border border-line p-3 overflow-x-auto" style={{ background: 'var(--code-bg)' }}><code>{x.code}</code></pre>}
                </div>
                {x.marks ? <span className="text-xs font-mono text-muted shrink-0 pt-[3px] tabular-nums">{x.marks} marks</span> : null}
                {a && <button className="text-xs font-medium text-accent hover:underline underline-offset-4 shrink-0 pt-[3px]" onClick={() => setOwn({ ...own, [i]: !own[i] })} aria-expanded={!!own[i]}>{own[i] ? 'Hide answer' : 'Answer'}</button>}
              </div>
              {a && own[i] && <div className="mt-3 ml-8 pl-4 border-l-2 border-accent fade-up"><Answer src={a} /></div>}
            </li>
          );
        })}
      </ol>
      {model && (
        <div className="mt-3">
          <Toggle open={open} onClick={() => setOpen(!open)}>{open ? 'Hide model answer' : 'Model answer'}</Toggle>
          {open && <div className="mt-3 rounded-xl border border-line bg-elevated p-4 sm:p-5 fade-up"><Answer src={model} /></div>}
        </div>
      )}
    </section>
  );
}

function TopicWise({ topicId }: { topicId: string }) {
  const topic = ALL_TOPICS.find(t => t.id === topicId)!;
  const st = STATS(topicId); const cl = clustersOf(topicId);
  const [all, setAll] = useState<boolean | undefined>(undefined);
  useEffect(() => setAll(undefined), [topicId]);
  return (
    <div className="grid lg:grid-cols-[260px_minmax(0,1fr)] gap-8 items-start">
      <aside className="hidden lg:block sticky top-24 max-h-[calc(100dvh-8rem)] overflow-y-auto scrollbar-thin pr-1" aria-label="Topics">
        {MODULES.map(m => (
          <div key={m.n} className="mb-5">
            <div className="label mb-1.5 px-3">Module {m.n}</div>
            <ul>{m.topics.map(t => {
              const c = byTopic.find(x => x.t.id === t.id)!.count; const on = t.id === topicId;
              return <li key={t.id}><button onClick={() => go('pyq-' + t.id)} aria-current={on ? 'true' : undefined} className={`w-full flex items-center gap-2 pl-3 pr-2 h-9 text-left text-sm border-l-2 transition-colors ${on ? 'border-accent text-fg font-medium' : 'border-line text-muted hover:text-fg hover:border-subtle'}`}><span className="flex-1 min-w-0 truncate">{t.title}</span><span className={`text-xs tabular-nums ${c ? 'text-subtle' : 'text-subtle opacity-50'}`}>{c || '–'}</span></button></li>;
            })}</ul>
          </div>
        ))}
      </aside>
      <div className="min-w-0">
        <label className="lg:hidden block mb-5">
          <span className="label block mb-1">Topic</span>
          <select className="input w-full" value={topicId} onChange={e => go('pyq-' + e.target.value)} aria-label="Choose a topic">
            {MODULES.map(m => <optgroup key={m.n} label={`Module ${m.n}`}>{m.topics.map(t => <option key={t.id} value={t.id}>{t.title} ({byTopic.find(x => x.t.id === t.id)!.count})</option>)}</optgroup>)}
          </select>
        </label>
        <div className="flex flex-wrap items-end gap-x-6 gap-y-3 mb-6">
          <div className="min-w-0 flex-1">
            <div className="label">Module {topic.module} · {MODULES.find(m => m.n === topic.module)!.title}</div>
            <h2 className="text-2xl sm:text-[1.7rem] font-semibold tracking-tight text-fg leading-tight">{topic.title}</h2>
            <p className="text-sm text-muted mt-1.5 tabular-nums">{st.patterns} question patterns · {st.questions} questions{st.marks ? ` · ${st.marks} marks printed` : ''}</p>
          </div>
          <div className="flex gap-2">
            <button className="btn btn-sm" onClick={() => go('topic-' + topic.id)}><BookOpen size={14} />Study notes</button>
            {cl.length > 0 && <button className="btn btn-sm" onClick={() => setAll(all ? false : true)}><Layers size={14} />{all ? 'Collapse answers' : 'Expand all answers'}</button>}
          </div>
        </div>
        {cl.length === 0 ? (
          <div className="card-soft p-6 text-sm text-muted">The question banks have no questions on this topic. The notes cover it, and its flashcards and quiz are on the Practice tab of the topic page.</div>
        ) : (
          <div className="space-y-5">{cl.map((c, i) => <Pattern key={c.id} c={c} n={i + 1} open={all} />)}</div>
        )}
      </div>
    </div>
  );
}

function Analysis() {
  const [probe, setProbe] = useState('Explain dynamic method dispatch with an example.');
  const mapped = useMemo(() => mapTopics(probe), [probe]);
  const top = byTopic.slice().sort((a, b) => b.count - a.count).slice(0, 8);
  const clusters = PYQ.slice().sort((a, b) => b.questions.length - a.questions.length);
  return (
    <div className="space-y-6">
      <div className="grid lg:grid-cols-[1.3fr_1fr] gap-6">
        <section className="card p-5">
          <div className="flex items-baseline justify-between gap-3 mb-4"><h2 className="font-semibold text-fg">Topic heatmap</h2><span className="text-xs text-muted">Darker means asked more often. Select a topic to open its questions and answers.</span></div>
          <div className="space-y-2">
            {MODULES.map(m => (
              <div key={m.n} className="flex gap-2">
                <div className="w-9 shrink-0 rounded-lg bg-surface flex items-center justify-center text-xs font-semibold text-muted">M{m.n}</div>
                <div className="flex-1 grid grid-cols-2 sm:[grid-template-columns:repeat(var(--n),minmax(0,1fr))] gap-2" style={{ ["--n" as any]: m.topics.length }}>
                  {m.topics.map(t => {
                    const d = byTopic.find(x => x.t.id === t.id)!; const a = d.count / MAX;
                    return (
                      <button key={t.id} onClick={() => go('pyq-' + t.id)} className="rounded-xl p-2 text-left min-h-[84px] transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-[color:var(--accent)]" style={{ background: `color-mix(in srgb, var(--accent-strong) ${Math.round(8 + a * 72)}%, var(--surface))`, color: a > 0.45 ? '#fff' : 'var(--fg)' }} title={`${t.title}: open questions and answers`}>
                        <div className="text-[11px] font-medium leading-tight line-clamp-2 opacity-90">{t.title}</div>
                        <div className="text-xl font-semibold tabular-nums mt-1">{d.count}</div>
                        {d.marks > 0 && <div className="text-[10px] opacity-80">{d.marks} marks</div>}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>
        <section className="card p-5">
          <h2 className="font-semibold text-fg mb-4">Most repeated topics</h2>
          <ol className="space-y-3">{top.map((x, i) => (
            <li key={x.t.id}>
              <button className="w-full text-left group" onClick={() => go('pyq-' + x.t.id)}>
                <div className="flex items-baseline gap-2 text-sm"><span className="text-subtle tabular-nums">{i + 1}</span><span className="text-fg group-hover:text-accent flex-1 min-w-0 truncate">{x.t.title}</span><span className="font-semibold tabular-nums text-fg">{x.count}</span></div>
                <div className="h-1.5 rounded-full bg-surface-2 mt-1.5 overflow-hidden"><div className="h-full rounded-full bg-accent" style={{ width: `${(x.count / MAX) * 100}%` }} /></div>
              </button>
            </li>
          ))}</ol>
        </section>
      </div>
      <section className="card p-5">
        <h2 className="font-semibold text-fg flex items-center gap-2"><Repeat size={17} className="text-accent" />Questions that keep coming back</h2>
        <p className="text-sm text-muted mb-4">Each card groups re-worded versions of the same question. Master these patterns first.</p>
        <div className="grid md:grid-cols-2 gap-3">
          {clusters.slice(0, 12).map(c => (
            <div key={c.id} className="rounded-xl border border-line p-3">
              <div className="flex items-start gap-2"><div className="font-medium text-fg text-sm flex-1">{c.title}</div><span className="text-xs text-muted tabular-nums shrink-0">{c.questions.length} variants</span></div>
              <div className="text-xs text-muted mt-1.5">{c.tip}</div>
              <button className="text-xs text-accent mt-2 inline-flex items-center gap-1 hover:underline underline-offset-4" onClick={() => go('pyq-' + c.topic)}><BookOpen size={12} />Module {c.m} · {ALL_TOPICS.find(t => t.id === c.topic)?.title}</button>
            </div>
          ))}
        </div>
      </section>
      <section className="card p-5">
        <h2 className="font-semibold text-fg flex items-center gap-2"><Target size={17} className="text-accent" />Live topic mapper</h2>
        <p className="text-sm text-muted mb-3">Paste any exam question to see which syllabus topics it maps to.</p>
        <textarea className="input w-full h-20 py-2" value={probe} onChange={e => setProbe(e.target.value)} aria-label="Exam question" />
        <div className="mt-3 space-y-2">
          {mapped.length === 0 && <div className="text-sm text-subtle">No clear match yet. Try more keywords.</div>}
          {mapped.map(x => (
            <button key={x.t.id} className="w-full flex items-center gap-3 text-left group" onClick={() => go('pyq-' + x.t.id)}>
              <Chip muted>M{x.t.module}</Chip><span className="text-sm text-fg group-hover:text-accent flex-1 min-w-0 truncate">{x.t.title}</span>
              <div className="w-28 h-1.5 rounded-full bg-surface-2 overflow-hidden"><div className="h-full bg-accent" style={{ width: `${(x.score / mapped[0].score) * 100}%` }} /></div>
            </button>
          ))}
        </div>
      </section>
      <PaperTrend />
      <p className="text-xs text-subtle">Source: {PYQ_SOURCE}</p>
    </div>
  );
}


function ByPaper() {
  const [pid, setPid] = useState(PAPERS[0].id);
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const paper = PAPERS.find(p => p.id === pid)!;
  const qs = PAPER_QS.filter(q => q.paper === pid);
  const total = qs.reduce((s, q) => s + q.marks, 0);
  const mods = [1, 2, 3, 4].map(n => ({ n, qs: qs.filter(q => q.module === n) }));
  return (
    <div>
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-2 mb-5">
        {PAPERS.map(p => <button key={p.id} className={`tab shrink-0 ${pid === p.id ? 'tab-active' : ''}`} onClick={() => setPid(p.id)}>{p.short}</button>)}
      </div>
      <div className="flex flex-wrap items-end gap-x-6 gap-y-2 mb-5">
        <div className="min-w-0 flex-1">
          <div className="label">{paper.kind === 'university' ? 'University exam' : paper.kind === 'model' ? 'Model paper' : 'Internal exam'} · {paper.date}</div>
          <h2 className="text-2xl font-semibold tracking-tight text-fg leading-tight">{paper.title}</h2>
          <p className="text-sm text-muted mt-1.5">{paper.by}</p>
        </div>
        <div className="text-sm text-muted tabular-nums text-right">{paper.maxMarks} marks · {paper.duration}<br />{qs.length} questions listed</div>
      </div>
      {paper.note && <p className="text-xs text-subtle mb-4">{paper.note}</p>}
      <div className="grid sm:grid-cols-4 gap-2 mb-6">
        {mods.map(m => { const mk = m.qs.reduce((s, q) => s + q.marks, 0); return (
          <div key={m.n} className="rounded-xl border border-line p-3"><div className="label">Module {m.n}</div><div className="text-xl font-semibold tabular-nums text-fg">{mk}<span className="text-xs text-muted font-normal"> marks listed</span></div></div>
        ); })}
      </div>
      <div className="space-y-6 max-w-[920px]">
        {(['A', 'B'] as const).map(part => {
          const list = qs.filter(q => q.part === part);
          if (!list.length) return null;
          return (
            <section key={part}>
              <h3 className="font-semibold text-fg mb-2">Part {part}<span className="text-sm text-muted font-normal ml-2">{part === 'A' ? 'short answer' : 'long answer'} · {list.reduce((s, q) => s + q.marks, 0)} marks listed</span></h3>
              <ol className="card divide-y divide-line">
                {list.map(q => {
                  const a = paperAnswer(q.key) || patternAnswer(q.pattern);
                  const id = q.paper + q.no; const topic = ALL_TOPICS.find(t => t.id === q.topic);
                  return (
                    <li key={id} className="p-4">
                      <div className="flex items-start gap-3">
                        <span className="text-sm font-semibold text-fg tabular-nums w-9 shrink-0">Q{q.no}</span>
                        <div className="flex-1 min-w-0 text-[0.93rem] text-fg leading-snug">
                          {q.text}
                          {q.code && <pre className="mt-2 text-[0.8rem] leading-relaxed rounded-lg border border-line p-3 overflow-x-auto" style={{ background: 'var(--code-bg)' }}><code>{q.code}</code></pre>}
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2 text-xs text-muted">
                            <span>Module {q.module}</span>
                            {q.co && <span>{q.co}{q.k ? ' · ' + q.k : ''}</span>}
                            {topic && <button className="text-accent hover:underline underline-offset-4" onClick={() => go('pyq-' + topic.id)}>{topic.title}</button>}
                          </div>
                        </div>
                        <span className="text-xs font-mono text-muted tabular-nums shrink-0 pt-[3px]">{q.marks} marks</span>
                      </div>
                      {a && <div className="mt-2 ml-12"><Toggle open={!!open[id]} onClick={() => setOpen({ ...open, [id]: !open[id] })}>{open[id] ? 'Hide answer' : 'Answer'}</Toggle></div>}
                      {a && open[id] && <div className="mt-3 ml-12 pl-4 border-l-2 border-accent fade-up"><Answer src={a} /></div>}
                    </li>
                  );
                })}
              </ol>
            </section>
          );
        })}
      </div>
    </div>
  );
}

function PaperTrend() {
  const rows = PAPERS.map(p => ({ p, m: [1, 2, 3, 4].map(n => PAPER_QS.filter(q => q.paper === p.id && q.module === n).reduce((s, q) => s + q.marks, 0)) }));
  return (
    <section className="card p-5">
      <h2 className="font-semibold text-fg">Marks by module in each paper</h2>
      <p className="text-sm text-muted mb-3">Marks of every question listed in the paper, so a paper that offers a choice adds up to more than {PAPERS[0].maxMarks}.</p>
      <div className="overflow-x-auto"><table className="w-full text-sm tabular-nums">
        <thead><tr className="text-left text-muted"><th className="py-1.5 pr-3 font-medium">Paper</th>{[1, 2, 3, 4].map(n => <th key={n} className="py-1.5 px-2 font-medium text-right">M{n}</th>)}</tr></thead>
        <tbody>{rows.map(r => <tr key={r.p.id} className="border-t border-line"><td className="py-1.5 pr-3 text-fg whitespace-nowrap">{r.p.short}</td>{r.m.map((v, i) => <td key={i} className="py-1.5 px-2 text-right text-muted">{v}</td>)}</tr>)}</tbody>
      </table></div>
    </section>
  );
}

function AllQuestions() {
  const [mod, setMod] = useState(0);
  const [q, setQ] = useState('');
  const bank = PYQ.filter(p => (!mod || p.m === mod)).map(p => ({ ...p, questions: p.questions.filter(x => !q || x.q.toLowerCase().includes(q.toLowerCase())) })).filter(p => p.questions.length);
  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-4">
        <div className="flex gap-1 overflow-x-auto no-scrollbar">{[0, 1, 2, 3, 4].map(n => <button key={n} className={`tab ${mod === n ? 'tab-active' : ''}`} onClick={() => setMod(n)}>{n ? 'Module ' + n : 'All modules'}</button>)}</div>
        <div className="relative ml-auto w-full sm:w-72"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-subtle" /><input className="input w-full pl-9" placeholder="Search questions" value={q} onChange={e => setQ(e.target.value)} aria-label="Search questions" /></div>
      </div>
      <div className="space-y-5 max-w-[920px]">
        {bank.map(c => (
          <div key={c.id}>
            <div className="label mb-1.5 flex items-center gap-2">Module {c.m} · {ALL_TOPICS.find(t => t.id === c.topic)?.title}<button className="text-accent hover:underline underline-offset-4" onClick={() => go('pyq-' + c.topic)}>Open topic</button></div>
            <Pattern c={c} />
          </div>
        ))}
        {!bank.length && <div className="card-soft p-6 text-sm text-muted">No questions match</div>}
      </div>
    </div>
  );
}

const FIRST = byTopic.find(x => x.count > 0)!.t.id;

export default function Pyq({ route = 'pyq' }: { route?: string }) {
  const rest = route.startsWith('pyq-') ? route.slice(4) : '';
  const tab: 'topic' | 'papers' | 'analysis' | 'all' = rest === 'analysis' ? 'analysis' : rest === 'all' ? 'all' : rest === 'papers' ? 'papers' : 'topic';
  const topicId = ALL_TOPICS.some(t => t.id === rest) ? rest : FIRST;
  useEffect(() => { if (tab === 'topic' && rest && !ALL_TOPICS.some(t => t.id === rest)) location.replace('#pyq'); }, [route]);
  useEffect(() => { if (tab === 'topic') window.scrollTo({ top: 0 }); }, [topicId]);
  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-wrap items-end gap-4 mb-6">
        <div className="max-w-2xl">
          <div className="label">Previous year questions</div>
          <h1 className="text-3xl font-semibold tracking-tight text-fg">PYQ Analyzer</h1>
          <p className="text-muted mt-2">Every question from the PBCST304 question banks, the KTU model paper, the November 2025 semester exam and four internal exams. Browse by topic or by paper, and open the model answer for each.</p>
        </div>
        <span className="ml-auto text-sm text-muted tabular-nums">{PYQ.length} patterns · {TOTAL} questions</span>
      </div>
      <div className="flex gap-1 mb-7 border-b border-line" role="tablist">
        {([['topic', 'Topic-wise', Layers, 'pyq'], ['papers', 'By paper', BookOpen, 'pyq-papers'], ['analysis', 'Analysis', ChartColumn, 'pyq-analysis'], ['all', 'All questions', ListChecks, 'pyq-all']] as const).map(([k, l, I, h]) => (
          <button key={k} role="tab" aria-selected={tab === k} className={`tab-line ${tab === k ? 'tab-line-active' : ''}`} onClick={() => go(h)}><I size={16} />{l}</button>
        ))}
      </div>
      {tab === 'topic' ? <TopicWise topicId={topicId} /> : tab === 'papers' ? <ByPaper /> : tab === 'analysis' ? <Analysis /> : <AllQuestions />}
    </div>
  );
}
