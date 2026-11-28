import type { Topic } from './types';

export const M4: Topic[] = [
  {
    id: 'solid', module: 4, title: 'SOLID Principles',
    summary: 'Five object-oriented design principles that keep classes small, extensible and loosely coupled.',
    subtopics: ['Single Responsibility', 'Open/Closed', 'Liskov Substitution', 'Interface Segregation', 'Dependency Inversion'],
    takeaways: [
      'S — a class should have only one reason to change.',
      'O — classes should be open for extension but closed for modification.',
      'L — objects of a subclass must be usable wherever the superclass is expected.',
      'I — many small, specific interfaces are better than one large general interface.',
      'D — depend on abstractions (interfaces), not on concrete classes.',
    ],
    anims: [],
    sections: [
      {
        id: 'overview', title: 'SOLID at a glance',
        blocks: [
          { t: 'table', head: ['Letter', 'Principle', 'In one line'], rows: [
            ['S', 'Single Responsibility Principle', 'One class, one job'], ['O', 'Open/Closed Principle', 'Add behaviour by adding code, not editing old code'], ['L', 'Liskov Substitution Principle', 'A subclass must honour its superclass\'s contract'], ['I', 'Interface Segregation Principle', 'Clients should not depend on methods they do not use'], ['D', 'Dependency Inversion Principle', 'High-level modules depend on abstractions'],
          ] },
        ],
      },
      {
        id: 'srp', title: 'S — Single Responsibility Principle',
        blocks: [
          { t: 'p', text: 'A class that calculates salary, prints payslips **and** saves to the database has three reasons to change. Splitting it gives each class one responsibility.' },
          { t: 'code', title: 'Separate classes for separate jobs', code: `class Employee {
    String name;
    double basic;
    Employee(String n, double b) { name = n; basic = b; }
}

class SalaryCalculator {                 // job 1: calculation
    double netSalary(Employee e) { return e.basic * 1.4 - e.basic * 0.12; }
}

class PayslipPrinter {                   // job 2: presentation
    void print(Employee e, double net) {
        System.out.println("Payslip for " + e.name + ": Rs." + net);
    }
}

public class Main {
    public static void main(String[] args) {
        Employee e = new Employee("Ravi", 30000);
        double net = new SalaryCalculator().netSalary(e);
        new PayslipPrinter().print(e, net);
    }
}` },
        ],
      },
      {
        id: 'ocp', title: 'O — Open/Closed Principle',
        blocks: [
          { t: 'p', text: 'Instead of an `if-else` chain that must be edited for every new shape, each shape implements a common interface. Adding a new shape means adding a class — existing code stays untouched.' },
          { t: 'code', title: 'Extend without modifying', code: `interface Shape {
    double area();
}
class Circle implements Shape {
    double r; Circle(double r) { this.r = r; }
    public double area() { return Math.PI * r * r; }
}
class Rect implements Shape {
    double l, b; Rect(double l, double b) { this.l = l; this.b = b; }
    public double area() { return l * b; }
}
class AreaCalculator {                    // never needs to change
    double total(Shape[] shapes) {
        double sum = 0;
        for (Shape s : shapes) sum += s.area();
        return sum;
    }
}

public class Main {
    public static void main(String[] args) {
        Shape[] shapes = { new Circle(1), new Rect(2, 3) };
        System.out.printf("Total area = %.2f%n", new AreaCalculator().total(shapes));
    }
}` },
        ],
      },
      {
        id: 'lsp', title: 'L — Liskov Substitution Principle',
        blocks: [
          { t: 'p', text: 'If `Bird` has a `fly()` method and `Penguin extends Bird`, a penguin breaks every caller that expects birds to fly. Model the hierarchy so that every subclass can truly stand in for its parent.' },
          { t: 'code', title: 'A substitutable hierarchy', code: `abstract class Bird {
    abstract void move();
}
class FlyingBird extends Bird {
    void move() { System.out.println(getClass().getSimpleName() + " flies"); }
}
class Sparrow extends FlyingBird { }
class Penguin extends Bird {
    void move() { System.out.println("Penguin swims"); }
}

public class Main {
    static void travel(Bird b) { b.move(); }      // works for every Bird
    public static void main(String[] args) {
        travel(new Sparrow());
        travel(new Penguin());
    }
}` },
        ],
      },
      {
        id: 'isp', title: 'I — Interface Segregation Principle',
        blocks: [
          { t: 'code', title: 'Small, focused interfaces', code: `interface Printer { void print(String doc); }
interface Scanner2 { void scan(String doc); }
interface Fax { void fax(String doc); }

class BasicPrinter implements Printer {            // needs only printing
    public void print(String d) { System.out.println("Printing " + d); }
}
class OfficeMachine implements Printer, Scanner2, Fax {
    public void print(String d) { System.out.println("Office printing " + d); }
    public void scan(String d) { System.out.println("Scanning " + d); }
    public void fax(String d) { System.out.println("Faxing " + d); }
}

public class Main {
    public static void main(String[] args) {
        new BasicPrinter().print("notes.pdf");
        OfficeMachine m = new OfficeMachine();
        m.scan("form.pdf");
        m.fax("form.pdf");
    }
}` },
        ],
      },
      {
        id: 'dip', title: 'D — Dependency Inversion Principle',
        blocks: [
          { t: 'code', title: 'Depend on an interface', code: `interface MessageService {
    void send(String to, String msg);
}
class EmailService implements MessageService {
    public void send(String to, String msg) { System.out.println("Email to " + to + ": " + msg); }
}
class SmsService implements MessageService {
    public void send(String to, String msg) { System.out.println("SMS to " + to + ": " + msg); }
}
class Notifier {                         // high-level module
    private MessageService service;      // depends on the abstraction
    Notifier(MessageService s) { service = s; }
    void alert(String user) { service.send(user, "Your result is published"); }
}

public class Main {
    public static void main(String[] args) {
        new Notifier(new EmailService()).alert("anu@cet.ac.in");
        new Notifier(new SmsService()).alert("9876543210");
    }
}` },
        ],
      },
    ],
  },
  {
    id: 'swing', module: 4, title: 'Swing Fundamentals',
    summary: 'AWT overview, Swing vs AWT, Swing\'s key features and MVC design, components and containers, layout managers, and JFrame, JLabel, buttons and JTextField.',
    subtopics: ['Overview of AWT', 'Swing vs AWT', 'Swing key features', 'MVC', 'Components and containers', 'Swing packages', 'Layout managers', 'JFrame, JLabel, buttons, JTextField'],
    takeaways: [
      'AWT components are heavyweight and platform-dependent (they use native "peers").',
      'Swing components are lightweight, written in pure Java and support a pluggable look and feel.',
      'Swing follows a modified MVC design: Model (data), View (display), Controller (input).',
      'Components are UI elements; containers (JFrame, JPanel) hold components.',
      'Layout managers (FlowLayout, BorderLayout, GridLayout …) position components automatically.',
      'A Swing program: create a JFrame, set size/layout/close operation, add components, setVisible(true).',
    ],
    anims: ['layout-lab', 'mvc'],
    sections: [
      {
        id: 'awt', title: 'Overview of AWT',
        blocks: [
          { t: 'p', text: 'The **Abstract Window Toolkit (AWT)**, in package `java.awt`, was Java\'s first GUI framework. Its components call the operating system\'s native GUI routines (*peers*), so a button looks like a Windows button on Windows and a Mac button on macOS — AWT is **platform-dependent** and **heavyweight**.' },
          { t: 'diagram', id: 'awt-hierarchy', caption: 'AWT class hierarchy' },
          { t: 'list', items: ['**Component** — abstract superclass of every visual element.', '**Container** — a component that can hold other components.', '**Panel** — a container without a title bar or border (e.g. applet area).', '**Window** — a top-level window with no title bar or menu.', '**Frame** — a window with title bar, menu bar, border and resize corners.', '**Dialog** — a pop-up window that takes input from the user.'] },
        ],
      },
      {
        id: 'vs', title: 'Swing vs AWT',
        blocks: [
          { t: 'table', head: ['No.', 'Java AWT', 'Java Swing'], rows: [
            ['1', 'Components are platform-dependent', 'Components are platform-independent'], ['2', 'Heavyweight (use native peers)', 'Lightweight (pure Java)'], ['3', 'No pluggable look and feel', 'Supports pluggable look and feel'], ['4', 'Fewer components', 'Richer set: tables, trees, tabbed panes, sliders, colour choosers …'], ['5', 'Does not follow MVC', 'Follows (modified) MVC'], ['6', 'Package java.awt', 'Package javax.swing'],
          ] },
          { t: 'callout', kind: 'exam', text: 'This comparison is asked in almost every series test and university paper — learn five clear points.' },
        ],
      },
      {
        id: 'features', title: 'Swing key features and MVC',
        blocks: [
          { t: 'list', items: ['**Lightweight components** — drawn by Java itself, so they look the same everywhere.', '**Pluggable look and feel** — the appearance can be changed at run time (Metal, Nimbus, Windows …).', '**Rich controls** — JTable, JTree, JTabbedPane, JSlider, JColorChooser and more.', '**MVC architecture** — data, display and input handling are separated.', '**Customisable** — buttons can show both text and icons, borders can be changed, tooltips added.', '**Built on AWT** — Swing reuses AWT\'s event model and many classes.'] },
          { t: 'diagram', id: 'mvc', caption: 'Model–View–Controller' },
          { t: 'table', head: ['Part', 'Responsibility', 'Example: a JButton'], rows: [
            ['Model', 'Holds the state/data', 'ButtonModel: pressed? selected?'], ['View', 'Shows the model on screen', 'How the button is drawn'], ['Controller', 'Reacts to user input and updates the model', 'Mouse click → model becomes "pressed"'],
          ] },
          { t: 'p', text: 'Swing combines the View and Controller into one **UI delegate**, so its design is called a *separable model architecture* (modified MVC). Advantages of MVC: separation of concerns, easier maintenance, several views of the same data, and independent testing.' },
        ],
      },
      {
        id: 'components', title: 'Components, containers and Swing packages',
        blocks: [
          { t: 'diagram', id: 'swing-hierarchy', caption: 'Swing class hierarchy' },
          { t: 'table', head: ['Component', 'Container'], rows: [
            ['An individual UI element', 'A component that holds other components'], ['JLabel, JButton, JTextField, JCheckBox, JRadioButton, JList, JComboBox', 'JFrame, JDialog, JApplet (top-level); JPanel, JScrollPane (lightweight)'], ['Derived from JComponent', 'Top-level containers derive from AWT Window/Frame'], ['Added to a container with `add()`', 'Uses a layout manager to arrange its children'],
          ] },
          { t: 'p', text: 'Main packages: `javax.swing` (core components), `javax.swing.event` (Swing-specific events), `javax.swing.border`, `javax.swing.table`, `javax.swing.tree`, `javax.swing.plaf` (look and feel). Most programs also import `java.awt.*` (layouts, colours) and `java.awt.event.*` (event classes).' },
        ],
      },
      {
        id: 'layouts', title: 'Swing layout managers',
        blocks: [
          { t: 'table', head: ['Layout manager', 'How it arranges components', 'Default for'], rows: [
            ['FlowLayout', 'Left to right in a row, wrapping to the next line (centred by default)', 'JPanel'], ['BorderLayout', 'Five regions: NORTH, SOUTH, EAST, WEST, CENTER', 'JFrame content pane'], ['GridLayout', 'A grid of equal-size cells: new GridLayout(rows, cols)', '—'], ['CardLayout', 'Stack of "cards", only one visible at a time', '—'], ['GridBagLayout', 'Flexible grid; components can span cells (GridBagConstraints)', '—'], ['BoxLayout', 'Single row or column', '—'], ['SpringLayout', 'Positions by constraints (springs) between edges', '—'],
          ] },
          { t: 'callout', kind: 'idea', title: 'Try it', text: 'Open the **Animate** tab for an interactive layout lab: switch between FlowLayout, BorderLayout and GridLayout and resize the window to see how each manager re-arranges the same buttons.' },
          { t: 'syntax', code: `JFrame f = new JFrame("Layouts");
f.setLayout(new FlowLayout());                 // or FlowLayout.LEFT
f.setLayout(new BorderLayout());
f.add(new JButton("North"), BorderLayout.NORTH);
f.setLayout(new GridLayout(2, 3));             // 2 rows, 3 columns
f.setLayout(null);                             // absolute positioning with setBounds()` },
        ],
      },
      {
        id: 'exploring', title: 'Exploring Swing: JFrame, JLabel, buttons, JTextField',
        blocks: [
          { t: 'table', head: ['Class', 'Common constructors', 'Useful methods'], rows: [
            ['JFrame', '`JFrame()`, `JFrame(String title)`', '`setSize`, `setLayout`, `add`, `setDefaultCloseOperation`, `setVisible`'], ['JLabel', '`JLabel(String)`, `JLabel(Icon)`, `JLabel(String, Icon, int align)`', '`setText`, `getText`, `setIcon`'], ['JButton', '`JButton(String)`, `JButton(Icon)`', '`addActionListener`, `setText`, `setActionCommand`'], ['JToggleButton', '`JToggleButton(String)`', '`isSelected` — two states: pressed / released'], ['JCheckBox', '`JCheckBox(String, boolean)`', '`isSelected`, `addItemListener`'], ['JRadioButton', '`JRadioButton(String)` + `ButtonGroup`', 'Only one in a group can be selected'], ['JTextField', '`JTextField(int cols)`, `JTextField(String, int)`', '`getText`, `setText`, `addActionListener`'],
          ] },
          { t: 'code', title: 'A simple Swing application', runnable: false, output: 'Opens a 275 × 100 window titled "A Simple Swing Application" showing the label "Swing means powerful GUIs."', code: `import javax.swing.*;

class SwingDemo {
    SwingDemo() {
        JFrame jfrm = new JFrame("A Simple Swing Application");
        jfrm.setSize(275, 100);
        jfrm.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        JLabel jlab = new JLabel(" Swing means powerful GUIs.");
        jfrm.add(jlab);
        jfrm.setVisible(true);
    }
    public static void main(String[] args) {
        SwingUtilities.invokeLater(new Runnable() {
            public void run() { new SwingDemo(); }
        });
    }
}` },
          { t: 'p', text: 'There are **two ways to create a frame**: (1) by *association* — create a `JFrame` object inside your class, as above; (2) by *inheritance* — make your class `extends JFrame` and call `setSize`, `add` etc. directly.' },
          { t: 'code', title: 'Frame by inheritance with a button and text field', runnable: false, output: 'A window with a text field and a Click button. Clicking the button shows "Welcome to Java Swing" in the text field.', code: `import javax.swing.*;
import java.awt.*;
import java.awt.event.*;

class Welcome extends JFrame implements ActionListener {
    JTextField t;
    JButton b;

    Welcome() {
        super("Welcome");
        setLayout(new FlowLayout());
        t = new JTextField(20);
        b = new JButton("Click");
        b.addActionListener(this);          // register the listener
        add(t);
        add(b);
        setSize(300, 120);
        setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        setVisible(true);
    }
    public void actionPerformed(ActionEvent e) {
        t.setText("Welcome to Java Swing");
    }
    public static void main(String[] args) {
        new Welcome();
    }
}` },
          { t: 'code', title: 'Celsius to Fahrenheit converter', runnable: false, output: 'Type a Celsius value (e.g. 37) in the first field and press Convert: the second field shows 98.6.', code: `import javax.swing.*;
import java.awt.*;
import java.awt.event.*;

class TempConverter implements ActionListener {
    JTextField tc, tf;
    TempConverter() {
        JFrame f = new JFrame("Temperature Converter");
        f.setLayout(new FlowLayout());
        tc = new JTextField(8);
        tf = new JTextField(8);
        tf.setEditable(false);
        JButton b = new JButton("Convert");
        b.addActionListener(this);
        f.add(new JLabel("Celsius:"));
        f.add(tc);
        f.add(b);
        f.add(new JLabel("Fahrenheit:"));
        f.add(tf);
        f.setSize(420, 100);
        f.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        f.setVisible(true);
    }
    public void actionPerformed(ActionEvent e) {
        double c = Double.parseDouble(tc.getText());
        tf.setText(String.valueOf(c * 9 / 5 + 32));
    }
    public static void main(String[] args) { new TempConverter(); }
}` },
          { t: 'code', title: 'Simple calculator: two inputs, add and subtract', runnable: false, output: 'Enter two numbers and click Add or Subtract — the Result field shows the answer.', code: `import javax.swing.*;
import java.awt.*;
import java.awt.event.*;

class Calc implements ActionListener {
    JTextField t1, t2, t3;
    JButton add, sub;
    Calc() {
        JFrame f = new JFrame("Calculator");
        f.setLayout(new GridLayout(4, 2, 5, 5));
        t1 = new JTextField(); t2 = new JTextField(); t3 = new JTextField();
        t3.setEditable(false);
        add = new JButton("Add"); sub = new JButton("Subtract");
        add.addActionListener(this);
        sub.addActionListener(this);
        f.add(new JLabel("First number")); f.add(t1);
        f.add(new JLabel("Second number")); f.add(t2);
        f.add(add); f.add(sub);
        f.add(new JLabel("Result")); f.add(t3);
        f.setSize(300, 180);
        f.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        f.setVisible(true);
    }
    public void actionPerformed(ActionEvent e) {
        int a = Integer.parseInt(t1.getText());
        int b = Integer.parseInt(t2.getText());
        if (e.getSource() == add) t3.setText(String.valueOf(a + b));
        else t3.setText(String.valueOf(a - b));
    }
    public static void main(String[] args) { new Calc(); }
}` },
          { t: 'callout', kind: 'note', title: 'Running Swing programs', text: 'Swing needs a desktop JVM with a display, so these listings are shown with the window they produce instead of a Run button. Copy them into an IDE (or `javac` + `java`) on your own computer.' },
        ],
      },
    ],
  },
  {
    id: 'events', module: 4, title: 'Event Handling',
    summary: 'Event handling mechanisms, the delegation event model, event classes, event sources, listener interfaces and adapter classes.',
    subtopics: ['Event handling mechanisms', 'Delegation event model', 'Event classes', 'Sources of events', 'Event listener interfaces', 'Using the delegation event model'],
    takeaways: [
      'An event is an object describing a state change in a source (e.g. a button click).',
      'Delegation event model: a source generates an event and sends it to registered listeners.',
      'Listeners register with addTypeListener() and must implement the listener interface.',
      'EventObject → AWTEvent → ActionEvent, ItemEvent, KeyEvent, MouseEvent, WindowEvent …',
      'Adapter classes (WindowAdapter, MouseAdapter …) give empty implementations so you override only what you need.',
    ],
    anims: ['event-model'],
    sections: [
      {
        id: 'mechanisms', title: 'Event handling mechanisms',
        blocks: [
          { t: 'p', text: 'GUI programs are **event-driven**: they wait for the user to do something (click, type, move the mouse) and react. Early Java (1.0) used a *hierarchical* model where an event was passed up the containment hierarchy until some component handled it — inefficient, because events were delivered even when nobody wanted them. Java 1.1 replaced it with the **delegation event model**.' },
        ],
      },
      {
        id: 'delegation', title: 'The delegation event model',
        blocks: [
          { t: 'diagram', id: 'delegation', caption: 'Source → Event object → Listener' },
          { t: 'list', ordered: true, items: ['**Event source** — the object that generates an event (a JButton). It provides `addXxxListener()` / `removeXxxListener()` methods.', '**Event object** — describes what happened (an ActionEvent carrying the source and command string).', '**Event listener** — an object that is notified. It must (a) be registered with the source and (b) implement the listener interface (ActionListener → `actionPerformed`).'] },
          { t: 'callout', kind: 'idea', title: 'Why "delegation"?', text: 'The component delegates the handling of its events to a separate listener object. Only registered listeners receive notifications, so UI code and handling logic stay separate and efficient.' },
        ],
      },
      {
        id: 'classes', title: 'Event classes, sources and listener interfaces',
        blocks: [
          { t: 'table', caption: 'Event sources', head: ['Source', 'Event generated'], rows: [
            ['Button / JButton', 'ActionEvent when pressed'], ['Check box', 'ItemEvent when selected or deselected'], ['Choice / combo box', 'ItemEvent when selection changes'], ['List', 'ActionEvent on double-click; ItemEvent on select'], ['Menu item', 'ActionEvent when chosen'], ['Scroll bar', 'AdjustmentEvent when moved'], ['Text components', 'TextEvent / ActionEvent (Enter)'], ['Window', 'WindowEvent when opened, closed, activated …'],
          ] },
          { t: 'table', caption: 'Event classes and listener interfaces', head: ['Event class', 'Listener interface', 'Listener method(s)'], rows: [
            ['ActionEvent', 'ActionListener', 'actionPerformed(ActionEvent e)'], ['ItemEvent', 'ItemListener', 'itemStateChanged(ItemEvent e)'], ['KeyEvent', 'KeyListener', 'keyPressed, keyReleased, keyTyped'], ['MouseEvent', 'MouseListener', 'mouseClicked, mousePressed, mouseReleased, mouseEntered, mouseExited'], ['MouseEvent', 'MouseMotionListener', 'mouseDragged, mouseMoved'], ['WindowEvent', 'WindowListener', 'windowOpened, windowClosing, windowClosed, windowIconified, windowDeiconified, windowActivated, windowDeactivated'], ['AdjustmentEvent', 'AdjustmentListener', 'adjustmentValueChanged'], ['FocusEvent', 'FocusListener', 'focusGained, focusLost'], ['TextEvent', 'TextListener', 'textValueChanged'],
          ] },
          { t: 'diagram', id: 'event-hierarchy', caption: 'Event class hierarchy' },
        ],
      },
      {
        id: 'using', title: 'Using the delegation event model',
        blocks: [
          { t: 'list', ordered: true, items: ['Implement the appropriate listener interface in a class.', 'Register an instance of that class with the source: `button.addActionListener(listener)`.', 'Write the handling code inside the interface method.'] },
          { t: 'code', title: 'OK / Cancel buttons with ActionListener', runnable: false, output: 'Clicking OK shows "OK pressed." in the label; clicking Cancel shows "Cancel pressed."', code: `import javax.swing.*;
import java.awt.*;
import java.awt.event.*;

class EventDemoSwing extends JFrame implements ActionListener {
    JLabel jlab;

    EventDemoSwing() {
        JFrame jfrm = new JFrame("An Event Example");
        jfrm.setLayout(new FlowLayout());
        jfrm.setSize(220, 90);
        jfrm.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);

        JButton jbtnOk = new JButton("OK");
        JButton jbtnCancel = new JButton("Cancel");
        jbtnOk.setToolTipText("click");
        jbtnOk.addActionListener(this);
        jbtnCancel.addActionListener(this);

        jfrm.add(jbtnOk);
        jfrm.add(jbtnCancel);
        jlab = new JLabel("Press a button.");
        jfrm.add(jlab);
        jfrm.setVisible(true);
    }

    public void actionPerformed(ActionEvent ae) {
        String s = ae.getActionCommand();    // text of the clicked button
        if (s.equals("OK"))
            jlab.setText("OK pressed.");
        else
            jlab.setText("Cancel pressed.");
    }

    public static void main(String[] args) {
        new EventDemoSwing();
    }
}` },
          { t: 'code', title: 'Closing a frame with WindowAdapter', runnable: false, output: 'An empty frame; clicking the X button prints "Window closing" and exits.', code: `import java.awt.*;
import java.awt.event.*;

class CloseDemo extends Frame {
    CloseDemo() {
        super("Close me");
        setSize(300, 200);
        addWindowListener(new WindowAdapter() {      // anonymous adapter
            public void windowClosing(WindowEvent e) {
                System.out.println("Window closing");
                System.exit(0);
            }
        });
        setVisible(true);
    }
    public static void main(String[] args) { new CloseDemo(); }
}` },
          { t: 'callout', kind: 'exam', title: 'Adapter classes', text: 'Implementing WindowListener directly means writing all seven methods. **WindowAdapter** (and MouseAdapter, KeyAdapter, MouseMotionAdapter, FocusAdapter …) implements the interface with empty bodies, so you override only the method you need.' },
          { t: 'p', text: 'The same event flow can be explored without a desktop JVM: this plain-Java program builds a tiny source/listener pair so you can run the delegation model in the compiler.' },
          { t: 'code', title: 'Delegation model in plain Java', trace: true, code: `interface ClickListener {
    void clicked(String source);
}

class Button {
    private String label;
    private ClickListener listener;          // registered listener

    Button(String label) { this.label = label; }
    void addClickListener(ClickListener l) { listener = l; }

    void press() {                           // user clicks
        System.out.println("[" + label + " pressed]");
        if (listener != null) listener.clicked(label);
    }
}

class Screen implements ClickListener {
    public void clicked(String source) {
        System.out.println("Screen handles the event from " + source);
    }
}

public class Main {
    public static void main(String[] args) {
        Button ok = new Button("OK");
        Button cancel = new Button("Cancel");
        ok.addClickListener(new Screen());   // register
        ok.press();
        cancel.press();                      // no listener: nothing handles it
    }
}` },
        ],
      },
    ],
  },
  {
    id: 'jdbc', module: 4, title: 'Database Applications with JDBC',
    summary: 'JDBC overview and driver types, the steps to connect, common JDBC components, basic SQL and CRUD operations with Statement, PreparedStatement and ResultSet.',
    subtopics: ['JDBC overview', 'Types of drivers', 'Steps', 'Common JDBC components', 'Connection establishment', 'SQL fundamentals', 'Working with ResultSet', 'CRUD operations'],
    takeaways: [
      'JDBC (Java Database Connectivity) is the java.sql API for talking to relational databases.',
      'Four driver types: JDBC-ODBC bridge, Native-API, Network protocol, Thin (pure Java) driver.',
      'Steps: load driver → get Connection → create Statement → execute query → process ResultSet → close.',
      'executeQuery() for SELECT (returns ResultSet); executeUpdate() for INSERT/UPDATE/DELETE/CREATE (returns row count).',
      'PreparedStatement uses ? placeholders: faster for repeated queries and safe from SQL injection.',
      'ResultSet.next() moves the cursor row by row; getInt()/getString() read columns.',
    ],
    anims: ['jdbc-flow'],
    sections: [
      {
        id: 'overview', title: 'JDBC overview and architecture',
        blocks: [
          { t: 'diagram', id: 'jdbc-arch', caption: 'JDBC architecture' },
          { t: 'p', text: 'A Java application calls the **JDBC API**; the **DriverManager** picks a suitable **JDBC driver**, which translates the calls into the database\'s own protocol. Changing the database usually means changing only the driver and URL.' },
          { t: 'table', caption: 'Types of JDBC drivers', head: ['Type', 'Name', 'How it works', 'Notes'], rows: [
            ['1', 'JDBC-ODBC bridge', 'JDBC calls → ODBC calls', 'Needs ODBC on client; removed in Java 8'], ['2', 'Native-API driver', 'JDBC calls → DB vendor\'s native C library', 'Faster; client needs native library'], ['3', 'Network protocol (middleware)', 'JDBC calls → middleware server → DB', 'No client library; extra server hop'], ['4', 'Thin driver (pure Java)', 'JDBC calls → DB protocol directly', 'Most used, e.g. MySQL Connector/J'],
          ] },
        ],
      },
      {
        id: 'components', title: 'Common JDBC components',
        blocks: [
          { t: 'table', head: ['Component', 'Role'], rows: [
            ['DriverManager', 'Manages drivers; `getConnection(url, user, pass)` returns a Connection'], ['Driver', 'Talks to a particular database'], ['Connection', 'A session with the database; creates statements, manages transactions'], ['Statement', 'Executes a static SQL string'], ['PreparedStatement', 'Pre-compiled SQL with `?` parameters'], ['CallableStatement', 'Calls stored procedures'], ['ResultSet', 'Table of rows returned by a query, read with a cursor'], ['SQLException', 'Checked exception for database errors'],
          ] },
        ],
      },
      {
        id: 'steps', title: 'Steps to connect and query',
        blocks: [
          { t: 'list', ordered: true, items: ['**Import** the package: `import java.sql.*;`', '**Load / register the driver:** `Class.forName("com.mysql.cj.jdbc.Driver");`', '**Open a connection:** `Connection con = DriverManager.getConnection(url, user, password);`', '**Create a statement:** `Statement st = con.createStatement();` or `PreparedStatement ps = con.prepareStatement(sql);`', '**Execute the query:** `executeQuery()` (SELECT) or `executeUpdate()` (INSERT, UPDATE, DELETE, CREATE).', '**Process the ResultSet:** `while (rs.next()) { … }`', '**Close** ResultSet, Statement and Connection.'] },
          { t: 'syntax', title: 'Connection URL format', code: `jdbc:mysql://localhost:3306/college      // jdbc:<subprotocol>://<host>:<port>/<database>` },
          { t: 'code', title: 'Create table, insert and select', runnable: false, output: `Table created
1 row(s) inserted
1 row(s) inserted
101  Anu   80  70  90
102  Binu  65  88  72`, code: `import java.sql.*;

public class StudentDB {
    public static void main(String[] args) {
        String url = "jdbc:mysql://localhost:3306/college";
        try {
            Class.forName("com.mysql.cj.jdbc.Driver");                 // 1. load driver
            Connection con = DriverManager.getConnection(url, "root", "pass");   // 2. connect
            Statement st = con.createStatement();                        // 3. statement

            st.executeUpdate("CREATE TABLE student(rollno INT PRIMARY KEY, name VARCHAR(20), "
                    + "mark1 INT, mark2 INT, mark3 INT)");
            System.out.println("Table created");

            PreparedStatement ps = con.prepareStatement("INSERT INTO student VALUES(?, ?, ?, ?, ?)");
            ps.setInt(1, 101); ps.setString(2, "Anu");
            ps.setInt(3, 80); ps.setInt(4, 70); ps.setInt(5, 90);
            System.out.println(ps.executeUpdate() + " row(s) inserted");
            ps.setInt(1, 102); ps.setString(2, "Binu");
            ps.setInt(3, 65); ps.setInt(4, 88); ps.setInt(5, 72);
            System.out.println(ps.executeUpdate() + " row(s) inserted");

            ResultSet rs = st.executeQuery("SELECT * FROM student");      // 4. query
            while (rs.next()) {                                           // 5. process
                System.out.println(rs.getInt(1) + "  " + rs.getString("name") + "  "
                        + rs.getInt(3) + "  " + rs.getInt(4) + "  " + rs.getInt(5));
            }
            rs.close(); ps.close(); st.close(); con.close();             // 6. close
        } catch (ClassNotFoundException e) {
            System.out.println("Driver not found: " + e);
        } catch (SQLException e) {
            System.out.println("SQLException: " + e);
        }
    }
}` },
        ],
      },
      {
        id: 'sql', title: 'SQL fundamentals and CRUD',
        blocks: [
          { t: 'table', caption: 'CRUD with SQL and JDBC', head: ['Operation', 'SQL', 'JDBC method'], rows: [
            ['Create table', '`CREATE TABLE student(rollno INT, name VARCHAR(20))`', 'executeUpdate'], ['Create (insert)', '`INSERT INTO student VALUES(101, \'Anu\')`', 'executeUpdate → rows inserted'], ['Read (select)', '`SELECT * FROM student WHERE rollno = 101`', 'executeQuery → ResultSet'], ['Update', '`UPDATE student SET name = \'Anu K\' WHERE rollno = 101`', 'executeUpdate → rows changed'], ['Delete', '`DELETE FROM student WHERE rollno = 101`', 'executeUpdate → rows deleted'], ['Drop table', '`DROP TABLE student`', 'executeUpdate'],
          ] },
          { t: 'table', caption: 'Statement vs PreparedStatement', head: ['Statement', 'PreparedStatement'], rows: [
            ['SQL string built and compiled every time', 'SQL compiled once, run many times'], ['Values concatenated into the string', 'Values bound to `?` with setInt/setString'], ['Open to SQL injection', 'Safe from SQL injection'], ['Good for one-off DDL like CREATE TABLE', 'Good for repeated INSERT/UPDATE/SELECT with inputs'],
          ] },
          { t: 'code', title: 'Login check with PreparedStatement', runnable: false, output: `Enter username: admin
Enter password: secret
Login successful. Welcome admin`, code: `import java.sql.*;
import java.util.Scanner;

public class Login {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.print("Enter username: ");
        String user = sc.nextLine();
        System.out.print("Enter password: ");
        String pwd = sc.nextLine();
        try {
            Class.forName("com.mysql.cj.jdbc.Driver");
            Connection con = DriverManager.getConnection(
                    "jdbc:mysql://localhost:3306/college", "root", "pass");
            String sql = "SELECT * FROM users WHERE username = ? AND password = ?";
            PreparedStatement p = con.prepareStatement(sql);
            p.setString(1, user);
            p.setString(2, pwd);
            ResultSet r = p.executeQuery();
            if (r.next()) System.out.println("Login successful. Welcome " + user);
            else System.out.println("Invalid username or password");
            r.close(); p.close(); con.close();
        } catch (Exception e) {
            System.out.println("Error: " + e);
        }
    }
}` },
          { t: 'code', title: 'Update and delete; find the topper', runnable: false, output: `2 row(s) updated
Topper: Binu with 225
1 row(s) deleted`, code: `import java.sql.*;

public class Topper {
    public static void main(String[] args) throws Exception {
        Connection con = DriverManager.getConnection("jdbc:mysql://localhost:3306/college", "root", "pass");
        Statement st = con.createStatement();
        int n = st.executeUpdate("UPDATE student SET mark2 = mark2 + 5 WHERE mark2 < 75");
        System.out.println(n + " row(s) updated");

        ResultSet rs = st.executeQuery(
            "SELECT name, mark1 + mark2 + mark3 AS total FROM student ORDER BY total DESC");
        if (rs.next())
            System.out.println("Topper: " + rs.getString("name") + " with " + rs.getInt("total"));

        PreparedStatement del = con.prepareStatement("DELETE FROM student WHERE rollno = ?");
        del.setInt(1, 101);
        System.out.println(del.executeUpdate() + " row(s) deleted");
        con.close();
    }
}` },
          { t: 'callout', kind: 'note', text: 'JDBC programs need a running database server and its driver JAR on the classpath, so they cannot run in the browser. The expected console output is shown under each listing.' },
        ],
      },
    ],
  },
];
