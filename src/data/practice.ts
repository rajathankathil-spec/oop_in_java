import type { Flashcard, QuizQ } from './types';

const fc = (m: number, topic: string, list: [string, string][]): Flashcard[] => list.map(([q, a], i) => ({ id: `${topic}-${i}`, m, topic, q, a }));

export const FLASHCARDS: Flashcard[] = [
  ...fc(1, 'java-intro', [
    ['What is bytecode?', 'The platform-neutral instruction set produced by javac (.class files) and executed by the JVM.'],
    ['How does Java achieve platform independence?', 'javac produces bytecode, and every platform has its own JVM that runs the same bytecode — Write Once, Run Anywhere.'],
    ['JDK vs JRE vs JVM', 'JDK = JRE + development tools (javac, jdb, javadoc). JRE = JVM + class libraries. JVM = runs bytecode.'],
    ['Why is main public static void?', 'public: the JVM calls it from outside; static: no object needed; void: returns nothing.'],
    ['What does the JIT compiler do?', 'Compiles frequently executed bytecode into native machine code at run time to speed it up.'],
    ['Name the JVM runtime data areas.', 'Method area, heap, stack, PC registers and native method stacks.'],
    ['Why is Java called robust?', 'Strong type checking, no pointers, exception handling and automatic garbage collection prevent many crashes.'],
  ]),
  ...fc(1, 'data-types', [
    ['List the 8 primitive types.', 'byte, short, int, long, float, double, char, boolean.'],
    ['Size of char in Java?', '16 bits (Unicode), range \\u0000 to \\uffff.'],
    ['What is autoboxing?', 'Automatic conversion of a primitive to its wrapper object, e.g. Integer i = 10;'],
    ['Widening vs narrowing casting', 'Widening (small → large type) is automatic; narrowing (large → small) needs an explicit cast and may lose data.'],
    ['>> vs >>>', '>> is the signed right shift (fills with the sign bit); >>> is the unsigned right shift (fills with 0).'],
    ['Value of 7 / 2 and 7 % 2?', '3 and 1 — integer division truncates.'],
    ['&& vs &', '&& short-circuits (skips the right side if the left is false); & always evaluates both sides.'],
  ]),
  ...fc(1, 'control', [
    ['while vs do-while', 'while checks the condition first (may run 0 times); do-while checks after the body (runs at least once).'],
    ['What happens without break in a switch case?', 'Execution falls through into the following case(s).'],
    ['break vs continue', 'break exits the loop; continue skips the rest of the current iteration.'],
    ['What is a labelled break?', 'break label; exits the outer loop marked with that label.'],
  ]),
  ...fc(1, 'arrays-strings', [
    ['arr.length vs s.length()', 'length is a field of arrays; length() is a method of String.'],
    ['== vs equals() for Strings', '== compares references; equals() compares the characters.'],
    ['Why are Strings immutable?', 'Methods return new String objects; immutability enables the string pool, thread safety and security.'],
    ['String vs StringBuilder vs StringBuffer', 'String is immutable; StringBuilder is mutable and fast; StringBuffer is mutable and synchronized.'],
    ['Default capacity of a Vector?', '10 — and it doubles when full.'],
    ['Array vs Vector', 'Array: fixed size, primitives allowed. Vector: growable, objects only, synchronized, in java.util.'],
  ]),
  ...fc(1, 'functions', [
    ['How are command-line arguments received?', 'As String[] args in main; convert numbers with Integer.parseInt.'],
    ['Syntax of a varargs parameter', 'type... name — e.g. int... nums; it must be the last parameter.'],
  ]),
  ...fc(1, 'oop-concepts', [
    ['Define encapsulation.', 'Wrapping data and methods into a single unit (class) and hiding the data using private access.'],
    ['Define abstraction.', 'Showing only essential features and hiding implementation details.'],
    ['Two kinds of polymorphism', 'Compile-time (method overloading) and run-time (method overriding / dynamic dispatch).'],
    ['Procedural vs OOP approach', 'Procedural: top-down, function-centred, global data. OOP: bottom-up, object-centred, data hidden.'],
    ['What are microservices?', 'An architecture where an application is built as small, independently deployable services communicating through APIs.'],
  ]),
  ...fc(1, 'classes-objects', [
    ['Class vs object', 'A class is a blueprint; an object is an instance of it created with new.'],
    ['Properties of a constructor', 'Same name as class, no return type, called automatically by new, can be overloaded, not inherited.'],
    ['When does Java provide a default constructor?', 'Only if the class declares no constructor at all.'],
    ['Uses of this', 'Refer to instance variables, call another constructor (this()), call current object\'s methods, pass/return the current object.'],
    ['Access levels from most to least restrictive', 'private → default → protected → public.'],
    ['What does Box b2 = b1; copy?', 'Only the reference — both variables point at the same object.'],
    ['How is garbage collection done in Java?', 'The JVM automatically frees objects with no remaining references; System.gc() only requests it.'],
  ]),
  ...fc(2, 'overloading', [
    ['What is method overloading?', 'Several methods in a class with the same name but different parameter lists.'],
    ['Can methods be overloaded by return type only?', 'No — the parameter lists must differ.'],
    ['Is Java pass-by-value or pass-by-reference?', 'Always pass-by-value. For objects, the value passed is a copy of the reference.'],
    ['What is recursion? What must it have?', 'A method calling itself; it needs a base case to stop.'],
    ['Error when recursion never stops?', 'StackOverflowError.'],
  ]),
  ...fc(2, 'static-final-inner', [
    ['What is a static variable?', 'A class variable with one copy shared by all objects.'],
    ['Restrictions on static methods', 'Can only directly access static data and call static methods; cannot use this or super.'],
    ['When does a static block run?', 'Once, when the class is loaded — before main.'],
    ['What is a blank final variable?', 'A final field not initialised at declaration; it must be assigned once in every constructor.'],
    ['Four kinds of nested classes', 'Static nested, inner (non-static), local and anonymous.'],
    ['Can an inner class access private members of the outer class?', 'Yes — an inner class has access to all members of its enclosing class.'],
  ]),
  ...fc(2, 'inheritance', [
    ['Keyword for inheritance between classes', 'extends.'],
    ['Types of inheritance supported with classes', 'Single, multilevel and hierarchical.'],
    ['Why no multiple inheritance with classes?', 'To avoid ambiguity (diamond problem); use interfaces instead.'],
    ['Three uses of super', 'Call superclass constructor super(); access hidden field super.x; call overridden method super.m().'],
    ['Order of constructor execution', 'From the top of the hierarchy down: superclass first, subclass last.'],
    ['Who can access protected members?', 'Classes in the same package and subclasses in any package.'],
  ]),
  ...fc(2, 'overriding', [
    ['What is method overriding?', 'A subclass method with the same signature and return type as a superclass method, replacing its behaviour.'],
    ['What is dynamic method dispatch?', 'Resolving a call to an overridden method at run time based on the object\'s actual type.'],
    ['Three uses of final', 'final variable = constant; final method = cannot be overridden; final class = cannot be inherited.'],
    ['Can final and abstract be used together on a class?', 'No — abstract needs subclassing, final forbids it.'],
    ['Can static methods be overridden?', 'No — a static method with the same signature in a subclass hides the superclass method.'],
  ]),
  ...fc(3, 'packages', [
    ['What is a package?', 'A namespace that groups related classes and interfaces, stored as a folder.'],
    ['Where must the package statement appear?', 'As the first statement of the source file.'],
    ['What is CLASSPATH?', 'An environment variable listing directories/JARs where Java looks for classes and packages.'],
    ['Which package is imported automatically?', 'java.lang.'],
    ['Advantages of packages', 'Reuse, avoid name conflicts, access control, better organisation.'],
  ]),
  ...fc(3, 'interfaces', [
    ['Default modifiers of interface methods and fields', 'Methods: public abstract. Fields: public static final.'],
    ['How does Java support multiple inheritance?', 'A class can implement multiple interfaces.'],
    ['Interface vs abstract class (two differences)', 'Interface: only constants, no constructors, a class can implement many. Abstract class: any fields, constructors, only one can be extended.'],
    ['extends vs implements', 'extends: class→class or interface→interface. implements: class→interface.'],
  ]),
  ...fc(3, 'exceptions', [
    ['Checked vs unchecked exceptions', 'Checked are verified at compile time and must be handled/declared; unchecked (RuntimeException) are not.'],
    ['throw vs throws', 'throw raises an exception object; throws declares exceptions a method may throw.'],
    ['When does finally run?', 'Always — after try/catch, whether or not an exception occurred (even after return).'],
    ['Superclass of all exceptions', 'java.lang.Throwable (subclasses Exception and Error).'],
    ['How to create a custom checked exception?', 'class MyException extends Exception { MyException(String m) { super(m); } }'],
    ['Why order catch blocks subclass first?', 'A superclass catch placed first would catch everything, making later catches unreachable (compile error).'],
    ['Name 3 unchecked exceptions', 'ArithmeticException, NullPointerException, ArrayIndexOutOfBoundsException (also NumberFormatException).'],
  ]),
  ...fc(3, 'patterns', [
    ['Purpose of the Singleton pattern', 'Ensure a class has only one instance and provide a global access point to it.'],
    ['Three ingredients of a Singleton', 'Private constructor, private static instance field, public static getInstance().'],
    ['Purpose of the Adapter pattern', 'Convert one class\'s interface into another interface that clients expect.'],
    ['Category of Singleton and Adapter', 'Singleton is creational; Adapter is structural.'],
  ]),
  ...fc(4, 'solid', [
    ['Expand SOLID', 'Single Responsibility, Open/Closed, Liskov Substitution, Interface Segregation, Dependency Inversion.'],
    ['Open/Closed Principle', 'Software entities should be open for extension but closed for modification.'],
    ['Liskov Substitution Principle', 'Subclass objects must be usable wherever superclass objects are expected without breaking behaviour.'],
    ['Dependency Inversion Principle', 'High-level modules should depend on abstractions, not concrete classes.'],
  ]),
  ...fc(4, 'swing', [
    ['Why is AWT heavyweight?', 'Its components rely on native OS peers.'],
    ['Three advantages of Swing over AWT', 'Lightweight/platform-independent, pluggable look and feel, richer component set (plus MVC).'],
    ['MVC stands for', 'Model (data), View (display), Controller (input handling).'],
    ['Component vs container', 'A component is a UI element; a container holds components (JFrame, JPanel).'],
    ['Default layout of a JFrame content pane', 'BorderLayout.'],
    ['Default layout of a JPanel', 'FlowLayout.'],
    ['Steps to show a JFrame', 'Create JFrame → setSize → setDefaultCloseOperation → add components → setVisible(true).'],
  ]),
  ...fc(4, 'events', [
    ['Three parts of the delegation event model', 'Event source, event object, event listener.'],
    ['Listener for button clicks', 'ActionListener with actionPerformed(ActionEvent e).'],
    ['Why use adapter classes?', 'They implement listener interfaces with empty methods, so you override only what you need.'],
    ['How does a listener receive events?', 'It must implement the listener interface and be registered with the source using addXxxListener().'],
  ]),
  ...fc(4, 'jdbc', [
    ['JDBC stands for', 'Java Database Connectivity.'],
    ['Four types of JDBC drivers', 'Type 1 JDBC-ODBC bridge, Type 2 Native-API, Type 3 Network protocol, Type 4 Thin (pure Java).'],
    ['Steps to connect to a database', 'Load driver → getConnection → create Statement → execute → process ResultSet → close.'],
    ['executeQuery vs executeUpdate', 'executeQuery runs SELECT and returns a ResultSet; executeUpdate runs INSERT/UPDATE/DELETE/DDL and returns a row count.'],
    ['Why prefer PreparedStatement?', 'Pre-compiled, faster for repeated use, and prevents SQL injection via ? parameters.'],
    ['What does rs.next() do?', 'Moves the ResultSet cursor to the next row; returns false when no rows remain.'],
  ]),
];

