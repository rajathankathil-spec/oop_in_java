// Tree-walking interpreter for the syllabus subset of Java.
import { parse, CompileError, TypeRef, Node } from './parser';
import { PRELUDE } from './prelude';

// ---------- value representation ----------
export class Dbl { constructor(public v: number, public f = false) {} }
export class Chr { constructor(public c: number) {} }
let HASH = 0x1b6d3586;
const nextHash = () => { HASH = (Math.imul(HASH ^ (HASH >>> 13), 0x5bd1e995) + 0x27d4eb2d) >>> 0; return HASH & 0x7fffffff; };
export class JObj {
  id: number; hash: number; f: Map<string, Slot> = new Map(); outer: JObj | null = null; env: Env | null = null; trace?: string[];
  constructor(public cls: ClassInfo) { this.id = ++OBJ_ID; this.hash = nextHash(); }
}
export class JArr { id: number; hash: number; constructor(public et: TypeRef, public a: any[]) { this.id = ++OBJ_ID; this.hash = nextHash(); } }
export class NObj { id: number; hash: number; constructor(public kind: string, public v: any) { this.id = ++OBJ_ID; this.hash = nextHash(); } }
export class ClassRef { constructor(public cls: ClassInfo | null, public native: string | null) {} }
class Lambda { id: number; constructor(public params: string[], public body: Node, public env: Env, public self: JObj | null, public frameCls: ClassInfo | null) { this.id = ++OBJ_ID; } }
let OBJ_ID = 0;

type Slot = { v: any; t: TypeRef; fin: boolean; set: boolean };
class Env {
  vars = new Map<string, Slot>();
  constructor(public parent: Env | null) {}
  lookup(n: string): Slot | null { let e: Env | null = this; while (e) { const s = e.vars.get(n); if (s) return s; e = e.parent; } return null; }
}
type ClassInfo = {
  name: string; qname: string; decl: Node; sup: ClassInfo | null; ifaces: ClassInfo[]; isInterface: boolean; isAbstract: boolean; isFinal: boolean;
  isEnum: boolean; outer: ClassInfo | null; isStatic: boolean; statics: Map<string, Slot>; methods: Map<string, Node[]>; ctors: Node[];
  initState: 0 | 1 | 2; capEnv: Env | null; builtin: boolean; anon: boolean; enumVals?: JObj[]; local: boolean;
};
type Frame = { cls: ClassInfo | null; name: string; self: JObj | null; env: Env; base: Env; line: number };

class ThrowSig { constructor(public ex: JObj) {} }
class ExitSig { constructor(public code: number) {} }
class TimeoutSig {}
class RtCompileError { constructor(public msg: string, public line: number, public col = 0) {} }
type Completion = undefined | { t: 'b' | 'c' | 'r' | 'y'; label?: string | null; v?: any };

const T = (name: string, dims = 0): TypeRef => ({ name, dims });
const PRIM_DEFAULT: Record<string, any> = { int: 0, short: 0, byte: 0, long: 0n, char: new Chr(0), boolean: false, double: new Dbl(0), float: new Dbl(0, true) };
const NUMERIC = new Set(['int', 'short', 'byte', 'long', 'char', 'double', 'float']);
const WRAP: Record<string, string> = { Integer: 'int', Long: 'long', Double: 'double', Float: 'float', Character: 'char', Boolean: 'boolean', Short: 'short', Byte: 'byte' };
const isStr = (v: any) => typeof v === 'string' || v instanceof String;
const isNum = (v: any) => typeof v === 'number' || typeof v === 'bigint' || v instanceof Dbl || v instanceof Chr;
export const num = (v: any): number => typeof v === 'number' ? v : v instanceof Dbl ? v.v : v instanceof Chr ? v.c : typeof v === 'bigint' ? Number(v) : NaN;

export function fmtDouble(x: number, isFloat = false): string {
  if (Number.isNaN(x)) return 'NaN';
  if (x === Infinity) return 'Infinity';
  if (x === -Infinity) return '-Infinity';
  if (x === 0) return 1 / x < 0 ? '-0.0' : '0.0';
  let v = x;
  if (isFloat) { for (let p = 1; p <= 9; p++) { const s = Number(x.toPrecision(p)); if (Math.fround(s) === Math.fround(x)) { v = s; break; } } }
  const a = Math.abs(v);
  if (a >= 1e-3 && a < 1e7) { const s = String(v); return s.includes('.') ? s : s + '.0'; }
  let [m, e] = v.toExponential().split('e');
  if (!m.includes('.')) m += '.0';
  return m + 'E' + (e.startsWith('+') ? e.slice(1) : e);
}

export type OutSeg = { k: 'out' | 'err' | 'in'; s: string };
export type TraceStep = { line: number; note?: string; frames: any[]; heap: Record<string, any>; out: number; kind?: string };
export type RunResult = { ok: boolean; out: OutSeg[]; compileError?: string; errLine?: number; exitCode: number; ms: number; trace?: TraceStep[]; timeout?: boolean; needInput?: boolean };

const QNAMES: Record<string, string> = {};
['Object', 'String', 'Throwable', 'Exception', 'Error', 'RuntimeException', 'ArithmeticException', 'ArrayIndexOutOfBoundsException', 'IndexOutOfBoundsException', 'StringIndexOutOfBoundsException',
  'NullPointerException', 'ClassCastException', 'IllegalArgumentException', 'NumberFormatException', 'IllegalStateException', 'NegativeArraySizeException', 'UnsupportedOperationException',
  'ArrayStoreException', 'CloneNotSupportedException', 'InterruptedException', 'ClassNotFoundException', 'IllegalAccessException', 'InstantiationException', 'NoSuchFieldException',
  'NoSuchMethodException', 'StackOverflowError', 'OutOfMemoryError', 'IllegalMonitorStateException', 'IllegalThreadStateException', 'SecurityException', 'EnumConstantNotPresentException', 'TypeNotPresentException']
  .forEach(n => QNAMES[n] = 'java.lang.' + n);
QNAMES['IncompatibleClassChangeError'] = 'java.lang.IncompatibleClassChangeError';
['InputMismatchException', 'NoSuchElementException', 'ConcurrentModificationException', 'EmptyStackException', 'MissingFormatArgumentException', 'IllegalFormatConversionException', 'UnknownFormatConversionException'].forEach(n => QNAMES[n] = 'java.util.' + n);
['IOException', 'FileNotFoundException', 'EOFException'].forEach(n => QNAMES[n] = 'java.io.' + n);
QNAMES['SQLException'] = 'java.sql.SQLException';

const NATIVE_TYPES = new Set(['String', 'StringBuilder', 'StringBuffer', 'Scanner', 'Math', 'Integer', 'Long', 'Double', 'Float', 'Character', 'Boolean', 'Short', 'Byte', 'System', 'Arrays', 'Collections', 'Thread', 'Random',
  'Vector', 'ArrayList', 'LinkedList', 'List', 'Stack', 'Iterator', 'Enumeration', 'BufferedReader', 'InputStreamReader', 'Objects', 'Object', 'Collection', 'Number', 'CharSequence', 'Comparable', 'Runnable', 'HashMap', 'Map', 'Class']);

export function runJava(src: string, opts: { input?: string; args?: string[]; trace?: boolean; timeLimit?: number; maxSteps?: number } = {}): RunResult {
  const t0 = performance.now();
  const it = new Interp(src, opts);
  const r = it.run();
  r.ms = Math.round(performance.now() - t0);
  return r;
}

class Interp {
  classes = new Map<string, ClassInfo>();
  out: OutSeg[] = [];
  outLen = 0;
  stack: Frame[] = [];
  input: string; inPos = 0; echoedLine = -1; starved = false;
  args: string[];
  deadline: number;
  steps = 0;
  tracing: boolean; trace: TraceStep[] = []; maxTrace: number;
  userClasses: ClassInfo[] = [];
  lastLine = 0;
  pendingNote: string | null = null; pendingKind: string | undefined;

  constructor(public src: string, opts: any) {
    this.input = opts.input ?? '';
    this.args = opts.args ?? [];
    this.deadline = Date.now() + (opts.timeLimit ?? 6000);
    this.tracing = !!opts.trace;
    this.maxTrace = opts.maxSteps ?? 600;
  }

  // ---------- output ----------
  write(s: string, k: 'out' | 'err' | 'in' = 'out') {
    if (!s) return;
    this.outLen += s.length;
    if (this.outLen > 300000) { this.out.push({ k: 'err', s: '\n[output limit exceeded]\n' }); throw new ExitSig(1); }
    const last = this.out[this.out.length - 1];
    if (last && last.k === k) last.s += s; else this.out.push({ k, s });
  }

  run(): RunResult {
    const base: RunResult = { ok: false, out: this.out, exitCode: 0, ms: 0 };
    let prog: any, prelude: any;
    try {
      prelude = parse(PRELUDE);
    } catch (e: any) { return { ...base, compileError: 'internal prelude error: ' + e.message }; }
    try {
      prog = parse(this.src);
    } catch (e: any) {
      if (e instanceof CompileError) return { ...base, compileError: this.fmtCompile(e.message, e.line, e.col), errLine: e.line, exitCode: 1 };
      throw e;
    }
    const gui = (prog.imports as string[]).find(i => /^(javax\.swing|java\.awt|java\.sql|java\.applet|javafx)/.test(i));
    if (gui) {
      const what = gui.startsWith('java.sql') ? 'JDBC (java.sql) needs a running database server' : 'Swing/AWT windows need a desktop display';
      return { ...base, compileError: `This program imports ${gui}.\n${what}, so it cannot run inside the browser.\nCopy it into an IDE (or javac + java) on your computer to run it.`, exitCode: 1 };
    }
    try {
      for (const d of prelude.types) this.declare(d, null, null, true);
      for (const d of prog.types) this.declare(d, null, null, false);
      this.link();
      this.staticChecks(prog.types);
    } catch (e: any) {
      if (e instanceof RtCompileError) return { ...base, compileError: this.fmtCompile(e.msg, e.line, e.col), errLine: e.line, exitCode: 1 };
      throw e;
    }
    // find main
    const cands = this.userClasses.filter(c => (c.methods.get('main') || []).some(m => m.mods.includes('static') && m.params.length === 1 && m.params[0].type.name === 'String' && m.params[0].type.dims === 1));
    const mainCls = cands.find(c => c.decl.mods.includes('public')) || cands[0];
    if (!mainCls) {
      const first = this.userClasses.find(c => !c.outer) || this.userClasses[0];
      this.write(`Error: Main method not found in class ${first ? first.name : 'Main'}, please define the main method as:\n   public static void main(String[] args)\n`, 'err');
      return { ...base, exitCode: 1, ok: false };
    }
    const mainM = mainCls.methods.get('main')!.find(m => m.mods.includes('static'))!;
    let exitCode = 0, timeout = false;
    try {
      try {
        this.initClass(mainCls);
        const argArr = new JArr(T('String'), this.args.slice());
        this.invoke(mainCls, mainM, null, [argArr], mainCls.name + '.main');
      } catch (e: any) {
        if (e instanceof RangeError && /call stack/i.test(e.message)) {
          const ex = this.mkEx('StackOverflowError', null);
          throw new ThrowSig(ex);
        }
        throw e;
      }
    } catch (e: any) {
      if (e instanceof ThrowSig) {
        exitCode = 1;
        this.write('Exception in thread "main" ' + this.stackTraceText(e.ex), 'err');
        if (this.tracing) this.snap(this.lastLine, 'Uncaught ' + this.clsOf(e.ex).name + ' — the program stops.', 'throw', true);
      } else if (e instanceof ExitSig) exitCode = e.code;
      else if (e instanceof TimeoutSig) { exitCode = 1; timeout = true; this.write('\n[Time limit exceeded — is there an infinite loop?]\n', 'err'); }
      else if (e instanceof RtCompileError) {
        this.out.length = 0;
        return { ...base, out: [], compileError: this.fmtCompile(e.msg, e.line, e.col), errLine: e.line, exitCode: 1 };
      } else if (e instanceof RangeError) { exitCode = 1; this.write('Exception in thread "main" java.lang.StackOverflowError\n', 'err'); }
      else throw e;
    }
    if (this.tracing && exitCode === 0) this.snap(this.lastLine, 'Program finished.', 'end', true);
    return { ok: exitCode === 0, out: this.out, exitCode, ms: 0, trace: this.tracing ? this.trace : undefined, timeout, needInput: this.starved && exitCode !== 0 && !timeout };
  }

  fmtCompile(msg: string, line: number, col: number) {
    const lines = this.src.split('\n');
    const code = (lines[line - 1] ?? '').replace(/\t/g, '    ');
    const caret = ' '.repeat(Math.max(0, col - 1)) + '^';
    return `Main.java:${line}: error: ${msg}\n${code}\n${caret}\n1 error`;
  }

  // ---------- class table ----------
  declare(d: Node, outer: ClassInfo | null, capEnv: Env | null, builtin: boolean, anonName?: string): ClassInfo {
    const name = anonName || d.name;
    if (this.classes.has(name) && !builtin && !anonName) {
      const prev = this.classes.get(name)!;
      if (!prev.builtin) throw new RtCompileError(`duplicate class: ${name}`, d.line, 1);
    }
    const ci: ClassInfo = {
      name, qname: builtin ? (QNAMES[name] || name) : (anonName ? anonName : name), decl: d, sup: null, ifaces: [], isInterface: d.kind === 'interface', isAbstract: d.mods.includes('abstract') || d.kind === 'interface',
      isFinal: d.mods.includes('final'), isEnum: d.kind === 'enum', outer, isStatic: !outer || d.mods.includes('static') || d.kind !== 'class' || (outer?.isInterface ?? false),
      statics: new Map(), methods: new Map(), ctors: d.ctors || [], initState: 0, capEnv, builtin, anon: !!anonName, local: !!capEnv,
    };
    if (outer && !builtin && !anonName && !capEnv) ci.qname = outer.qname + '$' + name;
    for (const m of d.methods) { const l = ci.methods.get(m.name) || []; l.push(m); ci.methods.set(m.name, l); }
    this.classes.set(name, ci);
    if (!builtin) this.userClasses.push(ci);
    for (const inner of d.inner || []) this.declare(inner, ci, capEnv, builtin);
    return ci;
  }
  link() {
    for (const ci of this.classes.values()) this.linkOne(ci);
  }
  linkOne(ci: ClassInfo) {
    const d = ci.decl;
    if (ci.sup || ci.name === 'Object') return;
    if (d.ext) {
      const s = this.classes.get(d.ext.name);
      if (!s) {
        if (NATIVE_TYPES.has(d.ext.name)) throw new RtCompileError(`extending ${d.ext.name} is not supported in this browser runner`, d.line, 1);
        throw new RtCompileError(`cannot find symbol\n  symbol: class ${d.ext.name}`, d.line, 1);
      }
      if (s.isInterface) throw new RtCompileError(`no interface expected here`, d.line, 1);
      if (s.isFinal) throw new RtCompileError(`cannot inherit from final ${s.name}`, d.line, 1);
      ci.sup = s;
    } else ci.sup = ci.isInterface ? null : this.classes.get('Object')!;
    if (d.kind === 'enum') ci.sup = this.classes.get('Enum') || ci.sup;
    for (const i of d.impls) {
      const s = this.classes.get(i.name);
      if (!s) { if (NATIVE_TYPES.has(i.name)) continue; throw new RtCompileError(`cannot find symbol\n  symbol: class ${i.name}`, d.line, 1); }
      if (!s.isInterface) throw new RtCompileError(`interface expected here`, d.line, 1);
      ci.ifaces.push(s);
    }
    // cyclic check
    let c: ClassInfo | null = ci.sup; let n = 0;
    while (c) { if (c === ci || ++n > 100) throw new RtCompileError(`cyclic inheritance involving ${ci.name}`, d.line, 1); c = c.sup; }
  }
  staticChecks(types: Node[]) {
    for (const ci of this.userClasses) {
      if (ci.isAbstract) continue;
      this.checkAbstractImpl(ci, ci.decl.line);
      // final method override
      for (const [name, ms] of ci.methods) {
        for (const m of ms) {
          let s = ci.sup;
          while (s) {
            const sm = (s.methods.get(name) || []).find(x => x.params.length === m.params.length && x.params.every((p: any, i: number) => p.type.name === m.params[i].type.name));
            if (sm) {
              if (sm.mods.includes('final')) throw new RtCompileError(`${name}(${sm.params.map((p: any) => p.type.name).join(',')}) in ${ci.name} cannot override ${name}(${sm.params.map((p: any) => p.type.name).join(',')}) in ${s.name}\n  overridden method is final`, m.line, 1);
              if (sm.mods.includes('static') !== m.mods.includes('static')) {
                if (!sm.mods.includes('private')) throw new RtCompileError(`${name}(${m.params.map((p: any) => p.type.name).join(',')}) in ${ci.name} cannot override ${name}(${sm.params.map((p: any) => p.type.name).join(',')}) in ${s.name}\n  ${m.mods.includes('static') ? 'overriding method is static' : 'overridden method is static'}`, m.line, 1);
              }
              if (rank(m.mods) < rank(sm.mods) && !sm.mods.includes('private')) throw new RtCompileError(`${name}(${m.params.map((p: any) => p.type.name).join(',')}) in ${ci.name} cannot override ${name}(${sm.params.map((p: any) => p.type.name).join(',')}) in ${s.name}\n  attempting to assign weaker access privileges; was ${sm.mods.includes('public') ? 'public' : 'protected'}`, m.line, 1);
              break;
            }
            s = s.sup;
          }
        }
      }
    }
    function rank(mods: string[]) { return mods.includes('public') ? 3 : mods.includes('protected') ? 2 : mods.includes('private') ? 0 : 1; }
    this.checkChecked(types);
  }
  checkAbstractImpl(ci: ClassInfo, line: number) {
    const abs: [Node, ClassInfo][] = [];
    const seen = new Set<ClassInfo>();
    const collect = (c: ClassInfo | null) => {
      if (!c || seen.has(c)) return; seen.add(c);
      for (const ms of c.methods.values()) for (const m of ms) if (m.abstract) abs.push([m, c]);
      collect(c.sup); c.ifaces.forEach(collect);
    };
    collect(ci);
    for (const [m, owner] of abs) {
      const impl = this.findConcrete(ci, m.name, m.params.length);
      if (!impl) throw new RtCompileError(`${ci.anon ? '<anonymous ' + ci.name + '>' : ci.name} is not abstract and does not override abstract method ${m.name}(${m.params.map((p: any) => p.type.name + '[]'.repeat(p.type.dims)).join(',')}) in ${owner.name}`, line, 1);
    }
  }
  findConcrete(ci: ClassInfo, name: string, arity: number): Node | null {
    let c: ClassInfo | null = ci;
    while (c) { const m = (c.methods.get(name) || []).find(x => !x.abstract && x.params.length === arity); if (m) return m; c = c.sup; }
    // default methods
    const q = [...this.allIfaces(ci)];
    for (const i of q) { const m = (i.methods.get(name) || []).find(x => !x.abstract && x.params.length === arity); if (m) return m; }
    return null;
  }
  allIfaces(ci: ClassInfo): Set<ClassInfo> {
    const s = new Set<ClassInfo>();
    const add = (c: ClassInfo | null) => { while (c) { for (const i of c.ifaces) { if (!s.has(i)) { s.add(i); add(i); } } c = c.sup; } };
    add(ci); return s;
  }
  // checked exception analysis (throw new X / calls to user methods declaring throws)
  checkChecked(types: Node[]) {
    const isChecked = (n: string) => {
      const c = this.classes.get(n); if (!c) return false;
      return this.isSub(c, 'Throwable') && !this.isSub(c, 'RuntimeException') && !this.isSub(c, 'Error');
    };
    const covered = (n: string, handled: string[]) => { const c = this.classes.get(n)!; return handled.some(h => this.isSub(c, h)); };
    const methodThrows = (name: string, arity: number): string[] | null => {
      let found: Node | null = null;
      for (const ci of this.userClasses) for (const m of ci.methods.get(name) || []) if (m.params.length === arity || m.params.some((p: any) => p.varargs)) { if (found) return null; found = m; }
      for (const ci of this.userClasses) if (name === ci.name) return null;
      return found ? found.throws : null;
    };
    const walk = (n: any, handled: string[]): void => {
      if (!n || typeof n !== 'object') return;
      if (Array.isArray(n)) { n.forEach(x => walk(x, handled)); return; }
      if (n.k === 'localclass' || n.k === 'lambda') return; // analysed separately / skipped
      if (n.k === 'new' && n.body) { n.args.forEach((a: any) => walk(a, handled)); return; }
      if (n.k === 'throw' && n.e && n.e.k === 'new' && !n.e.body) {
        const tn = n.e.type.name;
        if (isChecked(tn) && !covered(tn, handled)) throw new RtCompileError(`unreported exception ${tn}; must be caught or declared to be thrown`, n.line, 1);
      }
      if (n.k === 'call' && (!n.target || n.target.k === 'this' || n.target.k === 'name')) {
        const th = methodThrows(n.name, n.args.length);
        if (th) for (const tn of th) if (isChecked(tn) && !covered(tn, handled)) throw new RtCompileError(`unreported exception ${tn}; must be caught or declared to be thrown`, n.line, n.col);
      }
      if (n.k === 'try') {
        const inner = handled.concat(...n.catches.map((c: any) => c.types));
        walk(n.body, inner); walk(n.resources, inner);
        for (const c of n.catches) walk(c.body, handled);
        walk(n.fin, handled);
        return;
      }
      for (const key in n) if (key !== 'line' && key !== 'col') { const v = n[key]; if (v && typeof v === 'object') walk(v, handled); }
    };
    const visitType = (d: Node) => {
      for (const m of d.methods) if (m.body) walk(m.body, m.throws);
      for (const c of d.ctors) walk(c.body, c.throws);
      for (const i of d.inner || []) visitType(i);
    };
    types.forEach(visitType);
  }

