import React from 'react';
import { Md } from '../lib/md';
import { Lightbulb, TriangleAlert, GraduationCap, Info } from './Icon';

export function Chip({ children, muted, className = '' }: { children: React.ReactNode; muted?: boolean; className?: string }) {
  return <span className={`chip ${muted ? 'chip-muted' : ''} ${className}`}>{children}</span>;
}
export function Eyebrow({ children }: { children: React.ReactNode }) { return <div className="label mb-1">{children}</div>; }

const CALL = {
  idea: { icon: Lightbulb, title: 'Key idea', cls: 'bg-good-soft', b: 'var(--good)', tcls: 'text-good' },
  warn: { icon: TriangleAlert, title: 'Watch out', cls: 'bg-warn-soft', b: 'var(--warn)', tcls: 'text-warn' },
  exam: { icon: GraduationCap, title: 'Exam tip', cls: 'bg-accent-soft', b: 'var(--accent)', tcls: 'text-accent' },
  note: { icon: Info, title: 'Note', cls: 'bg-surface', b: 'var(--line)', tcls: 'text-fg' },
};
export function Callout({ kind, title, text }: { kind: keyof typeof CALL; title?: string; text: string }) {
  const c = CALL[kind]; const I = c.icon;
  return (
    <div className={`rounded-2xl border px-4 py-3 my-4 ${c.cls}`} style={{ borderColor: `color-mix(in srgb, ${c.b} 45%, transparent)` }}>
      <div className={`flex items-center gap-2 text-sm font-semibold ${c.tcls}`}><I className="shrink-0" size={16} />{title || c.title}</div>
      <div className="prose-oop mt-1 text-[0.93rem]"><Md text={text} /></div>
    </div>
  );
}
export function Table({ head, rows, caption }: { head: string[]; rows: string[][]; caption?: string }) {
  return (
    <figure className="my-4">
      {caption && <figcaption className="label mb-1.5">{caption}</figcaption>}
      <div className="card overflow-x-auto scrollbar-thin">
        <table className="tbl prose-oop min-w-[460px]">
          <thead><tr>{head.map((h, i) => <th key={i}><Md text={h} /></th>)}</tr></thead>
          <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}><Md text={c} /></td>)}</tr>)}</tbody>
        </table>
      </div>
    </figure>
  );
}
export function SectionTitle({ eyebrow, title, right }: { eyebrow?: string; title: string; right?: React.ReactNode }) {
  return (
    <div className="flex items-end justify-between gap-4 mb-4">
      <div>{eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}<h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-fg">{title}</h2></div>
      {right}
    </div>
  );
}
