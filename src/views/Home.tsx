import React from 'react';
import { MODULES, ALL_TOPICS } from '../data/modules';
import { FLASHCARDS, QUIZ } from '../data/practice';
import { TRACES } from '../data/traces';
import { CUSTOM_ANIMS } from '../anims/Anims';
import { go, openInCompiler } from '../lib/store';
import { HL } from '../lib/highlight';
import { Chip, SectionTitle } from '../components/ui';
import { ArrowRight, Play, Presentation, Network, Layers, ListChecks, Terminal, ChartColumn, Sparkles, ChevronRight } from '../components/Icon';
import OUTPUTS from '../data/outputs.json';

const PROGRAMS = Object.keys(OUTPUTS).length;
const ANIMS = TRACES.length + Object.keys(CUSTOM_ANIMS).length;

const HERO_CODE = `class Animal {
    void sound() { System.out.println("..."); }
}
class Dog extends Animal {
    void sound() { System.out.println("Woof"); }
}
public class Main {
    public static void main(String[] args) {
        Animal a = new Dog();
        a.sound();
    }
}`;

export default function Home() {
  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
      <section className="pt-10 sm:pt-16 pb-10 grid grid-cols-1 lg:grid-cols-[1.15fr_1fr] gap-10 items-center">
        <div className="fade-up min-w-0">
          <div className="flex flex-wrap gap-2 mb-5"><Chip>PBCST304</Chip><Chip muted>B.Tech 2024 · S3 CSE</Chip><Chip muted>4 modules</Chip></div>
          <h1 className="text-[2.4rem] sm:text-6xl font-semibold tracking-tight leading-[1.04] text-fg [text-wrap:balance]">Object-Oriented Programming <span className="text-accent">(Java)</span></h1>
          <p className="mt-5 text-lg text-muted max-w-xl">Notes, step-by-step memory and execution animations, slides, mind maps, flashcards, quizzes and an in-browser Java compiler for KTU PBCST304, built from the syllabus.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <button className="btn btn-primary h-11 px-5 text-[0.95rem]" onClick={() => go('topic-' + MODULES[0].topics[0].id)}>Start Module 1<ArrowRight size={17} /></button>
            <button className="btn h-11 px-5 text-[0.95rem]" onClick={() => go('compiler')}><Terminal size={17} />Open Java compiler</button>
          </div>
        </div>
        <div className="fade-up min-w-0" style={{ animationDelay: '120ms' }}>
          <div className="code-surface overflow-hidden shadow-[var(--shadow)]">
            <div className="flex items-center gap-2 px-3 py-2 border-b border-line bg-surface">
              <span className="flex gap-1.5" aria-hidden><i className="w-2.5 h-2.5 rounded-full bg-[#f87171]" /><i className="w-2.5 h-2.5 rounded-full bg-[#fbbf24]" /><i className="w-2.5 h-2.5 rounded-full bg-[#34d399]" /></span>
              <span className="text-xs font-mono text-muted">Main.java</span>
              <button className="btn btn-sm btn-primary ml-auto" onClick={() => openInCompiler({ code: HERO_CODE, title: 'Dynamic method dispatch', visualize: true })}><Play size={13} />Run</button>
            </div>
            <pre className="code-pre p-4 bg-code-bg overflow-x-auto text-[0.8rem]"><HL code={HERO_CODE} /></pre>
            <div className="border-t border-line px-4 py-3 bg-elevated">
              <div className="label mb-1">What does this polymorphic call print?</div>
              <div className="console-out text-good">Woof</div>
            </div>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pb-14">
        {[[MODULES.length, 'Modules'], [ALL_TOPICS.length, 'Topics'], [PROGRAMS, 'Runnable programs'], [ANIMS, 'Animations'], [FLASHCARDS.length, 'Flashcards'], [QUIZ.length, 'Quiz questions']].map(([n, l]) => (
          <div key={l as string} className="card-soft px-4 py-3"><div className="text-2xl font-semibold text-fg tabular-nums">{n}</div><div className="text-xs text-muted">{l}</div></div>
        ))}
      </section>

      <section className="pb-14" id="modules">
        <SectionTitle eyebrow="Module explorer" title="Pick a module, open a topic" />
        <div className="grid md:grid-cols-2 gap-4">
          {MODULES.map(m => (
            <div key={m.n} className="card p-5 flex flex-col">
              <div className="flex items-start gap-3">
                <span className="w-10 h-10 rounded-xl bg-accent text-accent-fg font-semibold flex items-center justify-center shrink-0">{m.n}</span>
                <div className="min-w-0"><h3 className="font-semibold text-fg text-lg leading-snug">{m.title}</h3><p className="text-sm text-muted mt-1">{m.blurb}</p></div>
              </div>
              <ul className="mt-4 divide-y divide-[color:var(--line)] border-t border-line">
                {m.topics.map(t => (
                  <li key={t.id}>
                    <a href={'#topic-' + t.id} onClick={e => { e.preventDefault(); go('topic-' + t.id); }} className="group flex items-center gap-3 py-2.5 text-sm">
                      <span className="text-fg group-hover:text-accent transition-colors flex-1 min-w-0">{t.title}</span>
                      {t.anims.length > 0 && <span className="chip chip-muted text-[11px]">{t.anims.length} anim</span>}
                      <ChevronRight size={16} className="text-subtle group-hover:text-accent group-hover:translate-x-0.5 transition-transform" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="pb-16">
        <SectionTitle eyebrow="Study modes" title="Learn it seven different ways" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            [Presentation, 'Slide decks', 'High-yield revision slides for every module. ← → to navigate.', 'slides'],
            [Network, 'Mind map', 'See how every module branches into topics, classes and keywords.', 'mindmap'],
            [Layers, 'Flashcards', `${FLASHCARDS.length} flip cards with "mastered" tracking.`, 'flashcards'],
            [ListChecks, 'Quizzes', `${QUIZ.length} MCQ and output-prediction questions with streaks.`, 'quiz'],
            [Terminal, 'Java compiler', 'Write, run and visualise Java right in the browser — Scanner input and arguments included.', 'compiler'],
            [ChartColumn, 'PYQ analyzer', 'Question-bank questions grouped by topic so you can see what repeats.', 'pyq'],
          ].map(([I, t, d, r]: any) => (
            <a key={r} href={'#' + r} onClick={e => { e.preventDefault(); go(r); }} className="card p-5 group hover:border-accent transition-colors">
              <span className="w-10 h-10 rounded-xl bg-accent-soft text-accent flex items-center justify-center mb-3"><I size={19} /></span>
              <div className="font-semibold text-fg group-hover:text-accent transition-colors">{t}</div>
              <div className="text-sm text-muted mt-1">{d}</div>
            </a>
          ))}
        </div>
        <div className="card-soft mt-4 p-5 flex flex-col sm:flex-row sm:items-center gap-4">
          <span className="w-10 h-10 rounded-xl bg-accent text-accent-fg flex items-center justify-center shrink-0"><Sparkles size={19} /></span>
          <div className="min-w-0">
            <div className="font-semibold text-fg">{ANIMS} interactive OOP & Java animations</div>
            <div className="text-sm text-muted">Play, pause, step forward/back and change speed: stack vs heap · constructor chaining · dynamic dispatch · recursion · exception stack unwinding · delegation event model · JDBC · layout managers …</div>
          </div>
        </div>
      </section>
    </div>
  );
}
