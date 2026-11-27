import React, { useState } from 'react';
import { useStepper, StepControls } from '../components/Stepper';
import { CodeView } from '../components/CodeBlock';
import { FileText, Cpu, Check, Zap, Terminal, MousePointerClick, Database, User, Eye, Gauge } from '../components/Icon';

function Caption({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-xl border border-line bg-surface px-3 py-2 mt-3 min-h-[3.5rem]" aria-live="polite">
      <div className="text-sm font-semibold text-fg">{title}</div><div className="text-sm text-muted">{text}</div>
    </div>
  );
}
const Shell = ({ children }: { children: React.ReactNode }) => <div data-stepper tabIndex={0} className="card p-3 sm:p-4 outline-none">{children}</div>;

// ---------- JVM pipeline ----------
const JVM_STEPS = [
  { at: 0, t: 'Write', d: 'You type the program into Main.java — plain text that humans can read.' },
  { at: 1, t: 'Compile with javac', d: 'javac checks syntax and types. If there is an error it stops here and prints "Main.java:5: error: …".' },
  { at: 2, t: 'Bytecode produced', d: 'Main.class now holds bytecode — instructions for the JVM, not for any particular CPU.' },
  { at: 3, t: 'Class loader', d: 'Running "java Main" starts the JVM; the class loader reads Main.class into the method area.' },
  { at: 4, t: 'Bytecode verifier', d: 'The verifier checks the bytecode is safe: no illegal casts, stack overflows or forged pointers.' },
  { at: 5, t: 'Interpreter executes', d: 'The interpreter runs bytecode instruction by instruction, calling main() first.' },
  { at: 6, t: 'JIT kicks in', d: 'Code that runs often (a hot loop) is compiled by the JIT into native machine code for speed.' },
  { at: 7, t: 'Output', d: 'The program prints its output. The same Main.class would run unchanged on Windows, Linux or macOS.' },
];
const STAGES: [string, string, any][] = [['Main.java', 'source', FileText], ['javac', 'compiler', Cpu], ['Main.class', 'bytecode', FileText], ['Class loader', 'JVM', Cpu], ['Verifier', 'JVM', Check], ['Interpreter', 'JVM', Cpu], ['JIT compiler', 'JVM', Zap], ['Output', 'console', Terminal]];
const BYTECODE = `0: getstatic  System.out
3: ldc        "Hello, Java!"
5: invokevirtual println
8: return`;
export function JvmPipeline() {
  const s = useStepper(JVM_STEPS.length, 1500);
  const st = JVM_STEPS[s.i];
  return (
    <Shell>
      <StepControls s={s} />
      <div className="mt-4 grid grid-cols-4 sm:grid-cols-8 gap-2">
        {STAGES.map(([t, sub, I], k) => {
          const done = k < st.at, cur = k === st.at;
          return (
            <div key={t} className={`rounded-xl border p-2 text-center transition-[color,background-color,border-color,opacity,transform] duration-300 ${cur ? 'border-accent bg-accent-soft scale-[1.04] pulse-ring' : done ? 'border-line bg-surface' : 'border-dashed border-line opacity-50'}`}>
              <I size={18} className={`mx-auto ${cur ? 'text-accent' : 'text-muted'}`} />
              <div className="text-[0.72rem] font-semibold text-fg mt-1 leading-tight">{t}</div>
              <div className="text-[10px] text-subtle">{sub}</div>
            </div>
          );
        })}
      </div>
      <div className="h-1.5 rounded-full bg-surface-2 mt-3 overflow-hidden"><div className="h-full bg-accent transition-[width] duration-500" style={{ width: `${((st.at + 1) / STAGES.length) * 100}%` }} /></div>
      <Caption title={st.t} text={st.d} />
      <div className="grid sm:grid-cols-2 gap-3 mt-3">
        <div className={`code-surface overflow-hidden transition-opacity ${st.at <= 1 ? '' : 'opacity-60'}`}><div className="px-3 py-1.5 text-xs text-muted border-b border-line">Main.java</div><div className="bg-code-bg"><CodeView lineNos={false} code={`public class Main {\n    public static void main(String[] a) {\n        System.out.println("Hello, Java!");\n    }\n}`} /></div></div>
        <div className={`code-surface overflow-hidden transition-opacity ${st.at >= 2 ? '' : 'opacity-30'}`}><div className="px-3 py-1.5 text-xs text-muted border-b border-line">Main.class (javap -c)</div><pre className="code-pre p-3 bg-code-bg text-[color:var(--code-muted)]">{st.at >= 2 ? BYTECODE : '…waiting for javac'}</pre>{st.at >= 7 && <div className="border-t border-line px-3 py-2 console-out text-good fade-up">Hello, Java!</div>}</div>
      </div>
    </Shell>
  );
}

