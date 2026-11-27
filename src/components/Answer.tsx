import React from 'react';
import { Md } from '../lib/md';
import { Table } from './ui';
import { CodeView, CopyBtn } from './CodeBlock';
import { openInCompiler } from '../lib/store';
import { Play } from './Icon';

type Node =
  | { k: 'h'; t: string } | { k: 'p'; t: string } | { k: 'ul'; items: string[]; ordered: boolean }
  | { k: 'table'; head: string[]; rows: string[][] } | { k: 'code'; lang: string; code: string };

const cells = (l: string) => l.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim());

export function parseAnswer(src: string): Node[] {
  const lines = src.split('\n'); const out: Node[] = []; let i = 0;
  while (i < lines.length) {
    const l = lines[i];
    if (!l.trim()) { i++; continue; }
    if (l.startsWith('```')) {
      const lang = l.slice(3).trim(); const buf: string[] = []; i++;
      while (i < lines.length && !lines[i].startsWith('```')) buf.push(lines[i++]);
      i++; out.push({ k: 'code', lang, code: buf.join('\n') }); continue;
    }
    if (l.startsWith('### ')) { out.push({ k: 'h', t: l.slice(4) }); i++; continue; }
    if (l.startsWith('|')) {
      const buf: string[] = []; while (i < lines.length && lines[i].startsWith('|')) buf.push(lines[i++]);
      out.push({ k: 'table', head: cells(buf[0]), rows: buf.slice(2).map(cells) }); continue;
    }
    if (/^(- |\d+\. )/.test(l)) {
      const ordered = /^\d+\. /.test(l); const items: string[] = [];
      while (i < lines.length && /^(- |\d+\. )/.test(lines[i])) items.push(lines[i++].replace(/^(- |\d+\. )/, ''));
      out.push({ k: 'ul', items, ordered }); continue;
    }
    const buf: string[] = []; while (i < lines.length && lines[i].trim() && !/^(```|### |\||- |\d+\. )/.test(lines[i])) buf.push(lines[i++]);
    out.push({ k: 'p', t: buf.join(' ') });
  }
  return out;
}

const runnable = (c: string) => /static void main/.test(c) && !/^\s*package /m.test(c) && !/javax\.swing|java\.awt|java\.sql/.test(c);
const className = (c: string) => (c.match(/public\s+class\s+(\w+)/) || [])[1] || 'Main';

function Code({ lang, code }: { lang: string; code: string }) {
  if (lang !== 'java') return <pre className="code-pre code-surface px-4 py-3 my-3 overflow-x-auto text-[0.82rem]">{code}</pre>;
  const desktop = /javax\.swing|java\.awt|java\.sql/.test(code);
  return (
    <figure className="my-3 code-surface overflow-hidden">
      <div className="flex items-center gap-1 px-3 h-10 border-b border-line bg-surface">
        <span className="text-xs font-mono text-muted flex-1 truncate">{className(code)}.java{desktop ? ' · needs a desktop JVM' : ''}</span>
        <CopyBtn text={code} />
        {runnable(code) && <button className="btn btn-sm btn-primary" onClick={() => openInCompiler({ code, title: className(code) + '.java' })}><Play size={13} />Run in Compiler</button>}
      </div>
      <div className="bg-code-bg"><CodeView code={code} lineNos={false} /></div>
    </figure>
  );
}

export default function Answer({ src }: { src: string }) {
  return (
    <div className="prose-oop space-y-3 text-[0.93rem]">
      {parseAnswer(src).map((n, i) => {
        switch (n.k) {
          case 'h': return <h4 key={i} className="font-semibold text-fg pt-2">{n.t}</h4>;
          case 'p': return <p key={i} className="text-muted"><Md text={n.t} /></p>;
          case 'ul': {
            const L = n.ordered ? 'ol' : 'ul';
            return <L key={i} className={`space-y-1.5 pl-5 text-muted marker:text-subtle ${n.ordered ? 'list-decimal' : 'list-disc'}`}>{n.items.map((t, j) => <li key={j}><Md text={t} /></li>)}</L>;
          }
          case 'table': return <Table key={i} head={n.head} rows={n.rows} />;
          case 'code': return <Code key={i} lang={n.lang} code={n.code} />;
        }
      })}
    </div>
  );
}
