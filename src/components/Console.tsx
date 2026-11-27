import React, { useEffect, useRef, useState } from 'react';
import type { RunResult, OutSeg } from '../java/interp';
import { Terminal, Clock, Keyboard, Copy, Check, RotateCcw, ChevronDown, CircleAlert, ArrowRight, Play } from './Icon';

type Status = { dot: string; text: string };
const statusOf = (res: RunResult | null, busy: boolean): Status => {
  if (busy) return { dot: 'bg-accent animate-pulse', text: 'Running' };
  if (!res) return { dot: 'bg-subtle', text: 'Ready' };
  if (res.compileError) return { dot: 'bg-bad', text: 'Compilation failed' };
  if (res.needInput) return { dot: 'bg-warn', text: 'Waiting for input' };
  if (res.timeout) return { dot: 'bg-warn', text: 'Stopped, time limit' };
  if (res.exitCode === 0) return { dot: 'bg-good', text: 'Finished' };
  return { dot: 'bg-bad', text: `Exit code ${res.exitCode}` };
};

const MARK = 'Exception in thread "main" ';
// split the output into normal segments and the final uncaught-exception text
function split(out: OutSeg[]): { segs: OutSeg[]; exc: string | null } {
  const segs: OutSeg[] = []; let exc: string | null = null;
  for (const s of out) {
    if (s.k === 'err' && s.s.includes(MARK)) {
      const i = s.s.lastIndexOf(MARK);
      if (i > 0) segs.push({ k: 'err', s: s.s.slice(0, i) });
      exc = s.s.slice(i + MARK.length);
    } else segs.push(s);
  }
  return { segs, exc };
}

