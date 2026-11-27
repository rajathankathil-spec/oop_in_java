import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ALL_TOPICS, MODULES } from '../data/modules';
import { run, splitArgs } from '../java/runner';
import type { RunResult } from '../java/interp';
import { HL } from '../lib/highlight';
import { handoff, usePersist } from '../lib/store';
import TraceViewer from '../components/TraceViewer';
import { CopyBtn } from '../components/CodeBlock';
import Console from '../components/Console';
import { Play, RotateCcw, Eye, Search, ChevronDown, Terminal, Keyboard, Clock, CircleCheck, CircleX, TriangleAlert, ListTree, X } from '../components/Icon';

const WELCOME = `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.print("Enter your name: ");
        String name = sc.nextLine();
        System.out.println("Hello, " + name + "! Welcome to OOP with Java.");

        int[] marks = {78, 91, 66};
        int total = 0;
        for (int m : marks) total += m;
        System.out.println("Average mark = " + (double) total / marks.length);
    }
}
`;

type Prog = { key: string; title: string; topic: string; module: number; code: string; input?: string; args?: string };
const LIBRARY: Prog[] = ALL_TOPICS.flatMap(t => t.sections.flatMap(s => s.blocks.filter(b => b.t === 'code' && b.runnable !== false).map((b: any) => ({ key: t.id + ':' + b.title, title: b.title, topic: t.title, module: t.module, code: b.code, input: b.input, args: b.args }))));

function Editor({ value, onChange, errLine, onRun, taRef }: { value: string; onChange: (v: string) => void; errLine?: number; onRun: () => void; taRef: React.RefObject<HTMLTextAreaElement> }) {
  const lines = value.split('\n').length;
  const edit = (ta: HTMLTextAreaElement, text: string, s: number, e: number, cs: number, ce = cs) => {
    const v = ta.value.slice(0, s) + text + ta.value.slice(e);
    onChange(v);
    requestAnimationFrame(() => { ta.selectionStart = cs; ta.selectionEnd = ce; });
  };
  const onKey = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const ta = e.currentTarget; const { selectionStart: s, selectionEnd: en, value: v } = ta;
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); onRun(); return; }
    if (e.key === 'Tab') {
      e.preventDefault();
      const ls = v.lastIndexOf('\n', s - 1) + 1;
      if (s === en && !e.shiftKey) { edit(ta, '    ', s, en, s + 4); return; }
      const le = v.indexOf('\n', en); const end = le < 0 ? v.length : le;
      const block = v.slice(ls, end).split('\n');
      const nb = block.map(l => e.shiftKey ? l.replace(/^ {1,4}/, '') : '    ' + l).join('\n');
      edit(ta, nb, ls, end, ls, ls + nb.length);
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      const ls = v.lastIndexOf('\n', s - 1) + 1;
      const indent = v.slice(ls, s).match(/^\s*/)![0];
      const before = v.slice(ls, s).trimEnd();
      const extra = before.endsWith('{') ? '    ' : '';
      const nextCh = v.slice(en).match(/^\s*(\S)?/)?.[1];
      if (extra && nextCh === '}' && v.slice(en, v.indexOf('\n', en) < 0 ? v.length : v.indexOf('\n', en)).trim().startsWith('}')) {
        const ins = '\n' + indent + extra + '\n' + indent;
        edit(ta, ins, s, en, s + 1 + indent.length + extra.length);
      } else edit(ta, '\n' + indent + extra, s, en, s + 1 + indent.length + extra.length);
      return;
    }
    if (e.key === '}') {
      const ls = v.lastIndexOf('\n', s - 1) + 1;
      if (/^\s+$/.test(v.slice(ls, s)) && s === en) { e.preventDefault(); const ind = v.slice(ls, s); const ni = ind.slice(0, Math.max(0, ind.length - 4)); edit(ta, ni + '}', ls, s, ls + ni.length + 1); }
    }
  };
  return (
    <div className="overflow-auto scrollbar-thin bg-code-bg h-[min(62vh,560px)] min-h-[320px]">
      <div className="flex min-w-max min-h-full">
        <pre aria-hidden className="code-pre select-none text-right pl-3 pr-3 pt-3 pb-10 text-[color:var(--code-muted)] opacity-70 sticky left-0 bg-code-bg z-10 !text-[0.86rem]">{Array.from({ length: lines }, (_, i) => <div key={i} className={errLine === i + 1 ? 'text-bad opacity-100 font-semibold' : ''}>{i + 1}</div>)}</pre>
        <div className="editor-wrap flex-1 min-w-[300px]">
          <pre aria-hidden className="code-pre relative !text-[0.86rem]">{errLine ? <span className="absolute left-0 right-0 line-err" style={{ top: `calc(12px + ${(errLine - 1) * 1.6}em)`, height: '1.6em' }} /> : null}<code className="relative"><HL code={value + '\n'} /></code></pre>
          <textarea ref={taRef} value={value} onChange={e => onChange(e.target.value)} onKeyDown={onKey} spellCheck={false} autoCapitalize="off" autoComplete="off" autoCorrect="off" wrap="off" aria-label="Java source code (Main.java)" />
        </div>
      </div>
    </div>
  );
}