// ---------- Delegation event model ----------
const EV_STEPS = [
  { t: 'Register the listener', d: 'okBtn.addActionListener(handler) — the button stores the handler in its listener list.', p: 0 },
  { t: 'User clicks the button', d: 'The click happens on the event source: the OK button.', p: 1 },
  { t: 'Source creates an event object', d: 'The button builds an ActionEvent describing what happened: source = okBtn, command = "OK".', p: 2 },
  { t: 'Event is delegated', d: 'The source does not handle the click itself — it delivers the event to every registered listener.', p: 3 },
  { t: 'Listener method runs', d: 'handler.actionPerformed(e) is called; it reads e.getActionCommand().', p: 4 },
  { t: 'UI updates', d: 'The handler changes the label: "OK pressed." The Cancel button has no listener, so its clicks would be ignored.', p: 5 },
];
const EV_CODE = `class Handler implements ActionListener {
    public void actionPerformed(ActionEvent e) {
        label.setText(e.getActionCommand() + " pressed.");
    }
}
okBtn.addActionListener(new Handler());`;
export function EventModel() {
  const s = useStepper(EV_STEPS.length, 1500);
  const [manual, setManual] = useState<string | null>(null);
  const p = EV_STEPS[s.i].p;
  const lineFor = [6, 0, 0, 0, 2, 3][p];
  return (
    <Shell>
      <StepControls s={s} />
      <div className="mt-4 grid lg:grid-cols-[1.2fr_1fr] gap-4">
        <div className="relative rounded-2xl border border-line bg-surface p-4 min-h-[220px]">
          <div className="grid grid-cols-3 gap-3 items-start text-center">
            <div>
              <div className="label mb-1">Source</div>
              <div className={`rounded-lg border px-3 py-2 text-sm font-medium bg-elevated transition-[color,background-color,border-color,opacity,transform] ${p === 1 ? 'border-accent scale-95 pulse-ring' : 'border-line'}`}>OK</div>
              <div className="rounded-lg border border-line px-3 py-2 text-sm font-medium bg-elevated mt-2 opacity-70">Cancel</div>
              <div className="text-[10px] text-subtle mt-1">listeners: {p >= 0 ? '[handler]' : '[]'}</div>
            </div>
            <div className="flex flex-col items-center justify-center h-full pt-5">
              <div className={`rounded-lg border px-2 py-1.5 text-[11px] font-mono transition-[color,background-color,border-color,opacity,transform] duration-500 ${p >= 2 ? 'opacity-100 border-[color:var(--warn)] bg-warn-soft' : 'opacity-0'}`} style={{ transform: `translateX(${p >= 3 ? 14 : p === 2 ? -14 : -24}px)` }}>ActionEvent<br />cmd="OK"</div>
            </div>
            <div>
              <div className="label mb-1">Listener</div>
              <div className={`rounded-lg border px-3 py-2 text-sm transition-[color,background-color,border-color,opacity,transform] ${p >= 4 ? 'border-[color:var(--good)] bg-good-soft' : 'border-line bg-elevated'}`}>handler<div className="text-[10px] text-muted">actionPerformed()</div></div>
            </div>
          </div>
          <div className="mt-6 rounded-lg border border-line bg-elevated px-3 py-2 text-sm text-center">Label: <b className={p >= 5 ? 'text-good' : 'text-fg'}>{p >= 5 ? 'OK pressed.' : 'Press a button.'}</b></div>
        </div>
        <div className="code-surface overflow-hidden self-start"><div className="bg-code-bg"><CodeView code={EV_CODE} active={lineFor || undefined} /></div></div>
      </div>
      <Caption title={EV_STEPS[s.i].t} text={EV_STEPS[s.i].d} />
      <div className="mt-4 rounded-xl border border-dashed border-line p-3">
        <div className="text-sm font-semibold text-fg mb-2 flex items-center gap-2"><MousePointerClick size={16} className="text-accent" />Try it: only OK has a registered listener</div>
        <div className="flex flex-wrap items-center gap-2">
          <button className="btn" onClick={() => setManual('ActionEvent(cmd="OK") → handler.actionPerformed() → "OK pressed."')}>OK</button>
          <button className="btn" onClick={() => setManual('ActionEvent(cmd="Cancel") created, but no listener is registered — nothing happens.')}>Cancel</button>
          <span className="text-sm text-muted min-w-0">{manual ?? 'Click a button.'}</span>
        </div>
      </div>
    </Shell>
  );
}