  isSub(c: ClassInfo | null, name: string): boolean {
    const seen = new Set<ClassInfo>();
    const rec = (x: ClassInfo | null): boolean => {
      while (x) {
        if (seen.has(x)) return false; seen.add(x);
        if (x.name === name) return true;
        for (const i of x.ifaces) if (rec(i)) return true;
        x = x.sup;
      }
      return false;
    };
    return rec(c);
  }
  dist(c: ClassInfo, target: string): number {
    let d = 0; let x: ClassInfo | null = c;
    while (x) { if (x.name === target) return d; d++; x = x.sup; }
    return this.isSub(c, target) ? d : -1;
  }

  initClass(ci: ClassInfo) {
    if (ci.initState) return;
    ci.initState = 1;
    if (ci.sup && !ci.sup.isInterface) this.initClass(ci.sup);
    const d = ci.decl;
    for (const f of d.fields) if (f.mods.includes('static')) ci.statics.set(f.name, { v: this.defaultOf(f.type), t: f.type, fin: f.mods.includes('final'), set: false });
    if (ci.isEnum) {
      ci.enumVals = [];
      d.enumConsts.forEach((ec: any, i: number) => {
        let cls = ci;
        if (ec.body) { const sub = this.declare({ kind: 'class', name: ci.name, mods: [], ext: null, impls: [], typeParams: [], line: ec.line, outer: null, ...ec.body }, ci.outer, null, false, ci.name + '$' + (i + 1)); sub.sup = ci; sub.qname = ci.name; this.userClasses.pop(); cls = sub; sub.initState = 2; }
        const o = this.construct(cls, ec.args.map((a: any) => this.eval(a, new Env(null), null)), ec.line, null);
        o.f.set('$name', { v: ec.name, t: T('String'), fin: true, set: true });
        o.f.set('$ord', { v: i, t: T('int'), fin: true, set: true });
        ci.statics.set(ec.name, { v: o, t: T(ci.name), fin: true, set: true });
        ci.enumVals!.push(o);
      });
    }
    const env = ci.capEnv ? new Env(ci.capEnv) : new Env(null);
    const frame: Frame = { cls: ci, name: ci.name + '.<clinit>', self: null, env, base: env, line: d.line };
    this.stack.push(frame);
    try {
      // static fields and static blocks in textual order
      const items: [number, any][] = [];
      d.fields.forEach((f: any) => { if (f.mods.includes('static') && f.init) items.push([f.line, f]); });
      d.inits.forEach((b: any) => { if (b.static) items.push([b.body.line, b]); });
      items.sort((a, b) => a[0] - b[0]);
      for (const [, it] of items) {
        if (it.body) { const c = this.exec(it.body, env, frame); if (c) break; }
        else { const s = ci.statics.get(it.name)!; s.v = this.coerce(it.init.k === 'arrinit' ? this.arrInit(it.init, it.type, env, frame) : this.eval(it.init, env, frame), it.type, it.line); s.set = true; }
      }
    } finally { this.stack.pop(); }
    ci.initState = 2;
  }

  defaultOf(t: TypeRef) { if (t.dims) return null; const d = PRIM_DEFAULT[t.name]; return d === undefined ? null : d; }

  // ---------- coercion ----------
  coerce(v: any, t: TypeRef, line = 0): any {
    if (!t || t.dims > 0) return v;
    let n = t.name;
    if (WRAP[n]) { if (v === null) return null; n = WRAP[n]; }
    switch (n) {
      case 'int': case 'short': case 'byte':
        if (v instanceof Chr) return v.c;
        if (typeof v === 'bigint' || v instanceof Dbl) throw new RtCompileError(`incompatible types: possible lossy conversion from ${typeof v === 'bigint' ? 'long' : v.f ? 'float' : 'double'} to ${n}`, line || this.lastLine);
        if (typeof v === 'boolean') throw new RtCompileError(`incompatible types: boolean cannot be converted to ${n}`, line || this.lastLine);
        if (isStr(v)) throw new RtCompileError(`incompatible types: String cannot be converted to ${n}`, line || this.lastLine);
        if (n === 'byte' && typeof v === 'number') return (v << 24) >> 24;
        if (n === 'short' && typeof v === 'number') return (v << 16) >> 16;
        return v;
      case 'long':
        if (typeof v === 'number') return BigInt(v);
        if (v instanceof Chr) return BigInt(v.c);
        if (v instanceof Dbl) throw new RtCompileError(`incompatible types: possible lossy conversion from double to long`, line || this.lastLine);
        return v;
      case 'double': case 'float':
        if (typeof v === 'number') return new Dbl(n === 'float' ? Math.fround(v) : v, n === 'float');
        if (typeof v === 'bigint') return new Dbl(Number(v), n === 'float');
        if (v instanceof Chr) return new Dbl(v.c, n === 'float');
        if (v instanceof Dbl) {
          if (n === 'float' && !v.f) throw new RtCompileError('incompatible types: possible lossy conversion from double to float', line || this.lastLine);
          return n === 'double' && v.f ? new Dbl(v.v, false) : v;
        }
        if (isStr(v)) throw new RtCompileError(`incompatible types: String cannot be converted to ${n}`, line || this.lastLine);
        return v;
      case 'char':
        if (typeof v === 'number') return new Chr(v & 0xffff);
        return v;
      case 'boolean':
        if (typeof v !== 'boolean' && v !== null) throw new RtCompileError(`incompatible types: ${this.typeName(v)} cannot be converted to boolean`, line || this.lastLine);
        return v;
      case 'String':
        if (v !== null && !isStr(v) && (typeof v === 'number' || v instanceof Dbl || typeof v === 'boolean' || v instanceof Chr)) throw new RtCompileError(`incompatible types: ${this.typeName(v)} cannot be converted to String`, line || this.lastLine);
        return v;
    }
    return v;
  }
  cast(v: any, t: TypeRef, line: number): any {
    if (t.dims > 0) return v;
    const n = WRAP[t.name] && !isNum(v) ? t.name : t.name;
    switch (n) {
      case 'int': return Math.trunc(num(v)) | 0 === 0 ? toInt(v) : toInt(v);
      case 'short': return (toInt(v) << 16) >> 16;
      case 'byte': return (toInt(v) << 24) >> 24;
      case 'char': return new Chr(toInt(v) & 0xffff);
      case 'long': return typeof v === 'bigint' ? v : v instanceof Dbl ? (Number.isNaN(v.v) ? 0n : BigInt(Math.trunc(Math.max(-9.2e18, Math.min(9.2e18, v.v))))) : BigInt(num(v));
      case 'double': return new Dbl(num(v));
      case 'float': return new Dbl(Math.fround(num(v)), true);
      case 'boolean': return v;
      case 'Integer': case 'Double': case 'Long': case 'Character': case 'Boolean': case 'String': case 'Short': case 'Byte': case 'Float': {
        if (v === null) return null;
        const tn = this.typeName(v);
        const ok = n === 'String' ? isStr(v) : WRAP[n] === tn;
        if (!ok && !(v instanceof JObj && false)) throw new ThrowSig(this.mkEx('ClassCastException', `class ${QNAMES[tn] || (WRAP[tn] ? tn : 'java.lang.' + boxName(tn))} cannot be cast to class java.lang.${n}`));
        return v;
      }
      case 'Object': return v;
    }
    if (v === null) return null;
    if (v instanceof JObj) {
      const target = this.classes.get(t.name);
      if (target && !this.isSub(v.cls, t.name)) throw new ThrowSig(this.mkEx('ClassCastException', `class ${v.cls.qname} cannot be cast to class ${target.qname}`));
    }
    return v;
    function boxName(tn: string) { return ({ int: 'Integer', double: 'Double', char: 'Character', long: 'Long', boolean: 'Boolean', float: 'Float' } as any)[tn] || tn; }
    function toInt(x: any): number {
      if (typeof x === 'number') return x;
      if (x instanceof Chr) return x.c;
      if (typeof x === 'bigint') return Number(BigInt.asIntN(32, x));
      if (x instanceof Dbl) { const d = x.v; if (Number.isNaN(d)) return 0; if (d >= 2147483647) return 2147483647; if (d <= -2147483648) return -2147483648; return Math.trunc(d); }
      return x;
    }
  }
  typeName(v: any): string {
    if (v === null) return 'null';
    if (typeof v === 'number') return 'int';
    if (typeof v === 'bigint') return 'long';
    if (v instanceof Dbl) return v.f ? 'float' : 'double';
    if (v instanceof Chr) return 'char';
    if (typeof v === 'boolean') return 'boolean';
    if (isStr(v)) return 'String';
    if (v instanceof JObj) return v.cls.name;
    if (v instanceof JArr) return v.et.name + '[]'.repeat(v.et.dims + 1);
    if (v instanceof NObj) return v.kind;
    return 'Object';
  }

  // ---------- string conversion ----------
  str(v: any): string {
    if (v === null || v === undefined) return 'null';
    if (typeof v === 'string') return v;
    if (v instanceof String) return v.valueOf();
    if (typeof v === 'number') return String(v);
    if (typeof v === 'bigint') return v.toString();
    if (typeof v === 'boolean') return v ? 'true' : 'false';
    if (v instanceof Dbl) return fmtDouble(v.v, v.f);
    if (v instanceof Chr) return String.fromCharCode(v.c);
    if (v instanceof JObj) { const r = this.callMethod(v, 'toString', [], this.lastLine); return this.str(r); }
    if (v instanceof JArr) {
      const codes: Record<string, string> = { int: 'I', double: 'D', char: 'C', long: 'J', boolean: 'Z', float: 'F', byte: 'B', short: 'S' };
      const pre = '['.repeat(v.et.dims + 1);
      const c = v.et.dims === 0 && codes[v.et.name] ? codes[v.et.name] : 'L' + (QNAMES[v.et.name] || v.et.name) + ';';
      return pre + c + '@' + v.hash.toString(16);
    }
    if (v instanceof NObj) return this.nativeToString(v);
    if (v instanceof ClassRef) return 'class ' + (v.cls ? v.cls.qname : v.native);
    if (v instanceof Lambda) return 'Main$$Lambda@' + (v.id * 7919).toString(16);
    return String(v);
  }
  nativeToString(o: NObj): string {
    switch (o.kind) {
      case 'StringBuilder': case 'StringBuffer': return o.v.s;
      case 'Vector': case 'ArrayList': case 'LinkedList': case 'Stack': return '[' + o.v.map((x: any) => x === o ? '(this Collection)' : this.str(x)).join(', ') + ']';
      case 'HashMap': return '{' + [...o.v.entries()].map(([k, x]: any) => this.str(k) + '=' + this.str(x)).join(', ') + '}';
      case 'Class': return (o.v.isInterface ? 'interface ' : 'class ') + o.v.qname;
      default: return 'java.util.' + o.kind + '@' + o.hash.toString(16);
    }
  }

  // ---------- exceptions ----------
  mkEx(name: string, msg: string | null): JObj {
    const ci = this.classes.get(name) || this.classes.get('RuntimeException')!;
    if (this.tracing) this.snap(this.lastLine, `${name}${msg ? ' ("' + msg + '")' : ''} is thrown here. Java now looks for a matching catch, popping every frame that has none.`, 'throw');
    return this.construct(ci, msg === null ? [] : [msg], this.lastLine, null);
  }
  stackTraceText(ex: JObj): string {
    let s = this.str(ex) + '\n';
    for (const l of ex.trace || []) s += '\tat ' + l + '\n';
    const cause = ex.f.get('Throwable.cause')?.v;
    if (cause && cause !== ex) s += 'Caused by: ' + this.stackTraceText(cause);
    return s;
  }
  clsOf(o: JObj) { return o.cls; }

  // ---------- tracing ----------
  snap(line: number, note?: string, kind?: string, force = false) {
    if (!this.tracing) return;
    if (this.trace.length >= this.maxTrace && !force) return;
    if (this.trace.length >= this.maxTrace + 5) return;
    const heap: Record<string, any> = {};
    const seen = new Set<number>();
    const ref = (v: any): any => {
      if (v instanceof JArr && v.a.length === 0) return { p: v.et.name + '[0]' };
      if (v instanceof JObj || v instanceof JArr || v instanceof NObj) { visit(v); return { r: v.id }; }
      if (v === null || v === undefined) return { p: 'null', n: 1 };
      if (isStr(v)) return { p: JSON.stringify(this.str(v)), s: 1 };
      if (v instanceof Chr) return { p: "'" + String.fromCharCode(v.c) + "'" };
      if (v instanceof Lambda) return { p: 'λ' };
      if (v instanceof ClassRef) return { p: 'class' };
      return { p: this.str(v) };
    };
    const visit = (o: any) => {
      if (seen.has(o.id)) return; seen.add(o.id);
      if (seen.size > 60) return;
      if (o instanceof JObj) {
        const fields: any[] = [];
        const hidden = new Set<string>();
        heap[o.id] = { t: 'obj', cls: o.cls.anon ? 'anonymous ' + (o.cls.sup?.name || '') : o.cls.name, fields };
        for (const [k, s] of o.f) {
          if (k.startsWith('$') || k.startsWith('Throwable.')) continue;
          const [owner, name] = k.split('.');
          const dup = [...o.f.keys()].filter(x => x.endsWith('.' + name)).length > 1;
          if (hidden.has(k)) continue;
          fields.push({ n: dup ? owner + '.' + name : name, v: ref(s.v) });
        }
        if (this.isSub(o.cls, 'Throwable')) { const m = o.f.get('Throwable.message'); fields.push({ n: 'message', v: ref(m ? m.v : null) }); }
        if (o.cls.isEnum || o.f.has('$name')) heap[o.id].cls += '.' + o.f.get('$name')?.v;
      } else if (o instanceof JArr) {
        heap[o.id] = { t: 'arr', cls: o.et.name + '[]'.repeat(o.et.dims + 1), items: [] };
        heap[o.id].items = o.a.slice(0, 30).map(ref);
      } else if (o instanceof NObj) {
        if (Array.isArray(o.v)) heap[o.id] = { t: 'arr', cls: o.kind, items: o.v.slice(0, 30).map(ref) };
        else heap[o.id] = { t: 'obj', cls: o.kind, fields: o.kind.startsWith('String') ? [{ n: 'value', v: ref(o.v.s) }] : [] };
      }
    };
    const frames: any[] = [];
    // static fields of user classes
    const statics: any[] = [];
    for (const c of this.userClasses) for (const [n, s] of c.statics) if (!c.isEnum && c.initState) statics.push({ n: c.name + '.' + n, v: ref(s.v) });
    for (const f of this.stack) {
      if (f.name.endsWith('.<clinit>') || f.name.endsWith('.<init-fields>') || (f.cls && f.cls.builtin)) continue;
      const vars: any[] = [];
      const seenN = new Set<string>();
      const chain: Env[] = [];
      let e: Env | null = f.env;
      while (e) { chain.push(e); if (e === f.base) break; e = e.parent; }
      for (let i = chain.length - 1; i >= 0; i--) for (const [n, s] of chain[i].vars) { if (!seenN.has(n) && !n.startsWith('$')) { seenN.add(n); } }
      const order: [string, Slot][] = [];
      for (let i = chain.length - 1; i >= 0; i--) for (const [n, s] of chain[i].vars) { if (n.startsWith('$')) continue; const idx = order.findIndex(x => x[0] === n); if (idx >= 0) order[idx] = [n, s]; else order.push([n, s]); }
      if (f.self) vars.push({ n: 'this', v: ref(f.self) });
      for (const [n, s] of order) vars.push({ n, v: s.set || s.v !== undefined ? ref(s.v) : { p: '?' } });
      frames.push({ name: f.name, line: f.line, vars });
    }
    if (statics.length) frames.unshift({ name: 'static fields', line: 0, vars: statics, statics: true });
    this.trace.push({ line, note, frames, heap, out: this.outLen, kind });
  }