function Library({ onPick, onClose }: { onPick: (p: Prog) => void; onClose?: () => void }) {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<number>(1);
  const list = LIBRARY.filter(p => !q || (p.title + ' ' + p.topic).toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="flex flex-col h-full">
      <div className="relative mb-2">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-subtle" />
        <input className="input w-full pl-9" placeholder="Search programs" value={q} onChange={e => setQ(e.target.value)} aria-label="Search programs" />
        {onClose && <button className="btn btn-icon btn-ghost absolute right-0 top-0" onClick={onClose} aria-label="Close"><X size={16} /></button>}
      </div>
      <div className="overflow-y-auto scrollbar-thin flex-1 -mr-1 pr-1">
        {MODULES.map(m => {
          const items = list.filter(p => p.module === m.n);
          if (!items.length) return null;
          const isOpen = !!q || open === m.n;
          return (
            <div key={m.n} className="mb-1">
              <button className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-left hover:bg-surface" onClick={() => setOpen(open === m.n ? 0 : m.n)}>
                <span className="label flex-1">Module {m.n} · {items.length}</span><ChevronDown size={14} className={`text-subtle transition-transform ${isOpen ? 'rotate-180' : ''}`} />
              </button>
              {isOpen && <ol className="mb-2">{items.map(p => (
                <li key={p.key}><button className="w-full text-left px-2 py-1.5 rounded-md hover:bg-accent-soft group" onClick={() => onPick(p)}>
                  <div className="text-[0.84rem] text-fg group-hover:text-accent leading-snug">{p.title}</div><div className="text-[11px] text-subtle truncate">{p.topic}</div>
                </button></li>
              ))}</ol>}
            </div>
          );
        })}
        {!list.length && <div className="text-sm text-subtle px-2">No programs match</div>}
      </div>
    </div>
  );
}

