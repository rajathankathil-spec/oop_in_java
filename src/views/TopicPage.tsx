import React, { useEffect, useMemo, useState } from 'react';
import { MODULES, ALL_TOPICS } from '../data/modules';
import { TRACES } from '../data/traces';
import { FLASHCARDS, QUIZ } from '../data/practice';
import type { Block, Topic } from '../data/types';
import { go, openInCompiler } from '../lib/store';
import { Md } from '../lib/md';
import { Callout, Table, Chip } from '../components/ui';
import CodeBlock from '../components/CodeBlock';
import Diagram from '../components/Diagrams';
import TraceViewer from '../components/TraceViewer';
import { CUSTOM_ANIMS } from '../anims/Anims';
import { FlipCard } from './Flashcards';
import { QuizCard } from './Quiz';
import { BookOpen, Sparkles, Target, Play, ChevronLeft, ChevronRight, ChevronDown, Lightbulb, Terminal } from '../components/Icon';
import { HL } from '../lib/highlight';

export function renderBlock(b: Block, i: number, topic: Topic) {
  switch (b.t) {
    case 'p': return <p key={i} className="prose-oop my-3 text-muted [&_strong]:text-fg"><Md text={b.text} /></p>;
    case 'list': {
      const L = b.ordered ? 'ol' : 'ul';
      return <L key={i} className={`prose-oop my-3 pl-5 space-y-1.5 text-muted [&_strong]:text-fg ${b.ordered ? 'list-decimal' : 'list-disc marker:text-accent'}`}>{b.items.map((it, j) => <li key={j}><Md text={it} /></li>)}</L>;
    }
    case 'callout': return <Callout key={i} kind={b.kind} title={b.title} text={b.text} />;
    case 'table': return <Table key={i} head={b.head} rows={b.rows} caption={b.caption} />;
    case 'code': return <CodeBlock key={i} topicId={topic.id} {...b} />;
    case 'syntax': return (
      <figure key={i} className="my-4 code-surface overflow-hidden">
        {b.title && <figcaption className="px-3 py-1.5 text-xs text-muted border-b border-line bg-surface">{b.title}</figcaption>}
        <pre className="code-pre p-3 bg-code-bg overflow-x-auto scrollbar-thin"><HL code={b.code} /></pre>
      </figure>
    );
    case 'diagram': return <Diagram key={i} id={b.id} caption={b.caption} />;
  }
}

function Sidebar({ current }: { current: Topic }) {
  const [open, setOpen] = useState<number>(current.module);
  useEffect(() => setOpen(current.module), [current.module]);
  return (
    <nav aria-label="Modules" className="text-sm">
      {MODULES.map(m => (
        <div key={m.n} className="mb-1">
          <button className="w-full flex items-start gap-2 px-2 py-2 rounded-lg hover:bg-surface text-left" onClick={() => setOpen(open === m.n ? 0 : m.n)} aria-expanded={open === m.n}>
            <span className={`w-6 h-6 rounded-md text-xs font-semibold flex items-center justify-center shrink-0 ${m.n === current.module ? 'bg-accent text-accent-fg' : 'bg-surface-2 text-muted'}`}>{m.n}</span>
            <span className={`font-medium leading-snug ${m.n === current.module ? 'text-fg' : 'text-muted'}`}>{m.short}</span>
          </button>
          {open === m.n && (
            <ul className="ml-5 pl-3 border-l border-line my-1">
              {m.topics.map(t => (
                <li key={t.id}><a href={'#topic-' + t.id} onClick={e => { e.preventDefault(); go('topic-' + t.id); }} className={`block px-2 py-1.5 rounded-md leading-snug ${t.id === current.id ? 'bg-accent-soft text-accent font-medium' : 'text-muted hover:text-fg'}`}>{t.title}</a></li>
              ))}
            </ul>
          )}
        </div>
      ))}
    </nav>
  );
}