  tick(line: number, frame: Frame) {
    frame.line = line; if (!(frame.cls && frame.cls.builtin)) this.lastLine = line;
    if ((++this.steps & 4095) === 0 && Date.now() > this.deadline) throw new TimeoutSig();
    if (this.tracing && !(frame.cls && frame.cls.builtin)) {
      const note = this.pendingNote; const kind = this.pendingKind;
      this.pendingNote = null; this.pendingKind = undefined;
      this.snap(line, note ?? undefined, kind);
    }
  }

  // ---------- statements ----------
  exec(s: Node, env: Env, fr: Frame): Completion {
    switch (s.k) {
      case 'block': {
        const e = new Env(env); const prev = fr.env; fr.env = e;
        try {
          for (const st of s.body) { const c = this.exec(st, e, fr); if (c) return c; }
        } finally { fr.env = prev; }
        return;
      }
      case 'local': {
        this.tick(s.line, fr);
        for (const v of s.vars) {
          if (env.vars.has(v.name) || (env.lookup(v.name) && this.isLocalInFrame(env, fr, v.name)))
            throw new RtCompileError(`variable ${v.name} is already defined in method ${fr.name.split('.').pop()}(...)`, v.line, v.col);
          let val: any = undefined; let set = false;
          let ty = v.type;
          if (v.init) {
            val = v.init.k === 'arrinit' ? this.arrInit(v.init, v.type, env, fr) : this.eval(v.init, env, fr);
            if (ty.name === 'var') ty = T(this.typeName(val));
            else val = this.coerce(val, ty, v.line);
            if (v.init.k === 'new' || v.init.k === 'newarr') { /* note set by eval */ }
            set = true;
          }
          env.vars.set(v.name, { v: val, t: ty, fin: s.final, set });
        }
        return;
      }
      case 'expr': this.tick(s.line, fr); this.eval(s.e, env, fr); return;
      case 'if': {
        this.tick(s.line, fr);
        const c = this.eval(s.cond, env, fr);
        if (typeof c !== 'boolean') throw new RtCompileError(`incompatible types: ${this.typeName(c)} cannot be converted to boolean`, s.cond.line ?? s.line, s.cond.col);
        if (c) return this.execScoped(s.then, env, fr);
        if (s.els) return this.execScoped(s.els, env, fr);
        return;
      }
      case 'while': {
        for (;;) {
          this.tick(s.line, fr);
          const c = this.eval(s.cond, env, fr);
          if (typeof c !== 'boolean') throw new RtCompileError(`incompatible types: ${this.typeName(c)} cannot be converted to boolean`, s.line);
          if (!c) break;
          const r = this.execScoped(s.body, env, fr);
          if (r) { if (r.t === 'b' && (!r.label || r.label === s.$label)) break; if (r.t === 'c' && (!r.label || r.label === s.$label)) continue; return r; }
        }
        return;
      }
      case 'do': {
        for (;;) {
          const r = this.execScoped(s.body, env, fr);
          if (r) { if (r.t === 'b' && (!r.label || r.label === s.$label)) break; if (!(r.t === 'c' && (!r.label || r.label === s.$label))) return r; }
          this.tick(s.line, fr);
          if (!this.eval(s.cond, env, fr)) break;
        }
        return;
      }
      case 'for': {
        const e = new Env(env); const prev = fr.env; fr.env = e;
        try {
          this.tick(s.line, fr);
          for (const i of s.init) { if (i.k === 'local') this.exec({ ...i, line: s.line }, e, fr); else this.eval(i.e, e, fr); }
          for (;;) {
            if (s.cond) { const c = this.eval(s.cond, e, fr); if (!c) break; }
            const r = this.execScoped(s.body, e, fr);
            if (r) { if (r.t === 'b' && (!r.label || r.label === s.$label)) break; if (!(r.t === 'c' && (!r.label || r.label === s.$label))) return r; }
            this.tick(s.line, fr);
            for (const u of s.upd) this.eval(u, e, fr);
          }
        } finally { fr.env = prev; }
        return;
      }
      case 'foreach': {
        this.tick(s.line, fr);
        const coll = this.eval(s.iter, env, fr);
        if (coll === null) throw new ThrowSig(this.mkEx('NullPointerException', null));
        let items: any[];
        if (coll instanceof JArr) items = coll.a;
        else if (coll instanceof NObj && Array.isArray(coll.v)) items = coll.v.slice();
        else if (coll instanceof NObj && coll.kind === 'HashMap') items = [...coll.v.keys()];
        else throw new RtCompileError('for-each not applicable to expression type', s.line);
        let first = true;
        for (const it of items) {
          if (!first) this.tick(s.line, fr); first = false;
          const e = new Env(env); const prev = fr.env; fr.env = e;
          try {
            e.vars.set(s.name, { v: s.type.name === 'var' ? it : this.coerce(it, s.type, s.line), t: s.type, fin: false, set: true });
            const r = this.exec(s.body, e, fr);
            if (r) { if (r.t === 'b' && (!r.label || r.label === s.$label)) break; if (!(r.t === 'c' && (!r.label || r.label === s.$label))) return r; }
          } finally { fr.env = prev; }
        }
        return;
      }
      case 'labeled': {
        s.body.$label = s.label;
        const r = this.exec(s.body, env, fr);
        if (r && r.t === 'b' && r.label === s.label) return;
        return r;
      }
      case 'return': {
        this.tick(s.line, fr);
        return { t: 'r', v: s.e ? this.eval(s.e, env, fr) : undefined };
      }
      case 'break': this.tick(s.line, fr); return { t: 'b', label: s.label };
      case 'continue': this.tick(s.line, fr); return { t: 'c', label: s.label };
      case 'throw': {
        this.tick(s.line, fr);
        const ex = this.eval(s.e, env, fr);
        if (ex === null) throw new ThrowSig(this.mkEx('NullPointerException', null));
        if (!(ex instanceof JObj) || !this.isSub(ex.cls, 'Throwable')) throw new RtCompileError(`incompatible types: ${this.typeName(ex)} cannot be converted to Throwable`, s.line);
        this.pendingNote = `throw — the ${ex.cls.name} object is thrown. Java looks for a matching catch, unwinding the stack.`; this.pendingKind = 'throw';
        if (this.tracing) { this.snap(s.line, this.pendingNote, 'throw'); this.pendingNote = null; }
        throw new ThrowSig(ex);
      }
      case 'try': return this.execTry(s, env, fr);
      case 'switch': return this.execSwitch(s, env, fr, false);
      case 'empty':
        if (s.assert) { /* assertions disabled by default, like java */ }
        return;
      case 'localclass': {
        const ci = this.declare(s.decl, fr.cls, env, false);
        this.linkOne(ci);
        if (!ci.isAbstract) this.checkAbstractImpl(ci, s.line);
        return;
      }
      case 'yieldexpr': { const v = this.eval(s.e, env, fr); return { t: 'y', v }; }
    }
    throw new RtCompileError('unsupported statement: ' + s.k, s.line);
  }
  isLocalInFrame(env: Env, fr: Frame, name: string) {
    let e: Env | null = env;
    while (e) { if (e.vars.has(name)) return true; if (e === fr.base) break; e = e.parent; }
    return false;
  }
  execScoped(s: Node, env: Env, fr: Frame): Completion {
    if (s.k === 'block') return this.exec(s, env, fr);
    if (s.k === 'local') throw new RtCompileError('variable declaration not allowed here', s.line);
    return this.exec(s, env, fr);
  }
  execTry(s: Node, env: Env, fr: Frame): Completion {
    this.tick(s.line, fr);
    let result: Completion; let pending: any = null;
    const resEnv = new Env(env);
    const resources: any[] = [];
    const depth = this.stack.length;
    try {
      for (const r of s.resources) { const v = this.eval(r.init, resEnv, fr); resources.push(v); resEnv.vars.set(r.name, { v, t: r.type, fin: true, set: true }); }
      result = this.exec(s.body, resEnv, fr);
    } catch (e: any) {
      if (e instanceof RangeError && /call stack/i.test(e.message)) e = new ThrowSig(this.mkEx('StackOverflowError', null));
      this.stack.length = depth; fr.env = env;
      if (!(e instanceof ThrowSig)) throw e;
      const ex = e.ex;
      const c = s.catches.find((c: any) => c.types.some((t: string) => this.isSub(ex.cls, t)));
      if (c) {
        for (const t of c.types) if (!this.classes.has(t)) throw new RtCompileError(`cannot find symbol\n  symbol:   class ${t}`, c.line);
        this.pendingNote = `Caught by catch (${c.types.join(' | ')} ${c.name}) — normal flow resumes here.`; this.pendingKind = 'catch';
        const ce = new Env(env); ce.vars.set(c.name, { v: ex, t: T(c.types[0]), fin: false, set: true });
        try { result = this.exec(c.body, ce, fr); }
        catch (e2: any) { if (!s.fin) throw e2; pending = e2; }
      } else {
        if (!s.fin) throw e;
        pending = e;
      }
    }
    for (const r of resources.reverse()) if (r) try { this.callMethod(r, 'close', [], s.line); } catch { /* ignore */ }
    if (s.fin) {
      this.pendingNote = 'finally block — always runs, exception or not.'; this.pendingKind = 'finally';
      const fc = this.exec(s.fin, env, fr);
      if (fc) return fc;
    }
    if (pending) throw pending;
    return result!;
  }
  execSwitch(s: Node, env: Env, fr: Frame, isExpr: boolean): any {
    this.tick(s.line, fr);
    let d = this.eval(s.disc, env, fr);
    if (d === null) throw new ThrowSig(this.mkEx('NullPointerException', null));
    const e = new Env(env); const prev = fr.env; fr.env = e;
    try {
      const match = (lab: any): boolean => {
        if (lab.k === 'enumlabel') return d instanceof JObj && d.f.get('$name')?.v === lab.name;
        const v = this.eval(lab, e, fr);
        if (isStr(d)) return this.str(d) === this.str(v);
        return num(d) === num(v);
      };
      let idx = s.cases.findIndex((c: any) => c.labels && c.labels.some(match));
      if (idx < 0) idx = s.cases.findIndex((c: any) => c.labels === null);
      if (idx < 0) { if (isExpr) throw new ThrowSig(this.mkEx('IncompatibleClassChangeError', null)); return; }
      for (let i = idx; i < s.cases.length; i++) {
        for (const st of s.cases[i].body) {
          const r = this.exec(st, e, fr);
          if (r) {
            if (r.t === 'y') return isExpr ? r.v : undefined;
            if (r.t === 'b' && !r.label) return isExpr ? undefined : undefined;
            return isExpr ? (() => { throw new RtCompileError('unexpected flow in switch expression', s.line); })() : r;
          }
        }
        if (s.arrow) break;
      }
    } finally { fr.env = prev; }
    return;
  }
  arrInit(n: Node, t: TypeRef, env: Env, fr: Frame): JArr {
    const et: TypeRef = { name: t.name, dims: t.dims - 1 };
    if (t.dims < 1) throw new RtCompileError('illegal initializer for ' + t.name, n.line);
    const a = n.elems.map((x: Node) => x.k === 'arrinit' ? this.arrInit(x, et, env, fr) : this.coerce(this.eval(x, env, fr), et, n.line));
    return new JArr(et, a);
  }

  // ---------- expressions ----------
  eval(e: Node, env: Env, fr: Frame | null): any {
    switch (e.k) {
      case 'lit': return e.ty === 'char' ? new Chr(e.v) : e.ty === 'double' ? new Dbl(e.v) : e.ty === 'float' ? new Dbl(Math.fround(e.v), true) : e.v;
      case 'name': return this.lookupName(e, env, fr);
      case 'this': {
        if (!fr || !fr.self) throw new RtCompileError('non-static variable this cannot be referenced from a static context', e.line, e.col);
        return fr.self;
      }
      case 'bin': return this.binary(e, env, fr);
      case 'unary': {
        const v = this.eval(e.e, env, fr);
        switch (e.op) {
          case '!': if (typeof v !== 'boolean') throw new RtCompileError(`bad operand type ${this.typeName(v)} for unary operator '!'`, e.line, e.col); return !v;
          case '-': return typeof v === 'number' ? (-v | 0) : typeof v === 'bigint' ? BigInt.asIntN(64, -v) : v instanceof Dbl ? new Dbl(-v.v, v.f) : v instanceof Chr ? -v.c : this.badUnary(e, v);
          case '+': return v instanceof Chr ? v.c : v;
          case '~': return typeof v === 'bigint' ? ~v : ~num(v);
        }
        break;
      }
      case 'cond': {
        const c = this.eval(e.c, env, fr);
        const a = c ? this.eval(e.a, env, fr) : this.eval(e.b, env, fr);
        // numeric promotion for mixed int/double branches (approximate: based on literal types)
        if (typeof a === 'number' && ((c ? e.b : e.a).k === 'lit') && ((c ? e.b : e.a).ty === 'double')) return new Dbl(a);
        return a;
      }
      case 'assign': return this.assign(e, env, fr);
      case 'preinc': case 'postinc': {
        const old = this.eval(e.e, env, fr);
        if (!isNum(old)) throw new RtCompileError(`bad operand type ${this.typeName(old)} for unary operator '${e.op}'`, e.line, e.col);
        const d = e.op === '++' ? 1 : -1;
        let nv: any;
        if (typeof old === 'number') nv = (old + d) | 0;
        else if (typeof old === 'bigint') nv = BigInt.asIntN(64, old + BigInt(d));
        else if (old instanceof Dbl) nv = new Dbl(old.v + d, old.f);
        else nv = new Chr((old.c + d) & 0xffff);
        this.store(e.e, nv, env, fr, true);
        return e.k === 'preinc' ? nv : old;
      }
      case 'cast': return this.cast(this.eval(e.e, env, fr), e.type, e.line);
      case 'instanceof': {
        const v = this.eval(e.e, env, fr);
        let r = false;
        if (v instanceof JObj) r = this.isSub(v.cls, e.type.name) || e.type.name === 'Object';
        else if (v !== null) { const tn = this.typeName(v); r = tn === e.type.name || e.type.name === 'Object' || (WRAP[e.type.name] && WRAP[e.type.name] === tn) || (e.type.name === 'List' && v instanceof NObj && Array.isArray(v.v)); }
        if (r && e.bind) env.vars.set(e.bind, { v, t: e.type, fin: false, set: true });
        return r;
      }
      case 'field': return this.getField(e, env, fr);
      case 'index': {
        const a = this.eval(e.arr, env, fr);
        const i = num(this.eval(e.idx, env, fr));
        if (a === null) throw new ThrowSig(this.mkEx('NullPointerException', 'Cannot load from array because it is null'));
        if (!(a instanceof JArr)) throw new RtCompileError(`array required, but ${this.typeName(a)} found`, e.line, e.col);
        if (i < 0 || i >= a.a.length) throw new ThrowSig(this.mkEx('ArrayIndexOutOfBoundsException', `Index ${i} out of bounds for length ${a.a.length}`));
        return a.a[i];
      }
      case 'call': return this.evalCall(e, env, fr);
      case 'new': return this.evalNew(e, env, fr);
      case 'newarr': {
        if (e.init) return this.arrInit(e.init, { name: e.type.name, dims: e.dims }, env, fr!);
        const sizes = e.sizes.map((x: Node) => num(this.eval(x, env, fr)));
        const mk = (lvl: number): JArr => {
          const n = sizes[lvl];
          if (n < 0) throw new ThrowSig(this.mkEx('NegativeArraySizeException', String(n)));
          const et = { name: e.type.name, dims: e.dims - lvl - 1 };
          const a = new Array(n);
          for (let i = 0; i < n; i++) a[i] = lvl + 1 < sizes.length ? mk(lvl + 1) : this.defaultOf(et);
          return new JArr(et, a);
        };
        const r = mk(0);
        if (this.tracing) { this.pendingNote = `new ${e.type.name}[${sizes.join('][')}] — an array object is created on the heap.`; this.pendingKind = 'new'; }
        return r;
      }
      case 'arrinit': throw new RtCompileError('array initializer is not allowed here', e.line);
      case 'ctorcall': throw new RtCompileError(`call to ${e.which} must be first statement in constructor`, e.line, e.col);
      case 'super': {
        if (!fr || !fr.self) throw new RtCompileError('non-static variable super cannot be referenced from a static context', e.line, e.col);
        return fr.self;
      }
      case 'classlit': { const n = e.e.name; const c = this.classes.get(n); return new NObj('Class', c || { qname: n, name: n }); }
      case 'lambda': return new Lambda(e.params, e.body, env, fr?.self ?? null, fr?.cls ?? null);
      case 'methodref': {
        const tgt = e.target;
        const self = this;
        // System.out::println and Class::method
        return new Lambda(['$a', '$b'], { k: '$mref', tgt, name: e.name }, env, fr?.self ?? null, fr?.cls ?? null);
      }
      case 'switchexpr': return this.execSwitch(e, env, fr!, true);
    }
    throw new RtCompileError('unsupported expression: ' + e.k, e.line, e.col);
  }
  badUnary(e: Node, v: any): never { throw new RtCompileError(`bad operand type ${this.typeName(v)} for unary operator '${e.op}'`, e.line, e.col); }

