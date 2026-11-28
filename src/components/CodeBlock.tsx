import React, { useState } from 'react';
import { HL } from '../lib/highlight';
import { openInCompiler } from '../lib/store';
import { Copy, Check, Play, Eye, ChevronDown, Monitor, Terminal } from './Icon';
import OUTPUTS from '../data/outputs.json';

export function CopyBtn({ text, className = '' }: { text: string; className?: string }) {
  const [ok, setOk] = useState(false);
  return (
    <button className={`btn btn-sm btn-ghost ${className}`} aria-label="Copy code" onClick={async () => {
      try { await navigator.clipboard.writeText(text); setOk(true); setTimeout(() => setOk(false), 1400); } catch { /* clipboard blocked */ }
    }}>{ok ? <Check size={14} /> : <Copy size={14} />}<span className="hidden sm:inline">{ok ? 'Copied' : 'Copy'}</span></button>
  );
}

export function CodeView({ code, maxH, lineNos = true, active }: { code: string; maxH?: number; lineNos?: boolean; active?: number }) {
  const n = code.split('\n').length;
  return (
    <div className="overflow-auto scrollbar-thin" style={maxH ? { maxHeight: maxH } : undefined}>
      <div className="flex min-w-max">
        {lineNos && <pre aria-hidden className="code-pre select-none text-right pl-3 pr-3 py-3 text-[color:var(--code-muted)] opacity-70">{Array.from({ length: n }, (_, i) => <div key={i} className={active === i + 1 ? 'text-accent font-semibold opacity-100' : ''}>{i + 1}</div>)}</pre>}
        <pre className="code-pre py-3 pr-4 relative">
          {active ? <span aria-hidden className="absolute left-0 right-0 bg-accent-soft rounded" style={{ top: `calc(0.75rem + ${(active - 1) * 1.6}em)`, height: '1.6em', marginLeft: -6, marginRight: -8, transition: 'top 260ms var(--ease)' }} /> : null}
          <code className="relative"><HL code={code} /></code>
        </pre>
      </div>
    </div>
  );
}

export default function CodeBlock({ title, code, topicId, input, args, runnable = true, output, note, trace }: {
  title: string; code: string; topicId: string; input?: string; args?: string; runnable?: boolean; output?: string; note?: string; trace?: boolean;
}) {
  const known = (OUTPUTS as Record<string, { out: string; err: string }>)[topicId + ':' + title];
  const [showOut, setShowOut] = useState(false);
  const outText = runnable ? (known ? known.out + known.err : '') : (output || '');
  return (
    <figure className="my-5 code-surface overflow-hidden">
      <div className="flex items-center gap-2 px-3 py-2 border-b border-line bg-surface">
        <span className="flex gap-1.5 shrink-0" aria-hidden><i className="w-2.5 h-2.5 rounded-full bg-[#f87171]" /><i className="w-2.5 h-2.5 rounded-full bg-[#fbbf24]" /><i className="w-2.5 h-2.5 rounded-full bg-[#34d399]" /></span>
        <figcaption className="text-[0.8rem] font-medium text-fg truncate min-w-0 flex-1">{title}</figcaption>
        <CopyBtn text={code} />
        {runnable ? (
          <>
            {trace && <button className="btn btn-sm hidden sm:inline-flex" onClick={() => openInCompiler({ code, input, args, title, visualize: true })}><Eye size={14} />Visualize</button>}
            <button className="btn btn-sm btn-primary" onClick={() => openInCompiler({ code, input, args, title })}><Play size={13} />Run in Compiler</button>
          </>
        ) : <span className="chip chip-muted"><Monitor size={12} />Desktop JVM</span>}
      </div>
      <div className="bg-code-bg"><CodeView code={code} /></div>
      {(input || args) && (
        <div className="px-3 py-2 border-t border-line text-xs text-muted flex flex-wrap gap-x-4 gap-y-1">
          {args !== undefined && args !== '' && <span>Arguments: <code className="font-mono text-fg">{args}</code></span>}
          {input && <span>Sample input: <code className="font-mono text-fg">{input.replace(/\n/g, ' ⏎ ')}</code></span>}
        </div>
      )}
      {outText && (
        <div className="border-t border-line">
          <button className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-muted hover:text-fg" onClick={() => setShowOut(!showOut)} aria-expanded={showOut}>
            <Terminal size={14} />{runnable ? 'Output' : 'What it shows'}<ChevronDown size={14} className={`ml-auto transition-transform ${showOut ? 'rotate-180' : ''}`} />
          </button>
          {showOut && <pre className="console-out px-4 pb-3 text-fg fade-up">{runnable && known ? <>{known.out}{known.err && <span className="text-bad">{known.err}</span>}</> : outText}</pre>}
        </div>
      )}
      {note && <div className="px-3 py-2 border-t border-line text-xs text-muted">{note}</div>}
    </figure>
  );
}
