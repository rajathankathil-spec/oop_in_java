// Lexer + parser for the Java subset taught in the syllabus.
// Produces a plain-object AST. Errors are thrown as CompileError with javac-style messages.

export class CompileError extends Error {
  line: number; col: number;
  constructor(msg: string, line: number, col: number) { super(msg); this.line = line; this.col = col; }
}

export type Tok = { t: 'id' | 'kw' | 'num' | 'str' | 'chr' | 'op' | 'eof'; v: string; line: number; col: number; num?: any; ntype?: string };

const KEYWORDS = new Set(('abstract assert boolean break byte case catch char class const continue default do double else enum extends final finally float for goto if implements import instanceof int interface long native new package private protected public return short static strictfp super switch synchronized this throw throws transient try void volatile while true false null var').split(' '));

const OPS = ['>>>=', '<<=', '>>=', '>>>', '...', '->', '::', '++', '--', '&&', '||', '==', '!=', '<=', '>=', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=', '<<', '>>',
  '+', '-', '*', '/', '%', '=', '<', '>', '!', '~', '?', ':', ';', ',', '.', '(', ')', '[', ']', '{', '}', '&', '|', '^', '@'];

export function lex(src: string): Tok[] {
  const toks: Tok[] = [];
  let i = 0, line = 1, col = 1;
  const n = src.length;
  const adv = (k = 1) => { for (let j = 0; j < k; j++) { if (src[i] === '\n') { line++; col = 1; } else col++; i++; } };
  while (i < n) {
    const c = src[i];
    if (c === ' ' || c === '\t' || c === '\r' || c === '\n' || c === '\f') { adv(); continue; }
    if (c === '/' && src[i + 1] === '/') { while (i < n && src[i] !== '\n') adv(); continue; }
    if (c === '/' && src[i + 1] === '*') {
      const sl = line, sc = col; adv(2);
      while (i < n && !(src[i] === '*' && src[i + 1] === '/')) adv();
      if (i >= n) throw new CompileError('unclosed comment', sl, sc);
      adv(2); continue;
    }
    const sl = line, sc = col;
    if (/[A-Za-z_$]/.test(c)) {
      let j = i; while (j < n && /[A-Za-z0-9_$]/.test(src[j])) j++;
      const w = src.slice(i, j); adv(j - i);
      toks.push({ t: KEYWORDS.has(w) ? 'kw' : 'id', v: w, line: sl, col: sc });
      continue;
    }
    if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(src[i + 1] || ''))) {
      let j = i; let text = '';
      if (c === '0' && /[xX]/.test(src[i + 1] || '')) {
        j += 2; while (j < n && /[0-9a-fA-F_]/.test(src[j])) j++;
        text = src.slice(i, j);
        let ty = 'int';
        if (/[lL]/.test(src[j] || '')) { ty = 'long'; j++; }
        const digits = text.slice(2).replace(/_/g, '');
        adv(j - i);
        toks.push({ t: 'num', v: text, line: sl, col: sc, ntype: ty, num: ty === 'long' ? BigInt('0x' + digits) : (parseInt(digits, 16) | 0) });
        continue;
      }
      if (c === '0' && /[bB]/.test(src[i + 1] || '')) {
        j += 2; while (j < n && /[01_]/.test(src[j])) j++;
        text = src.slice(i, j); let ty = 'int';
        if (/[lL]/.test(src[j] || '')) { ty = 'long'; j++; }
        const digits = text.slice(2).replace(/_/g, '');
        adv(j - i);
        toks.push({ t: 'num', v: text, line: sl, col: sc, ntype: ty, num: ty === 'long' ? BigInt('0b' + digits) : (parseInt(digits, 2) | 0) });
        continue;
      }
      while (j < n && /[0-9_]/.test(src[j])) j++;
      let isFloat = false;
      if (src[j] === '.' && /[0-9]/.test(src[j + 1] || '')) { isFloat = true; j++; while (j < n && /[0-9_]/.test(src[j])) j++; }
      else if (src[j] === '.' && !/[A-Za-z_]/.test(src[j + 1] || '')) { isFloat = true; j++; }
      if (/[eE]/.test(src[j] || '')) { isFloat = true; j++; if (/[+-]/.test(src[j])) j++; while (j < n && /[0-9]/.test(src[j])) j++; }
      text = src.slice(i, j).replace(/_/g, '');
      let ty = isFloat ? 'double' : 'int';
      const suf = src[j] || '';
      if (/[lL]/.test(suf)) { ty = 'long'; j++; }
      else if (/[fF]/.test(suf)) { ty = 'float'; j++; }
      else if (/[dD]/.test(suf)) { ty = 'double'; j++; }
      const raw = src.slice(i, j);
      adv(j - i);
      let num: any;
      if (ty === 'long') num = BigInt(text);
      else if (ty === 'int') {
        const v = Number(text);
        if (v > 2147483648) throw new CompileError('integer number too large', sl, sc);
        num = v | 0;
      } else num = Number(text);
      toks.push({ t: 'num', v: raw, line: sl, col: sc, ntype: ty, num });
      continue;
    }
    if (c === '"') {
      if (src.startsWith('"""', i)) {
        adv(3); while (i < n && src[i] !== '\n') adv(); adv();
        let s = '';
        while (i < n && !src.startsWith('"""', i)) { s += src[i]; adv(); }
        if (i >= n) throw new CompileError('unclosed text block', sl, sc);
        adv(3);
        const lines = s.split('\n');
        const ind = Math.min(...lines.filter(l => l.trim()).map(l => l.match(/^ */)![0].length));
        toks.push({ t: 'str', v: lines.map(l => l.slice(ind)).join('\n'), line: sl, col: sc });
        continue;
      }
      adv(); let s = '';
      while (i < n && src[i] !== '"') {
        if (src[i] === '\n') throw new CompileError('unclosed string literal', sl, sc);
        if (src[i] === '\\') { s += readEscape(); continue; }
        s += src[i]; adv();
      }
      if (i >= n) throw new CompileError('unclosed string literal', sl, sc);
      adv();
      toks.push({ t: 'str', v: s, line: sl, col: sc });
      continue;
    }
    if (c === "'") {
      adv(); let s = '';
      if (src[i] === '\\') s = readEscape(); else { s = src[i]; adv(); }
      if (src[i] !== "'") throw new CompileError('unclosed character literal', sl, sc);
      adv();
      toks.push({ t: 'chr', v: s, line: sl, col: sc });
      continue;
    }
    const op = OPS.find(o => src.startsWith(o, i));
    if (!op) throw new CompileError(`illegal character: '${c}'`, sl, sc);
    adv(op.length);
    toks.push({ t: 'op', v: op, line: sl, col: sc });
  }
  toks.push({ t: 'eof', v: '<EOF>', line, col });
  return toks;

  function readEscape(): string {
    const el = line, ec = col;
    adv(); const e = src[i]; adv();
    switch (e) {
      case 'n': return '\n'; case 't': return '\t'; case 'r': return '\r'; case 'b': return '\b'; case 'f': return '\f';
      case '0': case '1': case '2': case '3': case '4': case '5': case '6': case '7': {
        let s = e; while (s.length < 3 && /[0-7]/.test(src[i])) { s += src[i]; adv(); }
        return String.fromCharCode(parseInt(s, 8));
      }
      case 's': return ' ';
      case '"': return '"'; case "'": return "'"; case '\\': return '\\';
      case 'u': { while (src[i] === 'u') adv(); const h = src.slice(i, i + 4); adv(4); return String.fromCharCode(parseInt(h, 16)); }
    }
    throw new CompileError('illegal escape character in string literal', el, ec);
  }
}