  lookupName(e: Node, env: Env, fr: Frame | null): any {
    const n = e.name;
    const s = env.lookup(n);
    if (s) {
      if (!s.set && s.v === undefined) throw new RtCompileError(`variable ${n} might not have been initialized`, e.line, e.col);
      return s.v;
    }
    const f = this.findFieldSlot(n, fr, e);
    if (f) return f.v;
    if (n === 'length' && false) return 0;
    const c = this.classes.get(n);
    if (c) { return new ClassRef(c, null); }
    if (NATIVE_TYPES.has(n) || n === 'Enum') return new ClassRef(null, n);
    throw new RtCompileError(`cannot find symbol\n  symbol:   variable ${n}\n  location: class ${fr?.cls?.name ?? 'Main'}`, e.line, e.col);
  }
  // unqualified field lookup: this-instance chain, statics, lexically enclosing classes
  findFieldSlot(n: string, fr: Frame | null, e: Node): Slot | null {
    if (!fr) return null;
    let cls = fr.cls; let self: JObj | null = fr.self;
    while (cls) {
      // instance fields
      for (let c: ClassInfo | null = cls; c; c = c.sup) {
        const decl = c.decl.fields.find((f: any) => f.name === n);
        if (decl) {
          if (decl.mods.includes('private') && c !== cls && this.top(c) !== this.top(fr.cls!)) continue;
          if (decl.mods.includes('static')) { this.initClass(c); return c.statics.get(n)!; }
          if (!self) throw new RtCompileError(`non-static variable ${n} cannot be referenced from a static context`, e.line, e.col);
          const sl = self.f.get(c.name + '.' + n);
          if (sl) return sl;
        }
      }
      // interface constants
      for (const i of this.allIfaces(cls)) { const decl = i.decl.fields.find((f: any) => f.name === n); if (decl) { this.initClass(i); return i.statics.get(n)!; } }
      // enum constants
      if (cls.isEnum) { this.initClass(cls); const s = cls.statics.get(n); if (s) return s; }
      // captured locals of local/anonymous classes
      if (cls.capEnv) { const s = cls.capEnv.lookup(n); if (s) return s; }
      if (self && self.env) { const s = self.env.lookup(n); if (s) return s; }
      // move outward
      self = self && !cls.isStatic ? self.outer : null;
      cls = cls.outer;
    }
    return null;
  }
  top(c: ClassInfo): ClassInfo { while (c.outer) c = c.outer; return c; }

  getField(e: Node, env: Env, fr: Frame | null): any {
    const t = e.target;
    if (t.k === 'super') {
      const self = this.eval(t, env, fr) as JObj;
      return this.instanceFieldSlot(self, e.name, fr!.cls!.sup!, e, fr).v;
    }
    let obj: any;
    if (t.k === 'name' && !env.lookup(t.name) && !this.findFieldSlotSafe(t.name, fr)) {
      const c = this.classes.get(t.name);
      if (c) return this.staticField(c, e.name, e, fr);
      if (NATIVE_TYPES.has(t.name)) return this.nativeStatic(t.name, e.name, e);
    }
    obj = this.eval(t, env, fr);
    if (obj instanceof ClassRef) { if (obj.cls) return this.staticField(obj.cls, e.name, e, fr); return this.nativeStatic(obj.native!, e.name, e); }
    if (obj === null) throw new ThrowSig(this.mkEx('NullPointerException', `Cannot read field "${e.name}" because value is null`));
    if (obj instanceof JArr) { if (e.name === 'length') return obj.a.length; }
    if (obj instanceof JObj) return this.instanceFieldSlot(obj, e.name, obj.cls, e, fr).v;
    if (isStr(obj) && e.name === 'length') throw new RtCompileError('cannot find symbol\n  symbol:   variable length\n  location: class String\n  (hint: use s.length() — with brackets — for Strings)', e.line, e.col);
    throw new RtCompileError(`cannot find symbol\n  symbol:   variable ${e.name}\n  location: class ${this.typeName(obj)}`, e.line, e.col);
  }
  findFieldSlotSafe(n: string, fr: Frame | null) { try { return this.findFieldSlot(n, fr, {}); } catch { return null; } }
  instanceFieldSlot(obj: JObj, name: string, start: ClassInfo, e: Node, fr: Frame | null): Slot {
    for (let c: ClassInfo | null = start; c; c = c.sup) {
      const decl = c.decl.fields.find((f: any) => f.name === name);
      if (decl) {
        if (decl.mods.includes('private') && fr && fr.cls && this.top(c) !== this.top(fr.cls)) throw new RtCompileError(`${name} has private access in ${c.name}`, e.line, e.col);
        if (decl.mods.includes('static')) { this.initClass(c); return c.statics.get(name)!; }
        const s = obj.f.get(c.name + '.' + name);
        if (s) return s;
      }
    }
    for (const i of this.allIfaces(obj.cls)) { if (i.decl.fields.find((f: any) => f.name === name)) { this.initClass(i); return i.statics.get(name)!; } }
    throw new RtCompileError(`cannot find symbol\n  symbol:   variable ${name}\n  location: variable of type ${obj.cls.name}`, e.line, e.col);
  }
  staticField(c: ClassInfo, name: string, e: Node, fr: Frame | null): any { return this.staticSlot(c, name, e, fr).v; }
  staticSlot(c: ClassInfo, name: string, e: Node, fr: Frame | null): Slot {
    this.initClass(c);
    if (name === 'length') { /* fallthrough */ }
    for (let x: ClassInfo | null = c; x; x = x.sup) {
      const decl = x.decl.fields.find((f: any) => f.name === name);
      if (decl) {
        if (!decl.mods.includes('static')) throw new RtCompileError(`non-static variable ${name} cannot be referenced from a static context`, e.line, e.col);
        if (decl.mods.includes('private') && fr && fr.cls && this.top(x) !== this.top(fr.cls)) throw new RtCompileError(`${name} has private access in ${x.name}`, e.line, e.col);
        this.initClass(x);
        return x.statics.get(name)!;
      }
      const s = x.statics.get(name); if (s) return s;
    }
    for (const i of this.allIfaces(c)) { if (i.decl.fields.find((f: any) => f.name === name)) { this.initClass(i); return i.statics.get(name)!; } }
    throw new RtCompileError(`cannot find symbol\n  symbol:   variable ${name}\n  location: class ${c.name}`, e.line, e.col);
  }

  assign(e: Node, env: Env, fr: Frame | null): any {
    if (e.op === '=') {
      let v = e.value.k === 'arrinit' ? null : this.eval(e.value, env, fr);
      if (e.value.k === 'arrinit') { const t = this.targetType(e.target, env, fr); v = this.arrInit(e.value, t, env, fr!); }
      return this.store(e.target, v, env, fr, false, e);
    }
    const cur = this.eval(e.target, env, fr);
    const rhs = this.eval(e.value, env, fr);
    const op = e.op.slice(0, -1);
    let r = this.arith(op, cur, rhs, e);
    // compound assignment implies a cast back to the target type
    const t = this.targetType(e.target, env, fr);
    if (t && !t.dims && !isStr(cur)) r = this.cast(r, t, e.line);
    return this.store(e.target, r, env, fr, true, e);
  }
  targetType(t: Node, env: Env, fr: Frame | null): TypeRef {
    if (t.k === 'name') { const s = env.lookup(t.name) || this.findFieldSlot(t.name, fr, t); if (s) return s.t; }
    if (t.k === 'field') {
      try {
        const o = t.target.k === 'name' && this.classes.has(t.target.name) && !env.lookup(t.target.name) ? new ClassRef(this.classes.get(t.target.name)!, null) : t.target.k === 'super' ? fr!.self : this.eval(t.target, env, fr);
        if (o instanceof JObj) return this.instanceFieldSlot(o, t.name, t.target.k === 'super' ? fr!.cls!.sup! : o.cls, t, fr).t;
        if (o instanceof ClassRef && o.cls) return this.staticSlot(o.cls, t.name, t, fr).t;
      } catch { /* ignore */ }
    }
    if (t.k === 'index') { const a = this.eval(t.arr, env, fr); if (a instanceof JArr) return a.et; }
    return T('var');
  }
  store(t: Node, v: any, env: Env, fr: Frame | null, compound: boolean, ae?: Node): any {
    const line = ae?.line ?? t.line;
    if (t.k === 'name') {
      let s = env.lookup(t.name);
      if (!s) s = this.findFieldSlot(t.name, fr, t);
      if (!s) throw new RtCompileError(`cannot find symbol\n  symbol:   variable ${t.name}\n  location: class ${fr?.cls?.name ?? 'Main'}`, t.line, t.col);
      return this.setSlot(s, v, t.name, line, t.col, fr);
    }
    if (t.k === 'field') {
      if (t.target.k === 'super') return this.setSlot(this.instanceFieldSlot(fr!.self!, t.name, fr!.cls!.sup!, t, fr), v, t.name, line, t.col, fr);
      let o: any;
      if (t.target.k === 'name' && !env.lookup(t.target.name) && !this.findFieldSlotSafe(t.target.name, fr) && this.classes.has(t.target.name)) o = new ClassRef(this.classes.get(t.target.name)!, null);
      else o = this.eval(t.target, env, fr);
      if (o instanceof ClassRef && o.cls) return this.setSlot(this.staticSlot(o.cls, t.name, t, fr), v, t.name, line, t.col, fr);
      if (o === null) throw new ThrowSig(this.mkEx('NullPointerException', `Cannot assign field "${t.name}" because value is null`));
      if (o instanceof JObj) return this.setSlot(this.instanceFieldSlot(o, t.name, o.cls, t, fr), v, t.name, line, t.col, fr);
      if (o instanceof JArr && t.name === 'length') throw new RtCompileError('cannot assign a value to final variable length', t.line, t.col);
      throw new RtCompileError(`cannot find symbol: ${t.name}`, t.line, t.col);
    }
    if (t.k === 'index') {
      const a = this.eval(t.arr, env, fr);
      const i = num(this.eval(t.idx, env, fr));
      if (a === null) throw new ThrowSig(this.mkEx('NullPointerException', 'Cannot store to array because it is null'));
      if (i < 0 || i >= a.a.length) throw new ThrowSig(this.mkEx('ArrayIndexOutOfBoundsException', `Index ${i} out of bounds for length ${a.a.length}`));
      a.a[i] = this.coerce(v, a.et, line);
      return a.a[i];
    }
    throw new RtCompileError('unexpected assignment target', t.line, t.col);
  }
  setSlot(s: Slot, v: any, name: string, line: number, col: number, fr: Frame | null): any {
    if (s.fin && s.set) {
      const inInit = fr && (fr.name.endsWith('.<init>') || fr.name.endsWith('.<clinit>') || fr.name.endsWith('.<init-fields>'));
      if (!(inInit && (s as any).$owner === fr!.self && !(s as any).$assigned)) throw new RtCompileError(`cannot assign a value to final variable ${name}`, line, col);
    }
    s.v = s.t.name === 'var' ? v : this.coerce(v, s.t, line);
    if (s.fin && s.set) (s as any).$assigned = true;
    if (s.fin && !s.set && fr && (fr.name.endsWith('.<init>'))) (s as any).$assigned = true;
    s.set = true;
    return s.v;
  }

  binary(e: Node, env: Env, fr: Frame | null): any {
    const op = e.op;
    if (op === '&&') { const a = this.eval(e.l, env, fr); if (typeof a !== 'boolean') throw new RtCompileError(`bad operand types for binary operator '&&'`, e.line, e.col); return a ? this.eval(e.r, env, fr) : false; }
    if (op === '||') { const a = this.eval(e.l, env, fr); if (typeof a !== 'boolean') throw new RtCompileError(`bad operand types for binary operator '||'`, e.line, e.col); return a ? true : this.eval(e.r, env, fr); }
    const a = this.eval(e.l, env, fr), b = this.eval(e.r, env, fr);
    return this.arith(op, a, b, e);
  }
  arith(op: string, a: any, b: any, e: Node): any {
    if (op === '+' && (isStr(a) || isStr(b))) return this.str(a) + this.str(b);
    if (op === '==' || op === '!=') {
      let eq: boolean;
      if (isNum(a) && isNum(b)) { const x = cmpVal(a), y = cmpVal(b); eq = x == y; }
      else if (typeof a === 'boolean' || typeof b === 'boolean') eq = a === b;
      else if (typeof a === 'string' && typeof b === 'string') eq = a === b;
      else if (isNum(a) && b === null || isNum(b) && a === null) throw new RtCompileError(`bad operand types for binary operator '${op}'`, e.line, e.col);
      else eq = a === b;
      return op === '==' ? eq : !eq;
    }
    if (typeof a === 'boolean' && typeof b === 'boolean') {
      if (op === '&') return a && b; if (op === '|') return a || b; if (op === '^') return a !== b;
    }
    if (!isNum(a) || !isNum(b)) {
      if (a === null || b === null) throw new RtCompileError(`bad operand types for binary operator '${op}'`, e.line, e.col);
      throw new RtCompileError(`bad operand types for binary operator '${op}'\n  first type:  ${this.typeName(a)}\n  second type: ${this.typeName(b)}`, e.line, e.col);
    }
    switch (op) { case '<': return cmpVal(a) < cmpVal(b); case '>': return cmpVal(a) > cmpVal(b); case '<=': return cmpVal(a) <= cmpVal(b); case '>=': return cmpVal(a) >= cmpVal(b); }
    if (op === '<<' || op === '>>' || op === '>>>') {
      const cnt = Number(typeof b === 'bigint' ? b : num(b));
      if (typeof a === 'bigint') { const c = BigInt(cnt & 63); return op === '<<' ? BigInt.asIntN(64, a << c) : op === '>>' ? a >> c : BigInt.asIntN(64, BigInt.asUintN(64, a) >> c); }
      const x = num(a);
      return op === '<<' ? x << cnt : op === '>>' ? x >> cnt : (x >>> cnt) | 0;
    }
    const isD = a instanceof Dbl || b instanceof Dbl;
    if (isD) {
      const x = num(a), y = num(b);
      const f = (!(a instanceof Dbl) || a.f) && (!(b instanceof Dbl) || b.f);
      let r: number;
      switch (op) {
        case '+': r = x + y; break; case '-': r = x - y; break; case '*': r = x * y; break; case '/': r = x / y; break; case '%': r = x % y; break;
        default: throw new RtCompileError(`bad operand types for binary operator '${op}'`, e.line, e.col);
      }
      return new Dbl(f ? Math.fround(r) : r, f);
    }
    if (typeof a === 'bigint' || typeof b === 'bigint') {
      const x = BigInt(typeof a === 'bigint' ? a : num(a)), y = BigInt(typeof b === 'bigint' ? b : num(b));
      switch (op) {
        case '+': return BigInt.asIntN(64, x + y); case '-': return BigInt.asIntN(64, x - y); case '*': return BigInt.asIntN(64, x * y);
        case '/': if (y === 0n) throw new ThrowSig(this.mkEx('ArithmeticException', '/ by zero')); return BigInt.asIntN(64, x / y);
        case '%': if (y === 0n) throw new ThrowSig(this.mkEx('ArithmeticException', '/ by zero')); return x % y;
        case '&': return x & y; case '|': return x | y; case '^': return x ^ y;
      }
    }
    const x = num(a), y = num(b);
    switch (op) {
      case '+': return (x + y) | 0; case '-': return (x - y) | 0; case '*': return Math.imul(x, y);
      case '/': if (y === 0) throw new ThrowSig(this.mkEx('ArithmeticException', '/ by zero')); return (x / y) | 0;
      case '%': if (y === 0) throw new ThrowSig(this.mkEx('ArithmeticException', '/ by zero')); return (x % y) | 0;
      case '&': return x & y; case '|': return x | y; case '^': return x ^ y;
    }
    throw new RtCompileError(`bad operand types for binary operator '${op}'`, e.line, e.col);
    function cmpVal(v: any): any { return typeof v === 'bigint' ? v : num(v); }
  }

