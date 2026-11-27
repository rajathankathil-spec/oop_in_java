import React, { useEffect, useMemo } from 'react';
import { MODULES, ALL_TOPICS } from '../data/modules';
import { TRACES } from '../data/traces';
import { CUSTOM_ANIMS } from '../anims/Anims';
import TraceViewer from '../components/TraceViewer';
import { go, openInCompiler } from '../lib/store';
import { BookOpen, Terminal, ChevronLeft, ChevronRight } from '../components/Icon';

type Item = { id: string; title: string; desc: string; topic: string; module: number; code?: string };

function buildList(): Item[] {
  const seen = new Set<string>(); const out: Item[] = [];
  const add = (id: string, topic: string, module: number) => {
    if (seen.has(id)) return;
    const c = CUSTOM_ANIMS[id]; const t = TRACES.find(x => x.id === id);
    if (c) out.push({ id, title: c.title, desc: c.desc, topic, module });
    else if (t) out.push({ id, title: t.title, desc: t.desc, topic, module, code: t.code });
    else return;
    seen.add(id);
  };
  for (const t of ALL_TOPICS) for (const a of t.anims) add(a, t.id, t.module);
  for (const t of TRACES) { const tp = ALL_TOPICS.find(x => x.id === t.topic); if (tp) add(t.id, tp.id, tp.module); }
  return out;
}
const LIST = buildList();
export const ANIM_COUNT = LIST.length;

export default function Animations({ route }: { route: string }) {
  const rest = route.startsWith('animations-') ? route.slice(11) : '';
  const cur = LIST.find(a => a.id === rest) || LIST[0];
  const idx = LIST.indexOf(cur);
  const topic = ALL_TOPICS.find(t => t.id === cur.topic)!;
  const prev = LIST[idx - 1], next = LIST[idx + 1];
  const byModule = useMemo(() => MODULES.map(m => ({ m, items: LIST.filter(a => a.module === m.n) })), []);
  useEffect(() => { window.scrollTo({ top: 0 }); }, [cur.id]);
  const Custom = CUSTOM_ANIMS[cur.id];
  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-8">
      <div className="mb-7 max-w-2xl">
        <div className="label">Step by step</div>
        <h1 className="text-3xl font-semibold tracking-tight text-fg">Animations</h1>
        <p className="text-muted mt-2">{LIST.length} animations across the four modules. Pick one, then play it, step through it or change the speed.</p>
      </div>
      <div className="grid lg:grid-cols-[280px_minmax(0,1fr)] gap-8 items-start">
        <aside className="hidden lg:block sticky top-24 max-h-[calc(100dvh-8rem)] overflow-y-auto scrollbar-thin pr-1" aria-label="Animations">
          {byModule.map(({ m, items }) => (
            <div key={m.n} className="mb-5">
              <div className="label mb-1.5 px-3">Module {m.n} · {m.short}</div>
              <ul>{items.map(a => {
                const on = a.id === cur.id;
                return <li key={a.id}><button onClick={() => go('animations-' + a.id)} aria-current={on ? 'true' : undefined} className={`w-full text-left pl-3 pr-2 py-2 border-l-2 transition-colors ${on ? 'border-accent' : 'border-line hover:border-subtle'}`}>
                  <span className={`block text-sm leading-snug ${on ? 'text-fg font-medium' : 'text-muted'}`}>{a.title}</span>
                  <span className="block text-xs text-subtle truncate">{ALL_TOPICS.find(t => t.id === a.topic)!.title}</span>
                </button></li>;
              })}</ul>
            </div>
          ))}
        </aside>
        <div className="min-w-0">
          <label className="lg:hidden block mb-5">
            <span className="label block mb-1">Animation</span>
            <select className="input w-full" value={cur.id} onChange={e => go('animations-' + e.target.value)} aria-label="Choose an animation">
              {byModule.map(({ m, items }) => <optgroup key={m.n} label={`Module ${m.n}`}>{items.map(a => <option key={a.id} value={a.id}>{a.title}</option>)}</optgroup>)}
            </select>
          </label>
          <div className="flex flex-wrap items-start gap-x-6 gap-y-3 mb-5">
            <div className="min-w-0 flex-1">
              <div className="label">Module {cur.module} · {topic.title}</div>
              <h2 className="text-2xl font-semibold tracking-tight text-fg leading-tight">{cur.title}</h2>
              <p className="text-sm text-muted mt-1.5 max-w-3xl">{cur.desc}</p>
            </div>
            <div className="flex gap-2">
              <button className="btn btn-sm" onClick={() => go('topic-' + topic.id)}><BookOpen size={14} />Study notes</button>
              {cur.code && <button className="btn btn-sm" onClick={() => openInCompiler({ code: cur.code!, title: cur.title })}><Terminal size={14} />Open in compiler</button>}
            </div>
          </div>
          <div key={cur.id}>{Custom ? <Custom.C /> : <TraceViewer code={TRACES.find(t => t.id === cur.id)!.code} input={TRACES.find(t => t.id === cur.id)!.input} captions={TRACES.find(t => t.id === cur.id)!.captions} />}</div>
          <nav className="mt-10 grid sm:grid-cols-2 gap-3 border-t border-line pt-6" aria-label="Animation navigation">
            {prev ? <a href={'#animations-' + prev.id} onClick={e => { e.preventDefault(); go('animations-' + prev.id); }} className="card p-4 hover:border-accent group"><div className="label flex items-center gap-1"><ChevronLeft size={13} />Previous</div><div className="font-medium text-fg group-hover:text-accent mt-1">{prev.title}</div></a> : <span />}
            {next && <a href={'#animations-' + next.id} onClick={e => { e.preventDefault(); go('animations-' + next.id); }} className="card p-4 hover:border-accent group sm:text-right"><div className="label flex items-center gap-1 sm:justify-end">Next<ChevronRight size={13} /></div><div className="font-medium text-fg group-hover:text-accent mt-1">{next.title}</div></a>}
          </nav>
        </div>
      </div>
    </div>
  );
}