// ---------- JDBC flow ----------
const JDBC_CODE = `Class.forName("com.mysql.cj.jdbc.Driver");
Connection con = DriverManager.getConnection(url, user, pass);
PreparedStatement ps = con.prepareStatement(
        "SELECT name, mark FROM student WHERE mark > ?");
ps.setInt(1, 70);
ResultSet rs = ps.executeQuery();
while (rs.next())
    System.out.println(rs.getString("name") + " " + rs.getInt("mark"));
con.close();`;
const ROWS = [['Anu', 82], ['Binu', 65], ['Cinu', 91], ['Dinu', 74]] as const;
const JDBC_STEPS = [
  { l: 1, t: 'Load the driver', d: 'Class.forName loads the MySQL driver class, which registers itself with DriverManager.', st: 'driver' },
  { l: 2, t: 'Open a connection', d: 'DriverManager picks the driver that understands the jdbc:mysql:// URL and opens a session.', st: 'conn' },
  { l: 3, t: 'Prepare a statement', d: 'The SQL is sent once and pre-compiled; ? is a placeholder for a value.', st: 'stmt' },
  { l: 5, t: 'Bind the parameter', d: 'setInt(1, 70) fills the first ? safely — no string concatenation, no SQL injection.', st: 'bind' },
  { l: 6, t: 'Execute the query', d: 'executeQuery() runs the SELECT; the database returns matching rows as a ResultSet.', st: 'exec' },
  { l: 7, t: 'rs.next() → row 1', d: 'The cursor starts before the first row; next() moves it to Anu (82).', st: 'r0' },
  { l: 7, t: 'rs.next() → row 2', d: 'Cursor moves to Cinu (91).', st: 'r1' },
  { l: 7, t: 'rs.next() → row 3', d: 'Cursor moves to Dinu (74).', st: 'r2' },
  { l: 7, t: 'rs.next() returns false', d: 'No more rows: the while loop ends.', st: 'r3' },
  { l: 9, t: 'Close the connection', d: 'Always close the connection (and statement/result set) to free database resources.', st: 'close' },
];
export function JdbcFlow() {
  const s = useStepper(JDBC_STEPS.length, 1400);
  const st = JDBC_STEPS[s.i];
  const order = ['driver', 'conn', 'stmt', 'bind', 'exec', 'r0', 'r1', 'r2', 'r3', 'close'];
  const at = order.indexOf(st.st);
  const hit = ROWS.filter(r => r[1] > 70);
  const cursor = st.st.startsWith('r') ? +st.st[1] : -1;
  const printed = hit.slice(0, at >= 5 ? Math.min(3, at - 4) : 0);
  return (
    <Shell>
      <StepControls s={s} />
      <div className="mt-4 grid lg:grid-cols-[1.1fr_1fr] gap-4">
        <div className="code-surface overflow-hidden self-start"><div className="bg-code-bg"><CodeView code={JDBC_CODE} active={st.l} /></div></div>
        <div className="space-y-2">
          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            {[['Driver', at >= 0], ['Connection', at >= 1 && at < 9], ['Statement', at >= 2 && at < 9]].map(([t, on]: any) => <div key={t} className={`rounded-lg border py-2 transition-[color,background-color,border-color,opacity,transform] ${on ? 'border-accent bg-accent-soft text-accent font-semibold' : 'border-dashed border-line text-subtle'}`}>{t}{t === 'Connection' && at >= 9 ? ' (closed)' : ''}</div>)}
          </div>
          <div className="rounded-xl border border-line overflow-hidden">
            <div className="px-3 py-1.5 text-xs bg-surface border-b border-line flex items-center gap-1.5"><Database size={13} />student table {at >= 3 && <span className="ml-auto font-mono text-accent">mark &gt; 70</span>}</div>
            <table className="w-full text-sm">
              <tbody>{ROWS.map((r, k) => {
                const match = r[1] > 70; const idx = hit.findIndex(h => h[0] === r[0]);
                const isCur = cursor === idx && idx >= 0;
                return <tr key={r[0]} className={`transition-colors ${isCur ? 'bg-accent-soft' : ''} ${at >= 4 && !match ? 'opacity-35' : ''}`}><td className="px-3 py-1.5 w-6 text-accent">{isCur ? '▶' : ''}</td><td className="px-2 py-1.5">{r[0]}</td><td className="px-3 py-1.5 text-right font-mono">{r[1]}</td></tr>;
              })}</tbody>
            </table>
          </div>
          <pre className="console-out code-surface bg-code-bg px-3 py-2 min-h-[4.5rem] text-fg">{printed.map(r => `${r[0]} ${r[1]}`).join('\n') || <span className="text-subtle">(console)</span>}</pre>
        </div>
      </div>
      <Caption title={st.t} text={st.d} />
    </Shell>
  );
}