  // ---------- object creation ----------
  evalNew(e: Node, env: Env, fr: Frame | null): any {
    const tn = e.type.name;
    const args = e.args.map((a: Node) => this.eval(a, env, fr));
    let ci = this.classes.get(tn);
    if (e.body) {
      // anonymous class
      const base = ci;
      if (!base && !NATIVE_TYPES.has(tn)) throw new RtCompileError(`cannot find symbol\n  symbol: class ${tn}`, e.line, e.col);
      const name = (fr?.cls ? this.top(fr.cls).name : 'Main') + '$' + (++this.anonCount);
      const decl = { kind: 'class', name, mods: [], ext: base && !base.isInterface ? { name: tn, dims: 0 } : null, impls: base && base.isInterface ? [{ name: tn, dims: 0 }] : [], typeParams: [], line: e.line, outer: null, ...e.body };
      const aci = this.declare(decl, fr?.cls ?? null, env, false, name);
      this.userClasses.pop();
      aci.isStatic = !fr?.self;
      this.linkOne(aci);
      this.checkAbstractImpl(aci, e.line);
      aci.initState = 0;
      const o = this.construct(aci, base && !base.isInterface ? args : [], e.line, fr, e);
      o.env = env;
      return o;
    }
    if (!ci) {
      if (NATIVE_TYPES.has(tn) || tn === 'Object') return this.nativeNew(tn, args, e);
      throw new RtCompileError(`cannot find symbol\n  symbol:   class ${tn}\n  location: class ${fr?.cls?.name ?? 'Main'}`, e.line, e.col);
    }
    if (ci.isAbstract) throw new RtCompileError(`${tn} is abstract; cannot be instantiated`, e.line, e.col);
    if (ci.isEnum) throw new RtCompileError('enum classes may not be instantiated', e.line, e.col);
    let outerObj: JObj | null = null;
    if (!ci.isStatic) {
      if (e.outer) outerObj = this.eval(e.outer, env, fr);
      else {
        let s: JObj | null = fr?.self ?? null;
        while (s && !this.isSub(s.cls, ci.outer!.name)) s = s.outer;
        if (!s && !ci.local) throw new RtCompileError(`non-static variable this cannot be referenced from a static context`, e.line, e.col);
        outerObj = s;
      }
    }
    const o = this.construct(ci, args, e.line, fr, e, outerObj);
    if (ci.local) o.env = ci.capEnv;
    return o;
  }
  anonCount = 0;
  construct(ci: ClassInfo, args: any[], line: number, fr: Frame | null, e?: Node, outer: JObj | null = null): JObj {
    this.initClass(ci);
    const o = new JObj(ci);
    o.outer = outer;
    for (let c: ClassInfo | null = ci; c; c = c.sup) {
      if (!c.initState) this.initClass(c);
      for (const f of c.decl.fields) if (!f.mods.includes('static')) { const s: any = { v: this.defaultOf(f.type), t: f.type, fin: f.mods.includes('final'), set: false }; s.$owner = o; o.f.set(c.name + '.' + f.name, s); }
    }
    if (this.isSub(ci, 'Throwable')) {
      o.trace = this.stack.slice().reverse().filter(f => !f.name.endsWith('>') ).map(f => `${f.name}(Main.java:${f.line})`);
      if (!o.trace.length) o.trace = [`${fr?.name ?? 'Main.main'}(Main.java:${line})`];
    }
    if (this.tracing && !ci.builtin) { this.pendingNote = `new ${ci.anon ? 'anonymous class' : ci.name}(…) — memory for the object is allocated on the heap, then the constructor runs.`; this.pendingKind = 'new'; }
    this.runCtor(ci, o, args, line, e);
    return o;
  }
  runCtor(ci: ClassInfo, o: JObj, args: any[], line: number, e?: Node) {
    if (ci.name === 'Object') return;
    let ctor: Node | null = null;
    if (ci.ctors.length) {
      ctor = this.pick(ci.ctors, args, ci.name, line, e?.col ?? 0, true);
      if (ctor.mods.includes('private') && this.stack.length && this.top(this.stack[this.stack.length - 1].cls || ci) !== this.top(ci))
        throw new RtCompileError(`${ci.name}(${ctor.params.map((p: any) => p.type.name).join(',')}) has private access in ${ci.name}`, line, e?.col ?? 0);
    } else if (args.length && !ci.anon) {
      throw new RtCompileError(`constructor ${ci.name} in class ${ci.name} cannot be applied to given types;\n  required: no arguments\n  found:    ${args.map(a => this.typeName(a)).join(',')}\n  reason: actual and formal argument lists differ in length`, line, e?.col ?? 0);
    }
    const env = new Env(ci.capEnv);
    const fr: Frame = { cls: ci, name: (ci.anon ? ci.name : ci.name) + '.<init>', self: o, env, base: env, line: ctor ? ctor.line : line };
    if (ctor) this.bindParams(ctor, args, env);
    if (this.stack.length > 1100) throw new RangeError('Maximum call stack size exceeded');
    this.stack.push(fr);
    try {
      let body: Node[] = ctor ? ctor.body.body : [];
      const first = body[0];
      if (this.tracing && ctor && !ci.builtin) { this.snap(ctor.line, this.pendingNote || `Constructor ${ci.name}(${ctor.params.map((p: any) => p.type.name).join(', ')}) starts.`, this.pendingKind || 'call'); this.pendingNote = null; this.pendingKind = undefined; }
      if (first && first.k === 'expr' && first.e.k === 'ctorcall') {
        this.tick(first.line, fr);
        const a2 = first.e.args.map((x: Node) => this.eval(x, env, fr));
        if (first.e.which === 'this') {
          this.stack.pop();
          this.runCtor(ci, o, a2, first.line, first.e);
          this.stack.push(fr);
          const rest = { k: 'block', body: body.slice(1), line: ctor!.line };
          this.exec(rest, env, fr);
          return;
        }
        if (this.tracing && !ci.sup!.builtin) { this.pendingNote = `super(…) — the ${ci.sup!.name} part of the object is initialised first.`; this.pendingKind = 'call'; }
        this.superCtor(ci, o, a2, first.line, first.e);
        body = body.slice(1);
      } else if (ci.sup && ci.sup.name !== 'Object') {
        if (this.tracing && !ci.sup.builtin) { this.pendingNote = `Implicit super() — ${ci.sup.name}'s constructor runs before ${ci.name}'s body.`; this.pendingKind = 'call'; }
        this.superCtor(ci, o, [], ctor ? ctor.line : line, e);
      }
      this.fieldInits(ci, o, fr);
      fr.line = ctor ? ctor.line : line;
      this.exec({ k: 'block', body, line: fr.line }, env, fr);
      if (this.tracing && ctor && !ci.builtin) { this.snap(ctor.body.endLine || ctor.line, `${ci.name} constructor finished.`, 'return'); }
    } finally { this.stack.pop(); }
  }
  superCtor(ci: ClassInfo, o: JObj, args: any[], line: number, e?: Node) {
    const s = ci.sup!;
    if (!s.ctors.length && args.length) throw new RtCompileError(`constructor ${s.name} in class ${s.name} cannot be applied to given types;`, line, e?.col ?? 0);
    if (s.ctors.length && !args.length && !s.ctors.some(c => c.params.length === 0))
      throw new RtCompileError(`constructor ${s.name} in class ${s.name} cannot be applied to given types;\n  required: ${s.ctors[0].params.map((p: any) => p.type.name).join(',')}\n  found:    no arguments\n  reason: actual and formal argument lists differ in length`, line, e?.col ?? 0);
    this.runCtor(s, o, args, line, e);
  }
  fieldInits(ci: ClassInfo, o: JObj, fr: Frame) {
    const items: [number, any][] = [];
    ci.decl.fields.forEach((f: any) => { if (!f.mods.includes('static') && f.init) items.push([f.line, f]); });
    ci.decl.inits.forEach((b: any) => { if (!b.static) items.push([b.body.line, b]); });
    items.sort((a, b) => a[0] - b[0]);
    for (const [, it] of items) {
      if (it.body) this.exec(it.body, fr.env, fr);
      else {
        const s = o.f.get(ci.name + '.' + it.name)!;
        s.v = this.coerce(it.init.k === 'arrinit' ? this.arrInit(it.init, it.type, fr.env, fr) : this.eval(it.init, fr.env, fr), it.type, it.line);
        s.set = true;
      }
    }
  }
  bindParams(m: Node, args: any[], env: Env) {
    const ps = m.params;
    if (ps.length && ps[ps.length - 1].varargs && !(args.length === ps.length && (args[ps.length - 1] instanceof JArr || args[ps.length - 1] === null))) {
      const fixed = ps.length - 1;
      const last = ps[fixed];
      const et = { name: last.type.name, dims: last.type.dims - 1 };
      args = [...args.slice(0, fixed), new JArr(et, args.slice(fixed).map(a => this.coerce(a, et)))];
    }
    ps.forEach((p: any, i: number) => env.vars.set(p.name, { v: this.coerce(args[i], p.type), t: p.type, fin: p.final, set: true }));
  }

  // overload resolution: lowest total conversion cost wins; earlier (subclass) candidates win ties
  pick(cands: Node[], args: any[], name: string, line: number, col: number, isCtor = false, ownerName = ''): Node {
    let best: Node | null = null; let bestCost = Infinity;
    for (const m of cands) {
      const c = this.applicable(m, args);
      if (c >= 0 && c < bestCost) { best = m; bestCost = c; }
    }
    if (!best) {
      const found = args.map(a => this.typeName(a)).join(',') || 'no arguments';
      if (isCtor) {
        const req = cands.map(m => m.params.map((p: any) => p.type.name + '[]'.repeat(p.type.dims)).join(',') || 'no arguments');
        if (cands.length === 1) throw new RtCompileError(`constructor ${name} in class ${name} cannot be applied to given types;\n  required: ${req[0]}\n  found:    ${found}\n  reason: actual and formal argument lists differ in ${cands[0].params.length !== args.length ? 'length' : 'type'}`, line, col);
        throw new RtCompileError(`no suitable constructor found for ${name}(${found})`, line, col);
      }
      if (cands.length === 1) {
        const m = cands[0];
        throw new RtCompileError(`method ${name} in class ${ownerName || m.cls} cannot be applied to given types;\n  required: ${m.params.map((p: any) => p.type.name + '[]'.repeat(p.type.dims)).join(',') || 'no arguments'}\n  found:    ${found}\n  reason: actual and formal argument lists differ in ${m.params.length !== args.length ? 'length' : 'type'}`, line, col);
      }
      throw new RtCompileError(`no suitable method found for ${name}(${found})`, line, col);
    }
    return best;
  }
  applicable(m: Node, args: any[]): number {
    const ps = m.params;
    const va = ps.length > 0 && ps[ps.length - 1].varargs;
    if (!va && ps.length !== args.length) return -1;
    if (va && args.length < ps.length - 1) return -1;
    let cost = 0;
    const fixed = va ? ps.length - 1 : ps.length;
    for (let i = 0; i < fixed; i++) { const c = this.convCost(args[i], ps[i].type); if (c < 0) return -1; cost += c; }
    if (va) {
      if (args.length === ps.length && (args[fixed] instanceof JArr || args[fixed] === null) && this.convCost(args[fixed], ps[fixed].type) >= 0) return cost + this.convCost(args[fixed], ps[fixed].type);
      const et = { name: ps[fixed].type.name, dims: ps[fixed].type.dims - 1 };
      for (let i = fixed; i < args.length; i++) { const c = this.convCost(args[i], et); if (c < 0) return -1; cost += c; }
      cost += 50;
    }
    return cost;
  }
  convCost(v: any, t: TypeRef): number {
    if (t.dims > 0) {
      if (v === null) return 1;
      if (v instanceof JArr && v.et.dims + 1 === t.dims && (v.et.name === t.name || t.name === 'Object' || !NUMERIC.has(t.name) && !NUMERIC.has(v.et.name))) return 0;
      if (v instanceof JArr && t.name === 'Object') return 5;
      return -1;
    }
    const n = t.name;
    switch (n) {
      case 'int': return typeof v === 'number' ? 0 : v instanceof Chr ? 1 : -1;
      case 'short': case 'byte': return typeof v === 'number' ? 0.5 : -1;
      case 'long': return typeof v === 'bigint' ? 0 : typeof v === 'number' ? 1 : v instanceof Chr ? 2 : -1;
      case 'float': return v instanceof Dbl ? (v.f ? 0 : -1) : typeof v === 'number' ? 2 : typeof v === 'bigint' ? 2 : v instanceof Chr ? 3 : -1;
      case 'double': return v instanceof Dbl ? (v.f ? 1 : 0) : typeof v === 'number' ? 3 : typeof v === 'bigint' ? 2 : v instanceof Chr ? 4 : -1;
      case 'char': return v instanceof Chr ? 0 : -1;
      case 'boolean': return typeof v === 'boolean' ? 0 : -1;
      case 'var': return 0;
    }
    if (v === null) return 1;
    if (WRAP[n]) { const p = WRAP[n]; const c = this.convCost(v, T(p)); return c === 0 ? 10 : -1; }
    if (n === 'String' || n === 'CharSequence') return isStr(v) ? 0 : (v instanceof NObj && n === 'CharSequence' && v.kind.startsWith('String')) ? 1 : -1;
    if (n === 'Object') return 20;
    const ci = this.classes.get(n);
    if (v instanceof JObj) { if (ci) { const d = this.dist(v.cls, n); return d < 0 ? -1 : d; } return /^[A-Z]$|^[A-Z][A-Z0-9]?$/.test(n) ? 20 : -1; }
    if (v instanceof Lambda) return ci ? (ci.isInterface ? 0 : -1) : 5;
    if (v instanceof NObj) { if (v.kind === n || (Array.isArray(v.v) && ['List', 'Collection'].includes(n))) return 0; return ci ? -1 : 15; }
    if (ci) return -1;
    if (/^[A-Z]$|^[A-Z][A-Z0-9]?$/.test(n)) return 20; // type parameter
    if (n === 'Number') return isNum(v) ? 5 : -1;
    if (n === 'Comparable') return 10;
    return NATIVE_TYPES.has(n) ? (v instanceof NObj ? 0 : -1) : 30;
  }

  // ---------- method calls ----------
  evalCall(e: Node, env: Env, fr: Frame | null): any {
    const t = e.target;
    const name = e.name;
    // unqualified
    if (!t) {
      const args = e.args.map((a: Node) => this.eval(a, env, fr));
      // lambda stored in local?
      let cls = fr?.cls ?? null; let self: JObj | null = fr?.self ?? null;
      while (cls) {
        const cands = this.collect(self && cls === fr?.cls ? self.cls : cls, name);
        if (cands.length) {
          const lexical = this.collect(cls, name);
          const m = this.pick(lexical.length ? lexical : cands, args, name, e.line, e.col, false, cls.name);
          if (m.mods.includes('static')) return this.invokeStatic(m, args, e);
          if (!self) throw new RtCompileError(`non-static method ${name}(${m.params.map((p: any) => p.type.name + '[]'.repeat(p.type.dims)).join(',')}) cannot be referenced from a static context`, e.line, e.col);
          return this.virtualCall(self, m, args, e, cls);
        }
        self = self && !cls.isStatic ? self.outer : null;
        cls = cls.outer;
      }
      if (fr?.self && ['getClass', 'toString', 'hashCode', 'equals', 'clone', 'finalize'].includes(name)) return this.objectMethod(fr.self, name, args, e);
      throw new RtCompileError(`cannot find symbol\n  symbol:   method ${name}(${args.map((a: any) => this.typeName(a)).join(',')})\n  location: class ${fr?.cls?.name ?? 'Main'}`, e.line, e.col);
    }
    if (t.k === 'super') {
      const args = e.args.map((a: Node) => this.eval(a, env, fr));
      if (!fr || !fr.self) throw new RtCompileError('non-static variable super cannot be referenced from a static context', e.line, e.col);
      const sup = fr.cls!.sup!;
      const cands = this.collect(sup, name);
      if (!cands.length) {
        if (name === 'toString' || name === 'hashCode' || name === 'equals') return this.objectMethod(fr.self, name, args, e);
        throw new RtCompileError(`cannot find symbol\n  symbol: method ${name}`, e.line, e.col);
      }
      const m = this.pick(cands, args, name, e.line, e.col, false, sup.name);
      if (m.abstract) throw new RtCompileError(`abstract method ${name}() in ${sup.name} cannot be accessed directly`, e.line, e.col);
      return this.invoke(this.ownerOf(m, sup), m, fr.self, args, this.ownerOf(m, sup).name + '.' + name, e);
    }
    // static call on class name?
    if (t.k === 'name' && !env.lookup(t.name) && !this.findFieldSlotSafe(t.name, fr)) {
      const c = this.classes.get(t.name);
      if (c) {
        const args = e.args.map((a: Node) => this.eval(a, env, fr));
        if (c.isEnum && (name === 'values' || name === 'valueOf')) return this.enumStatic(c, name, args);
        const cands = this.collect(c, name);
        if (!cands.length) throw new RtCompileError(`cannot find symbol\n  symbol:   method ${name}(${args.map(a => this.typeName(a)).join(',')})\n  location: class ${c.name}`, e.line, e.col);
        const m = this.pick(cands, args, name, e.line, e.col, false, c.name);
        if (!m.mods.includes('static')) throw new RtCompileError(`non-static method ${name}(${m.params.map((p: any) => p.type.name).join(',')}) cannot be referenced from a static context`, e.line, e.col);
        this.checkPrivate(m, c, fr, e);
        return this.invokeStatic(m, args, e, c);
      }
      if (NATIVE_TYPES.has(t.name)) {
        const args = e.args.map((a: Node) => this.eval(a, env, fr));
        return this.nativeStaticCall(t.name, name, args, e);
      }
    }
    // System.out.println etc.
    if (t.k === 'field' && t.target.k === 'name' && t.target.name === 'System' && (t.name === 'out' || t.name === 'err') && !env.lookup('System')) {
      const args = e.args.map((a: Node) => this.eval(a, env, fr));
      return this.printCall(t.name === 'err' ? 'err' : 'out', name, args, e);
    }
    const obj = this.eval(t, env, fr);
    const args = e.args.map((a: Node) => this.eval(a, env, fr));
    if (name === 'remove' && e.args.length === 1) {
      const a0 = e.args[0];
      e.$boxed = (a0.k === 'call' && a0.name === 'valueOf') || (a0.k === 'cast' && /^[A-Z]/.test(a0.type.name)) || (a0.k === 'name' && /^[A-Z]/.test((env.lookup(a0.name)?.t.name) || 'x'));
    }
    if (obj instanceof ClassRef) {
      if (obj.cls) {
        if (obj.cls.isEnum && (name === 'values' || name === 'valueOf')) return this.enumStatic(obj.cls, name, args);
        const m = this.pick(this.collect(obj.cls, name), args, name, e.line, e.col, false, obj.cls.name);
        return this.invokeStatic(m, args, e, obj.cls);
      }
      return this.nativeStaticCall(obj.native!, name, args, e);
    }
    return this.callOn(obj, name, args, e, fr);
  }
  checkPrivate(m: Node, owner: ClassInfo, fr: Frame | null, e: Node) {
    if (m.mods.includes('private') && fr && fr.cls && this.top(fr.cls) !== this.top(owner))
      throw new RtCompileError(`${m.name}(${m.params.map((p: any) => p.type.name).join(',')}) has private access in ${owner.name}`, e.line, e.col);
  }
  ownerOf(m: Node, start: ClassInfo): ClassInfo {
    for (let c: ClassInfo | null = start; c; c = c.sup) if ((c.methods.get(m.name) || []).includes(m)) return c;
    for (const i of this.allIfaces(start)) if ((i.methods.get(m.name) || []).includes(m)) return i;
    return start;
  }
  collect(c: ClassInfo, name: string): Node[] {
    const out: Node[] = [];
    const sigs = new Set<string>();
    const add = (x: ClassInfo) => {
      for (const m of x.methods.get(name) || []) {
        const sig = m.params.map((p: any) => p.type.name + p.type.dims).join(',');
        if (!sigs.has(sig)) { sigs.add(sig); out.push(m); }
        else if (!m.abstract) { const i = out.findIndex(o => o.params.map((p: any) => p.type.name + p.type.dims).join(',') === sig && o.abstract); if (i >= 0) out[i] = m; }
      }
    };
    for (let x: ClassInfo | null = c; x; x = x.sup) add(x);
    for (const i of this.allIfaces(c)) add(i);
    return out;
  }
  invokeStatic(m: Node, args: any[], e: Node, c?: ClassInfo): any {
    const owner = c ? this.ownerOf(m, c) : this.findOwner(m);
    this.initClass(owner);
    return this.invoke(owner, m, null, args, owner.name + '.' + m.name, e);
  }
  findOwner(m: Node): ClassInfo { for (const c of this.classes.values()) if ((c.methods.get(m.name) || []).includes(m)) return c; return this.classes.get('Object')!; }
  virtualCall(self: JObj, m: Node, args: any[], e: Node, lexical?: ClassInfo | null): any {
    // dynamic dispatch: find most-derived override with same signature (private methods are not overridden)
    let target = m;
    if (!m.mods.includes('private')) {
      const sig = m.params.map((p: any) => p.type.name + p.type.dims).join(',');
      for (let c: ClassInfo | null = self.cls; c; c = c.sup) {
        const o = (c.methods.get(m.name) || []).find(x => !x.abstract && x.params.map((p: any) => p.type.name + p.type.dims).join(',') === sig);
        if (o) { target = o; break; }
      }
      if (target.abstract) { const d = this.findConcrete(self.cls, m.name, m.params.length); if (d) target = d; }
    }
    if (target.abstract) throw new RtCompileError(`abstract method ${m.name} has no implementation`, e.line, e.col);
    const owner = this.ownerOf(target, self.cls);
    if (this.tracing && owner !== this.ownerOf(m, lexical || self.cls) && !m.mods.includes('static')) {
      this.pendingNote = `Dynamic method dispatch: the object is really a ${self.cls.name}, so ${owner.name}.${m.name}() runs.`; this.pendingKind = 'dispatch';
    }
    return this.invoke(owner, target, self, args, owner.name + '.' + m.name, e);
  }
  callMethod(obj: any, name: string, args: any[], line: number): any { return this.callOn(obj, name, args, { line, col: 0, name }, this.stack[this.stack.length - 1] ?? null); }
  callOn(obj: any, name: string, args: any[], e: Node, fr: Frame | null): any {
    if (obj === null || obj === undefined) throw new ThrowSig(this.mkEx('NullPointerException', `Cannot invoke "${name}()" because value is null`));
    if (obj instanceof JObj) {
      const cands = this.collect(obj.cls, name);
      if (!cands.length) return this.objectMethod(obj, name, args, e);
      const m = this.pick(cands, args, name, e.line, e.col, false, obj.cls.name);
      this.checkPrivate(m, this.ownerOf(m, obj.cls), fr, e);
      if (m.mods.includes('static')) return this.invokeStatic(m, args, e, obj.cls);
      return this.virtualCall(obj, m, args, e);
    }
    if (obj instanceof Lambda) return this.callLambda(obj, args, e);
    if (isStr(obj)) return this.stringMethod(this.str(obj), name, args, e);
    if (obj instanceof JArr) {
      if (name === 'clone') return new JArr(obj.et, obj.a.slice());
      if (name === 'length') throw new RtCompileError('cannot find symbol\n  symbol:   method length()\n  location: class int[]\n  (hint: arrays use arr.length — without brackets)', e.line, e.col);
      return this.objectMethod(obj, name, args, e);
    }
    if (obj instanceof NObj) return this.nativeMethod(obj, name, args, e);
    if (isNum(obj) || typeof obj === 'boolean') return this.boxedMethod(obj, name, args, e);
    throw new RtCompileError(`cannot find symbol: method ${name}`, e.line, e.col);
  }
  callLambda(l: Lambda, args: any[], e: Node): any {
    if (l.body.k === '$mref') {
      const { tgt, name } = l.body;
      if (tgt.k === 'field' && tgt.target.name === 'System') return this.printCall('out', name, args, e);
      if (tgt.k === 'name' && this.classes.has(tgt.name)) { const c = this.classes.get(tgt.name)!; const m = this.pick(this.collect(c, name), args, name, e.line, e.col); return m.mods.includes('static') ? this.invokeStatic(m, args, e, c) : this.callOn(args[0], name, args.slice(1), e, null); }
      if (tgt.k === 'name' && NATIVE_TYPES.has(tgt.name)) { try { return this.nativeStaticCall(tgt.name, name, args, e); } catch (x) { if (x instanceof RtCompileError) return this.callOn(args[0], name, args.slice(1), e, null); throw x; } }
      const o = this.eval(tgt, l.env, null); return this.callOn(o, name, args, e, null);
    }
    const env = new Env(l.env);
    l.params.forEach((p, i) => env.vars.set(p, { v: args[i], t: T('var'), fin: false, set: true }));
    const fr: Frame = { cls: l.frameCls, name: (l.frameCls?.name ?? 'Main') + '.lambda$', self: l.self, env, base: env, line: e.line };
    this.stack.push(fr);
    try {
      if (l.body.k === 'block') { const c = this.exec(l.body, env, fr); return c && c.t === 'r' ? c.v : undefined; }
      return this.eval(l.body, env, fr);
    } finally { this.stack.pop(); }
  }
  invoke(owner: ClassInfo, m: Node, self: JObj | null, args: any[], qname: string, e?: Node): any {
    if (m.abstract || !m.body) {
      if (m.mods.includes('native') || owner.builtin) return this.builtinMethod(owner, m, self, args, e);
      throw new RtCompileError(`abstract method ${m.name} cannot be called`, e?.line ?? 0, e?.col ?? 0);
    }
    if (this.stack.length > 1100) throw new RangeError('Maximum call stack size exceeded');
    const env = new Env(owner.capEnv || (self && self.env) || null);
    this.bindParams(m, args, env);
    const fr: Frame = { cls: owner, name: qname, self, env, base: env, line: m.line };
    this.stack.push(fr);
    if (this.tracing && !owner.builtin) {
      const note = this.pendingNote || (m.name === 'main' && this.stack.length === 1 ? 'Program starts: the JVM calls main(). A stack frame is pushed.' : `Call ${qname}(${args.map(a => this.shortVal(a)).join(', ')}) — a new stack frame is pushed.`);
      this.snap(m.line, note, this.pendingKind || 'call'); this.pendingNote = null; this.pendingKind = undefined;
    }
    try {
      const c = this.exec(m.body, env, fr);
      let rv = c && c.t === 'r' ? c.v : undefined;
      if (m.ret.name !== 'void' && rv !== undefined) rv = this.coerce(rv, m.ret, fr.line);
      if (m.ret.name !== 'void' && (!c || c.t !== 'r') && !owner.builtin) throw new RtCompileError('missing return statement', m.body.endLine || m.line);
      if (this.tracing && !owner.builtin && m.name !== 'toString') { this.snap(m.body.endLine || fr.line, rv !== undefined ? `${m.name}() returns ${this.shortVal(rv)} — its frame is popped.` : `${m.name}() finishes — its frame is popped.`, 'return'); }
      return rv;
    } finally { this.stack.pop(); }
  }
  shortVal(v: any): string { if (isStr(v)) return JSON.stringify(this.str(v)); if (v instanceof JObj) return v.cls.name + ' object'; if (v instanceof JArr) return 'array'; if (v instanceof NObj) return v.kind; return this.str(v); }

