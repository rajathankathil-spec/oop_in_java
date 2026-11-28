import React from 'react';

const KW = new Set('abstract assert break case catch class continue default do else enum extends final finally for if implements import instanceof interface native new package private protected public return static super switch synchronized this throw throws transient try volatile while var'.split(' '));
const TY = new Set('boolean byte char short int long float double void'.split(' '));
const LIT = new Set(['true', 'false', 'null']);

export type Tok = { c: string; t: string };
export function tokenize(src: string): Tok[][] {
  const lines: Tok[][] = [[]];
  let i = 0; let inBlock = false;
  const push = (c: string, t: string) => {
    const parts = t.split('\n');
    parts.forEach((p, idx) => { if (idx > 0) lines.push([]); if (p) lines[lines.length - 1].push({ c, t: p }); });
  };
  while (i < src.length) {
    const ch = src[i];
    if (inBlock || (ch === '/' && src[i + 1] === '*')) {
      const end = src.indexOf('*/', inBlock ? i : i + 2);
      const stop = end < 0 ? src.length : end + 2;
      push('tok-com', src.slice(i, stop)); i = stop; inBlock = false; continue;
    }
    if (ch === '/' && src[i + 1] === '/') { let j = src.indexOf('\n', i); if (j < 0) j = src.length; push('tok-com', src.slice(i, j)); i = j; continue; }
    if (ch === '"' || ch === "'") {
      let j = i + 1; while (j < src.length && src[j] !== ch && src[j] !== '\n') { if (src[j] === '\\') j++; j++; }
      push('tok-str', src.slice(i, j + 1)); i = j + 1; continue;
    }
    if (/[0-9]/.test(ch)) { let j = i; while (j < src.length && /[0-9a-fA-FxXlLdDfF._]/.test(src[j])) j++; push('tok-num', src.slice(i, j)); i = j; continue; }
    if (/[A-Za-z_$]/.test(ch)) {
      let j = i; while (j < src.length && /[A-Za-z0-9_$]/.test(src[j])) j++;
      const w = src.slice(i, j);
      let c = '';
      if (KW.has(w)) c = 'tok-kw'; else if (TY.has(w)) c = 'tok-ty'; else if (LIT.has(w)) c = 'tok-num';
      else if (src[j] === '(') c = 'tok-fn'; else if (/^[A-Z]/.test(w)) c = 'tok-ty';
      push(c, w); i = j; continue;
    }
    if (ch === '@') { let j = i + 1; while (j < src.length && /\w/.test(src[j])) j++; push('tok-ann', src.slice(i, j)); i = j; continue; }
    if (/[+\-*/%=<>!&|^~?:]/.test(ch)) { push('tok-op', ch); i++; continue; }
    push('', ch); i++;
  }
  return lines;
}
export function HL({ code }: { code: string }) {
  const lines = tokenize(code);
  return <>{lines.map((l, i) => <React.Fragment key={i}>{l.map((t, j) => t.c ? <span key={j} className={t.c}>{t.t}</span> : t.t)}{i < lines.length - 1 ? '\n' : ''}</React.Fragment>)}</>;
}