export default function Compiler() {
  const [code, setCode] = usePersist('cc-code', WELCOME);
  const [input, setInput] = usePersist('cc-input', 'Student');
  const [args, setArgs] = usePersist('cc-args', '');
  const [title, setTitle] = usePersist('cc-title', 'Main.java');
  const [res, setRes] = useState<RunResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [viz, setViz] = useState<{ code: string; input: string; args: string } | null>(null);
  const [lib, setLib] = useState(false);
  const ta = useRef<HTMLTextAreaElement>(null);
  const vizRef = useRef<HTMLDivElement>(null);

  const doRun = async (c = code, inp = input, a = args) => {
    setBusy(true);
    const r = await run(c, { input: inp, args: splitArgs(a) });
    setRes(r); setBusy(false);
  };
  const doViz = (c = code, inp = input, a = args) => { setViz({ code: c, input: inp, args: a }); setTimeout(() => vizRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80); };
  const load = (p: { code: string; input?: string; args?: string; title?: string }, autorun = true, visualize = false) => {
    setCode(p.code); setInput(p.input ?? ''); setArgs(p.args ?? ''); setTitle(p.title || 'Main.java'); setViz(null); setLib(false); setRes(null);
    if (autorun) doRun(p.code, p.input ?? '', p.args ?? '');
    if (visualize) doViz(p.code, p.input ?? '', p.args ?? '');
  };
  useEffect(() => { const p = handoff.take(); if (p) load(p, true, !!p.visualize); else doRun(); }, []);

  const errLine = res?.compileError ? res.errLine : undefined;
  const jump = (line: number) => {
    const el = ta.current; if (!el) return;
    const lines = code.split('\n'); let pos = 0; for (let i = 0; i < line - 1; i++) pos += lines[i].length + 1;
    el.focus(); el.selectionStart = pos; el.selectionEnd = pos + (lines[line - 1]?.length ?? 0);
  };
  const status = !res ? null : res.compileError ? { I: TriangleAlert, c: 'text-bad', t: 'Compilation failed' } : res.timeout ? { I: Clock, c: 'text-warn', t: 'Stopped (time limit)' } : res.exitCode === 0 ? { I: CircleCheck, c: 'text-good', t: 'Ran successfully' } : { I: CircleX, c: 'text-bad', t: `Exited with code ${res.exitCode}` };
  const usesScanner = /Scanner|BufferedReader|System\.in/.test(code);
  const usesArgs = /args\s*\[|args\.length/.test(code);

  return (
    <div className="max-w-[1500px] mx-auto px-3 sm:px-6 py-5">
      <div className="flex flex-wrap items-end gap-3 mb-4">
        <div className="min-w-0">
          <div className="label">Runs in your browser · nothing to install</div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-fg">Java Compiler</h1>
        </div>
        <button className="btn lg:hidden ml-auto" onClick={() => setLib(!lib)}><ListTree size={16} />Programs</button>
      </div>
      {lib && <div className="lg:hidden card p-3 mb-4 h-[60vh] fade-up"><Library onPick={p => load(p)} onClose={() => setLib(false)} /></div>}
      <div className="grid gap-4 lg:grid-cols-[250px_minmax(0,1fr)] xl:grid-cols-[250px_minmax(0,1.25fr)_minmax(0,1fr)]">
        <aside className="hidden lg:block card p-3 h-[calc(min(62vh,560px)+3.1rem)] lg:row-span-2 xl:row-span-1"><div className="label px-2 mb-2">Syllabus programs · {LIBRARY.length}</div><div className="h-[calc(100%-1.5rem)]"><Library onPick={p => load(p)} /></div></aside>

        <section className="card overflow-hidden min-w-0">
          <div className="flex items-center gap-2 px-3 py-2 border-b border-line bg-surface">
            <span className="flex gap-1.5 shrink-0" aria-hidden><i className="w-2.5 h-2.5 rounded-full bg-[#f87171]" /><i className="w-2.5 h-2.5 rounded-full bg-[#fbbf24]" /><i className="w-2.5 h-2.5 rounded-full bg-[#34d399]" /></span>
            <span className="text-xs font-mono text-muted">Main.java</span>
            {title !== 'Main.java' && <span className="text-xs text-subtle truncate hidden sm:inline">· {title}</span>}
            <div className="ml-auto flex items-center gap-1">
              <CopyBtn text={code} />
              <button className="btn btn-sm btn-ghost" onClick={() => load({ code: WELCOME, input: 'Student', title: 'Main.java' }, false)} aria-label="Reset to the starter program"><RotateCcw size={14} /><span className="hidden sm:inline">Reset</span></button>
              <button className="btn btn-sm" onClick={() => doViz()}><Eye size={14} /><span className="hidden sm:inline">Visualize</span></button>
              <button className="btn btn-sm btn-primary" onClick={() => doRun()} disabled={busy} title="Ctrl + Enter"><Play size={13} />{busy ? 'Running…' : 'Run'}</button>
            </div>
          </div>
          <Editor value={code} onChange={v => { setCode(v); }} errLine={errLine} onRun={() => doRun()} taRef={ta} />
        </section>

        <Console res={res} busy={busy} usesScanner={usesScanner} usesArgs={usesArgs} input={input} setInput={setInput} args={args} setArgs={setArgs}
          onInput={line => { const next = (input && !input.endsWith('\n') ? input + '\n' : input) + line; setInput(next); doRun(code, next, args); }}
          onJump={jump} onClear={() => setRes(null)} onRun={() => doRun()} />
      </div>

      {viz && (
        <section ref={vizRef} className="mt-8 scroll-mt-20">
          <div className="flex items-center gap-2 mb-3"><Eye size={18} className="text-accent" /><h2 className="text-xl font-semibold text-fg">Step-by-step execution</h2><button className="btn btn-sm btn-ghost ml-auto" onClick={() => setViz(null)}><X size={14} />Close</button></div>
          <TraceViewer code={viz.code} input={viz.input} args={splitArgs(viz.args)} />
        </section>
      )}
      <p className="text-xs text-subtle mt-6 max-w-3xl">This compiler implements the Java features in the PBCST304 syllabus — classes, inheritance, interfaces, exceptions, arrays, Strings, StringBuilder, Vector/ArrayList, Scanner and Math — and reports javac-style errors. Swing, AWT and JDBC programs need a desktop JVM, so run those on your own computer.</p>
    </div>
  );
}