  builtinMethod(owner: ClassInfo, m: Node, self: JObj | null, args: any[], e?: Node): any {
    switch (m.name) {
      case 'getClass': return new NObj('Class', self!.cls);
      case 'hashCode': return self!.hash;
      case 'printStackTrace': this.write(this.stackTraceText(self!), 'err'); return;
      case 'toString': case 'name': return self!.f.get('$name')?.v ?? null;
      case 'ordinal': return self!.f.get('$ord')?.v ?? 0;
    }
    throw new RtCompileError('unsupported native ' + m.name, e?.line ?? 0);
  }
  objectMethod(obj: any, name: string, args: any[], e: Node): any {
    switch (name) {
      case 'toString': return (obj instanceof JObj ? (obj.cls.anon ? obj.cls.qname : obj.cls.qname) : this.typeName(obj)) + '@' + obj.hash.toString(16);
      case 'equals': return obj === args[0];
      case 'hashCode': return obj.hash;
      case 'getClass': return new NObj('Class', obj instanceof JObj ? obj.cls : { qname: this.typeName(obj), name: this.typeName(obj) });
      case 'name': if (obj instanceof JObj && obj.f.has('$name')) return obj.f.get('$name')!.v; break;
      case 'ordinal': if (obj instanceof JObj && obj.f.has('$ord')) return obj.f.get('$ord')!.v; break;
      case 'compareTo': if (obj instanceof JObj && obj.f.has('$ord')) return obj.f.get('$ord')!.v - args[0].f.get('$ord').v; break;
      case 'finalize': return;
      case 'clone': {
        if (obj instanceof JObj) {
          if (!this.isSub(obj.cls, 'Cloneable')) throw new ThrowSig(this.mkEx('CloneNotSupportedException', obj.cls.qname));
          const c = new JObj(obj.cls); c.outer = obj.outer; c.env = obj.env;
          for (const [k, s] of obj.f) c.f.set(k, { ...s });
          return c;
        }
      }
    }
    throw new RtCompileError(`cannot find symbol\n  symbol:   method ${name}(${args.map(a => this.typeName(a)).join(',')})\n  location: class ${this.typeName(obj)}`, e.line, e.col);
  }
  enumStatic(c: ClassInfo, name: string, args: any[]): any {
    this.initClass(c);
    if (name === 'values') return new JArr(T(c.name), c.enumVals!.slice());
    const v = c.enumVals!.find(o => o.f.get('$name')!.v === this.str(args[0]));
    if (!v) throw new ThrowSig(this.mkEx('IllegalArgumentException', `No enum constant ${c.name}.${this.str(args[0])}`));
    return v;
  }

