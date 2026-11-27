import React from 'react';
import MemoryView from './Memory';
import { ArrowRight, Check, X, Cpu, Box as BoxI, Layers, GitBranch, Eye, Database, User, MousePointerClick, ChevronDown } from './Icon';

// ---------- primitives ----------
const tone = (t?: string) => t === 'accent' ? 'border-accent bg-accent-soft' : t === 'violet' ? 'border-[color:var(--violet)] bg-violet-soft' : t === 'good' ? 'border-[color:var(--good)] bg-good-soft' : t === 'warn' ? 'border-[color:var(--warn)] bg-warn-soft' : 'border-line bg-surface';
function Node({ title, sub, t, className = '' }: { title: React.ReactNode; sub?: React.ReactNode; t?: string; className?: string }) {
  return <div className={`rounded-xl border px-3 py-2 text-center ${tone(t)} ${className}`}><div className="text-sm font-semibold text-fg">{title}</div>{sub && <div className="text-xs text-muted mt-0.5">{sub}</div>}</div>;
}
function Arrow({ label, down }: { label?: string; down?: boolean }) {
  return (
    <div className={`flex ${down ? 'flex-col' : 'flex-col sm:flex-row'} items-center justify-center gap-1 text-subtle shrink-0`}>
      {label && <span className="text-[11px] font-mono text-muted whitespace-nowrap order-1 sm:order-none">{label}</span>}
      <ArrowRight size={18} className={down ? 'rotate-90' : 'rotate-90 sm:rotate-0'} />
    </div>
  );
}
function Flow({ items }: { items: (React.ReactNode | { arrow: string | true })[] }) {
  return <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">{items.map((it, i) => it && typeof it === 'object' && 'arrow' in (it as any) ? <Arrow key={i} label={(it as any).arrow === true ? undefined : (it as any).arrow} /> : <div key={i} className="flex-1 min-w-0">{it as React.ReactNode}</div>)}</div>;
}

// UML class box
type UC = { name: string; stereo?: string; abstract?: boolean; fields?: string[]; methods?: string[] };
function UmlClass({ c }: { c: UC }) {
  return (
    <div className="rounded-lg border border-[color:var(--fg)]/40 bg-elevated text-[0.78rem] font-mono min-w-[150px] max-w-[240px] mx-auto shadow-[var(--shadow)]" style={{ borderColor: 'color-mix(in srgb, var(--fg) 35%, transparent)' }}>
      <div className="px-3 py-1.5 text-center border-b" style={{ borderColor: 'inherit', background: 'var(--accent-soft)' }}>
        {c.stereo && <div className="text-[10px] text-muted">«{c.stereo}»</div>}
        <div className={`font-semibold text-fg font-sans text-sm ${c.abstract ? 'italic' : ''}`}>{c.name}</div>
      </div>
      <div className="px-3 py-1.5 border-b min-h-[1.4rem]" style={{ borderColor: 'inherit' }}>{(c.fields || []).map(f => <div key={f} className="text-muted whitespace-nowrap">{f}</div>)}</div>
      <div className="px-3 py-1.5 min-h-[1.4rem]">{(c.methods || []).map(m => <div key={m} className={`text-fg whitespace-nowrap ${m.startsWith('~') ? 'italic' : ''}`}>{m.replace(/^~/, '')}</div>)}</div>
    </div>
  );
}
// parent row + children row connected by inheritance arrows (hollow triangle at parent)
function UmlTree({ parent, kids, dashed, note }: { parent: UC; kids: UC[]; dashed?: boolean; note?: string }) {
  const n = kids.length;
  return (
    <div className="overflow-x-auto scrollbar-thin">
      <div className="min-w-[320px]" style={{ minWidth: Math.max(320, n * 190) }}>
        <div className="flex justify-center"><UmlClass c={parent} /></div>
        <div className="relative h-12">
          <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 48" preserveAspectRatio="none" aria-hidden>
            {kids.map((_, i) => { const x = ((i + 0.5) / n) * 100; return <path key={i} d={`M${x},48 L${x},26 L50,26 L50,10`} fill="none" stroke="var(--muted)" strokeWidth="1.3" vectorEffect="non-scaling-stroke" strokeDasharray={dashed ? '5 4' : undefined} />; })}
          </svg>
          <div className="absolute left-1/2 -translate-x-1/2 top-0 w-0 h-0" style={{ borderLeft: '8px solid transparent', borderRight: '8px solid transparent', borderBottom: '11px solid var(--muted)' }} />
          <div className="absolute left-1/2 -translate-x-1/2 top-[3px] w-0 h-0" style={{ borderLeft: '5px solid transparent', borderRight: '5px solid transparent', borderBottom: '7px solid var(--bg)' }} />
          {note && <div className="absolute left-1/2 ml-3 top-3 text-[11px] text-muted font-mono">{note}</div>}
        </div>
        <div className="grid gap-3" style={{ gridTemplateColumns: `repeat(${n}, minmax(0,1fr))` }}>{kids.map(k => <UmlClass key={k.name} c={k} />)}</div>
      </div>
    </div>
  );
}
// indented hierarchy tree
type TN = { l: string; s?: string; t?: string; c?: TN[] };
function Tree({ root }: { root: TN }) {
  const rec = (n: TN, depth: number, last: boolean): React.ReactNode => (
    <li key={n.l} className="relative">
      <div className={`inline-flex items-center gap-2 my-1 rounded-lg border px-2.5 py-1 text-[0.82rem] ${tone(n.t)}`}><span className="font-mono font-medium text-fg">{n.l}</span>{n.s && <span className="text-xs text-muted">{n.s}</span>}</div>
      {n.c && <ul className="ml-4 pl-4 border-l border-line">{n.c.map((k, i) => rec(k, depth + 1, i === n.c!.length - 1))}</ul>}
    </li>
  );
  return <ul className="overflow-x-auto scrollbar-thin">{rec(root, 0, true)}</ul>;
}