// ---------- MVC ----------
const MVC_STEPS = [
  { a: 'view', t: 'View shows the model', d: 'A counter screen shows "Count: 0", read from the model.' },
  { a: 'user', t: 'User clicks +1', d: 'The click is an input event received by the controller.' },
  { a: 'controller', t: 'Controller interprets input', d: 'The controller translates "+1 clicked" into model.increment().' },
  { a: 'model', t: 'Model changes state', d: 'count goes from 0 to 1. The model knows nothing about how it is displayed.' },
  { a: 'notify', t: 'Model notifies the view', d: 'Registered views are told the data changed.' },
  { a: 'view2', t: 'View re-renders', d: 'The view now shows "Count: 1". A second view (e.g. a progress bar) could show the same model differently.' },
];
export function MvcAnim() {
  const s = useStepper(MVC_STEPS.length, 1500);
  const a = MVC_STEPS[s.i].a; const count = s.i >= 3 ? 1 : 0; const shown = s.i >= 5 ? 1 : 0;
  const box = (k: string, title: string, sub: React.ReactNode, I: any) => {
    const on = a === k || (k === 'view' && a === 'view2') || (k === 'model' && a === 'notify');
    return <div className={`rounded-2xl border p-3 transition-[color,background-color,border-color,opacity,transform] ${on ? 'border-accent bg-accent-soft scale-[1.03]' : 'border-line bg-surface'}`}><div className="flex items-center gap-2 text-sm font-semibold text-fg"><I size={16} className="text-accent" />{title}</div><div className="text-sm text-muted mt-1">{sub}</div></div>;
  };
  return (
    <Shell>
      <StepControls s={s} />
      <div className="mt-4 grid sm:grid-cols-4 gap-3">
        {box('user', 'User', <button className={`btn btn-sm ${a === 'user' ? 'btn-primary' : ''}`} tabIndex={-1}>+1</button>, User)}
        {box('controller', 'Controller', 'onClick → model.increment()', Gauge)}
        {box('model', 'Model', <span className="font-mono">count = {count}</span>, Database)}
        {box('view', 'View', <span className="font-mono">Count: {shown}</span>, Eye)}
      </div>
      <Caption title={MVC_STEPS[s.i].t} text={MVC_STEPS[s.i].d} />
    </Shell>
  );
}