// ---------- AST types (loose) ----------
export type TypeRef = { name: string; dims: number; args?: TypeRef[] };
export type Node = any;

const PRIMS = new Set(['int', 'long', 'short', 'byte', 'char', 'boolean', 'double', 'float', 'void']);
const MODS = new Set(['public', 'private', 'protected', 'static', 'final', 'abstract', 'native', 'synchronized', 'transient', 'volatile', 'strictfp', 'default']);

const ASSIGN = new Set(['=', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=', '<<=', '>>=', '>>>=']);
const PREC: Record<string, number> = { '||': 1, '&&': 2, '|': 3, '^': 4, '&': 5, '==': 6, '!=': 6, '<': 7, '>': 7, '<=': 7, '>=': 7, 'instanceof': 7, '<<': 8, '>>': 8, '>>>': 8, '+': 9, '-': 9, '*': 10, '/': 10, '%': 10 };

export function parse(src: string) {
  const toks = lex(src);
  let p = 0;
  const peek = (k = 0) => toks[Math.min(p + k, toks.length - 1)];
  const at = (v: string, k = 0) => { const t = peek(k); return (t.t === 'op' || t.t === 'kw') && t.v === v; };
  const next = () => toks[p++];
  const err = (msg: string, t: Tok = peek()): never => { throw new CompileError(msg, t.line, t.col); };
  const expectErrTok = () => { const prev = toks[p - 1]; return prev ? { ...prev, col: prev.col + prev.v.length + (prev.t === 'str' ? 2 : 0) } as Tok : peek(); };
  const expect = (v: string) => {
    if (at(v)) return next();
    if (v === ';' || v === ')' || v === ']' || v === '}') return err(`'${v}' expected`, expectErrTok());
    return err(`'${v}' expected`);
  };
  const accept = (v: string) => { if (at(v)) { p++; return true; } return false; };
  const ident = () => { const t = peek(); if (t.t !== 'id') err('<identifier> expected'); return next().v; };

  function modifiers() {
    const mods: string[] = [];
    for (;;) {
      if (at('@')) { next(); qualifiedName(); if (at('(')) skipParens(); continue; }
      const t = peek();
      if ((t.t === 'kw') && MODS.has(t.v) && !(t.v === 'default' && (at(':', 1) || at('->', 1)))) { mods.push(next().v); continue; }
      break;
    }
    return mods;
  }
  function skipParens() { let d = 0; do { if (at('(')) d++; else if (at(')')) d--; next(); } while (d > 0 && peek().t !== 'eof'); }
  function qualifiedName() { let s = ident(); while (at('.') && peek(1).t === 'id') { next(); s += '.' + next().v; } return s; }

  function typeArgs(): TypeRef[] | undefined {
    if (!at('<')) return undefined;
    next(); const args: TypeRef[] = [];
    if (at('>')) { next(); return []; }
    do {
      if (at('?')) { next(); if (accept('extends') || accept('super')) args.push(type()); else args.push({ name: 'Object', dims: 0 }); }
      else args.push(type());
    } while (accept(','));
    closeAngle();
    return args;
  }
  function closeAngle() {
    const t = peek();
    if (t.t === 'op' && t.v === '>') { next(); return; }
    if (t.t === 'op' && (t.v === '>>' || t.v === '>>>' || t.v === '>=' || t.v === '>>=')) { // split token
      toks[p] = { ...t, v: t.v.slice(1), col: t.col + 1 }; return;
    }
    err("'>' expected");
  }
  function type(): TypeRef {
    const t = peek();
    let name: string;
    let args: TypeRef[] | undefined;
    if (t.t === 'kw' && PRIMS.has(t.v)) name = next().v;
    else if (t.t === 'kw' && t.v === 'var') name = next().v;
    else {
      name = ident(); args = typeArgs();
      while (at('.') && peek(1).t === 'id') { next(); name = next().v; args = typeArgs() ?? args; }
    }
    let dims = 0;
    while (at('[') && at(']', 1)) { next(); next(); dims++; }
    return { name, dims, args };
  }
  // speculative: does a type followed by identifier start here?
  function looksLikeDecl(): boolean {
    const save = p;
    try {
      const t = peek();
      if (t.t === 'kw' && (PRIMS.has(t.v) || t.v === 'var') && t.v !== 'void') { return true; }
      if (t.t !== 'id') return false;
      type();
      const ok = peek().t === 'id' && (at('=', 1) || at(';', 1) || at(',', 1) || at('[', 1) || at(':', 1) || at(')', 1));
      return ok;
    } catch { return false; } finally { p = save; }
  }

  // ---------- compilation unit ----------
  const types: Node[] = [];
  if (at('package')) { next(); qualifiedName(); expect(';'); }
  const imports: string[] = [];
  while (at('import')) {
    next(); accept('static'); let s = ident();
    while (accept('.')) { if (accept('*')) { s += '.*'; break; } s += '.' + ident(); }
    imports.push(s); expect(';');
  }
  while (peek().t !== 'eof') {
    if (accept(';')) continue;
    types.push(typeDecl(null));
  }
  return { types, imports };

  function typeDecl(outer: string | null): Node {
    const line = peek().line;
    const mods = modifiers();
    let kind: string;
    if (accept('class')) kind = 'class';
    else if (accept('interface')) kind = 'interface';
    else if (accept('enum')) kind = 'enum';
    else if (at('@') && at('interface', 1)) { next(); next(); kind = 'annotation'; }
    else return err('class, interface, enum, or record expected');
    const name = ident();
    const typeParams: string[] = [];
    if (at('<')) { next(); do { typeParams.push(ident()); if (accept('extends')) { type(); while (accept('&')) type(); } } while (accept(',')); closeAngle(); }
    let ext: TypeRef | null = null; const impls: TypeRef[] = [];
    if (accept('extends')) {
      if (kind === 'interface') { do impls.push(type()); while (accept(',')); }
      else ext = type();
    }
    if (accept('implements')) { do impls.push(type()); while (accept(',')); }
    const body = classBody(name, kind);
    return { kind, name, mods, ext, impls, typeParams, line, outer, ...body };
  }

  function classBody(cname: string, kind: string) {
    expect('{');
    const fields: Node[] = [], methods: Node[] = [], ctors: Node[] = [], inits: Node[] = [], inner: Node[] = [], enumConsts: Node[] = [];
    if (kind === 'enum') {
      while (peek().t === 'id') {
        const line = peek().line;
        const nm = next().v; let args: Node[] = [];
        if (at('(')) args = argList();
        let body = null;
        if (at('{')) body = classBody(nm, 'class');
        enumConsts.push({ name: nm, args, line, body });
        if (!accept(',')) break;
      }
      if (!accept(';') && !at('}')) err("';' expected");
    }
    while (!at('}')) {
      if (peek().t === 'eof') err("reached end of file while parsing");
      if (accept(';')) continue;
      if (at('{')) { inits.push({ static: false, body: block() }); continue; }
      if (at('static') && at('{', 1)) { next(); inits.push({ static: true, body: block() }); continue; }
      const save = p;
      const mods = modifiers();
      if (at('class') || at('interface') || at('enum') || (at('@') && at('interface', 1))) { p = save; inner.push(typeDecl(cname)); continue; }
      let tparams: string[] = [];
      if (at('<')) { next(); do { tparams.push(ident()); if (accept('extends')) type(); } while (accept(',')); closeAngle(); }
      const line = peek().line;
      // constructor
      if (peek().t === 'id' && peek().v === cname && at('(', 1)) {
        next();
        const params = paramList();
        const throws = throwsList();
        const body = block();
        ctors.push({ mods, params, body, line, throws });
        continue;
      }
      if (peek().t === 'id' && at('(', 1)) err('invalid method declaration; return type required');
      const ty = type();
      const nameTok = peek();
      const name = ident();
      if (at('(')) {
        const params = paramList();
        let dims = 0; while (at('[') && at(']', 1)) { next(); next(); dims++; }
        const throws = throwsList();
        let body = null;
        if (at('{')) body = block();
        else {
          if (accept('default')) { expression(); }
          expect(';');
        }
        const isAbstract = mods.includes('abstract') || (kind === 'interface' && !body);
        if (!body && kind !== 'interface' && !mods.includes('abstract') && !mods.includes('native'))
          throw new CompileError('missing method body, or declare abstract', nameTok.line, nameTok.col);
        if (body && mods.includes('abstract')) throw new CompileError('abstract methods cannot have a body', nameTok.line, nameTok.col);
        const m: Node = { name, ret: { ...ty, dims: ty.dims + dims }, params, body, mods, line, throws, abstract: isAbstract, cls: cname };
        if (kind === 'interface' && !mods.includes('private')) m.mods = [...mods, 'public'];
        if (kind === 'interface' && !body && !mods.includes('static')) m.abstract = true;
        methods.push(m);
        continue;
      }
      // fields
      let fname = name;
      for (;;) {
        let dims = ty.dims; while (at('[') && at(']', 1)) { next(); next(); dims++; }
        let init = null;
        if (accept('=')) init = at('{') ? arrayInit() : expression();
        const fm = kind === 'interface' ? [...mods, 'public', 'static', 'final'] : mods;
        fields.push({ name: fname, type: { ...ty, dims }, init, mods: fm, line });
        if (!accept(',')) break;
        fname = ident();
      }
      expect(';');
    }
    expect('}');
    return { fields, methods, ctors, inits, inner, enumConsts };
  }

  function paramList() {
    expect('(');
    const ps: Node[] = [];
    if (!at(')')) {
      do {
        const mods = modifiers();
        const ty = type();
        let varargs = false;
        if (accept('...')) varargs = true;
        const name = ident();
        let dims = ty.dims; while (at('[') && at(']', 1)) { next(); next(); dims++; }
        ps.push({ name, type: { ...ty, dims: dims + (varargs ? 1 : 0) }, varargs, final: mods.includes('final') });
      } while (accept(','));
    }
    expect(')');
    return ps;
  }
  function throwsList() { const l: string[] = []; if (accept('throws')) { do l.push(type().name); while (accept(',')); } return l; }

  // ---------- statements ----------
  function block(): Node {
    const line = peek().line;
    expect('{');
    const body: Node[] = [];
    while (!at('}')) {
      if (peek().t === 'eof') err('reached end of file while parsing');
      body.push(statement());
    }
    const endLine = peek().line;
    next();
    return { k: 'block', body, line, endLine };
  }

  function statement(): Node {
    const t = peek(); const line = t.line;
    if (at('{')) return block();
    if (accept(';')) return { k: 'empty', line };
    if (t.t === 'id' && at(':', 1)) { next(); next(); const s = statement(); return { k: 'labeled', label: t.v, body: s, line }; }
    if (t.t === 'kw') {
      switch (t.v) {
        case 'if': {
          next(); expect('('); const cond = expression(); expect(')');
          const then = statement(); let els = null;
          if (accept('else')) els = statement();
          return { k: 'if', cond, then, els, line };
        }
        case 'while': { next(); expect('('); const cond = expression(); expect(')'); return { k: 'while', cond, body: statement(), line }; }
        case 'do': {
          next(); const body = statement(); expect('while'); expect('('); const cond = expression(); expect(')'); expect(';');
          return { k: 'do', cond, body, line };
        }
        case 'for': {
          next(); expect('(');
          // enhanced for
          const save = p;
          if (looksLikeDecl() || at('final')) {
            modifiers();
            const ty = type();
            const name = ident();
            if (accept(':')) {
              const iter = expression(); expect(')');
              return { k: 'foreach', type: ty, name, iter, body: statement(), line };
            }
            p = save;
          }
          let init: Node[] = [];
          if (!at(';')) {
            if (looksLikeDecl() || at('final')) init = [localDecl()];
            else { do init.push({ k: 'expr', e: expression(), line }); while (accept(',')); }
          }
          expect(';');
          const cond = at(';') ? null : expression(); expect(';');
          const upd: Node[] = [];
          if (!at(')')) { do upd.push(expression()); while (accept(',')); }
          expect(')');
          return { k: 'for', init, cond, upd, body: statement(), line };
        }
        case 'return': { next(); let e = null; if (!at(';')) e = expression(); expect(';'); return { k: 'return', e, line }; }
        case 'break': { next(); let label = null; if (peek().t === 'id') label = next().v; expect(';'); return { k: 'break', label, line }; }
        case 'continue': { next(); let label = null; if (peek().t === 'id') label = next().v; expect(';'); return { k: 'continue', label, line }; }
        case 'throw': { next(); const e = expression(); expect(';'); return { k: 'throw', e, line }; }
        case 'try': {
          next();
          const resources: Node[] = [];
          if (accept('(')) {
            while (!at(')')) { modifiers(); const ty = type(); const name = ident(); expect('='); resources.push({ type: ty, name, init: expression() }); accept(';'); }
            expect(')');
          }
          const body = block();
          const catches: Node[] = [];
          while (at('catch')) {
            const cl = next().line; expect('('); modifiers();
            const types: string[] = [type().name];
            while (accept('|')) types.push(type().name);
            const name = ident(); expect(')');
            catches.push({ types, name, body: block(), line: cl });
          }
          let fin = null;
          if (accept('finally')) fin = block();
          if (!catches.length && !fin && !resources.length) err("'catch' or 'finally' expected");
          return { k: 'try', body, catches, fin, resources, line };
        }
        case 'switch': {
          const sw = switchBody(); return { ...sw, k: 'switch', line };
        }
        case 'class': case 'abstract': case 'interface': case 'enum':
          return { k: 'localclass', decl: typeDecl(null), line };
        case 'final':
          if (at('class', 1) || at('abstract', 1)) return { k: 'localclass', decl: typeDecl(null), line };
          break;
        case 'synchronized': { next(); expect('('); expression(); expect(')'); return block(); }
        case 'assert': { next(); const e = expression(); let m = null; if (accept(':')) m = expression(); expect(';'); return { k: 'empty', line, assert: e, m }; }
      }
    }
    if (looksLikeDecl() || at('final')) { const d = localDecl(); expect(';'); return d; }
    const e = expression();
    if (!['assign', 'preinc', 'postinc', 'call', 'new', 'lambda', 'ctorcall'].includes(e.k)) {
      if (at(';')) throw new CompileError('not a statement', e.line ?? line, e.col ?? t.col);
    }
    expect(';');
    return { k: 'expr', e, line };
  }

  function switchBody() {
    expect('switch'); expect('('); const disc = expression(); expect(')'); expect('{');
    const cases: Node[] = []; let arrow = false;
    while (!at('}')) {
      const line = peek().line;
      let labels: Node[] | null = [];
      if (accept('default')) labels = null;
      else {
        expect('case');
        do labels.push(peek().t === 'id' && (at(':', 1) || at(',', 1) || at('->', 1)) ? { k: 'enumlabel', name: next().v } : ternary()); while (accept(','));
      }
      if (accept('->')) {
        arrow = true;
        let body: Node[];
        if (at('{')) body = [block()];
        else if (at('throw')) body = [statement()];
        else { const e = expression(); expect(';'); body = [{ k: 'yieldexpr', e, line }]; }
        cases.push({ labels, body, line });
      } else {
        expect(':');
        const body: Node[] = [];
        while (!at('case') && !at('default') && !at('}')) {
          if (at('default') ) break;
          body.push(statement());
        }
        cases.push({ labels, body, line });
      }
    }
    expect('}');
    return { disc, cases, arrow };
  }

  function localDecl(): Node {
    const line = peek().line;
    const mods = modifiers();
    const ty = type();
    const vars: Node[] = [];
    do {
      const nt = peek();
      const name = ident();
      let dims = ty.dims; while (at('[') && at(']', 1)) { next(); next(); dims++; }
      let init = null;
      if (accept('=')) init = at('{') ? arrayInit() : expression();
      vars.push({ name, type: { ...ty, dims }, init, line: nt.line, col: nt.col });
    } while (accept(','));
    return { k: 'local', vars, final: mods.includes('final'), line };
  }

  function arrayInit(): Node {
    const line = peek().line; expect('{');
    const elems: Node[] = [];
    while (!at('}')) { elems.push(at('{') ? arrayInit() : expression()); if (!accept(',')) break; }
    expect('}');
    return { k: 'arrinit', elems, line };
  }

  // ---------- expressions ----------
  function expression(): Node { return assignment(); }
  function assignment(): Node {
    // lambda: x -> ..., (a, b) -> ..., () -> ...
    if (peek().t === 'id' && at('->', 1)) { const t = next(); next(); return lambdaBody([t.v], t); }
    if (at('(')) {
      const save = p;
      let depth = 0, q = p;
      for (; q < toks.length; q++) { const tk = toks[q]; if (tk.t === 'op' && tk.v === '(') depth++; else if (tk.t === 'op' && tk.v === ')') { depth--; if (depth === 0) break; } }
      if (toks[q + 1] && toks[q + 1].t === 'op' && toks[q + 1].v === '->') {
        const t = next(); const names: string[] = [];
        while (!at(')')) { if (looksLikeDecl()) { type(); } names.push(ident()); accept(','); }
        next(); next();
        return lambdaBody(names, t);
      }
      p = save;
    }
    const lhs = ternary();
    const t = peek();
    if (t.t === 'op' && ASSIGN.has(t.v)) {
      if (!['name', 'field', 'index'].includes(lhs.k)) err('unexpected type\n  required: variable\n  found:    value', t);
      next();
      const rhs = at('{') && t.v === '=' ? arrayInit() : assignment();
      return { k: 'assign', op: t.v, target: lhs, value: rhs, line: t.line, col: t.col };
    }
    return lhs;
  }
  function lambdaBody(params: string[], t: Tok): Node {
    const body = at('{') ? block() : expression();
    return { k: 'lambda', params, body, line: t.line, col: t.col };
  }
  function ternary(): Node {
    const c = binary(0);
    if (at('?')) {
      const t = next(); const a = ternary(); expect(':'); const b = at('(') || peek().t !== 'op' ? assignmentNoAssign() : ternary();
      return { k: 'cond', c, a, b, line: t.line, col: t.col };
    }
    return c;
  }
  function assignmentNoAssign(): Node {
    if (peek().t === 'id' && at('->', 1)) return assignment();
    return ternary();
  }
  function binary(minPrec: number): Node {
    let left = unary();
    for (;;) {
      const t = peek();
      const op = t.v;
      if (!((t.t === 'op' || (t.t === 'kw' && op === 'instanceof')) && PREC[op] !== undefined)) break;
      const prec = PREC[op];
      if (prec <= minPrec) break;
      next();
      if (op === 'instanceof') {
        accept('final');
        const ty = type();
        let bind = null;
        if (peek().t === 'id') bind = next().v;
        left = { k: 'instanceof', e: left, type: ty, bind, line: t.line, col: t.col };
        continue;
      }
      const right = binary(prec);
      left = { k: 'bin', op, l: left, r: right, line: t.line, col: t.col };
    }
    return left;
  }
  function unary(): Node {
    const t = peek();
    if (t.t === 'op') {
      if (t.v === '++' || t.v === '--') { next(); const e = unary(); return { k: 'preinc', op: t.v, e, line: t.line, col: t.col }; }
      if (t.v === '+' || t.v === '-' || t.v === '!' || t.v === '~') {
        next();
        // fold negative literals so -2147483648 works
        if (t.v === '-' && peek().t === 'num') {
          const nt = peek();
          if (nt.ntype === 'int' && nt.v === '2147483648') { next(); return postfix({ k: 'lit', v: -2147483648, ty: 'int', line: nt.line, col: nt.col }); }
        }
        const e = unary(); return { k: 'unary', op: t.v, e, line: t.line, col: t.col };
      }
      if (t.v === '(') {
        // cast?
        const save = p;
        next();
        const tt = peek();
        if (tt.t === 'kw' && PRIMS.has(tt.v)) {
          const ty = type();
          if (accept(')')) { const e = unary(); return { k: 'cast', type: ty, e, line: t.line, col: t.col }; }
          p = save;
        } else if (tt.t === 'id') {
          try {
            const ty = type();
            if (at(')')) {
              const nx = peek(1);
              const castable = nx.t === 'id' || nx.t === 'str' || nx.t === 'num' || nx.t === 'chr' || (nx.t === 'kw' && ['this', 'new', 'super', 'true', 'false', 'null'].includes(nx.v)) || (nx.t === 'op' && (nx.v === '(' || nx.v === '!' || nx.v === '~'));
              if (castable && /^[A-Z]/.test(ty.name)) { next(); const e = unary(); return { k: 'cast', type: ty, e, line: t.line, col: t.col }; }
            }
          } catch { /* not a cast */ }
          p = save;
        } else p = save;
      }
    }
    return postfix(primary());
  }
  function postfix(e: Node): Node {
    for (;;) {
      const t = peek();
      if (at('.')) {
        next();
        if (at('<')) typeArgs();
        if (accept('new')) { // inner class creation outer.new Inner()
          const ty = type(); const args = argList();
          e = { k: 'new', type: ty, args, outer: e, line: t.line, col: t.col }; continue;
        }
        if (accept('class')) { e = { k: 'classlit', e, line: t.line }; continue; }
        const nt = peek();
        const name = nt.t === 'kw' && (nt.v === 'this' || nt.v === 'super') ? next().v : ident();
        if (at('(')) { const args = argList(); e = { k: 'call', target: e, name, args, line: nt.line, col: nt.col }; }
        else e = { k: 'field', target: e, name, line: nt.line, col: nt.col };
        continue;
      }
      if (at('[')) { next(); const idx = expression(); expect(']'); e = { k: 'index', arr: e, idx, line: t.line, col: t.col }; continue; }
      if (at('++') || at('--')) { next(); e = { k: 'postinc', op: t.v, e, line: t.line, col: t.col }; continue; }
      if (at('::')) { next(); const name = at('new') ? next().v : ident(); e = { k: 'methodref', target: e, name, line: t.line, col: t.col }; continue; }
      break;
    }
    return e;
  }
  function argList(): Node[] {
    expect('(');
    const args: Node[] = [];
    if (!at(')')) { do args.push(expression()); while (accept(',')); }
    expect(')');
    return args;
  }
  function primary(): Node {
    const t = peek();
    const line = t.line, col = t.col;
    switch (t.t) {
      case 'num': next(); return { k: 'lit', v: t.num, ty: t.ntype, line, col };
      case 'str': next(); return { k: 'lit', v: t.v, ty: 'String', line, col };
      case 'chr': next(); return { k: 'lit', v: t.v.charCodeAt(0), ty: 'char', line, col };
      case 'id': {
        next();
        if (at('(')) { const args = argList(); return { k: 'call', target: null, name: t.v, args, line, col }; }
        // generic type used as qualifier e.g. List<String>  -- rare in expressions, skip
        return { k: 'name', name: t.v, line, col };
      }
      case 'kw':
        switch (t.v) {
          case 'true': next(); return { k: 'lit', v: true, ty: 'boolean', line, col };
          case 'false': next(); return { k: 'lit', v: false, ty: 'boolean', line, col };
          case 'null': next(); return { k: 'lit', v: null, ty: 'null', line, col };
          case 'this':
            next();
            if (at('(')) { const args = argList(); return { k: 'ctorcall', which: 'this', args, line, col }; }
            return { k: 'this', line, col };
          case 'super':
            next();
            if (at('(')) { const args = argList(); return { k: 'ctorcall', which: 'super', args, line, col }; }
            if (accept('.')) {
              const nt = peek(); const name = ident();
              if (at('(')) { const args = argList(); return { k: 'call', target: { k: 'super', line, col }, name, args, line: nt.line, col: nt.col }; }
              return { k: 'field', target: { k: 'super', line, col }, name, line: nt.line, col: nt.col };
            }
            return err("'.' expected");
          case 'new': {
            next();
            const tt = peek();
            let ty: TypeRef;
            if (tt.t === 'kw' && PRIMS.has(tt.v)) ty = { name: next().v, dims: 0 };
            else { ty = { name: ident(), dims: 0, args: typeArgs() }; while (at('.') && peek(1).t === 'id') { next(); ty = { name: next().v, dims: 0, args: typeArgs() }; } }
            if (at('[')) {
              const sizes: Node[] = []; let dims = 0;
              while (at('[')) {
                next();
                if (at(']')) { next(); dims++; continue; }
                sizes.push(expression()); expect(']'); dims++;
              }
              let init = null;
              if (at('{')) init = arrayInit();
              if (!sizes.length && !init) err('array dimension missing');
              return { k: 'newarr', type: ty, sizes, dims, init, line, col };
            }
            const args = argList();
            let body = null;
            if (at('{')) body = classBody(ty.name, 'class');
            return { k: 'new', type: ty, args, body, line, col };
          }
          case 'int': case 'long': case 'double': case 'float': case 'char': case 'boolean': case 'byte': case 'short': case 'void': {
            // int.class or int[]::new
            const ty = type();
            if (accept('.')) { expect('class'); return { k: 'classlit', e: { k: 'name', name: ty.name }, line }; }
            return { k: 'name', name: ty.name, line, col };
          }
          case 'switch': {
            const sw = switchBody(); return { ...sw, k: 'switchexpr', line, col };
          }
        }
        break;
      case 'op':
        if (t.v === '(') { next(); const e = expression(); expect(')'); return { ...e, paren: true }; }
        break;
    }
    if (t.t === 'eof') return err('reached end of file while parsing');
    return err('illegal start of expression');
  }
}