// ---------- individual diagrams ----------
const D: Record<string, () => React.ReactElement> = {
  'compile-flow': () => (
    <div className="space-y-3">
      <Flow items={[<Node title="Main.java" sub="source code (you write)" />, { arrow: 'javac' }, <Node title="Main.class" sub="bytecode" t="accent" />, { arrow: 'java' }, <Node title="JVM" sub="load · verify · execute" t="violet" />, { arrow: true }, <Node title="Output" sub="on any OS" t="good" />]} />
      <div className="grid grid-cols-3 gap-2 text-center text-xs text-muted">{['JVM for Windows', 'JVM for Linux', 'JVM for macOS'].map(x => <div key={x} className="rounded-lg border border-dashed border-line py-1.5">{x}</div>)}</div>
      <p className="text-xs text-muted text-center">The same Main.class runs on every platform — only the JVM differs.</p>
    </div>
  ),
  'jdk-jre-jvm': () => (
    <div className="rounded-2xl border-2 border-accent p-3 bg-accent-soft">
      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2"><span className="font-semibold text-accent">JDK — Java Development Kit</span><span className="text-xs text-muted">javac · java · javadoc · jar · jdb</span></div>
      <div className="rounded-xl border-2 p-3 bg-elevated" style={{ borderColor: 'var(--violet)' }}>
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2"><span className="font-semibold text-violet">JRE — Java Runtime Environment</span><span className="text-xs text-muted">class libraries: java.lang, java.util, java.io …</span></div>
        <div className="rounded-lg border-2 p-3 bg-good-soft" style={{ borderColor: 'var(--good)' }}>
          <div className="font-semibold text-good">JVM — Java Virtual Machine</div>
          <div className="text-xs text-muted mt-1">class loader · memory areas · execution engine (interpreter + JIT + garbage collector)</div>
        </div>
      </div>
    </div>
  ),
  'jvm-arch': () => (
    <div className="space-y-2">
      <Node title="Class Loader Subsystem" sub="Loading → Linking (verify, prepare, resolve) → Initialization" t="accent" />
      <div className="flex justify-center text-subtle"><ChevronDown size={18} /></div>
      <div className="rounded-xl border border-line p-3 bg-surface">
        <div className="text-sm font-semibold text-fg mb-2 text-center">Runtime Data Areas</div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {[['Method area', 'class code, static vars'], ['Heap', 'objects & arrays'], ['Stack', 'frames: locals, calls'], ['PC registers', 'current instruction'], ['Native method stack', 'native calls']].map(([a, b]) => <Node key={a} title={a} sub={b} />)}
        </div>
      </div>
      <div className="flex justify-center text-subtle"><ChevronDown size={18} /></div>
      <div className="grid sm:grid-cols-[2fr_1fr_1fr] gap-2">
        <div className="rounded-xl border p-3 bg-violet-soft" style={{ borderColor: 'var(--violet)' }}>
          <div className="text-sm font-semibold text-violet text-center mb-2">Execution Engine</div>
          <div className="grid grid-cols-3 gap-2">{['Interpreter', 'JIT compiler', 'Garbage collector'].map(x => <div key={x} className="rounded-lg bg-elevated border border-line text-xs text-center py-2 text-fg">{x}</div>)}</div>
        </div>
        <Node title="Java Native Interface" sub="JNI" className="flex flex-col justify-center" />
        <Node title="Native Method Libraries" sub="C / C++" className="flex flex-col justify-center" />
      </div>
    </div>
  ),
  'string-pool': () => (
    <div className="grid sm:grid-cols-[1fr_1.4fr] gap-4 items-start">
      <div className="rounded-xl border border-line bg-surface p-3">
        <div className="label mb-2">Stack</div>
        {[['s1', 'pool'], ['s2', 'pool'], ['s3', 'heap']].map(([n, w]) => <div key={n} className="flex items-center justify-between font-mono text-sm py-1"><span className="text-muted">{n}</span><span className="flex items-center gap-1 text-accent text-xs"><ArrowRight size={14} />{w === 'pool' ? 'pooled "Java"' : 'new "Java"'}</span></div>)}
      </div>
      <div className="rounded-xl border border-line p-3">
        <div className="label mb-2">Heap</div>
        <div className="rounded-lg border-2 border-dashed p-3 mb-3" style={{ borderColor: 'var(--good)' }}>
          <div className="text-xs font-semibold text-good mb-1">String constant pool</div>
          <div className="inline-block rounded-md border border-line bg-elevated px-3 py-1 font-mono text-sm">"Java" ← s1, s2</div>
        </div>
        <div className="inline-block rounded-md border border-line bg-elevated px-3 py-1 font-mono text-sm">"Java" ← s3 (new String)</div>
      </div>
      <div className="sm:col-span-2 text-xs text-muted">s1 == s2 is true (same object); s1 == s3 is false; s1.equals(s3) is true.</div>
    </div>
  ),
  'uml-box': () => <div className="flex justify-center"><UmlClass c={{ name: 'Box', fields: ['- width : double', '- height : double', '- depth : double'], methods: ['+ Box(w, h, d)', '+ volume() : double'] }} /></div>,
  'memory': () => (
    <MemoryView frames={[{ name: 'Main.main', line: 0, vars: [{ n: 'b1', v: { p: 'null', n: 1 } }, { n: 'b2', v: { r: 1 } }] }]} heap={{ 1: { t: 'obj', cls: 'Box', fields: [{ n: 'width', v: { p: '99.0' } }] } }} compact />
  ),
  'access-matrix': () => {
    const rows: [string, boolean[]][] = [['Same class', [true, true, true, true]], ['Same package, subclass', [false, true, true, true]], ['Same package, non-subclass', [false, true, true, true]], ['Different package, subclass', [false, false, true, true]], ['Different package, non-subclass', [false, false, false, true]]];
    return (
      <div className="card overflow-x-auto scrollbar-thin">
        <table className="tbl min-w-[480px]">
          <thead><tr><th>Accessible from</th>{['private', 'default', 'protected', 'public'].map(h => <th key={h} className="text-center font-mono">{h}</th>)}</tr></thead>
          <tbody>{rows.map(([r, v]) => <tr key={r}><td>{r}</td>{v.map((ok, i) => <td key={i} className="text-center">{ok ? <Check size={16} className="inline text-good" aria-label="yes" /> : <X size={16} className="inline text-bad" aria-label="no" />}</td>)}</tr>)}</tbody>
        </table>
      </div>
    );
  },
  'oop-pillars': () => (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {[[Eye, 'Abstraction', 'Show what, hide how'], [BoxI, 'Encapsulation', 'Data + methods in one capsule'], [GitBranch, 'Inheritance', 'Reuse through "is-a"'], [Layers, 'Polymorphism', 'One interface, many forms']].map(([I, t, s]: any) => (
        <div key={t} className="card p-3"><div className="w-9 h-9 rounded-xl bg-accent-soft text-accent flex items-center justify-center mb-2"><I size={18} /></div><div className="font-semibold text-sm text-fg">{t}</div><div className="text-xs text-muted">{s}</div></div>
      ))}
    </div>
  ),
  'static-shared': () => (
    <div className="space-y-3">
      <div className="mx-auto max-w-xs rounded-xl border-2 border-dashed p-3 text-center" style={{ borderColor: 'var(--violet)' }}>
        <div className="text-xs font-semibold text-violet">class Student (method area)</div>
        <div className="font-mono text-sm mt-1">static count = <b>3</b></div>
      </div>
      <div className="grid grid-cols-3 gap-2">{[1, 2, 3].map(i => <div key={i} className="rounded-xl border border-line bg-surface p-2 text-center"><div className="text-xs text-muted">object s{i}</div><div className="font-mono text-sm">rollNo = {i}</div></div>)}</div>
      <p className="text-xs text-muted text-center">All three objects read and update the same count; each has its own rollNo.</p>
    </div>
  ),
  'uml-boxweight': () => <UmlTree parent={{ name: 'Box', fields: ['width, height, depth : double'], methods: ['Box(w, h, d)', 'volume() : double'] }} kids={[{ name: 'BoxWeight', fields: ['weight : double'], methods: ['BoxWeight(w, h, d, m)'] }]} note="extends" />,
  'inheritance-types': () => {
    const col = (title: string, body: React.ReactNode, ok = true) => (
      <div className="card p-3 flex flex-col items-center gap-1"><div className={`text-xs font-semibold mb-1 ${ok ? 'text-fg' : 'text-bad'}`}>{title}</div>{body}</div>
    );
    const n = (x: string, t?: string) => <span className={`inline-flex items-center justify-center w-9 h-9 rounded-full border font-mono text-sm ${tone(t)}`}>{x}</span>;
    const up = <ChevronDown size={16} className="rotate-180 text-subtle" />;
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {col('Single', <>{n('A', 'accent')}{up}{n('B')}</>)}
        {col('Multilevel', <>{n('A', 'accent')}{up}{n('B')}{up}{n('C')}</>)}
        {col('Hierarchical', <>{n('A', 'accent')}<div className="flex gap-6">{up}{up}</div><div className="flex gap-3">{n('B')}{n('C')}</div></>)}
        {col('Multiple (interfaces only)', <><div className="flex gap-3">{n('I1', 'violet')}{n('I2', 'violet')}</div><div className="flex gap-6">{up}{up}</div>{n('C')}</>, false)}
      </div>
    );
  },
  'uml-figure': () => <UmlTree parent={{ name: 'Figure', abstract: true, stereo: 'abstract', fields: ['dim1, dim2 : double'], methods: ['Figure(a, b)', '~area() : double'] }} kids={[{ name: 'Rectangle', methods: ['area() : double'] }, { name: 'Triangle', methods: ['area() : double'] }]} />,
  'package-tree': () => <Tree root={{ l: 'java', s: 'built-in', t: 'accent', c: [{ l: 'lang', s: 'String, Math, System — auto-imported' }, { l: 'util', s: 'Scanner, Vector, ArrayList' }, { l: 'io', s: 'File, streams' }, { l: 'awt', c: [{ l: 'event', s: 'ActionEvent, listeners' }] }, { l: 'sql', s: 'Connection, ResultSet' }] }} />,
  'exception-hierarchy': () => <Tree root={{ l: 'Throwable', t: 'accent', c: [
    { l: 'Exception', s: 'recoverable', t: 'warn', c: [
      { l: 'IOException', s: 'checked', c: [{ l: 'FileNotFoundException', s: 'checked' }] }, { l: 'SQLException', s: 'checked' }, { l: 'ClassNotFoundException', s: 'checked' }, { l: 'InterruptedException', s: 'checked' },
      { l: 'RuntimeException', s: 'unchecked', t: 'violet', c: [{ l: 'ArithmeticException' }, { l: 'NullPointerException' }, { l: 'ClassCastException' }, { l: 'IllegalArgumentException', c: [{ l: 'NumberFormatException' }] }, { l: 'IndexOutOfBoundsException', c: [{ l: 'ArrayIndexOutOfBoundsException' }, { l: 'StringIndexOutOfBoundsException' }] }] },
    ] },
    { l: 'Error', s: 'serious — not caught', t: 'warn', c: [{ l: 'StackOverflowError' }, { l: 'OutOfMemoryError' }] },
  ] }} />,
  'try-flow': () => {
    const box = (t: string, c?: string) => <div className={`rounded-xl border px-3 py-2 text-sm text-center ${tone(c)}`}>{t}</div>;
    return (
      <div className="max-w-xl mx-auto space-y-2">
        {box('Execute the try block', 'accent')}
        <div className="flex justify-center text-subtle"><ChevronDown size={18} /></div>
        <div className="mx-auto w-fit rotate-0 rounded-xl border-2 border-dashed px-4 py-2 text-sm font-medium" style={{ borderColor: 'var(--warn)' }}>Exception thrown?</div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2"><div className="text-xs text-center font-semibold text-good">No</div>{box('Skip all catch blocks')}</div>
          <div className="space-y-2"><div className="text-xs text-center font-semibold text-bad">Yes</div>{box('Find first catch whose type matches', 'warn')}<div className="text-[11px] text-muted text-center">none matches → exception propagates after finally</div>{box('Run that catch block')}</div>
        </div>
        <div className="flex justify-center text-subtle"><ChevronDown size={18} /></div>
        {box('finally block runs (always)', 'violet')}
        <div className="flex justify-center text-subtle"><ChevronDown size={18} /></div>
        {box('Statement after try-catch-finally', 'good')}
      </div>
    );
  },
  'uml-singleton': () => <div className="flex justify-center"><UmlClass c={{ name: 'Singleton', fields: ['- instance : Singleton  (static)'], methods: ['- Singleton()', '+ getInstance() : Singleton  (static)'] }} /></div>,
  'uml-adapter': () => (
    <div className="space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
        <UmlClass c={{ name: 'AudioPlayer', stereo: 'client', methods: ['play(type, file)'] }} />
        <UmlTree parent={{ name: 'MediaPlayer', stereo: 'interface (target)', methods: ['play(type, file)'] }} kids={[{ name: 'MediaAdapter', stereo: 'adapter', methods: ['play(type, file)'] }]} dashed note="implements" />
        <UmlClass c={{ name: 'AdvancedMediaPlayer', stereo: 'adaptee', methods: ['playVlc(file)', 'playMp4(file)'] }} />
      </div>
      <p className="text-xs text-muted text-center">AudioPlayer talks to MediaPlayer; MediaAdapter forwards vlc/mp4 requests to AdvancedMediaPlayer.</p>
    </div>
  ),
  'awt-hierarchy': () => <Tree root={{ l: 'Component', s: 'abstract', t: 'accent', c: [{ l: 'Button, Label, TextField, Checkbox, List …', s: 'controls' }, { l: 'Container', t: 'violet', c: [{ l: 'Panel', c: [{ l: 'Applet' }] }, { l: 'Window', c: [{ l: 'Frame' }, { l: 'Dialog' }] }] }] }} />,
  'swing-hierarchy': () => <Tree root={{ l: 'java.awt.Component', t: 'accent', c: [{ l: 'java.awt.Container', c: [
    { l: 'javax.swing.JComponent', s: 'lightweight', t: 'violet', c: [{ l: 'JLabel' }, { l: 'AbstractButton', c: [{ l: 'JButton' }, { l: 'JToggleButton', c: [{ l: 'JCheckBox' }, { l: 'JRadioButton' }] }] }, { l: 'JTextComponent', c: [{ l: 'JTextField' }, { l: 'JTextArea' }] }, { l: 'JPanel, JList, JComboBox, JTable …' }] },
    { l: 'java.awt.Window', s: 'heavyweight top-level', c: [{ l: 'java.awt.Frame', c: [{ l: 'JFrame' }] }, { l: 'java.awt.Dialog', c: [{ l: 'JDialog' }] }] },
  ] }] }} />,
  'mvc': () => (
    <svg viewBox="0 0 440 290" className="w-full max-w-lg mx-auto block" role="img" aria-label="Model View Controller diagram">
      <defs><marker id="mvc-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="var(--accent)" /></marker></defs>
      {[[170, 16, 'Model', 'data & state', 'var(--accent-soft)', 'var(--accent)'], [24, 160, 'View', 'what the user sees', 'var(--violet-soft)', 'var(--violet)'], [316, 160, 'Controller', 'handles input', 'var(--good-soft)', 'var(--good)']].map(([x, y, t, s, f, st]: any) => (
        <g key={t}><rect x={x} y={y} width="100" height="58" rx="12" fill={f} stroke={st} strokeWidth="1.5" /><text x={x + 50} y={y + 26} textAnchor="middle" fontSize="15" fontWeight="600" fill="var(--fg)">{t}</text><text x={x + 50} y={y + 44} textAnchor="middle" fontSize="11" fill="var(--muted)">{s}</text></g>
      ))}
      <path d="M345,160 L262,76" stroke="var(--accent)" strokeWidth="1.6" fill="none" markerEnd="url(#mvc-a)" /><text x="322" y="108" fontSize="11" fill="var(--muted)">updates</text>
      <path d="M178,76 L96,158" stroke="var(--accent)" strokeWidth="1.6" fill="none" markerEnd="url(#mvc-a)" /><text x="70" y="108" fontSize="11" fill="var(--muted)">notifies / refreshes</text>
      <path d="M124,189 L314,189" stroke="var(--accent)" strokeWidth="1.6" fill="none" markerEnd="url(#mvc-a)" className="dash-flow" /><text x="219" y="182" textAnchor="middle" fontSize="11" fill="var(--muted)">user action</text>
      <rect x="196" y="246" width="48" height="24" rx="12" fill="var(--surface)" stroke="var(--line)" /><text x="220" y="262" textAnchor="middle" fontSize="11" fill="var(--fg)">User</text>
      <path d="M206,252 L90,222" stroke="var(--line)" strokeWidth="1.2" fill="none" /><path d="M234,252 L350,222" stroke="var(--line)" strokeWidth="1.2" fill="none" />
      <text x="140" y="250" fontSize="11" fill="var(--muted)">sees</text><text x="282" y="250" fontSize="11" fill="var(--muted)">clicks</text>
    </svg>
  ),
  'delegation': () => (
    <div className="space-y-3">
      <Flow items={[<Node title={<span className="inline-flex items-center gap-1.5"><MousePointerClick size={15} />Event source</span>} sub="JButton" t="accent" />, { arrow: 'creates' }, <Node title="Event object" sub="ActionEvent (source, command)" t="warn" />, { arrow: 'delivers to' }, <Node title="Listener" sub="implements ActionListener → actionPerformed()" t="good" />]} />
      <div className="rounded-xl border border-dashed border-line px-3 py-2 text-xs text-muted text-center">Registration first: <code className="font-mono text-fg">button.addActionListener(listener)</code> — only registered listeners are notified.</div>
    </div>
  ),
  'event-hierarchy': () => <Tree root={{ l: 'java.util.EventObject', t: 'accent', c: [{ l: 'java.awt.AWTEvent', c: [{ l: 'ActionEvent' }, { l: 'AdjustmentEvent' }, { l: 'ItemEvent' }, { l: 'TextEvent' }, { l: 'ComponentEvent', c: [{ l: 'ContainerEvent' }, { l: 'FocusEvent' }, { l: 'WindowEvent' }, { l: 'InputEvent', c: [{ l: 'KeyEvent' }, { l: 'MouseEvent' }] }] }] }] }} />,
  'jdbc-arch': () => (
    <div className="max-w-xl mx-auto space-y-2">
      <Node title="Java application" sub="your code: java.sql.*" t="accent" />
      <div className="flex justify-center text-subtle"><ChevronDown size={18} /></div>
      <Node title="JDBC API" sub="Connection · Statement · PreparedStatement · ResultSet" />
      <div className="flex justify-center text-subtle"><ChevronDown size={18} /></div>
      <Node title="DriverManager" sub="chooses the driver from the URL" t="violet" />
      <div className="flex justify-center text-subtle"><ChevronDown size={18} /></div>
      <div className="grid grid-cols-3 gap-2">{['MySQL driver', 'Oracle driver', 'PostgreSQL driver'].map(x => <Node key={x} title={x} />)}</div>
      <div className="flex justify-center text-subtle"><ChevronDown size={18} /></div>
      <div className="grid grid-cols-3 gap-2">{['MySQL', 'Oracle', 'PostgreSQL'].map(x => <Node key={x} title={<span className="inline-flex items-center gap-1"><Database size={14} />{x}</span>} t="good" />)}</div>
    </div>
  ),
};

export default function Diagram({ id, caption }: { id: string; caption?: string }) {
  const f = D[id];
  if (!f) return null;
  return (
    <figure className="my-5 card p-4 sm:p-5">
      {f()}
      {caption && <figcaption className="text-xs text-muted text-center mt-3">{caption}</figcaption>}
    </figure>
  );
}
export const DIAGRAM_IDS = Object.keys(D);