  // ---------- System.out ----------
  printCall(stream: 'out' | 'err', name: string, args: any[], e: Node) {
    const w = (s: string) => this.write(s, stream);
    const one = (v: any) => v instanceof JArr && v.et.name === 'char' && v.et.dims === 0 ? v.a.map((c: Chr) => String.fromCharCode(c.c)).join('') : this.str(v);
    switch (name) {
      case 'println': w((args.length ? one(args[0]) : '') + '\n'); return;
      case 'print':
        if (!args.length) throw new RtCompileError('no suitable method found for print(no arguments)', e.line, e.col);
        w(one(args[0])); return;
      case 'printf': case 'format': w(this.format(this.str(args[0]), args.slice(1), e)); return;
      case 'flush': case 'close': return;
      case 'write': w(String.fromCharCode(num(args[0]))); return;
    }
    throw new RtCompileError(`cannot find symbol\n  symbol:   method ${name}\n  location: variable ${stream} of type PrintStream`, e.line, e.col);
  }
  format(fmt: string, args: any[], e: Node): string {
    if (args.length === 1 && args[0] instanceof JArr && !NUMERIC.has(args[0].et.name)) args = args[0].a;
    let ai = 0;
    return fmt.replace(/%(\d+\$)?([-#+ 0,(]*)(\d+)?(\.\d+)?([a-zA-Z%])/g, (_m, pos, flags: string, width, prec, conv: string) => {
      if (conv === 'n') return '\n';
      if (conv === '%') return '%';
      const idx = pos ? parseInt(pos) - 1 : ai++;
      if (idx >= args.length) throw new ThrowSig(this.mkEx('MissingFormatArgumentException', `Format specifier '%${conv}'`));
      const v = args[idx];
      let s: string;
      const p = prec ? parseInt(prec.slice(1)) : undefined;
      switch (conv) {
        case 'd': {
          if (!(typeof v === 'number' || typeof v === 'bigint')) throw new ThrowSig(this.mkEx('IllegalFormatConversionException', `d != ${v instanceof Dbl ? 'java.lang.Double' : isStr(v) ? 'java.lang.String' : 'java.lang.Object'}`));
          s = v.toString();
          if (flags.includes(',')) s = s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
          if (flags.includes('+') && !s.startsWith('-')) s = '+' + s;
          break;
        }
        case 'f': case 'e': case 'E': case 'g': {
          if (!(v instanceof Dbl) && typeof v !== 'number' && typeof v !== 'bigint') throw new ThrowSig(this.mkEx('IllegalFormatConversionException', `f != ${isStr(v) ? 'java.lang.String' : 'java.lang.Object'}`));
          if (typeof v === 'number' || typeof v === 'bigint') throw new ThrowSig(this.mkEx('IllegalFormatConversionException', 'f != java.lang.Integer'));
          const x = num(v);
          if (conv === 'f') { s = roundHalfUp(x, p ?? 6); if (flags.includes(',')) { const [i, d] = s.split('.'); s = i.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (d !== undefined ? '.' + d : ''); } }
          else if (conv === 'g') s = x.toPrecision(p ?? 6);
          else { s = x.toExponential(p ?? 6).replace(/e([+-])(\d)$/, 'e$10$2'); if (conv === 'E') s = s.toUpperCase(); }
          if (flags.includes('+') && x >= 0) s = '+' + s;
          break;
        }
        case 's': case 'S': s = this.str(v); if (p !== undefined) s = s.slice(0, p); if (conv === 'S') s = s.toUpperCase(); break;
        case 'c': s = v instanceof Chr ? String.fromCharCode(v.c) : String.fromCharCode(num(v)); break;
        case 'b': case 'B': s = v === null ? 'false' : typeof v === 'boolean' ? String(v) : 'true'; break;
        case 'x': case 'X': s = (typeof v === 'bigint' ? BigInt.asUintN(64, v) : (num(v) >>> 0)).toString(16); if (conv === 'X') s = s.toUpperCase(); break;
        case 'o': s = (num(v) >>> 0).toString(8); break;
        case 'h': s = (v && v.hash !== undefined ? v.hash : 0).toString(16); break;
        default: throw new ThrowSig(this.mkEx('UnknownFormatConversionException', `Conversion = '${conv}'`));
      }
      if (width) {
        const w = parseInt(width);
        if (s.length < w) {
          if (flags.includes('-')) s = s.padEnd(w);
          else if (flags.includes('0') && /[dfeEx]/.test(conv)) { const neg = s.startsWith('-') || s.startsWith('+'); s = neg ? s[0] + s.slice(1).padStart(w - 1, '0') : s.padStart(w, '0'); }
          else s = s.padStart(w);
        }
      }
      return s;
    });
    function roundHalfUp(x: number, d: number): string {
      // Java uses HALF_UP on the exact decimal expansion
      const s = x.toFixed(Math.min(d + 3, 100));
      const r = Number(Math.round(Number(x + 'e' + d)) + 'e-' + d);
      const out = (Math.abs(r) < 1e21 ? r : x).toFixed(d);
      return Number.isNaN(x) ? 'NaN' : (out === '-0' + (d ? '.' + '0'.repeat(d) : '') ? out.slice(1) : out) || s;
    }
  }

  // ---------- natives: statics ----------
  nativeStatic(cls: string, name: string, e: Node): any {
    switch (cls) {
      case 'Math': if (name === 'PI') return new Dbl(Math.PI); if (name === 'E') return new Dbl(Math.E); break;
      case 'Integer': if (name === 'MAX_VALUE') return 2147483647; if (name === 'MIN_VALUE') return -2147483648; if (name === 'SIZE') return 32; break;
      case 'Long': if (name === 'MAX_VALUE') return 9223372036854775807n; if (name === 'MIN_VALUE') return -9223372036854775808n; break;
      case 'Double': if (name === 'MAX_VALUE') return new Dbl(Number.MAX_VALUE); if (name === 'MIN_VALUE') return new Dbl(5e-324); if (name === 'POSITIVE_INFINITY') return new Dbl(Infinity); if (name === 'NEGATIVE_INFINITY') return new Dbl(-Infinity); if (name === 'NaN') return new Dbl(NaN); break;
      case 'Float': if (name === 'MAX_VALUE') return new Dbl(3.4028234663852886e38, true); if (name === 'MIN_VALUE') return new Dbl(1.401298464324817e-45, true); break;
      case 'Character': if (name === 'MAX_VALUE') return new Chr(0xffff); if (name === 'MIN_VALUE') return new Chr(0); break;
      case 'Short': if (name === 'MAX_VALUE') return 32767; if (name === 'MIN_VALUE') return -32768; break;
      case 'Byte': if (name === 'MAX_VALUE') return 127; if (name === 'MIN_VALUE') return -128; break;
      case 'Boolean': if (name === 'TRUE') return true; if (name === 'FALSE') return false; break;
      case 'System': if (name === 'in') return new NObj('InputStream', null); if (name === 'out' || name === 'err') return new NObj('PrintStream', name); break;
    }
    throw new RtCompileError(`cannot find symbol\n  symbol:   variable ${name}\n  location: class ${cls}`, e.line, e.col);
  }
  nativeStaticCall(cls: string, name: string, a: any[], e: Node): any {
    const bad = (): never => { throw new RtCompileError(`cannot find symbol\n  symbol:   method ${name}(${a.map(x => this.typeName(x)).join(',')})\n  location: class ${cls}`, e.line, e.col); };
    const nfe = (s: any) => { throw new ThrowSig(this.mkEx('NumberFormatException', s === null ? 'Cannot parse null string: null' : `For input string: "${this.str(s)}"`)); };
    switch (cls) {
      case 'Math': {
        const x = a.length ? num(a[0]) : 0, y = a.length > 1 ? num(a[1]) : 0;
        const anyD = a.some(v => v instanceof Dbl), anyL = a.some(v => typeof v === 'bigint');
        const keep = (r: number) => anyD ? new Dbl(r) : anyL ? BigInt(r) : r;
        switch (name) {
          case 'abs': return anyD ? new Dbl(Math.abs(x)) : anyL ? (a[0] < 0n ? -a[0] : a[0]) : (Math.abs(x) | 0);
          case 'max': return anyD ? new Dbl(Math.max(x, y)) : anyL ? (BigInt(a[0]) > BigInt(a[1]) ? BigInt(a[0]) : BigInt(a[1])) : Math.max(x, y);
          case 'min': return anyD ? new Dbl(Math.min(x, y)) : anyL ? (BigInt(a[0]) < BigInt(a[1]) ? BigInt(a[0]) : BigInt(a[1])) : Math.min(x, y);
          case 'pow': return new Dbl(Math.pow(x, y)); case 'sqrt': return new Dbl(Math.sqrt(x)); case 'cbrt': return new Dbl(Math.cbrt(x));
          case 'ceil': return new Dbl(Math.ceil(x)); case 'floor': return new Dbl(Math.floor(x)); case 'rint': return new Dbl(Math.round(x));
          case 'round': return a[0] instanceof Dbl && a[0].f ? Math.floor(x + 0.5) : BigInt(Math.floor(x + 0.5));
          case 'random': return new Dbl(Math.random());
          case 'sin': return new Dbl(Math.sin(x)); case 'cos': return new Dbl(Math.cos(x)); case 'tan': return new Dbl(Math.tan(x));
          case 'asin': return new Dbl(Math.asin(x)); case 'acos': return new Dbl(Math.acos(x)); case 'atan': return new Dbl(Math.atan(x));
          case 'log': return new Dbl(Math.log(x)); case 'log10': return new Dbl(Math.log10(x)); case 'exp': return new Dbl(Math.exp(x));
          case 'hypot': return new Dbl(Math.hypot(x, y)); case 'signum': return new Dbl(Math.sign(x));
          case 'toRadians': return new Dbl(x * Math.PI / 180); case 'toDegrees': return new Dbl(x * 180 / Math.PI);
          case 'floorDiv': return keep(Math.floor(x / y)); case 'floorMod': return keep(((x % y) + y) % y);
        }
        return bad();
      }
      case 'Integer': case 'Long': case 'Short': case 'Byte': {
        const isL = cls === 'Long';
        switch (name) {
          case 'parseInt': case 'parseLong': case 'valueOf': case 'parseShort': case 'parseByte': {
            if (name === 'valueOf' && !isStr(a[0])) return isL ? BigInt(num(a[0])) : num(a[0]);
            if (a[0] === null) nfe(null);
            const s = this.str(a[0]); const radix = a[1] !== undefined ? num(a[1]) : 10;
            const ok = radix === 10 ? /^[+-]?\d+$/.test(s) : new RegExp(`^[+-]?[0-9a-${String.fromCharCode(86 + radix)}]+$`, 'i').test(s);
            if (!ok) nfe(s);
            if (isL) { const v = BigInt(s); if (v > 9223372036854775807n || v < -9223372036854775808n) nfe(s); return v; }
            const v = parseInt(s, radix); if (v > 2147483647 || v < -2147483648) nfe(s); return v;
          }
          case 'toString': return a.length > 1 ? num(a[0]).toString(num(a[1])) : this.str(a[0]);
          case 'toBinaryString': return isL ? BigInt.asUintN(64, BigInt(a[0])).toString(2) : (num(a[0]) >>> 0).toString(2);
          case 'toHexString': return isL ? BigInt.asUintN(64, BigInt(a[0])).toString(16) : (num(a[0]) >>> 0).toString(16);
          case 'toOctalString': return (num(a[0]) >>> 0).toString(8);
          case 'compare': return Math.sign(num(a[0]) - num(a[1]));
          case 'max': return Math.max(num(a[0]), num(a[1])); case 'min': return Math.min(num(a[0]), num(a[1])); case 'sum': return (num(a[0]) + num(a[1])) | 0;
          case 'signum': return Math.sign(num(a[0])); case 'bitCount': { let c = 0, v = num(a[0]) >>> 0; while (v) { c += v & 1; v >>>= 1; } return c; }
          case 'reverse': { const s = (num(a[0]) >>> 0).toString(2).padStart(32, '0'); return parseInt(s.split('').reverse().join(''), 2) | 0; }
        }
        return bad();
      }
      case 'Double': case 'Float': {
        const f = cls === 'Float';
        switch (name) {
          case 'parseDouble': case 'parseFloat': case 'valueOf': {
            if (name === 'valueOf' && !isStr(a[0])) return new Dbl(num(a[0]), f);
            if (a[0] === null) throw new ThrowSig(this.mkEx('NullPointerException', null));
            const s = this.str(a[0]).trim();
            if (!/^[+-]?(NaN|Infinity|(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?[fFdD]?)$/.test(s)) throw new ThrowSig(this.mkEx('NumberFormatException', s ? `For input string: "${this.str(a[0])}"` : 'empty String'));
            const v = parseFloat(s.replace(/[fFdD]$/, '')); return new Dbl(f ? Math.fround(v) : v, f);
          }
          case 'toString': return fmtDouble(num(a[0]), f);
          case 'compare': return Math.sign(num(a[0]) - num(a[1]));
          case 'isNaN': return Number.isNaN(num(a[0])); case 'isInfinite': return !Number.isFinite(num(a[0])) && !Number.isNaN(num(a[0]));
          case 'max': return new Dbl(Math.max(num(a[0]), num(a[1]))); case 'min': return new Dbl(Math.min(num(a[0]), num(a[1]))); case 'sum': return new Dbl(num(a[0]) + num(a[1]));
        }
        return bad();
      }
      case 'Boolean': if (name === 'parseBoolean' || name === 'valueOf') return isStr(a[0]) ? this.str(a[0]).toLowerCase() === 'true' : !!a[0]; if (name === 'toString') return this.str(a[0]); return bad();
      case 'Character': {
        const c = a[0] instanceof Chr ? a[0].c : num(a[0]); const ch = String.fromCharCode(c);
        switch (name) {
          case 'isDigit': return /\p{Nd}/u.test(ch); case 'isLetter': return /\p{L}/u.test(ch); case 'isLetterOrDigit': return /[\p{L}\p{Nd}]/u.test(ch);
          case 'isUpperCase': return /\p{Lu}/u.test(ch); case 'isLowerCase': return /\p{Ll}/u.test(ch); case 'isWhitespace': case 'isSpaceChar': return /\s/.test(ch); case 'isAlphabetic': return /\p{L}/u.test(ch);
          case 'toUpperCase': return a[0] instanceof Chr ? new Chr(ch.toUpperCase().charCodeAt(0)) : ch.toUpperCase().charCodeAt(0);
          case 'toLowerCase': return a[0] instanceof Chr ? new Chr(ch.toLowerCase().charCodeAt(0)) : ch.toLowerCase().charCodeAt(0);
          case 'getNumericValue': return /\d/.test(ch) ? c - 48 : /[a-z]/i.test(ch) ? ch.toLowerCase().charCodeAt(0) - 87 : -1;
          case 'toString': case 'valueOf': return name === 'toString' ? ch : new Chr(c);
          case 'isVowel': break;
        }
        return bad();
      }
      case 'String': {
        switch (name) {
          case 'valueOf': case 'copyValueOf': {
            const v = a[0];
            if (v instanceof JArr && v.et.name === 'char') { const s = v.a.map((c: Chr) => String.fromCharCode(c.c)).join(''); return a.length === 3 ? s.substr(num(a[1]), num(a[2])) : s; }
            return this.str(v);
          }
          case 'format': return this.format(this.str(a[0]), a.slice(1), e);
          case 'join': { const parts = a.length === 2 && a[1] instanceof NObj ? a[1].v : a.length === 2 && a[1] instanceof JArr ? a[1].a : a.slice(1); return parts.map((x: any) => this.str(x)).join(this.str(a[0])); }
        }
        return bad();
      }
      case 'System': {
        switch (name) {
          case 'currentTimeMillis': return BigInt(Date.now()); case 'nanoTime': return BigInt(Math.round(performance.now() * 1e6));
          case 'exit': this.write('', 'out'); throw new ExitSig(num(a[0]));
          case 'arraycopy': {
            const [src, sp, dst, dp, len] = a;
            if (src === null || dst === null) throw new ThrowSig(this.mkEx('NullPointerException', null));
            if (num(sp) < 0 || num(dp) < 0 || num(len) < 0 || num(sp) + num(len) > src.a.length || num(dp) + num(len) > dst.a.length) throw new ThrowSig(this.mkEx('ArrayIndexOutOfBoundsException', `arraycopy: last source index ${num(sp) + num(len)} out of bounds for length ${src.a.length}`));
            const chunk = src.a.slice(num(sp), num(sp) + num(len)); for (let i = 0; i < chunk.length; i++) dst.a[num(dp) + i] = chunk[i]; return;
          }
          case 'gc': case 'runFinalization': return;
          case 'lineSeparator': return '\n';
          case 'getProperty': return null;
          case 'identityHashCode': return a[0]?.hash ?? 0;
        }
        return bad();
      }
      case 'Arrays': {
        const arr = a[0];
        switch (name) {
          case 'toString': if (arr === null) return 'null'; return '[' + arr.a.map((x: any) => this.str(x)).join(', ') + ']';
          case 'deepToString': { const f = (x: any): string => x instanceof JArr ? '[' + x.a.map(f).join(', ') + ']' : this.str(x); return f(arr); }
          case 'sort': {
            const from = a.length >= 3 ? num(a[1]) : 0, to = a.length >= 3 ? num(a[2]) : arr.a.length;
            const part = arr.a.slice(from, to);
            const cmp = a.length === 2 ? (x: any, y: any) => num(this.callOn(a[1], 'compare', [x, y], e, null)) : this.naturalCmp();
            part.sort(cmp); arr.a.splice(from, part.length, ...part); return;
          }
          case 'fill': { if (a.length === 4) { for (let i = num(a[1]); i < num(a[2]); i++) arr.a[i] = this.coerce(a[3], arr.et); } else arr.a.fill(this.coerce(a[1], arr.et)); return; }
          case 'copyOf': { const n = num(a[1]); const r = arr.a.slice(0, n); while (r.length < n) r.push(this.defaultOf(arr.et)); return new JArr(arr.et, r); }
          case 'copyOfRange': { return new JArr(arr.et, arr.a.slice(num(a[1]), num(a[2]))); }
          case 'equals': return a[0] && a[1] && a[0].a.length === a[1].a.length && a[0].a.every((x: any, i: number) => this.equalsVal(x, a[1].a[i]));
          case 'binarySearch': { const k = num(a[1]); let lo = 0, hi = arr.a.length - 1; while (lo <= hi) { const m = (lo + hi) >> 1; const v = num(arr.a[m]); if (v < k) lo = m + 1; else if (v > k) hi = m - 1; else return m; } return -(lo + 1); }
          case 'asList': return new NObj('ArrayList', a.length === 1 && a[0] instanceof JArr ? a[0].a.slice() : a.slice());
          case 'stream': break;
        }
        return bad();
      }
      case 'Collections': {
        const l = a[0];
        switch (name) {
          case 'sort': l.v.sort(a.length > 1 ? (x: any, y: any) => num(this.callOn(a[1], 'compare', [x, y], e, null)) : this.naturalCmp()); return;
          case 'reverse': l.v.reverse(); return;
          case 'max': return l.v.reduce((m: any, x: any) => this.naturalCmp()(x, m) > 0 ? x : m);
          case 'min': return l.v.reduce((m: any, x: any) => this.naturalCmp()(x, m) < 0 ? x : m);
          case 'shuffle': l.v.sort(() => Math.random() - 0.5); return;
          case 'swap': { const t = l.v[num(a[1])]; l.v[num(a[1])] = l.v[num(a[2])]; l.v[num(a[2])] = t; return; }
          case 'frequency': return l.v.filter((x: any) => this.equalsVal(x, a[1])).length;
        }
        return bad();
      }
      case 'Thread': if (name === 'sleep') return; if (name === 'currentThread') return new NObj('Thread', 'main'); return bad();
      case 'Objects': if (name === 'equals') return this.equalsVal(a[0], a[1]); if (name === 'isNull') return a[0] === null; if (name === 'requireNonNull') { if (a[0] === null) throw new ThrowSig(this.mkEx('NullPointerException', a[1] ? this.str(a[1]) : null)); return a[0]; } if (name === 'hash') return 0; return bad();
      case 'List': if (name === 'of') return new NObj('ImmutableList', a.slice()); return bad();
    }
    return bad();
  }
  naturalCmp() {
    return (x: any, y: any) => {
      if (isStr(x) && isStr(y)) { const p = this.str(x), q = this.str(y); return p < q ? -1 : p > q ? 1 : 0; }
      if (isNum(x) && isNum(y)) { const p = num(x), q = num(y); return p < q ? -1 : p > q ? 1 : 0; }
      if (x instanceof JObj) return num(this.callOn(x, 'compareTo', [y], { line: this.lastLine, col: 0 }, null));
      return 0;
    };
  }
  equalsVal(a: any, b: any): boolean {
    if (a === null || b === null) return a === b;
    if (isStr(a)) return isStr(b) && this.str(a) === this.str(b);
    if (isNum(a)) return isNum(b) && (a instanceof Dbl) === (b instanceof Dbl) && num(a) === num(b);
    if (typeof a === 'boolean') return a === b;
    if (a instanceof JObj) return !!this.callOn(a, 'equals', [b], { line: this.lastLine, col: 0 }, null);
    return a === b;
  }

  // ---------- natives: construction ----------
  nativeNew(tn: string, a: any[], e: Node): any {
    switch (tn) {
      case 'Object': return new JObj(this.classes.get('Object')!);
      case 'String': {
        if (!a.length) return new String('');
        const v = a[0];
        if (v instanceof JArr) { const s = v.a.map((c: Chr) => String.fromCharCode(c.c)).join(''); return new String(a.length === 3 ? s.substr(num(a[1]), num(a[2])) : s); }
        return new String(this.str(v));
      }
      case 'StringBuilder': case 'StringBuffer': return new NObj(tn, { s: a.length && isStr(a[0]) ? this.str(a[0]) : '', cap: a.length && typeof a[0] === 'number' ? a[0] : 16 + (a.length && isStr(a[0]) ? this.str(a[0]).length : 0) });
      case 'Scanner': return new NObj('Scanner', null);
      case 'InputStreamReader': return new NObj('InputStreamReader', null);
      case 'BufferedReader': return new NObj('BufferedReader', null);
      case 'Random': { let seed = a.length ? Number(BigInt.asUintN(32, BigInt(num(a[0])))) : (Date.now() >>> 0); return new NObj('Random', { seed }); }
      case 'Vector': case 'ArrayList': case 'LinkedList': case 'Stack': {
        const l = new NObj(tn, a.length && a[0] instanceof NObj ? a[0].v.slice() : []);
        (l as any).cap = tn === 'Vector' ? (a.length && typeof a[0] === 'number' ? a[0] : 10) : 10;
        (l as any).inc = a.length > 1 ? num(a[1]) : 0;
        return l;
      }
      case 'HashMap': return new NObj('HashMap', new Map());
      case 'Integer': case 'Double': case 'Long': case 'Character': case 'Boolean':
        return this.nativeStaticCall(tn, 'valueOf', a, e);
      case 'Thread': return new NObj('Thread', a[0] ?? null);
    }
    throw new RtCompileError(`${tn} cannot be created in this browser runner`, e.line, e.col);
  }

  // ---------- natives: instance ----------
  stringMethod(s: string, name: string, a: any[], e: Node): any {
    const sioob = (i: number) => { throw new ThrowSig(this.mkEx('StringIndexOutOfBoundsException', `index ${i}, length ${s.length}`)); };
    const arg = (i: number) => this.str(a[i]);
    switch (name) {
      case 'length': return s.length;
      case 'charAt': { const i = num(a[0]); if (i < 0 || i >= s.length) throw new ThrowSig(this.mkEx('StringIndexOutOfBoundsException', `Index ${i} out of bounds for length ${s.length}`)); return new Chr(s.charCodeAt(i)); }
      case 'substring': case 'subSequence': {
        const b = num(a[0]), en = a.length > 1 ? num(a[1]) : s.length;
        if (b < 0 || en > s.length || b > en) throw new ThrowSig(this.mkEx('StringIndexOutOfBoundsException', `begin ${b}, end ${en}, length ${s.length}`));
        return s.substring(b, en);
      }
      case 'indexOf': { const t = a[0] instanceof Chr ? String.fromCharCode(a[0].c) : typeof a[0] === 'number' ? String.fromCharCode(a[0]) : arg(0); return s.indexOf(t, a.length > 1 ? num(a[1]) : 0); }
      case 'lastIndexOf': { const t = a[0] instanceof Chr ? String.fromCharCode(a[0].c) : typeof a[0] === 'number' ? String.fromCharCode(a[0]) : arg(0); return a.length > 1 ? s.lastIndexOf(t, num(a[1])) : s.lastIndexOf(t); }
      case 'equals': return isStr(a[0]) && s === arg(0);
      case 'equalsIgnoreCase': return a[0] !== null && s.toLowerCase() === arg(0).toLowerCase();
      case 'compareTo': case 'compareToIgnoreCase': {
        let x = s, y = arg(0); if (name === 'compareToIgnoreCase') { x = x.toLowerCase(); y = y.toLowerCase(); }
        const n = Math.min(x.length, y.length);
        for (let i = 0; i < n; i++) if (x.charCodeAt(i) !== y.charCodeAt(i)) return x.charCodeAt(i) - y.charCodeAt(i);
        return x.length - y.length;
      }
      case 'contains': return s.includes(arg(0));
      case 'startsWith': return s.startsWith(arg(0), a.length > 1 ? num(a[1]) : 0);
      case 'endsWith': return s.endsWith(arg(0));
      case 'toUpperCase': return s.toUpperCase(); case 'toLowerCase': return s.toLowerCase();
      case 'trim': return s.replace(/^[\x00-\x20]+|[\x00-\x20]+$/g, ''); case 'strip': return s.trim(); case 'stripLeading': return s.trimStart(); case 'stripTrailing': return s.trimEnd();
      case 'isEmpty': return s.length === 0; case 'isBlank': return s.trim().length === 0;
      case 'concat': return s + arg(0);
      case 'replace': { const f = a[0] instanceof Chr ? String.fromCharCode(a[0].c) : arg(0); const t = a[1] instanceof Chr ? String.fromCharCode(a[1].c) : arg(1); return s.split(f).join(t); }
      case 'replaceAll': return s.replace(new RegExp(arg(0), 'g'), arg(1).replace(/\$(\d)/g, '$$$1'));
      case 'replaceFirst': return s.replace(new RegExp(arg(0)), arg(1));
      case 'matches': return new RegExp('^(?:' + arg(0) + ')$').test(s);
      case 'split': {
        const re = new RegExp(arg(0)); let parts = s.split(re);
        const lim = a.length > 1 ? num(a[1]) : 0;
        if (lim > 0 && parts.length > lim) { const m = [...s.matchAll(new RegExp(arg(0), 'g'))]; const cut = m[lim - 2]; parts = [...parts.slice(0, lim - 1), s.slice(cut.index! + cut[0].length)]; }
        if (parts.length > 1 && parts[0] === '' && s.length && s.search(re) === 0 && (s.match(re)![0].length > 0)) { /* java keeps leading empty for non-zero-width match */ }
        if (lim === 0) while (parts.length > 1 && parts[parts.length - 1] === '') parts.pop();
        if (s === '') parts = [''];
        return new JArr(T('String'), parts);
      }
      case 'toCharArray': return new JArr(T('char'), [...s].map(c => new Chr(c.charCodeAt(0))));
      case 'chars': break;
      case 'hashCode': { let h = 0; for (let i = 0; i < s.length; i++) h = (Math.imul(31, h) + s.charCodeAt(i)) | 0; return h; }
      case 'intern': return s; case 'toString': return s;
      case 'repeat': { const n = num(a[0]); if (n < 0) throw new ThrowSig(this.mkEx('IllegalArgumentException', 'count is negative: ' + n)); return s.repeat(n); }
      case 'getClass': return new NObj('Class', { qname: 'java.lang.String', name: 'String' });
      case 'codePointAt': return s.codePointAt(num(a[0]));
      case 'format': case 'formatted': return this.format(s, a, e);
      case 'getBytes': return new JArr(T('byte'), [...s].map(c => c.charCodeAt(0)));
    }
    if (name === 'substring') sioob(0);
    throw new RtCompileError(`cannot find symbol\n  symbol:   method ${name}(${a.map(x => this.typeName(x)).join(',')})\n  location: class String`, e.line, e.col);
  }
  boxedMethod(v: any, name: string, a: any[], e: Node): any {
    switch (name) {
      case 'intValue': return Math.trunc(num(v)) | 0; case 'doubleValue': return new Dbl(num(v)); case 'longValue': return BigInt(Math.trunc(num(v)));
      case 'floatValue': return new Dbl(Math.fround(num(v)), true); case 'charValue': return v; case 'booleanValue': return v;
      case 'toString': return this.str(v); case 'equals': return this.equalsVal(v, a[0]); case 'hashCode': return Math.trunc(num(v)) | 0;
      case 'compareTo': return Math.sign(num(v) - num(a[0])); case 'isNaN': return Number.isNaN(num(v));
    }
    throw new RtCompileError(`${this.typeName(v)} cannot be dereferenced`, e.line, e.col);
  }
  readLine(): string | null {
    if (this.inPos >= this.input.length) return null;
    const nl = this.input.indexOf('\n', this.inPos);
    const end = nl < 0 ? this.input.length : nl;
    const line = this.input.slice(this.inPos, end).replace(/\r$/, '');
    this.echo(this.inPos);
    this.inPos = nl < 0 ? this.input.length : nl + 1;
    return line;
  }
  echo(pos: number) {
    // echo the input line containing pos once, like a terminal would show what the user typed
    const ln = this.input.slice(0, pos).split('\n').length - 1;
    if (ln <= this.echoedLine) return;
    this.echoedLine = ln;
    const lines = this.input.split('\n');
    this.write((lines[ln] ?? '').replace(/\r$/, '') + '\n', 'in');
  }
  nextToken(kind: string): string {
    while (this.inPos < this.input.length && /\s/.test(this.input[this.inPos])) this.inPos++;
    if (this.inPos >= this.input.length) { this.starved = true; throw new ThrowSig(this.mkEx('NoSuchElementException', null)); }
    const st = this.inPos; let en = st;
    while (en < this.input.length && !/\s/.test(this.input[en])) en++;
    const tok = this.input.slice(st, en);
    this.echo(st);
    return tok;
  }
  consumeToken() { while (this.inPos < this.input.length && /\s/.test(this.input[this.inPos])) this.inPos++; while (this.inPos < this.input.length && !/\s/.test(this.input[this.inPos])) this.inPos++; }
  nativeMethod(o: NObj, name: string, a: any[], e: Node): any {
    const bad = (): never => { throw new RtCompileError(`cannot find symbol\n  symbol:   method ${name}(${a.map(x => this.typeName(x)).join(',')})\n  location: class ${o.kind}`, e.line, e.col); };
    switch (o.kind) {
      case 'PrintStream': return this.printCall(o.v, name, a, e);
      case 'Scanner': case 'BufferedReader': {
        const ime = (tok: string) => { throw new ThrowSig(this.mkEx('InputMismatchException', `For input string: "${tok}"`)); };
        switch (name) {
          case 'nextInt': case 'nextShort': case 'nextByte': { const t = this.nextToken('int'); if (!/^[+-]?\d+$/.test(t) || Math.abs(Number(t)) > 2147483648) ime(t); this.consumeToken(); return parseInt(t, 10); }
          case 'nextLong': { const t = this.nextToken('long'); if (!/^[+-]?\d+$/.test(t)) ime(t); this.consumeToken(); return BigInt(t); }
          case 'nextDouble': case 'nextFloat': { const t = this.nextToken('double'); if (!/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(t)) ime(t); this.consumeToken(); return new Dbl(name === 'nextFloat' ? Math.fround(parseFloat(t)) : parseFloat(t), name === 'nextFloat'); }
          case 'nextBoolean': { const t = this.nextToken('bool'); if (!/^(true|false)$/i.test(t)) ime(t); this.consumeToken(); return t.toLowerCase() === 'true'; }
          case 'next': { const t = this.nextToken('str'); this.consumeToken(); return t; }
          case 'nextLine': case 'readLine': {
            const l = this.readLine();
            if (l === null) { this.starved = true; if (name === 'readLine') return null; throw new ThrowSig(this.mkEx('NoSuchElementException', 'No line found')); }
            return l;
          }
          case 'read': { if (this.inPos >= this.input.length) return -1; this.echo(this.inPos); return this.input.charCodeAt(this.inPos++); }
          case 'hasNext': return /\S/.test(this.input.slice(this.inPos));
          case 'hasNextInt': { const m = this.input.slice(this.inPos).match(/^\s*(\S+)/); return !!m && /^[+-]?\d+$/.test(m[1]); }
          case 'hasNextDouble': { const m = this.input.slice(this.inPos).match(/^\s*(\S+)/); return !!m && /^[+-]?(\d+\.?\d*|\.\d+)$/.test(m[1]); }
          case 'hasNextLine': return this.inPos < this.input.length;
          case 'close': case 'ready': return name === 'ready' ? this.inPos < this.input.length : undefined;
        }
        return bad();
      }
      case 'StringBuilder': case 'StringBuffer': {
        const sb = o.v;
        const ensure = () => { if (sb.s.length > sb.cap) sb.cap = Math.max(sb.s.length, sb.cap * 2 + 2); };
        switch (name) {
          case 'append': { const v = a[0]; sb.s += v instanceof JArr && v.et.name === 'char' ? v.a.map((c: Chr) => String.fromCharCode(c.c)).join('') : this.str(v); ensure(); return o; }
          case 'toString': return sb.s; case 'length': return sb.s.length; case 'capacity': return sb.cap;
          case 'reverse': sb.s = [...sb.s].reverse().join(''); return o;
          case 'insert': { const i = num(a[0]); if (i < 0 || i > sb.s.length) throw new ThrowSig(this.mkEx('StringIndexOutOfBoundsException', `offset ${i}, length ${sb.s.length}`)); sb.s = sb.s.slice(0, i) + this.str(a[1]) + sb.s.slice(i); ensure(); return o; }
          case 'charAt': { const i = num(a[0]); if (i < 0 || i >= sb.s.length) throw new ThrowSig(this.mkEx('StringIndexOutOfBoundsException', `index ${i},length ${sb.s.length}`)); return new Chr(sb.s.charCodeAt(i)); }
          case 'setCharAt': { const i = num(a[0]); sb.s = sb.s.slice(0, i) + String.fromCharCode(num(a[1])) + sb.s.slice(i + 1); return; }
          case 'deleteCharAt': { const i = num(a[0]); if (i < 0 || i >= sb.s.length) throw new ThrowSig(this.mkEx('StringIndexOutOfBoundsException', `index ${i},length ${sb.s.length}`)); sb.s = sb.s.slice(0, i) + sb.s.slice(i + 1); return o; }
          case 'delete': sb.s = sb.s.slice(0, num(a[0])) + sb.s.slice(Math.min(num(a[1]), sb.s.length)); return o;
          case 'replace': sb.s = sb.s.slice(0, num(a[0])) + this.str(a[2]) + sb.s.slice(Math.min(num(a[1]), sb.s.length)); return o;
          case 'indexOf': return sb.s.indexOf(this.str(a[0])); case 'lastIndexOf': return sb.s.lastIndexOf(this.str(a[0]));
          case 'substring': return sb.s.substring(num(a[0]), a.length > 1 ? num(a[1]) : undefined);
          case 'setLength': sb.s = sb.s.slice(0, num(a[0])).padEnd(num(a[0]), '\0'); return;
          case 'equals': return o === a[0]; case 'hashCode': return o.hash; case 'isEmpty': return sb.s.length === 0;
          case 'ensureCapacity': if (num(a[0]) > sb.cap) sb.cap = Math.max(num(a[0]), sb.cap * 2 + 2); return;
        }
        return bad();
      }
      case 'Random': {
        const r = o.v;
        const nextBits = (bits: number) => { r.seed = (Math.imul(r.seed, 1103515245) + 12345) >>> 0; return r.seed >>> (32 - bits); };
        switch (name) {
          case 'nextInt': return a.length ? (a.length === 2 ? num(a[0]) + Math.floor(Math.random() * (num(a[1]) - num(a[0]))) : Math.floor((nextBits(31) / 2147483648) * num(a[0]))) : (nextBits(32) | 0);
          case 'nextDouble': return new Dbl(nextBits(31) / 2147483648); case 'nextBoolean': return nextBits(1) === 1;
        }
        return bad();
      }
      case 'Vector': case 'ArrayList': case 'LinkedList': case 'Stack': case 'ImmutableList': {
        const l: any[] = o.v; const any = o as any;
        const imm = () => { if (o.kind === 'ImmutableList') throw new ThrowSig(this.mkEx('UnsupportedOperationException', null)); };
        const chk = (i: number, size = l.length) => { if (i < 0 || i >= size) throw new ThrowSig(this.mkEx(o.kind === 'Vector' || o.kind === 'Stack' ? 'ArrayIndexOutOfBoundsException' : 'IndexOutOfBoundsException', o.kind === 'Vector' || o.kind === 'Stack' ? (i >= size ? `Array index out of range: ${i}` : `Index ${i} out of bounds for length ${size}`) : `Index ${i} out of bounds for length ${size}`)); };
        const grow = () => { if (o.kind === 'Vector' || o.kind === 'Stack') { while (l.length > any.cap) any.cap = any.inc > 0 ? any.cap + any.inc : any.cap * 2; } };
        const firstEmpty = () => { if (!l.length) throw new ThrowSig(this.mkEx('NoSuchElementException', null)); };
        switch (name) {
          case 'add': case 'addElement': imm();
            if (a.length === 2) { const i = num(a[0]); if (i < 0 || i > l.length) chk(i, l.length); l.splice(i, 0, a[1]); grow(); return; }
            l.push(a[0]); grow(); return name === 'add' ? true : undefined;
          case 'insertElementAt': imm(); l.splice(num(a[1]), 0, a[0]); grow(); return;
          case 'addFirst': case 'push': case 'offerFirst': if (o.kind === 'Stack' || name === 'push' && o.kind !== 'LinkedList') { l.push(a[0]); grow(); return a[0]; } l.unshift(a[0]); return name === 'push' ? undefined : true;
          case 'addLast': case 'offer': case 'offerLast': l.push(a[0]); return true;
          case 'addAll': imm(); l.push(...(a[a.length - 1].v || a[a.length - 1].a)); grow(); return true;
          case 'get': case 'elementAt': { const i = num(a[0]); chk(i); return l[i]; }
          case 'set': case 'setElementAt': { imm(); const i = num(name === 'set' ? a[0] : a[1]); chk(i); const old = l[i]; l[i] = name === 'set' ? a[1] : a[0]; return old; }
          case 'remove': case 'removeElementAt': case 'removeElement': {
            imm();
            if (name !== 'removeElement' && a.length && typeof a[0] === 'number' && !e.$boxed) { const i = num(a[0]); chk(i); return l.splice(i, 1)[0]; }
            if (!a.length) { firstEmpty(); return l.shift(); }
            const i = l.findIndex(x => this.equalsVal(x, a[0])); if (i >= 0) { l.splice(i, 1); return true; } return false;
          }
          case 'removeFirst': case 'poll': case 'pollFirst': if (!l.length) { if (name === 'removeFirst') firstEmpty(); return null; } return l.shift();
          case 'removeLast': case 'pollLast': if (!l.length) { if (name === 'removeLast') firstEmpty(); return null; } return l.pop();
          case 'pop': if (!l.length) throw new ThrowSig(this.mkEx(o.kind === 'Stack' ? 'EmptyStackException' : 'NoSuchElementException', null)); return o.kind === 'Stack' ? l.pop() : l.shift();
          case 'peek': if (!l.length) { if (o.kind === 'Stack') throw new ThrowSig(this.mkEx('EmptyStackException', null)); return null; } return o.kind === 'Stack' ? l[l.length - 1] : l[0];
          case 'empty': return l.length === 0;
          case 'search': { const i = l.map(x => x).reverse().findIndex(x => this.equalsVal(x, a[0])); return i < 0 ? -1 : i + 1; }
          case 'size': return l.length; case 'isEmpty': return l.length === 0; case 'capacity': return any.cap;
          case 'contains': return l.some(x => this.equalsVal(x, a[0]));
          case 'indexOf': return l.findIndex(x => this.equalsVal(x, a[0]));
          case 'lastIndexOf': { for (let i = l.length - 1; i >= 0; i--) if (this.equalsVal(l[i], a[0])) return i; return -1; }
          case 'clear': case 'removeAllElements': imm(); l.length = 0; return;
          case 'firstElement': case 'getFirst': case 'element': firstEmpty(); return l[0];
          case 'lastElement': case 'getLast': firstEmpty(); return l[l.length - 1];
          case 'toString': return this.nativeToString(o);
          case 'clone': { const c = new NObj(o.kind, l.slice()); (c as any).cap = any.cap; (c as any).inc = any.inc; return c; }
          case 'trimToSize': any.cap = l.length; return;
          case 'ensureCapacity': if (num(a[0]) > any.cap) any.cap = Math.max(num(a[0]), any.cap * 2); return;
          case 'iterator': case 'listIterator': return new NObj('Iterator', { l, i: 0, last: -1 });
          case 'elements': return new NObj('Enumeration', { l, i: 0 });
          case 'equals': return a[0] instanceof NObj && Array.isArray(a[0].v) && a[0].v.length === l.length && l.every((x, i) => this.equalsVal(x, a[0].v[i]));
          case 'hashCode': return o.hash;
          case 'toArray': return new JArr(T('Object'), l.slice());
          case 'sort': l.sort(a[0] ? (x: any, y: any) => num(this.callOn(a[0], 'compare', [x, y], e, null)) : this.naturalCmp()); return;
          case 'forEach': for (const x of l.slice()) this.callOn(a[0], 'accept', [x], e, null); return;
          case 'subList': return new NObj('ArrayList', l.slice(num(a[0]), num(a[1])));
          case 'removeIf': { const keep = l.filter(x => !this.callOn(a[0], 'test', [x], e, null)); const ch = keep.length !== l.length; l.length = 0; l.push(...keep); return ch; }
          case 'setSize': { const n = num(a[0]); while (l.length < n) l.push(null); l.length = n; grow(); return; }
        }
        return bad();
      }
      case 'Iterator': {
        const it = o.v;
        switch (name) {
          case 'hasNext': return it.i < it.l.length;
          case 'next': if (it.i >= it.l.length) throw new ThrowSig(this.mkEx('NoSuchElementException', null)); it.last = it.i; return it.l[it.i++];
          case 'remove': if (it.last < 0) throw new ThrowSig(this.mkEx('IllegalStateException', null)); it.l.splice(it.last, 1); it.i = it.last; it.last = -1; return;
        }
        return bad();
      }
      case 'Enumeration': {
        const it = o.v;
        if (name === 'hasMoreElements') return it.i < it.l.length;
        if (name === 'nextElement') { if (it.i >= it.l.length) throw new ThrowSig(this.mkEx('NoSuchElementException', 'Vector Enumeration')); return it.l[it.i++]; }
        return bad();
      }
      case 'HashMap': {
        const m: Map<any, any> = o.v;
        const key = (k: any) => isStr(k) ? 's:' + this.str(k) : isNum(k) ? 'n:' + num(k) : k;
        const keys: Map<any, any> = (o as any).keys || ((o as any).keys = new Map());
        switch (name) {
          case 'put': { const kk = key(a[0]); const old = m.get(kk); m.set(kk, a[1]); keys.set(kk, a[0]); return old ?? null; }
          case 'get': return m.get(key(a[0])) ?? null; case 'containsKey': return m.has(key(a[0])); case 'size': return m.size;
          case 'remove': { const kk = key(a[0]); const old = m.get(kk); m.delete(kk); keys.delete(kk); return old ?? null; }
          case 'getOrDefault': return m.has(key(a[0])) ? m.get(key(a[0])) : a[1];
          case 'keySet': return new NObj('ArrayList', [...keys.values()]); case 'values': return new NObj('ArrayList', [...m.values()]);
          case 'isEmpty': return m.size === 0; case 'clear': m.clear(); keys.clear(); return;
          case 'containsValue': return [...m.values()].some(v => this.equalsVal(v, a[0]));
          case 'toString': return '{' + [...m.entries()].map(([k, v]) => this.str(keys.get(k)) + '=' + this.str(v)).join(', ') + '}';
        }
        return bad();
      }
      case 'Class': {
        if (name === 'getName') return o.v.qname; if (name === 'getSimpleName') return o.v.anon ? '' : o.v.name;
        if (name === 'getSuperclass') return o.v.sup ? new NObj('Class', o.v.sup) : null; if (name === 'toString') return this.nativeToString(o);
        if (name === 'isInterface') return !!o.v.isInterface;
        return bad();
      }
      case 'Thread': { if (name === 'getName') return 'main'; if (name === 'start' || name === 'run') { if (o.v) this.callOn(o.v, 'run', [], e, null); return; } if (name === 'join') return; return bad(); }
      case 'InputStreamReader': case 'InputStream': if (name === 'read') { if (this.inPos >= this.input.length) return -1; this.echo(this.inPos); return this.input.charCodeAt(this.inPos++); } if (name === 'close') return; return bad();
    }
    if (name === 'toString') return this.nativeToString(o);
    if (name === 'hashCode') return o.hash;
    if (name === 'equals') return o === a[0];
    return bad();
  }
}
