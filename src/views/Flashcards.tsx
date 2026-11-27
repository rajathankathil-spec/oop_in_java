import React, { useEffect, useMemo, useState } from 'react';
import { FLASHCARDS } from '../data/practice';
import { MODULES, ALL_TOPICS } from '../data/modules';
import type { Flashcard } from '../data/types';
import { usePersist } from '../lib/store';
import { Md } from '../lib/md';
import { ChevronLeft, ChevronRight, Shuffle, Check, Repeat, RotateCcw } from '../components/Icon';
import { SectionTitle } from '../components/ui';

export function FlipCard({ card, height = 260, flipped, onFlip }: { card: Flashcard; height?: number; flipped?: boolean; onFlip?: () => void }) {
  const [own, setOwn] = useState(false);
  const on = flipped ?? own;
  const flip = onFlip ?? (() => setOwn(!own));
  const topic = ALL_TOPICS.find(t => t.id === card.topic);
  return (
    <button className={`flip w-full text-left ${on ? 'on' : ''}`} style={{ height }} onClick={flip} aria-label={on ? 'Show question' : 'Show answer'}>
      <div className="flip-inner">
        <div className="flip-face card p-5 flex flex-col">
          <div className="label">Module {card.m} · {topic?.title}</div>
          <div className="flex-1 flex items-center justify-center text-center text-lg sm:text-xl font-semibold text-fg px-2 [text-wrap:balance]"><Md text={card.q} /></div>
          <div className="text-xs text-subtle text-center">Tap to reveal</div>
        </div>
        <div className="flip-face flip-back card p-5 flex flex-col bg-accent-soft" style={{ borderColor: 'var(--accent)' }}>
          <div className="label text-accent">Answer</div>
          <div className="flex-1 flex items-center justify-center text-center text-[0.98rem] text-fg px-2 overflow-y-auto"><Md text={card.a} /></div>
        </div>
      </div>
    </button>
  );
}

export default function Flashcards() {
  const [mod, setMod] = usePersist<number>('fc-mod', 0);
  const [mastered, setMastered] = usePersist<string[]>('fc-mastered', []);
  const [hide, setHide] = useState(false);
  const [order, setOrder] = useState<string[] | null>(null);
  const deck = useMemo(() => {
    let d = FLASHCARDS.filter(c => !mod || c.m === mod);
    if (hide) d = d.filter(c => !mastered.includes(c.id));
    if (order) d = order.map(id => d.find(c => c.id === id)).filter(Boolean) as Flashcard[];
    return d;
  }, [mod, hide, mastered, order]);
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  useEffect(() => { setI(0); setFlipped(false); }, [mod, hide, order]);
  const card = deck[Math.min(i, deck.length - 1)];
  const go = (d: number) => { setFlipped(false); setTimeout(() => setI(x => (x + d + deck.length) % Math.max(1, deck.length)), 120); };
  const mark = (ok: boolean) => {
    if (!card) return;
    setMastered(m => ok ? Array.from(new Set([...m, card.id])) : m.filter(x => x !== card.id));
    go(1);
  };
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('input,textarea,select')) return;
      if (e.key === 'ArrowRight') go(1); else if (e.key === 'ArrowLeft') go(-1); else if (e.key === ' ') { e.preventDefault(); setFlipped(f => !f); }
    };
    addEventListener('keydown', k); return () => removeEventListener('keydown', k);
  });
  const total = FLASHCARDS.filter(c => !mod || c.m === mod);
  const done = total.filter(c => mastered.includes(c.id)).length;
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
      <SectionTitle eyebrow="Active recall" title="Flashcards" right={<span className="text-sm text-muted tabular-nums">{done}/{total.length} mastered</span>} />
      <div className="h-2 rounded-full bg-surface-2 overflow-hidden mb-5"><div className="h-full w-full bg-good origin-left transition-transform duration-300" style={{ transform: `scaleX(${total.length ? done / total.length : 0})` }} /></div>
      <div className="flex flex-wrap gap-2 mb-5">
        <div className="flex gap-1 overflow-x-auto no-scrollbar">{[0, ...MODULES.map(m => m.n)].map(n => <button key={n} className={`tab ${mod === n ? 'tab-active' : ''}`} onClick={() => setMod(n)}>{n ? 'Module ' + n : 'All'}</button>)}</div>
        <div className="flex gap-1 ml-auto">
          <button className={`btn btn-sm ${hide ? 'btn-primary' : ''}`} onClick={() => setHide(!hide)}>{hide ? 'Showing to-learn' : 'Hide mastered'}</button>
          <button className="btn btn-sm" onClick={() => setOrder(FLASHCARDS.map(c => c.id).sort(() => Math.random() - 0.5))}><Shuffle size={14} />Shuffle</button>
          {order && <button className="btn btn-sm btn-ghost" onClick={() => setOrder(null)}>In order</button>}
        </div>
      </div>
      {!card ? (
        <div className="card-soft p-10 text-center"><div className="text-lg font-semibold text-fg">All cards mastered</div><p className="text-sm text-muted mt-1">Nice work. Reset to go again.</p><button className="btn mt-4" onClick={() => setMastered(m => m.filter(id => !total.some(c => c.id === id)))}><RotateCcw size={14} />Reset this set</button></div>
      ) : (
        <>
          <FlipCard key={card.id} card={card} height={300} flipped={flipped} onFlip={() => setFlipped(!flipped)} />
          <div className="flex items-center justify-between gap-2 mt-4">
            <button className="btn btn-icon" onClick={() => go(-1)} aria-label="Previous card"><ChevronLeft size={18} /></button>
            <div className="flex gap-2">
              <button className="btn" onClick={() => mark(false)}><Repeat size={15} />Still learning</button>
              <button className="btn btn-primary" onClick={() => mark(true)}><Check size={15} />Got it</button>
            </div>
            <button className="btn btn-icon" onClick={() => go(1)} aria-label="Next card"><ChevronRight size={18} /></button>
          </div>
          <div className="text-center text-xs text-muted mt-3 tabular-nums">Card {Math.min(i, deck.length - 1) + 1} of {deck.length}{mastered.includes(card.id) && <span className="text-good"> · mastered</span>} · <span className="kbd">Space</span> flip · <span className="kbd">←</span><span className="kbd">→</span> move</div>
        </>
      )}
    </div>
  );
}