// ---------- Layout lab (interactive) ----------
export function LayoutLab() {
  const [lay, setLay] = useState<'flow' | 'border' | 'grid'>('flow');
  const [w, setW] = useState(100);
  const [cols, setCols] = useState(3);
  const btns = ['One', 'Two', 'Three', 'Four', 'Five'];
  const code = lay === 'flow' ? 'f.setLayout(new FlowLayout());\nfor (String s : names) f.add(new JButton(s));'
    : lay === 'border' ? 'f.setLayout(new BorderLayout());\nf.add(new JButton("North"), BorderLayout.NORTH);\nf.add(new JButton("South"), BorderLayout.SOUTH);\nf.add(new JButton("East"), BorderLayout.EAST);\nf.add(new JButton("West"), BorderLayout.WEST);\nf.add(new JButton("Center"), BorderLayout.CENTER);'
    : `f.setLayout(new GridLayout(${Math.ceil(5 / cols)}, ${cols}));\nfor (String s : names) f.add(new JButton(s));`;
  const B = ({ t, className = '' }: { t: string; className?: string }) => <div className={`rounded-md border border-line bg-elevated text-xs sm:text-sm text-fg px-3 py-1.5 text-center shadow-[var(--shadow)] ${className}`}>{t}</div>;
  return (
    <div className="card p-3 sm:p-4">
      <div className="flex flex-wrap items-center gap-2">
        {(['flow', 'border', 'grid'] as const).map(k => <button key={k} className={`tab ${lay === k ? 'tab-active' : ''}`} onClick={() => setLay(k)}>{k === 'flow' ? 'FlowLayout' : k === 'border' ? 'BorderLayout' : 'GridLayout'}</button>)}
        <label className="flex items-center gap-2 text-xs text-muted ml-auto">Window width<input type="range" min={45} max={100} value={w} onChange={e => setW(+e.target.value)} /></label>
        {lay === 'grid' && <label className="flex items-center gap-2 text-xs text-muted">Columns<input type="range" min={1} max={5} value={cols} onChange={e => setCols(+e.target.value)} /><span className="tabular-nums">{cols}</span></label>}
      </div>
      <div className="mt-4 flex justify-center">
        <div className="rounded-xl border border-line overflow-hidden transition-[color,background-color,border-color,opacity,transform] duration-300 bg-surface" style={{ width: `${w}%` }}>
          <div className="flex items-center gap-1.5 px-3 py-1.5 border-b border-line bg-surface-2 text-xs text-muted"><i className="w-2 h-2 rounded-full bg-[#f87171]" /><i className="w-2 h-2 rounded-full bg-[#fbbf24]" /><i className="w-2 h-2 rounded-full bg-[#34d399]" /><span className="ml-2">JFrame</span></div>
          <div className="p-3 min-h-[170px]">
            {lay === 'flow' && <div className="flex flex-wrap justify-center gap-2">{btns.map(b => <B key={b} t={b} />)}</div>}
            {lay === 'border' && (
              <div className="grid gap-1.5 h-[160px]" style={{ gridTemplate: '"n n n" auto "w c e" 1fr "s s s" auto / auto 1fr auto' }}>
                <B t="North" className="[grid-area:n]" /><B t="West" className="[grid-area:w] flex items-center" /><B t="Center" className="[grid-area:c] flex items-center justify-center bg-accent-soft" /><B t="East" className="[grid-area:e] flex items-center" /><B t="South" className="[grid-area:s]" />
              </div>
            )}
            {lay === 'grid' && <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0,1fr))` }}>{btns.map(b => <B key={b} t={b} className="py-3" />)}</div>}
          </div>
        </div>
      </div>
      <div className="grid sm:grid-cols-2 gap-3 mt-4">
        <div className="code-surface overflow-hidden"><div className="bg-code-bg"><CodeView code={code} lineNos={false} /></div></div>
        <div className="text-sm text-muted">
          {lay === 'flow' && 'FlowLayout places components left to right at their preferred size and wraps to a new row when the window is too narrow. Drag the width slider to see the wrap.'}
          {lay === 'border' && 'BorderLayout has five regions. North/South stretch horizontally, East/West vertically, and Center takes all remaining space. It is the default for a JFrame.'}
          {lay === 'grid' && 'GridLayout(rows, cols) makes every cell the same size and fills cells row by row. Change the number of columns to re-flow the buttons.'}
        </div>
      </div>
    </div>
  );
}

export const CUSTOM_ANIMS: Record<string, { title: string; desc: string; C: () => React.ReactElement }> = {
  'jvm-pipeline': { title: 'From source code to output', desc: 'Follow Main.java through javac, the class loader, the verifier, the interpreter and the JIT compiler.', C: JvmPipeline },
  'event-model': { title: 'Delegation event model', desc: 'See a click travel from the source, as an ActionEvent object, to the registered listener.', C: EventModel },
  'jdbc-flow': { title: 'JDBC query, step by step', desc: 'Driver → Connection → PreparedStatement → ResultSet cursor → close.', C: JdbcFlow },
  'mvc': { title: 'Model–View–Controller in action', desc: 'One click flows through the controller into the model and back out to the view.', C: MvcAnim },
  'layout-lab': { title: 'Layout manager lab', desc: 'Switch layout managers and resize the window to see how each arranges the same components.', C: LayoutLab },
};