function Exception({ text, onJump }: { text: string; onJump: (n: number) => void }) {
  const lines = text.replace(/\n$/, '').split('\n');
  const head = lines[0]; const m = head.match(/^([\w.$]+?)(?::\s*(.*))?$/s);
  const full = m?.[1] || head; const cls = full.split('.').pop()!; const pkg = full.slice(0, full.length - cls.length);
  return (
    <div className="mt-3 rounded-xl border bg-bad-soft px-3.5 py-3 fade-up" style={{ borderColor: 'color-mix(in srgb, var(--bad) 35%, transparent)' }} role="alert">
      <div className="flex items-start gap-2.5">
        <CircleAlert size={16} className="text-bad shrink-0 mt-[3px]" />
        <div className="min-w-0 flex-1">
          <div className="font-mono text-[0.86rem] text-bad"><span className="opacity-60">{pkg}</span><b className="font-semibold">{cls}</b>{m?.[2] ? <span className="text-fg">: {m[2]}</span> : null}</div>
          <div className="mt-1.5 grid gap-0.5">
            {lines.slice(1).map((l, i) => {
              const ln = l.match(/\(Main\.java:(\d+)\)/);
              if (!ln) return <div key={i} className="font-mono text-[0.78rem] text-muted break-words">{l.replace(/^\t/, '')}</div>;
              return <button key={i} className="font-mono text-[0.78rem] text-left text-muted hover:text-accent underline-offset-4 hover:underline w-fit" onClick={() => onJump(+ln[1])} title={`Go to line ${ln[1]}`}>{l.replace(/^\t/, '')}</button>;
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function CompileError({ text, onJump }: { text: string; onJump: (n: number) => void }) {
  const lines = text.split('\n'); const head = lines[0].match(/^Main\.java:(\d+): error: (.*)$/);
  if (!head) return <pre className="console-out text-bad">{text}</pre>;
  const body = lines.slice(1);
  const count = body[body.length - 1];
  const detail = body.slice(0, -1);
  return (
    <div className="fade-up" role="alert">
      <div className="flex items-start gap-2.5">
        <CircleAlert size={16} className="text-bad shrink-0 mt-[3px]" />
        <div className="min-w-0 flex-1">
          <div className="text-[0.92rem] text-fg"><b className="font-semibold text-bad">error</b> <span className="text-muted">Main.java line {head[1]}</span></div>
          <div className="text-[0.93rem] text-fg mt-0.5">{head[2].split('\n')[0]}</div>
          <pre className="console-out mt-2 rounded-lg bg-bad-soft px-3 py-2 text-fg overflow-x-auto">{detail.join('\n')}</pre>
          <div className="mt-2 flex items-center gap-3"><button className="btn btn-sm" onClick={() => onJump(+head[1])}><ArrowRight size={14} />Go to line {head[1]}</button><span className="text-xs text-subtle">{count}</span></div>
        </div>
      </div>
    </div>
  );
}

export default function Console({ res, busy, usesScanner, usesArgs, input, setInput, args, setArgs, onInput, onJump, onClear, onRun }: {
  res: RunResult | null; busy: boolean; usesScanner: boolean; usesArgs: boolean; input: string; setInput: (v: string) => void; args: string; setArgs: (v: string) => void;
  onInput: (line: string) => void; onJump: (n: number) => void; onClear: () => void; onRun: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const [open, setOpen] = useState(false);
  const [line, setLine] = useState('');
  const body = useRef<HTMLDivElement>(null);
  const prompt = useRef<HTMLInputElement>(null);
  const st = statusOf(res, busy);
  const parts = res && !res.compileError ? split(res.out) : null;
  const text = res ? (res.compileError ? res.compileError : res.out.map(s => s.s).join('')) : '';
  useEffect(() => { const el = body.current; if (el) el.scrollTop = el.scrollHeight; if (res?.needInput) prompt.current?.focus(); }, [res]);
  const copy = async () => { try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1400); } catch { /* clipboard blocked */ } };
  const submit = (e: React.FormEvent) => { e.preventDefault(); onInput(line); setLine(''); };
  const lineCount = parts ? parts.segs.reduce((n, s) => n + (s.s.match(/\n/g)?.length || 0), 0) : 0;
  return (
    <section className="card overflow-hidden min-w-0 flex flex-col lg:col-start-2 xl:col-start-auto" aria-label="Console">
      <div className="flex items-center gap-2 px-3 h-11 border-b border-line bg-surface">
        <Terminal size={15} className="text-muted" /><span className="text-sm font-medium text-fg">Console</span>
        <span className="flex items-center gap-1.5 text-xs text-muted ml-1 whitespace-nowrap"><i className={`w-2 h-2 rounded-full shrink-0 ${st.dot}`} />{st.text}</span>
        <div className="ml-auto flex items-center gap-1">
          {res && !res.compileError && !busy && <span className="text-xs text-subtle tabular-nums items-center gap-1 mr-1 whitespace-nowrap hidden min-[1500px]:flex xl:hidden 2xl:flex"><Clock size={12} />{res.ms} ms</span>}
          <button className="btn btn-sm btn-ghost" onClick={copy} disabled={!res} aria-label="Copy output" title="Copy output">{copied ? <Check size={14} /> : <Copy size={14} />}</button>
          <button className="btn btn-sm btn-ghost" onClick={onClear} disabled={!res} aria-label="Clear output" title="Clear output"><RotateCcw size={14} /></button>
        </div>
      </div>

      <div ref={body} className="flex-1 min-h-[260px] max-h-[460px] overflow-auto scrollbar-thin bg-code-bg px-4 py-3" aria-live="polite" onClick={() => prompt.current?.focus()}>
        {!res && !busy && <div className="h-full min-h-[200px] flex flex-col items-center justify-center text-center gap-3"><div className="w-10 h-10 rounded-full bg-accent-soft text-accent grid place-items-center"><Play size={16} /></div><div className="text-sm text-muted">Output appears here<br />Press <span className="kbd">Ctrl</span> <span className="kbd">Enter</span> or <button className="text-accent font-medium hover:underline underline-offset-4" onClick={onRun}>Run</button>.</div></div>}
        {busy && !res && <div className="text-sm text-muted">Running…</div>}
        {res?.compileError && <CompileError text={res.compileError} onJump={onJump} />}
        {parts && (
          <div>
            <div className="console-out text-fg">
              {parts.segs.map((s, i) => s.k === 'in'
                ? <span key={i} className="text-accent font-medium">{s.s}</span>
                : <span key={i} className={s.k === 'err' ? 'text-bad' : ''}>{s.s}</span>)}
              {!parts.segs.length && !parts.exc && !res!.needInput && <span className="text-subtle">(no output)</span>}
            </div>
            {parts.exc && !res!.needInput && <Exception text={parts.exc} onJump={onJump} />}
            {res!.needInput && (
              <form onSubmit={submit} className="flex items-center gap-2 mt-1 fade-up">
                <span className="font-mono text-accent" aria-hidden>›</span>
                <input ref={prompt} value={line} onChange={e => setLine(e.target.value)} className="flex-1 min-w-0 bg-transparent outline-none font-mono text-[0.86rem] text-accent placeholder:text-subtle caret-[color:var(--accent)]" placeholder="Type a value, press Enter" aria-label="Program input" spellCheck={false} autoComplete="off" />
                <button className="btn btn-sm btn-primary" type="submit">Send</button>
              </form>
            )}
            {!res!.needInput && !res!.timeout && (
              <div className="mt-3 pt-2 border-t border-line text-xs text-subtle flex items-center gap-2 tabular-nums"><i className={`w-1.5 h-1.5 rounded-full ${res!.exitCode === 0 ? 'bg-good' : 'bg-bad'}`} />Process finished with exit code {res!.exitCode}{lineCount ? ` · ${lineCount} ${lineCount === 1 ? 'line' : 'lines'} of output` : ''}</div>
            )}
          </div>
        )}
      </div>

      <div className="border-t border-line">
        <button className="w-full flex items-center gap-2 px-3 h-10 text-xs font-medium text-muted hover:text-fg" onClick={() => setOpen(!open)} aria-expanded={open}>
          <Keyboard size={14} />Input and arguments{usesScanner && <span className="text-accent">· program reads input</span>}{usesArgs && <span className="text-accent">· uses args</span>}
          <ChevronDown size={14} className={`ml-auto transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>
        {open && (
          <div className="px-3 pb-3 grid gap-2 fade-up">
            <label className="block"><span className="text-xs text-muted block mb-1">Standard input, one value per line</span>
              <textarea className="input w-full h-16 py-2 font-mono text-[0.82rem] resize-y" value={input} onChange={e => setInput(e.target.value)} spellCheck={false} aria-label="Standard input" /></label>
            <label className="block"><span className="text-xs text-muted block mb-1">Command-line arguments (args)</span>
              <input className="input w-full font-mono text-[0.82rem]" value={args} onChange={e => setArgs(e.target.value)} placeholder="e.g. 10 20 30" spellCheck={false} aria-label="Command line arguments" /></label>
          </div>
        )}
      </div>
    </section>
  );
}
