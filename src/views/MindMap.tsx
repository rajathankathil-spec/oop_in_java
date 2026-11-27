import React, { useMemo, useState } from 'react';
import { MODULES } from '../data/modules';
import { go } from '../lib/store';
import { SectionTitle } from '../components/ui';

type MN = { id: string; label: string; kind: 'root' | 'module' | 'topic' | 'leaf'; children?: MN[]; topicId?: string };
const ROOT: MN = { id: 'root', label: 'OOP (Java)', kind: 'root', children: MODULES.map(m => ({ id: 'm' + m.n, label: `M${m.n} · ${m.short}`, kind: 'module', children: m.topics.map(t => ({ id: t.id, label: t.title, kind: 'topic', topicId: t.id, children: t.subtopics.map(s => ({ id: t.id + ':' + s, label: s, kind: 'leaf', topicId: t.id })) })) })) };
const COLW = [150, 230, 270, 260];

export default function MindMap() {
  const [open, setOpen] = useState<Set<string>>(() => new Set(['root', 'm1', 'm2', 'm3', 'm4']));
  const toggle = (id: string) => setOpen(o => { const n = new Set(o); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const layout = useMemo(() => {
    const nodes: { n: MN; x: number; y: number; depth: number }[] = []; const links: { a: [number, number]; b: [number, number]; d: number }[] = [];
    let leafY = 0; const ROW = 34;
    const xs = [0, COLW[0], COLW[0] + COLW[1], COLW[0] + COLW[1] + COLW[2]];
    const place = (n: MN, depth: number): number => {
      const kids = open.has(n.id) ? n.children || [] : [];
      let y: number;
      if (!kids.length) { y = leafY; leafY += ROW; }
      else { const ys = kids.map(k => place(k, depth + 1)); y = (ys[0] + ys[ys.length - 1]) / 2; kids.forEach((k, i) => links.push({ a: [xs[depth], y], b: [xs[depth + 1], ys[i]], d: depth })); }
      nodes.push({ n, x: xs[depth], y, depth });
      return y;
    };
    place(ROOT, 0);
    return { nodes, links, h: leafY };
  }, [open]);
  const W = COLW.reduce((a, b) => a + b, 0) + 40;
  const pad = 24;
  const colour = (d: number) => ['var(--accent)', 'var(--accent)', 'var(--violet)', 'var(--muted)'][d];
  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-8">
      <SectionTitle eyebrow="See the whole course" title="Mind map" right={<div className="flex gap-1"><button className="btn btn-sm" onClick={() => setOpen(new Set(['root', 'm1', 'm2', 'm3', 'm4', ...MODULES.flatMap(m => m.topics.map(t => t.id))]))}>Expand all</button><button className="btn btn-sm" onClick={() => setOpen(new Set(['root']))}>Collapse</button></div>} />
      <p className="text-sm text-muted mb-4">Click a module or topic to expand it; click a topic title twice (or a sub-topic) to open its notes.</p>
      <div className="card overflow-auto scrollbar-thin grid-bg" style={{ maxHeight: '75vh' }}>
        <svg width={W + pad * 2} height={Math.max(220, layout.h + pad * 2)} role="tree" aria-label="Course mind map">
          <g transform={`translate(${pad},${pad + 12})`}>
            {layout.links.map((l, i) => { const mx = (l.a[0] + l.b[0]) / 2 + 40; return <path key={i} className="mm-link" d={`M${l.a[0] + 10},${l.a[1]} C${mx},${l.a[1]} ${mx},${l.b[1]} ${l.b[0]},${l.b[1]}`} fill="none" stroke={colour(l.d + 1)} strokeOpacity={0.45} strokeWidth={l.d === 0 ? 2.2 : 1.4} />; })}
            {layout.nodes.map(({ n, x, y, depth }) => {
              const hasKids = !!n.children?.length; const isOpen = open.has(n.id);
              const cw = depth < 2 ? 7.6 : 6.8; const maxC = Math.floor((COLW[depth] - 50) / cw);
              const label = n.label.length > maxC ? n.label.slice(0, maxC - 1) + '…' : n.label;
              const w = Math.min(COLW[depth] - 24, label.length * cw + 26);
              const click = () => { if (n.kind === 'leaf') go('topic-' + n.topicId); else if (n.kind === 'topic' && isOpen) go('topic-' + n.topicId); else toggle(n.id); };
              return (
                <g key={n.id} className="mm-node cursor-pointer" transform={`translate(${x},${y})`} onClick={click} role="treeitem" aria-expanded={hasKids ? isOpen : undefined} tabIndex={0} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); click(); } }}>
                  <rect x={0} y={-13} width={w} height={26} rx={depth === 0 ? 13 : 8} fill="var(--bg)" />
                  <rect x={0} y={-13} width={w} height={26} rx={depth === 0 ? 13 : 8} fill={depth === 0 ? 'var(--accent-strong)' : depth === 1 ? 'var(--accent-soft)' : depth === 2 ? 'var(--elevated)' : 'var(--surface)'} stroke={depth === 0 ? 'var(--accent-strong)' : depth === 1 ? 'var(--accent)' : 'var(--line)'} />
                  <text x={12} y={4.5} fontSize={depth < 2 ? 13 : 12} fontWeight={depth < 3 ? 600 : 400} fill={depth === 0 ? '#fff' : depth === 1 ? 'var(--accent)' : 'var(--fg)'}><title>{n.label}</title>{label}</text>
                  {hasKids && <circle cx={w} cy={0} r={6} fill="var(--bg)" stroke={colour(depth)} />}
                  {hasKids && <text x={w} y={3.6} fontSize={10} textAnchor="middle" fill={colour(depth)}>{isOpen ? '–' : '+'}</text>}
                </g>
              );
            })}
          </g>
        </svg>
      </div>
    </div>
  );
}