const prog = (body: string) => `public class Main {\n    public static void main(String[] args) {\n${body.split('\n').map(l => '        ' + l).join('\n')}\n    }\n}`;

export const QUIZ: QuizQ[] = [
  // ---- Module 1
  { id: 'q1', m: 1, topic: 'java-intro', kind: 'mcq', q: 'What does javac produce from Main.java?', options: ['Main.exe', 'Main.class containing bytecode', 'Main.obj with machine code', 'Main.jar'], answer: 1, explain: 'javac compiles source into platform-neutral bytecode stored in Main.class; the JVM then runs it.' },
  { id: 'q2', m: 1, topic: 'java-intro', kind: 'mcq', q: 'Which component converts frequently-used bytecode into native code at run time?', options: ['Class loader', 'Bytecode verifier', 'JIT compiler', 'Garbage collector'], answer: 2, explain: 'The Just-In-Time compiler compiles "hot" bytecode to native machine code for speed.' },
  { id: 'q3', m: 1, topic: 'java-intro', kind: 'mcq', q: 'Which statement about JDK, JRE and JVM is correct?', options: ['JVM contains the JDK', 'JRE contains the JDK', 'JDK contains the JRE, which contains the JVM', 'They are unrelated'], answer: 2, explain: 'JDK = JRE + tools; JRE = JVM + libraries.' },
  { id: 'q4', m: 1, topic: 'data-types', kind: 'output', q: 'What does this print?', code: prog('int x = 10;\nint y = x++ + ++x;\nSystem.out.println(x + " " + y);'), options: ['12 22', '11 21', '12 21', '12 23'], answer: 0, explain: 'x++ yields 10 (x becomes 11); ++x makes x 12 and yields 12. y = 10 + 12 = 22, x = 12.' },
  { id: 'q5', m: 1, topic: 'data-types', kind: 'output', q: 'What does this print?', code: prog('System.out.println("Sum: " + 2 + 3);\nSystem.out.println(2 + 3 + " is the sum");'), options: ['Sum: 5\n5 is the sum', 'Sum: 23\n5 is the sum', 'Sum: 23\n23 is the sum', 'Sum: 5\n23 is the sum'], answer: 1, explain: '+ is evaluated left to right. "Sum: " + 2 gives a String, so 3 is appended as text. In the second line 2 + 3 is added first.' },
  { id: 'q6', m: 1, topic: 'data-types', kind: 'output', q: 'What does this print?', code: prog('double d = 9.99;\nint i = (int) d;\nbyte b = (byte) 130;\nSystem.out.println(i + " " + b);'), options: ['10 130', '9 130', '9 -126', '10 -126'], answer: 2, explain: 'Casting to int truncates 9.99 to 9. 130 does not fit in a byte (−128..127) so it wraps to 130 − 256 = −126.' },
  { id: 'q7', m: 1, topic: 'data-types', kind: 'mcq', q: 'What is the size of a char in Java?', options: ['8 bits', '16 bits', '32 bits', 'Depends on the platform'], answer: 1, explain: 'Java chars are 16-bit Unicode characters on every platform.' },
  { id: 'q8', m: 1, topic: 'control', kind: 'output', q: 'What does this print?', code: prog('int k = 2;\nswitch (k) {\n    case 1: System.out.print("A");\n    case 2: System.out.print("B");\n    case 3: System.out.print("C");\n    default: System.out.print("D");\n}'), options: ['B', 'BC', 'BCD', 'D'], answer: 2, explain: 'No break statements, so execution falls through from case 2 into case 3 and default.' },
  { id: 'q9', m: 1, topic: 'control', kind: 'mcq', q: 'How many times is "Hi" printed?', code: prog('int i = 10;\ndo {\n    System.out.println("Hi");\n} while (i < 5);'), options: ['0', '1', '5', '10'], answer: 1, explain: 'do-while is exit-controlled: the body runs once before the condition is checked.' },
  { id: 'q10', m: 1, topic: 'arrays-strings', kind: 'output', q: 'What does this print?', code: prog('String a = "Java";\nString b = "Java";\nString c = new String("Java");\nSystem.out.println((a == b) + " " + (a == c) + " " + a.equals(c));'), options: ['true true true', 'true false true', 'false false true', 'true false false'], answer: 1, explain: 'Literals share one pooled object (a == b). new String creates a separate object (a != c), but equals compares contents.' },
  { id: 'q11', m: 1, topic: 'arrays-strings', kind: 'output', q: 'What does this print?', code: prog('int[] a = {3, 6, 9};\nint[] b = a;\nb[0] = 100;\nSystem.out.println(a[0] + " " + a.length);'), options: ['3 3', '100 3', '100 2', 'Compile error'], answer: 1, explain: 'b = a copies the reference, so both names refer to the same array. a.length is 3.' },
  { id: 'q12', m: 1, topic: 'arrays-strings', kind: 'output', q: 'What does this print?', code: prog('String s = "Programming";\nSystem.out.println(s.substring(3, 7) + " " + s.indexOf(\'g\') + " " + s.charAt(0));'), options: ['gram 3 P', 'gramm 3 P', 'ogra 3 P', 'gram 10 P'], answer: 0, explain: 'substring(3, 7) takes indices 3–6: "gram". The first g is at index 3. charAt(0) is P.' },
  { id: 'q13', m: 1, topic: 'arrays-strings', kind: 'mcq', q: 'What is the initial capacity of new Vector<>()?', options: ['0', '8', '10', '16'], answer: 2, explain: 'A Vector starts with capacity 10 and doubles when it fills up.' },
  { id: 'q14', m: 1, topic: 'functions', kind: 'output', q: 'What does this print?', code: `public class Main {
    static int sum(int... n) {
        int s = 0;
        for (int x : n) s += x;
        return s;
    }
    public static void main(String[] args) {
        System.out.println(sum() + sum(1, 2) + sum(3, 4, 5));
    }
}`, options: ['0315', '15', '3 12', 'Compile error'], answer: 1, explain: 'sum() = 0, sum(1,2) = 3, sum(3,4,5) = 12; all ints, so 0 + 3 + 12 = 15.' },
  { id: 'q15', m: 1, topic: 'oop-concepts', kind: 'mcq', q: 'Making fields private and exposing getters/setters is an example of…', options: ['Inheritance', 'Polymorphism', 'Encapsulation', 'Recursion'], answer: 2, explain: 'Encapsulation hides data inside the class and controls access through methods.' },
  { id: 'q16', m: 1, topic: 'oop-concepts', kind: 'mcq', q: 'Which approach is typical of procedural programming?', options: ['Bottom-up, data hidden in objects', 'Top-down, program divided into functions', 'Uses access specifiers', 'Supports method overriding'], answer: 1, explain: 'Procedural programs are designed top-down as a set of functions with shared data.' },
  { id: 'q17', m: 1, topic: 'classes-objects', kind: 'output', q: 'What does this print?', code: `class Box {
    int w;
    Box(int w) { this.w = w; }
}
public class Main {
    public static void main(String[] args) {
        Box b1 = new Box(5);
        Box b2 = b1;
        b2.w = 20;
        b1 = new Box(7);
        System.out.println(b1.w + " " + b2.w);
    }
}`, options: ['7 20', '20 20', '7 7', '5 20'], answer: 0, explain: 'b2 = b1 shares the first box, which b2 changes to 20. Then b1 is pointed at a new Box(7); b2 still refers to the first box.' },
  { id: 'q18', m: 1, topic: 'classes-objects', kind: 'mcq', q: 'Class A has only the constructor A(int x). What happens with A ob = new A(); ?', options: ['Works: Java adds a default constructor', 'Compile error: no matching constructor', 'Runtime exception', 'ob becomes null'], answer: 1, explain: 'Java supplies a default constructor only when a class declares none. Here A(int) exists, so new A() does not compile.' },
  { id: 'q19', m: 1, topic: 'classes-objects', kind: 'output', q: 'What does this print?', code: `class P {
    int x = 1;
    P(int x) { x = x + 10; }
}
public class Main {
    public static void main(String[] args) {
        P p = new P(5);
        System.out.println(p.x);
    }
}`, options: ['1', '5', '15', '11'], answer: 0, explain: 'Inside the constructor, x refers to the parameter, not the field. Without this.x the field keeps its value 1.' },
  { id: 'q20', m: 1, topic: 'classes-objects', kind: 'mcq', q: 'A member with no access modifier is visible to…', options: ['Only its own class', 'Classes in the same package', 'Subclasses in any package', 'Every class'], answer: 1, explain: 'Default (package-private) access allows any class in the same package.' },
  // ---- Module 2
  { id: 'q21', m: 2, topic: 'overloading', kind: 'output', q: 'Which version is called?', code: `public class Main {
    static void show(int a) { System.out.println("int"); }
    static void show(double a) { System.out.println("double"); }
    static void show(long a) { System.out.println("long"); }
    public static void main(String[] args) {
        show('A');
        show(5L);
        show(2.5f);
    }
}`, options: ['int\nlong\ndouble', 'char\nlong\nfloat', 'double\nlong\ndouble', 'int\nint\ndouble'], answer: 0, explain: "A char widens to int first; 5L is long; a float widens to double." },
  { id: 'q22', m: 2, topic: 'overloading', kind: 'output', q: 'What does this print?', code: `class Num {
    int v;
}
public class Main {
    static void change(int a, Num n) {
        a = 50;
        n.v = 50;
    }
    public static void main(String[] args) {
        int a = 1;
        Num n = new Num();
        n.v = 1;
        change(a, n);
        System.out.println(a + " " + n.v);
    }
}`, options: ['1 1', '50 50', '1 50', '50 1'], answer: 2, explain: 'The int is passed by value (a copy). The object reference is copied too, but both copies point to the same Num object, so n.v changes.' },
  { id: 'q23', m: 2, topic: 'overloading', kind: 'output', q: 'What does this print?', code: `public class Main {
    static int f(int n) {
        if (n <= 0) return 0;
        return n + f(n - 2);
    }
    public static void main(String[] args) {
        System.out.println(f(7));
    }
}`, options: ['28', '16', '15', '12'], answer: 1, explain: 'f(7) = 7 + 5 + 3 + 1 + f(−1) = 16.' },
  { id: 'q24', m: 2, topic: 'overloading', kind: 'mcq', q: 'Method overloading is an example of…', options: ['Run-time polymorphism', 'Compile-time polymorphism', 'Encapsulation', 'Multiple inheritance'], answer: 1, explain: 'The compiler chooses the overloaded version from the argument types — static (compile-time) polymorphism.' },
  { id: 'q25', m: 2, topic: 'static-final-inner', kind: 'output', q: 'What does this print?', code: `class C {
    static int s = 0;
    int i = 0;
    C() { s++; i++; }
}
public class Main {
    public static void main(String[] args) {
        C a = new C();
        C b = new C();
        C c = new C();
        System.out.println(C.s + " " + c.i);
    }
}`, options: ['3 3', '1 1', '3 1', '1 3'], answer: 2, explain: 's is static and shared, so it counts all three objects. i is per object and is 1 for each.' },
  { id: 'q26', m: 2, topic: 'static-final-inner', kind: 'output', q: 'What does this print?', code: `class Demo {
    static { System.out.print("S "); }
    Demo() { System.out.print("C "); }
}
public class Main {
    public static void main(String[] args) {
        System.out.print("M ");
        new Demo();
        new Demo();
    }
}`, options: ['S M C C', 'M S C C', 'M S C S C', 'M C C'], answer: 1, explain: 'Demo\'s static block runs once, when Demo is first used — after "M" is printed but before the first constructor.' },
  { id: 'q27', m: 2, topic: 'static-final-inner', kind: 'mcq', q: 'Which is NOT allowed inside a static method?', options: ['Calling another static method', 'Using a local variable', 'Using this', 'Reading a static field'], answer: 2, explain: 'A static method has no current object, so this (and super) cannot be used.' },
  { id: 'q28', m: 2, topic: 'inheritance', kind: 'output', q: 'What does this print?', code: `class A {
    A() { System.out.print("A"); }
}
class B extends A {
    B() { System.out.print("B"); }
}
class C extends B {
    C() { System.out.print("C"); }
}
public class Main {
    public static void main(String[] args) {
        new C();
    }
}`, options: ['C', 'CBA', 'ABC', 'AC'], answer: 2, explain: 'Each constructor first calls its superclass constructor (implicit super()), so bodies complete from the top: A, B, C.' },
  { id: 'q29', m: 2, topic: 'inheritance', kind: 'output', q: 'What does this print?', code: `class A {
    int i = 10;
}
class B extends A {
    int i = 20;
    void show() {
        System.out.println(i + " " + super.i);
    }
}
public class Main {
    public static void main(String[] args) {
        new B().show();
    }
}`, options: ['20 20', '10 10', '20 10', '10 20'], answer: 2, explain: 'B\'s i hides A\'s i. super.i reaches the hidden superclass field.' },
  { id: 'q30', m: 2, topic: 'inheritance', kind: 'mcq', q: 'Which form of inheritance is NOT supported between classes in Java?', options: ['Single', 'Multilevel', 'Hierarchical', 'Multiple'], answer: 3, explain: 'A class can extend only one class; multiple inheritance is achieved through interfaces.' },
  { id: 'q31', m: 2, topic: 'overriding', kind: 'output', q: 'What does this polymorphic call print?', code: `class Animal {
    void sound() { System.out.println("Some sound"); }
}
class Dog extends Animal {
    void sound() { System.out.println("Bark"); }
}
class Puppy extends Dog {
}
public class Main {
    public static void main(String[] args) {
        Animal a = new Puppy();
        a.sound();
    }
}`, options: ['Some sound', 'Bark', 'Compile error', 'Nothing'], answer: 1, explain: 'The object is a Puppy. Puppy inherits Dog\'s override of sound(), so dynamic dispatch runs Dog.sound().' },
  { id: 'q32', m: 2, topic: 'overriding', kind: 'output', q: 'What does this print?', code: `class P {
    void m() { System.out.print("P.m "); n(); }
    void n() { System.out.print("P.n "); }
}
class Q extends P {
    void n() { System.out.print("Q.n "); }
}
public class Main {
    public static void main(String[] args) {
        P obj = new Q();
        obj.m();
    }
}`, options: ['P.m P.n', 'P.m Q.n', 'Q.n', 'Compile error'], answer: 1, explain: 'm() is inherited from P, but the call n() inside it is still dispatched on the actual object (a Q), so Q.n runs.' },
  { id: 'q33', m: 2, topic: 'overriding', kind: 'mcq', q: 'A method declared final in a superclass…', options: ['Cannot be called', 'Cannot be overloaded', 'Cannot be overridden', 'Must be static'], answer: 2, explain: 'final prevents a subclass from overriding the method.' },
  { id: 'q34', m: 2, topic: 'overriding', kind: 'mcq', q: 'Dynamic method dispatch decides which overridden method to run based on…', options: ['The type of the reference variable', 'The type of the object at run time', 'The order of declaration', 'The access modifier'], answer: 1, explain: 'At run time Java looks at the actual object, not the declared reference type.' },
  // ---- Module 3
  { id: 'q35', m: 3, topic: 'packages', kind: 'mcq', q: 'Which statement must be the first line of a source file that belongs to a package?', options: ['import', 'package', 'class', 'public'], answer: 1, explain: 'The package declaration must come before imports and classes.' },
  { id: 'q36', m: 3, topic: 'packages', kind: 'mcq', q: 'Which package is imported into every Java program automatically?', options: ['java.util', 'java.io', 'java.lang', 'java.awt'], answer: 2, explain: 'java.lang (String, Math, System, wrapper classes…) is always available.' },
  { id: 'q37', m: 3, topic: 'packages', kind: 'mcq', q: 'A protected member of class A in package p1 is accessible from…', options: ['Only A', 'Only classes in p1', 'Classes in p1 and subclasses of A in other packages', 'Every class'], answer: 2, explain: 'protected = package access + access from subclasses anywhere.' },
  { id: 'q38', m: 3, topic: 'interfaces', kind: 'mcq', q: 'Variables declared in an interface are implicitly…', options: ['private', 'public static final', 'protected', 'instance variables'], answer: 1, explain: 'Interface fields are constants: public, static and final.' },
  { id: 'q39', m: 3, topic: 'interfaces', kind: 'output', q: 'What does this print?', code: `interface Greet {
    String PREFIX = "Hi ";
    String greet(String n);
}
class English implements Greet {
    public String greet(String n) { return PREFIX + n; }
}
class Formal implements Greet {
    public String greet(String n) { return "Good day, " + n; }
}
public class Main {
    public static void main(String[] args) {
        Greet g = new English();
        System.out.print(g.greet("Anu") + " | ");
        g = new Formal();
        System.out.println(g.greet("Anu"));
    }
}`, options: ['Hi Anu | Hi Anu', 'Hi Anu | Good day, Anu', 'Good day, Anu | Hi Anu', 'Compile error'], answer: 1, explain: 'An interface reference calls the implementation of whatever object it currently refers to.' },
  { id: 'q40', m: 3, topic: 'interfaces', kind: 'mcq', q: 'Which is TRUE?', options: ['An interface can have constructors', 'A class can implement only one interface', 'An interface can extend multiple interfaces', 'Interface methods are private by default'], answer: 2, explain: 'interface C extends A, B { } is legal. Interfaces have no constructors and their methods are public.' },
  { id: 'q41', m: 3, topic: 'exceptions', kind: 'output', q: 'What does this print?', code: prog('try {\n    int[] a = new int[2];\n    a[2] = 5;\n    System.out.print("A ");\n} catch (ArithmeticException e) {\n    System.out.print("B ");\n} catch (ArrayIndexOutOfBoundsException e) {\n    System.out.print("C ");\n} finally {\n    System.out.print("D ");\n}\nSystem.out.println("E");'), options: ['A D E', 'C D E', 'B C D E', 'C E'], answer: 1, explain: 'a[2] throws ArrayIndexOutOfBoundsException (A is skipped), the second catch prints C, finally prints D, then E.' },
  { id: 'q42', m: 3, topic: 'exceptions', kind: 'output', q: 'What does this print?', code: `public class Main {
    static int test() {
        try {
            return 1;
        } finally {
            System.out.print("finally ");
        }
    }
    public static void main(String[] args) {
        System.out.println(test());
    }
}`, options: ['1', 'finally 1', '1 finally', 'Compile error'], answer: 1, explain: 'The finally block runs before the method actually returns, so "finally " is printed before main prints 1.' },
  { id: 'q43', m: 3, topic: 'exceptions', kind: 'mcq', q: 'Which of these is a checked exception?', options: ['ArithmeticException', 'NullPointerException', 'IOException', 'NumberFormatException'], answer: 2, explain: 'IOException extends Exception but not RuntimeException, so the compiler checks it.' },
  { id: 'q44', m: 3, topic: 'exceptions', kind: 'output', q: 'What does this print?', code: `class LowBalance extends Exception {
    LowBalance(String m) { super(m); }
}
public class Main {
    static void withdraw(int bal, int amt) throws LowBalance {
        if (amt > bal) throw new LowBalance("Need " + (amt - bal) + " more");
        System.out.println("Done");
    }
    public static void main(String[] args) {
        try {
            withdraw(500, 200);
            withdraw(500, 800);
        } catch (LowBalance e) {
            System.out.println(e.getMessage());
        }
    }
}`, options: ['Done\nNeed 300 more', 'Need 300 more', 'Done', 'Done\nLowBalance'], answer: 0, explain: 'The first call succeeds and prints Done; the second throws, and getMessage() returns the text passed to super.' },
  { id: 'q45', m: 3, topic: 'exceptions', kind: 'mcq', q: 'What is the difference between throw and throws?', options: ['No difference', 'throw raises an exception; throws declares exceptions in a method header', 'throws raises an exception; throw declares it', 'throw is used only for checked exceptions'], answer: 1, explain: '`throw new X()` actually throws; `void m() throws X` only declares.' },
  { id: 'q46', m: 3, topic: 'patterns', kind: 'mcq', q: 'Which is essential for a Singleton class?', options: ['A public constructor', 'A private constructor and a static method that returns the single instance', 'Extending an abstract class', 'Implementing Cloneable'], answer: 1, explain: 'The private constructor blocks new from outside; getInstance() hands out the one object.' },
  { id: 'q47', m: 3, topic: 'patterns', kind: 'mcq', q: 'The Adapter pattern is used to…', options: ['Create only one object', 'Make incompatible interfaces work together', 'Notify many observers', 'Build complex objects step by step'], answer: 1, explain: 'An adapter wraps an existing class and exposes the interface the client expects.' },
  // ---- Module 4
  { id: 'q48', m: 4, topic: 'solid', kind: 'mcq', q: '"A class should have only one reason to change" is the…', options: ['Open/Closed Principle', 'Single Responsibility Principle', 'Liskov Substitution Principle', 'Dependency Inversion Principle'], answer: 1, explain: 'That is the definition of SRP.' },
  { id: 'q49', m: 4, topic: 'solid', kind: 'mcq', q: 'Adding a new Shape class without editing AreaCalculator follows…', options: ['Interface Segregation', 'Open/Closed', 'Single Responsibility', 'Liskov Substitution'], answer: 1, explain: 'The calculator is closed for modification but open for extension through new Shape implementations.' },
  { id: 'q50', m: 4, topic: 'swing', kind: 'mcq', q: 'Which statement about Swing is FALSE?', options: ['Swing components are lightweight', 'Swing supports pluggable look and feel', 'Swing components use native OS peers', 'Swing is in javax.swing'], answer: 2, explain: 'Native peers are an AWT feature; Swing components are drawn in pure Java.' },
  { id: 'q51', m: 4, topic: 'swing', kind: 'mcq', q: 'What is the default layout manager of a JFrame\'s content pane?', options: ['FlowLayout', 'GridLayout', 'BorderLayout', 'CardLayout'], answer: 2, explain: 'JFrame uses BorderLayout; JPanel uses FlowLayout.' },
  { id: 'q52', m: 4, topic: 'swing', kind: 'mcq', q: 'In MVC, which part stores the data/state?', options: ['Model', 'View', 'Controller', 'Delegate'], answer: 0, explain: 'The Model holds state; the View displays it; the Controller handles input.' },
  { id: 'q53', m: 4, topic: 'swing', kind: 'mcq', q: 'new GridLayout(2, 3) arranges components in…', options: ['2 columns and 3 rows', '2 rows and 3 columns', 'A single row', 'Five regions'], answer: 1, explain: 'GridLayout(rows, cols): 2 rows × 3 columns of equal cells.' },
  { id: 'q54', m: 4, topic: 'events', kind: 'mcq', q: 'Which method must a class implement to handle button clicks via ActionListener?', options: ['itemStateChanged', 'actionPerformed', 'mouseClicked', 'windowClosing'], answer: 1, explain: 'ActionListener declares a single method: actionPerformed(ActionEvent e).' },
  { id: 'q55', m: 4, topic: 'events', kind: 'mcq', q: 'In the delegation event model, a listener receives events only if it…', options: ['Extends the source class', 'Is registered with the source and implements the listener interface', 'Is declared static', 'Is in the same package'], answer: 1, explain: 'Registration (addXxxListener) plus implementing the interface are both required.' },
  { id: 'q56', m: 4, topic: 'events', kind: 'mcq', q: 'What is the advantage of WindowAdapter over WindowListener?', options: ['It is faster', 'You override only the methods you need', 'It handles mouse events too', 'It does not need registration'], answer: 1, explain: 'Adapters provide empty implementations of every interface method.' },
  { id: 'q57', m: 4, topic: 'jdbc', kind: 'mcq', q: 'Which method runs a SELECT and returns rows?', options: ['executeUpdate()', 'executeQuery()', 'execute()', 'getConnection()'], answer: 1, explain: 'executeQuery returns a ResultSet; executeUpdate returns an int row count.' },
  { id: 'q58', m: 4, topic: 'jdbc', kind: 'mcq', q: 'Which JDBC driver type is written entirely in Java and talks to the database directly?', options: ['Type 1', 'Type 2', 'Type 3', 'Type 4'], answer: 3, explain: 'Type 4 (thin) drivers convert JDBC calls straight into the database protocol.' },
  { id: 'q59', m: 4, topic: 'jdbc', kind: 'mcq', q: 'Correct order of JDBC steps?', options: ['Statement → Connection → Driver → ResultSet', 'Load driver → Connection → Statement → execute → ResultSet → close', 'Connection → Load driver → ResultSet → Statement', 'ResultSet → Statement → Connection'], answer: 1, explain: 'Load/register the driver, connect, create a statement, execute, process results, close.' },
  { id: 'q60', m: 4, topic: 'jdbc', kind: 'mcq', q: 'Why is PreparedStatement safer than building SQL with string concatenation?', options: ['It encrypts the database', 'Parameters are bound separately, preventing SQL injection', 'It never throws SQLException', 'It does not need a connection'], answer: 1, explain: '? placeholders keep user input as data, never as SQL code.' },
];