export default function TopicPage({ route }: { route: string }) {
  const [id, tabRaw] = route.split('--');
  const topic = ALL_TOPICS.find(t => t.id === id) || ALL_TOPICS[0];
  const tab = tabRaw === 'animate' ? 'animate' : tabRaw === 'practice' ? 'practice' : 'notes';
  const setTab = (t: string) => { location.replace('#topic-' + topic.id + (t === 'notes' ? '' : '--' + t)); };
  const mod = MODULES.find(m => m.n === topic.module)!;
  const idx = ALL_TOPICS.indexOf(topic);
  const prev = ALL_TOPICS[idx - 1], next = ALL_TOPICS[idx + 1];
  const firstProg = useMemo(() => { for (const s of topic.sections) for (const b of s.blocks) if (b.t === 'code' && b.runnable !== false) return b; return null; }, [topic]);
  const anims = topic.anims;
  const cards = FLASHCARDS.filter(f => f.topic === topic.id);
  const qs = QUIZ.filter(q => q.topic === topic.id);
  const [mobileNav, setMobileNav] = useState(false);
  useEffect(() => { setMobileNav(false); window.scrollTo({ top: 0 }); }, [topic.id]);

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-6 lg:grid lg:grid-cols-[250px_minmax(0,1fr)] gap-8">
      <aside className="hidden lg:block sticky top-20 self-start max-h-[calc(100dvh-6rem)] overflow-y-auto scrollbar-thin pr-1"><Sidebar current={topic} /></aside>
      <div className="min-w-0">
        <div className="lg:hidden mb-4">
          <button className="btn w-full justify-between" onClick={() => setMobileNav(!mobileNav)} aria-expanded={mobileNav}><span className="truncate">Module {mod.n} · {topic.title}</span><ChevronDown size={16} className={mobileNav ? 'rotate-180' : ''} /></button>
          {mobileNav && <div className="card mt-2 p-2 fade-up"><Sidebar current={topic} /></div>}
        </div>

        <header className="card-soft p-5 sm:p-7 fade-up">
          <div className="label">Module {mod.n} · {mod.title}</div>
          <h1 className="mt-2 text-3xl sm:text-[2.6rem] font-semibold tracking-tight text-fg leading-tight [text-wrap:balance]">{topic.title}</h1>
          <p className="mt-3 text-muted text-[1.02rem] max-w-3xl">{topic.summary}</p>
          <div className="flex flex-wrap gap-2 mt-4">{topic.subtopics.map(s => <Chip key={s} muted>{s}</Chip>)}</div>
        </header>

        <div className="flex flex-wrap items-center gap-2 mt-5 mb-6 sticky top-16 z-20 bg-[color:var(--bg)] border-b border-line">
          <div className="flex gap-1 overflow-x-auto no-scrollbar" role="tablist">
            <button role="tab" aria-selected={tab === 'notes'} className={`tab ${tab === 'notes' ? 'tab-active' : ''}`} onClick={() => setTab('notes')}><BookOpen size={16} />Study Notes</button>
            <button role="tab" aria-selected={tab === 'animate'} className={`tab ${tab === 'animate' ? 'tab-active' : ''}`} onClick={() => setTab('animate')}><Sparkles size={16} />Animate{anims.length > 0 && <span className="chip text-[11px] py-0">{anims.length}</span>}</button>
            <button role="tab" aria-selected={tab === 'practice'} className={`tab ${tab === 'practice' ? 'tab-active' : ''}`} onClick={() => setTab('practice')}><Target size={16} />Practice</button>
          </div>
          {firstProg && firstProg.t === 'code' && <button className="btn btn-primary ml-auto" onClick={() => openInCompiler({ code: firstProg.code, input: firstProg.input, args: firstProg.args, title: firstProg.title })}><Play size={14} />Try it yourself</button>}
        </div>

        {tab === 'notes' && (
          <div className="xl:grid xl:grid-cols-[minmax(0,1fr)_200px] gap-10">
            <article className="min-w-0 max-w-[820px]">
              <section className="card-soft p-5 mb-8">
                <h2 className="font-semibold text-fg flex items-center gap-2 mb-3"><Lightbulb size={17} className="text-accent" />Key takeaways</h2>
                <ul className="grid sm:grid-cols-2 gap-x-6 gap-y-2.5">{topic.takeaways.map((t, i) => <li key={i} className="text-sm text-muted pl-4 relative before:content-[''] before:absolute before:left-0 before:top-[0.55em] before:w-1.5 before:h-1.5 before:rounded-full before:bg-accent"><Md text={t} /></li>)}</ul>
              </section>
              {topic.sections.map((s, si) => (
                <section key={s.id} id={'s-' + s.id} className="mb-10 scroll-mt-32">
                  <h2 className="flex items-baseline gap-3 text-xl sm:text-2xl font-semibold text-fg tracking-tight"><span className="text-xs font-mono text-accent">{String(si + 1).padStart(2, '0')}</span>{s.title}</h2>
                  {s.blocks.map((b, i) => renderBlock(b, i, topic))}
                </section>
              ))}
            </article>
            <aside className="hidden xl:block sticky top-36 self-start">
              <div className="label mb-2">On this page</div>
              <ul className="text-sm border-l border-line">{topic.sections.map(s => <li key={s.id}><a href={'#topic-' + topic.id} onClick={e => { e.preventDefault(); document.getElementById('s-' + s.id)?.scrollIntoView({ behavior: 'smooth' }); }} className="block pl-3 py-1 text-muted hover:text-accent leading-snug">{s.title}</a></li>)}</ul>
            </aside>
          </div>
        )}

        {tab === 'animate' && (
          <div className="space-y-10 max-w-[1100px]">
            {anims.length === 0 && <div className="card-soft p-6 text-muted text-sm">This topic is mostly conceptual. Every program in the notes can still be visualised: open one in the compiler and press <b className="text-fg">Visualize</b>.</div>}
            {anims.map(a => {
              if (CUSTOM_ANIMS[a]) { const A = CUSTOM_ANIMS[a]; return <section key={a}><h2 className="text-xl font-semibold text-fg">{A.title}</h2><p className="text-sm text-muted mt-1 mb-4 max-w-3xl">{A.desc}</p><A.C /></section>; }
              const t = TRACES.find(x => x.id === a);
              if (!t) return null;
              return <section key={a}><h2 className="text-xl font-semibold text-fg">{t.title}</h2><p className="text-sm text-muted mt-1 mb-4 max-w-3xl">{t.desc}</p><TraceViewer code={t.code} input={t.input} captions={t.captions} /></section>;
            })}
          </div>
        )}

        {tab === 'practice' && (
          <div className="max-w-[900px] space-y-10">
            {cards.length > 0 && <section><h2 className="text-xl font-semibold text-fg mb-1">Flashcards</h2><p className="text-sm text-muted mb-4">Tap a card to flip it</p><div className="grid sm:grid-cols-2 gap-4">{cards.map(c => <FlipCard key={c.id} card={c} height={190} />)}</div></section>}
            {qs.length > 0 && <section><h2 className="text-xl font-semibold text-fg mb-4">Quick quiz</h2><div className="space-y-5">{qs.map((q, i) => <QuizCard key={q.id} q={q} n={i + 1} total={qs.length} />)}</div></section>}
            <div className="card-soft p-5 flex flex-wrap items-center gap-3"><Terminal size={18} className="text-accent" /><span className="text-sm text-muted flex-1 min-w-[200px]">Modify any program from this topic and run it yourself.</span>{firstProg && firstProg.t === 'code' && <button className="btn btn-primary" onClick={() => openInCompiler({ code: firstProg.code, input: firstProg.input, args: firstProg.args, title: firstProg.title })}><Play size={14} />Open in compiler</button>}</div>
          </div>
        )}

        <nav className="mt-12 grid sm:grid-cols-2 gap-3 border-t border-line pt-6" aria-label="Topic navigation">
          {prev ? <a href={'#topic-' + prev.id} onClick={e => { e.preventDefault(); go('topic-' + prev.id); }} className="card p-4 hover:border-accent group"><div className="label flex items-center gap-1"><ChevronLeft size={13} />Previous</div><div className="font-medium text-fg group-hover:text-accent mt-1">{prev.title}</div></a> : <span />}
          {next && <a href={'#topic-' + next.id} onClick={e => { e.preventDefault(); go('topic-' + next.id); }} className="card p-4 hover:border-accent group sm:text-right"><div className="label flex items-center gap-1 sm:justify-end">Next<ChevronRight size={13} /></div><div className="font-medium text-fg group-hover:text-accent mt-1">{next.title}</div></a>}
        </nav>
      </div>
    </div>
  );
}
