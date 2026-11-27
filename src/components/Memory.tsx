import React, { useLayoutEffect, useRef, useState } from 'react';

// Renders stack frames + heap objects with SVG arrows for references.
export type VRef = { r: number } | { p: string; n?: number; s?: number };
export type Frame = { name: string; line: number; vars: { n: string; v: VRef }[]; statics?: boolean };
export type HeapObj = { t: 'obj' | 'arr'; cls: string; fields?: { n: string; v: VRef }[]; items?: VRef[] };

const prettyFrame = (n: string) => n === 'static fields' ? 'Static fields (method area)' : n.replace(/^Main\.main$/, 'main(String[] args)').replace(/\.<init>$/, ' — constructor').replace(/^Main\./, '') ;

export default function MemoryView({ frames, heap, changed, compact }: { frames: Frame[]; heap: Record<string, HeapObj>; changed?: Set<string>; compact?: boolean }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [paths, setPaths] = useState<{ d: string; key: string; hot: boolean }[]>([]);
  const ids = Object.keys(heap).map(Number).sort((a, b) => a - b);
  // stack is shown newest frame on top
  const shown = frames.slice().reverse();
  const sig = JSON.stringify([frames, heap]);

  useLayoutEffect(() => {
    const el = wrap.current; if (!el) return;
    const draw = () => {
      const box = el.getBoundingClientRect();
      const out: { d: string; key: string; hot: boolean }[] = [];
      el.querySelectorAll<HTMLElement>('[data-ref]').forEach((src, i) => {
        const id = src.dataset.ref!;
        const dst = el.querySelector<HTMLElement>(`[data-obj="${id}"]`);
        if (!dst) return;
        const a = src.getBoundingClientRect(), b = dst.getBoundingClientRect();
        const inHeap = !!src.closest('[data-heap]');
        const x1 = a.left + a.width / 2 - box.left, y1 = a.top + a.height / 2 - box.top;
        let x2: number, y2: number, d: string;
        const stacked = b.left < a.right - 4 && b.top > a.bottom;
        if (stacked && !inHeap) {
          x2 = b.left + Math.min(28, b.width / 2) - box.left; y2 = b.top - box.top;
          d = `M${x1},${y1} C${x1},${(y1 + y2) / 2} ${x2},${(y1 + y2) / 2} ${x2},${y2 - 2}`;
        } else if (inHeap) {
          x2 = b.right - box.left; y2 = b.top + 14 - box.top;
          const bend = Math.max(x1, x2) + 34;
          d = `M${a.right - box.left},${y1} C${bend},${y1} ${bend},${y2} ${x2 + 2},${y2}`;
        } else {
          x2 = b.left - box.left; y2 = b.top + 14 - box.top;
          const mx = (a.right - box.left + x2) / 2;
          d = `M${a.right - box.left - 6},${y1} C${mx},${y1} ${mx},${y2} ${x2 - 2},${y2}`;
        }
        out.push({ d, key: i + ':' + id, hot: !!src.closest('[data-hot]') });
      });
      setPaths(out);
    };
    draw();
    const t1 = setTimeout(draw, 420);
    const ro = new ResizeObserver(draw); ro.observe(el);
    return () => { ro.disconnect(); clearTimeout(t1); };
  }, [sig]);

  const val = (v: VRef, key: string) => {
    if ('r' in v) return <span data-ref={v.r} className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-accent ring-4 ring-[color:var(--accent-soft)]" title="reference" />;
    return <span className={`font-mono ${v.n ? 'text-subtle italic' : v.s ? 'text-[color:var(--tok-str)]' : 'text-fg'}`}>{v.p}</span>;
  };

  return (
    <div ref={wrap} className={`relative grid gap-4 ${compact ? '' : 'min-h-[180px]'} grid-cols-1 min-[560px]:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]`}>
      <div>
        <div className="label mb-2">Stack</div>
        <div className="flex flex-col gap-2">
          {shown.length === 0 && <div className="text-sm text-subtle">empty</div>}
          {shown.map((f, i) => (
            <div key={f.name + i} className={`rounded-xl border ${i === 0 && !f.statics ? 'border-accent bg-accent-soft' : 'border-line bg-surface'} ${f.statics ? 'border-dashed' : ''} px-3 py-2 pop`}>
              <div className={`text-xs font-semibold mb-1 ${i === 0 && !f.statics ? 'text-accent' : 'text-muted'}`}>{prettyFrame(f.name)}</div>
              {f.vars.length === 0 ? <div className="text-xs text-subtle">no variables yet</div> : (
                <table className="text-[0.8rem] w-full"><tbody>
                  {f.vars.map(v => {
                    const hot = changed?.has(f.name + '|' + v.n);
                    return (
                      <tr key={v.n} {...(hot ? { 'data-hot': '' } : {})}>
                        <td className="pr-3 py-0.5 font-mono text-muted whitespace-nowrap">{v.n}</td>
                        <td className={`py-0.5 px-2 rounded-md border ${hot ? 'border-accent bg-elevated' : 'border-line bg-elevated'} transition-colors`}>{val(v.v, v.n)}</td>
                      </tr>
                    );
                  })}
                </tbody></table>
              )}
            </div>
          ))}
        </div>
      </div>
      <div data-heap>
        <div className="label mb-2">Heap</div>
        <div className="flex flex-col gap-3 pr-8">
          {ids.length === 0 && <div className="text-sm text-subtle">no objects yet</div>}
          {ids.map(id => {
            const o = heap[id];
            return (
              <div key={id} data-obj={id} className="rounded-xl border border-line bg-elevated shadow-[var(--shadow)] pop self-start max-w-full">
                <div className="px-3 py-1.5 text-xs font-semibold text-fg border-b border-line bg-surface rounded-t-xl flex items-center gap-2"><span className="text-violet">{o.t === 'arr' ? 'array' : 'object'}</span>{o.cls}</div>
                {o.t === 'arr' ? (
                  <div className="flex flex-wrap p-2 gap-1">
                    {(o.items || []).length === 0 && <span className="text-xs text-subtle px-1">empty</span>}
                    {(o.items || []).map((v, i) => (
                      <div key={i} className="text-center"><div className="min-w-[2.2rem] px-1.5 py-1 rounded-md border border-line bg-surface text-[0.8rem]">{val(v, String(i))}</div><div className="text-[10px] text-subtle mt-0.5">{i}</div></div>
                    ))}
                  </div>
                ) : (
                  <table className="text-[0.8rem] m-2"><tbody>
                    {(o.fields || []).length === 0 && <tr><td className="text-xs text-subtle">no fields</td></tr>}
                    {(o.fields || []).map(f => (
                      <tr key={f.n}><td className="pr-3 py-0.5 font-mono text-muted whitespace-nowrap">{f.n}</td><td className="py-0.5 px-2 rounded-md border border-line bg-surface">{val(f.v, f.n)}</td></tr>
                    ))}
                  </tbody></table>
                )}
              </div>
            );
          })}
        </div>
      </div>
      <svg className="absolute inset-0 w-full h-full pointer-events-none overflow-visible" aria-hidden>
        <defs>
          <marker id="mv-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="var(--accent)" /></marker>
        </defs>
        {paths.map(p => <path key={p.key} d={p.d} fill="none" stroke="var(--accent)" strokeWidth={p.hot ? 2.4 : 1.6} opacity={p.hot ? 1 : 0.75} markerEnd="url(#mv-arrow)" />)}
      </svg>
    </div>
  );
}
