import type { Topic } from './types';

export const M3: Topic[] = [
  {
    id: 'packages', module: 3, title: 'Packages',
    summary: 'Grouping related classes into packages, the CLASSPATH, how access modifiers behave across packages, and importing classes.',
    subtopics: ['Defining a package', 'CLASSPATH', 'Access protection', 'Importing packages'],
    takeaways: [
      'A package is a namespace (folder) that groups related classes and interfaces.',
      'package name; must be the first statement in the source file.',
      'The directory structure must match the package name (mypack → folder mypack).',
      'CLASSPATH tells the JVM and javac where to look for packages and classes.',
      'import pkg.ClassName; or import pkg.*; — java.lang is imported automatically.',
      'Packages prevent name clashes, control access and make code easier to find and reuse.',
    ],
    anims: [],
    sections: [
      {
        id: 'define', title: 'Defining a package',
        blocks: [
          { t: 'p', text: 'Java has **built-in packages** (`java.lang`, `java.util`, `java.io`, `java.awt`, `javax.swing`, `java.sql`, `java.net` …) and **user-defined packages**. A package name is written in lowercase and can be hierarchical: `package college.cse.oop;` lives in the folder `college/cse/oop`.' },
          { t: 'diagram', id: 'package-tree', caption: 'Package hierarchy mirrors the folder structure' },
          { t: 'syntax', title: 'mypack/Balance.java', code: `package mypack;

public class Balance {
    String name;
    double bal;

    public Balance(String n, double b) {
        name = n;
        bal = b;
    }
    public void show() {
        if (bal < 0) System.out.print("--> ");
        System.out.println(name + ": $" + bal);
    }
}` },
          { t: 'syntax', title: 'TestBalance.java (outside the package)', code: `import mypack.Balance;

class TestBalance {
    public static void main(String[] args) {
        Balance test = new Balance("J. J. Jaspers", 99.88);
        test.show();
    }
}` },
          { t: 'syntax', title: 'Compile and run', code: `C:\\MyPrograms> javac mypack\\Balance.java
C:\\MyPrograms> javac TestBalance.java
C:\\MyPrograms> java TestBalance
J. J. Jaspers: $99.88` },
          { t: 'callout', kind: 'note', title: 'Why the compiler here runs one file', text: 'Package programs need several source files in matching folders, so this page shows them as listings. The Java compiler on this site runs a single Main.java — put all classes in one file (without package statements) to experiment.' },
          { t: 'table', caption: 'Advantages of packages', head: ['Benefit', 'Explanation'], rows: [
            ['Reusability', 'Classes in a package can be imported into any program'], ['No name conflicts', '`college.Student` and `school.Student` can coexist'], ['Access protection', 'Default and protected members are package-scoped'], ['Organisation', 'Related classes are easy to locate and maintain'],
          ] },
        ],
      },
      {
        id: 'classpath', title: 'CLASSPATH',
        blocks: [
          { t: 'p', text: 'The Java run-time looks for packages in three places: the **current working directory**, the directories listed in the **CLASSPATH environment variable**, and a path given with the **-classpath / -cp** option.' },
          { t: 'syntax', code: `set CLASSPATH=C:\\MyPrograms\\Java          (Windows)
export CLASSPATH=/home/user/java          (Linux)
java -cp C:\\MyPrograms\\Java mypack.AccountBalance` },
          { t: 'callout', kind: 'exam', text: 'If a class is in package `MyPack` stored at `C:\\MyPrograms\\Java\\MyPack`, the class path must point to `C:\\MyPrograms\\Java` — the folder that *contains* MyPack, not MyPack itself.' },
        ],
      },
      {
        id: 'access', title: 'Access protection',
        blocks: [
          { t: 'diagram', id: 'access-matrix', caption: 'Class member access' },
          { t: 'list', items: ['**private** — visible only inside its own class.', '**default** (no modifier) — visible to any class in the same package.', '**protected** — same package + subclasses in other packages.', '**public** — visible everywhere.', 'A top-level class can only be `public` or default.'] },
        ],
      },
      {
        id: 'import', title: 'Importing packages',
        blocks: [
          { t: 'syntax', code: `import java.util.Scanner;     // one class
import java.util.*;           // every public class in java.util
java.util.Date d = new java.util.Date();   // fully qualified name, no import needed` },
          { t: 'syntax', title: 'Scenario: classes Man and Woman in packages pack1 and pack2', code: `// pack1/Man.java
package pack1;
public class Man {
    public void show() { System.out.println("I am a Man from pack1"); }
}

// pack2/Woman.java
package pack2;
public class Woman {
    public void show() { System.out.println("I am a Woman from pack2"); }
}

// Main.java
import pack1.Man;
import pack2.Woman;
public class Main {
    public static void main(String[] args) {
        new Man().show();
        new Woman().show();
    }
}` },
          { t: 'code', title: 'Using built-in packages', input: 'Kerala', code: `import java.util.Scanner;
import java.util.Vector;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);          // java.util
        System.out.print("Enter a word: ");
        String w = sc.next();
        Vector<Character> v = new Vector<>();         // java.util
        for (char c : w.toCharArray()) v.add(c);
        System.out.println("Characters: " + v);
        System.out.println("Square root of 2: " + Math.sqrt(2));  // java.lang: no import
    }
}` },
        ],
      },
    ],
  },
  {
    id: 'interfaces', module: 3, title: 'Interfaces',
    summary: 'Defining and implementing interfaces, accessing implementations through interface references, extending interfaces, and how they differ from abstract classes.',
    subtopics: ['Interfaces vs abstract classes', 'Defining an interface', 'Implementing interfaces', 'Interface references', 'Extending interfaces'],
    takeaways: [
      'An interface specifies what a class must do, not how — a contract of method signatures.',
      'Interface methods are implicitly public abstract; variables are implicitly public static final.',
      'A class implements an interface and must define all its methods as public.',
      'A class can implement many interfaces — this is how Java achieves multiple inheritance.',
      'An interface reference can hold any object that implements it; calls are dispatched at run time.',
      'One interface can extend one or more other interfaces.',
    ],
    anims: ['trace:interface'],
    sections: [
      {
        id: 'define', title: 'Defining and implementing an interface',
        blocks: [
          { t: 'syntax', code: `access interface Name {
    returnType method1(parameterList);      // public abstract
    type CONSTANT = value;                  // public static final
}

class ClassName [extends SuperClass] implements Interface1, Interface2 {
    // must implement every method of the interfaces (as public)
}` },
          { t: 'code', title: 'Callback interface with two implementations', trace: true, code: `interface Callback {
    void callback(int param);
}

class Client implements Callback {
    public void callback(int p) {
        System.out.println("callback called with " + p);
    }
    void nonIfaceMeth() {
        System.out.println("Classes that implement interfaces may also define other members.");
    }
}

class AnotherClient implements Callback {
    public void callback(int p) {
        System.out.println("Another version of callback");
        System.out.println("p squared is " + (p * p));
    }
}

public class Main {
    public static void main(String[] args) {
        Callback c = new Client();     // interface reference
        AnotherClient ob = new AnotherClient();
        c.callback(42);
        c = ob;                        // now refers to AnotherClient
        c.callback(42);
    }
}` },
          { t: 'code', title: 'Shape interface: area of different shapes', code: `interface Shape {
    double PI = 3.14159;           // public static final
    double area();
    String name();
}

class Circle implements Shape {
    double r;
    Circle(double r) { this.r = r; }
    public double area() { return PI * r * r; }
    public String name() { return "Circle"; }
}

class Rectangle implements Shape {
    double l, b;
    Rectangle(double l, double b) { this.l = l; this.b = b; }
    public double area() { return l * b; }
    public String name() { return "Rectangle"; }
}

class Square implements Shape {
    double side;
    Square(double s) { side = s; }
    public double area() { return side * side; }
    public String name() { return "Square"; }
}

public class Main {
    public static void main(String[] args) {
        Shape[] shapes = { new Circle(2), new Rectangle(4, 5), new Square(3) };
        for (Shape s : shapes)
            System.out.printf("%-10s area = %.2f%n", s.name(), s.area());
    }
}` },
          { t: 'code', title: 'Multiple inheritance through interfaces', code: `interface Printable {
    void print();
}
interface Showable {
    void show();
}

class Document implements Printable, Showable {
    public void print() { System.out.println("Printing document..."); }
    public void show() { System.out.println("Showing document..."); }
}

public class Main {
    public static void main(String[] args) {
        Document d = new Document();
        d.print();
        d.show();
        Printable p = d;
        Showable s = d;
        p.print();
        s.show();
    }
}` },
        ],
      },
      {
        id: 'extend', title: 'Extending interfaces',
        blocks: [
          { t: 'code', title: 'One interface extends another', code: `interface A {
    void meth1();
    void meth2();
}

interface B extends A {           // B inherits meth1 and meth2
    void meth3();
}

class MyClass implements B {
    public void meth1() { System.out.println("Implement meth1()."); }
    public void meth2() { System.out.println("Implement meth2()."); }
    public void meth3() { System.out.println("Implement meth3()."); }
}

public class Main {
    public static void main(String[] args) {
        MyClass ob = new MyClass();
        ob.meth1();
        ob.meth2();
        ob.meth3();
    }
}` },
          { t: 'code', title: 'Interface constants shared by several classes', code: `interface ItemConstants {
    int MAX_ITEMS = 50;
    double TAX_RATE = 0.18;
}

class Billing implements ItemConstants {
    double total(double price, int qty) {
        if (qty > MAX_ITEMS) qty = MAX_ITEMS;
        return price * qty * (1 + TAX_RATE);
    }
}

public class Main {
    public static void main(String[] args) {
        Billing b = new Billing();
        System.out.println("Total for 3 items at 100: " + b.total(100, 3));
        System.out.println("Max items allowed: " + ItemConstants.MAX_ITEMS);
    }
}` },
        ],
      },
      {
        id: 'vs-abstract', title: 'Interface vs abstract class',
        blocks: [
          { t: 'table', head: ['Abstract class', 'Interface'], rows: [
            ['Declared with `abstract class`', 'Declared with `interface`'], ['Can have abstract and concrete methods', 'Methods are abstract by default (default/static methods allowed since Java 8)'], ['Can have instance variables of any kind', 'Only public static final constants'], ['Can have constructors', 'No constructors'],
            ['Members can be private, protected, …', 'Members are public'], ['A class extends only one abstract class', 'A class can implement many interfaces'], ['Uses `extends`', 'Uses `implements`'], ['Partial abstraction (0–100%)', 'Full abstraction (100%)'],
          ] },
          { t: 'callout', kind: 'exam', title: 'extends vs implements', text: '`extends`: class → class, or interface → interface. `implements`: class → interface. A class may extend one class *and* implement several interfaces in the same declaration.' },
        ],
      },
    ],
  },
  {
    id: 'exceptions', module: 3, title: 'Exception Handling',
    summary: 'Checked and unchecked exceptions, try/catch, multiple and nested catch, throw, throws, finally, Java\'s built-in exceptions and custom exceptions.',
    subtopics: ['Checked exceptions', 'Unchecked exceptions', 'try block and catch clause', 'Multiple catch clauses', 'Nested try statements', 'throw, throws and finally', 'Built-in exceptions', 'Custom exceptions'],
    takeaways: [
      'An exception is an abnormal condition at run time; unhandled, it terminates the program with a stack trace.',
      'Throwable → Exception (recoverable) and Error (serious, e.g. StackOverflowError).',
      'Checked exceptions (IOException, SQLException …) must be caught or declared with throws; unchecked ones (RuntimeException subclasses) need not.',
      'catch blocks are checked in order — put subclasses before superclasses.',
      'throw raises an exception object; throws in a method header declares what it may throw.',
      'finally always runs, whether or not an exception occurred — used to release resources.',
    ],
    anims: ['trace:exception', 'trace:finally'],
    sections: [
      {
        id: 'basics', title: 'Exceptions and the hierarchy',
        blocks: [
          { t: 'p', text: 'When an error occurs inside a method, Java **creates an exception object** and **throws** it. The run-time system searches back down the call stack for a handler (`catch`). If none is found, the default handler prints the exception and a stack trace and the program ends.' },
          { t: 'diagram', id: 'exception-hierarchy', caption: 'The Throwable family' },
          { t: 'code', title: 'An uncaught exception', code: `public class Main {
    static void subroutine() {
        int d = 0;
        int a = 10 / d;
    }
    public static void main(String[] args) {
        System.out.println("Before the call");
        subroutine();
        System.out.println("This line never runs");
    }
}` },
          { t: 'table', caption: 'Checked vs unchecked exceptions', head: ['Checked', 'Unchecked'], rows: [
            ['Checked at compile time', 'Not checked at compile time'], ['Subclasses of Exception (except RuntimeException)', 'Subclasses of RuntimeException (and Error)'], ['Must be caught or declared with `throws`', 'Handling is optional'], ['IOException, FileNotFoundException, SQLException, ClassNotFoundException, InterruptedException', 'ArithmeticException, NullPointerException, ArrayIndexOutOfBoundsException, NumberFormatException, ClassCastException'], ['Usually caused by conditions outside the program', 'Usually caused by programming mistakes'],
          ] },
        ],
      },
      {
        id: 'try-catch', title: 'try, catch and multiple catch clauses',
        blocks: [
          { t: 'syntax', code: `try {
    // code that may throw
} catch (ExceptionType1 e) {
    // handler for ExceptionType1
} catch (ExceptionType2 e) {
    // handler for ExceptionType2
} finally {
    // always executed
}` },
          { t: 'code', title: 'Catching ArithmeticException', trace: true, code: `public class Main {
    public static void main(String[] args) {
        int d, a;
        try {
            d = 0;
            a = 42 / d;
            System.out.println("This will not be printed.");
        } catch (ArithmeticException e) {
            System.out.println("Division by zero: " + e);
        }
        System.out.println("After catch statement.");
    }
}` },
          { t: 'code', title: 'Multiple catch clauses', args: '', code: `public class Main {
    public static void main(String[] args) {
        try {
            int a = args.length;
            System.out.println("a = " + a);
            int b = 42 / a;
            int[] c = { 1 };
            c[42] = 99;
        } catch (ArithmeticException e) {
            System.out.println("Divide by 0: " + e);
        } catch (ArrayIndexOutOfBoundsException e) {
            System.out.println("Array index oob: " + e);
        }
        System.out.println("After try/catch blocks.");
    }
}`, note: 'Run it once with no arguments, then type a value such as 5 in the Arguments box.' },
          { t: 'callout', kind: 'warn', title: 'Order matters', text: 'A `catch (Exception e)` placed before `catch (ArithmeticException e)` makes the second one unreachable — javac reports an error. Always list subclasses first.' },
          { t: 'code', title: 'Quotient of two integers — handling all possible exceptions', input: '25\n0', code: `import java.util.InputMismatchException;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        try {
            System.out.print("Enter dividend: ");
            int a = sc.nextInt();
            System.out.print("Enter divisor: ");
            int b = sc.nextInt();
            System.out.println("Quotient = " + (a / b));
        } catch (ArithmeticException e) {
            System.out.println("Error: cannot divide by zero");
        } catch (InputMismatchException e) {
            System.out.println("Error: please enter whole numbers only");
        } finally {
            System.out.println("Program complete.");
        }
    }
}` },
        ],
      },
      {
        id: 'nested', title: 'Nested try statements',
        blocks: [
          { t: 'p', text: 'A `try` can sit inside another `try`. If the inner `try` has no matching `catch`, the exception moves outward to the next enclosing `try` — and so on until one matches or the default handler is reached.' },
          { t: 'code', title: 'Nested try', args: 'One', code: `public class Main {
    public static void main(String[] args) {
        try {
            int a = args.length;
            int b = 42 / a;                 // ArithmeticException if no args
            System.out.println("a = " + a);
            try {
                if (a == 1) a = a / (a - a);    // division by zero
                if (a == 2) {
                    int[] c = { 1 };
                    c[42] = 99;                   // out of bounds
                }
            } catch (ArrayIndexOutOfBoundsException e) {
                System.out.println("Array index out-of-bounds: " + e);
            }
        } catch (ArithmeticException e) {
            System.out.println("Divide by 0: " + e);
        }
    }
}`, note: 'Try with no arguments, one argument and two arguments.' },
        ],
      },
      {
        id: 'throw-throws-finally', title: 'throw, throws and finally',
        blocks: [
          { t: 'code', title: 'throw and rethrow', trace: true, code: `public class Main {
    static void demoproc() {
        try {
            throw new NullPointerException("demo");
        } catch (NullPointerException e) {
            System.out.println("Caught inside demoproc.");
            throw e;                 // rethrow the exception
        }
    }
    public static void main(String[] args) {
        try {
            demoproc();
        } catch (NullPointerException e) {
            System.out.println("Recaught: " + e);
        }
    }
}` },
          { t: 'code', title: 'throws: declaring a checked exception', code: `public class Main {
    static void throwOne() throws IllegalAccessException {
        System.out.println("Inside throwOne.");
        throw new IllegalAccessException("demo");
    }
    public static void main(String[] args) {
        try {
            throwOne();
        } catch (IllegalAccessException e) {
            System.out.println("Caught " + e);
        }
    }
}`, note: 'Remove "throws IllegalAccessException" and run again: javac reports an unreported exception.' },
          { t: 'code', title: 'finally always runs', trace: true, code: `public class Main {
    static void procA() {
        try {
            System.out.println("inside procA");
            throw new RuntimeException("demo");
        } finally {
            System.out.println("procA's finally");
        }
    }
    static void procB() {
        try {
            System.out.println("inside procB");
            return;
        } finally {
            System.out.println("procB's finally");
        }
    }
    static void procC() {
        try {
            System.out.println("inside procC");
        } finally {
            System.out.println("procC's finally");
        }
    }
    public static void main(String[] args) {
        try {
            procA();
        } catch (Exception e) {
            System.out.println("Exception caught");
        }
        procB();
        procC();
    }
}` },
          { t: 'table', caption: 'throw vs throws', head: ['throw', 'throws'], rows: [
            ['Statement that actually raises an exception', 'Clause in a method header'], ['Followed by an exception **object**: `throw new X()`', 'Followed by exception **class names**: `throws X, Y`'], ['Used inside a method body', 'Used in a method declaration'], ['Throws one exception at a time', 'Can declare several exceptions'], ['Mainly to raise custom or rethrown exceptions', 'Mainly to pass checked exceptions to the caller'],
          ] },
          { t: 'diagram', id: 'try-flow', caption: 'Flow of control through try-catch-finally' },
        ],
      },
      {
        id: 'builtin', title: 'Java\'s built-in exceptions',
        blocks: [
          { t: 'table', caption: 'Common unchecked exceptions (java.lang)', head: ['Exception', 'Thrown when'], rows: [
            ['ArithmeticException', 'Arithmetic error such as integer divide-by-zero'], ['ArrayIndexOutOfBoundsException', 'Array index is negative or ≥ length'], ['StringIndexOutOfBoundsException', 'String index outside the string'], ['NullPointerException', 'Using a null reference'], ['NumberFormatException', 'Invalid string-to-number conversion'], ['ClassCastException', 'Invalid object cast'], ['NegativeArraySizeException', 'Array created with a negative size'], ['IllegalArgumentException', 'Illegal argument passed to a method'],
          ] },
          { t: 'table', caption: 'Common checked exceptions', head: ['Exception', 'Thrown when'], rows: [
            ['ClassNotFoundException', 'Class not found (e.g. JDBC driver missing)'], ['IllegalAccessException', 'Access to a class is denied'], ['InterruptedException', 'A thread is interrupted'], ['IOException / FileNotFoundException', 'Input/output failure'], ['SQLException', 'Database access error'], ['CloneNotSupportedException', 'Cloning an object that is not Cloneable'],
          ] },
          { t: 'code', title: 'Three common exceptions', code: `public class Main {
    public static void main(String[] args) {
        try {
            int n = Integer.parseInt("12a");
        } catch (NumberFormatException e) {
            System.out.println("1. " + e);
        }
        try {
            int x = 5 / 0;
        } catch (ArithmeticException e) {
            System.out.println("2. " + e);
        }
        try {
            int[] arr = new int[3];
            arr[3] = 10;
        } catch (ArrayIndexOutOfBoundsException e) {
            System.out.println("3. " + e);
        }
    }
}` },
        ],
      },
      {
        id: 'custom', title: 'Custom (user-defined) exceptions',
        blocks: [
          { t: 'p', text: 'Create your own exception by **extending Exception** (checked) or **RuntimeException** (unchecked). Pass a message to `super(message)` or override `toString()`.' },
          { t: 'code', title: 'InvalidAgeException from a command-line argument', args: '15', code: `class InvalidAgeException extends Exception {
    InvalidAgeException(String msg) {
        super(msg);
    }
}

public class Main {
    static void checkAge(int age) throws InvalidAgeException {
        if (age < 18)
            throw new InvalidAgeException("Age " + age + " is below 18: not eligible to vote");
        System.out.println("Age " + age + ": eligible to vote");
    }
    public static void main(String[] args) {
        try {
            int age = Integer.parseInt(args[0]);
            checkAge(age);
        } catch (InvalidAgeException e) {
            System.out.println("Caught: " + e.getMessage());
        }
    }
}` },
          { t: 'code', title: 'Average of command-line numbers with a custom exception', args: '90 120 150', code: `class AverageException extends Exception {
    double avg;
    AverageException(double a) { avg = a; }
    public String toString() {
        return "AverageException: average " + avg + " exceeds 100";
    }
}

public class Main {
    public static void main(String[] args) {
        try {
            int sum = 0;
            for (String s : args) sum += Integer.parseInt(s);
            double avg = (double) sum / args.length;
            if (avg > 100) throw new AverageException(avg);
            System.out.println("Average = " + avg);
        } catch (AverageException e) {
            System.out.println(e);
        } catch (NumberFormatException e) {
            System.out.println("Please pass whole numbers only");
        }
    }
}` },
          { t: 'code', title: 'NegativeException for user input', input: '-7', code: `import java.util.Scanner;

class NegativeException extends Exception {
    NegativeException(int n) {
        super("Negative number entered: " + n);
    }
}

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.print("Enter a positive number: ");
        int n = sc.nextInt();
        try {
            if (n < 0) throw new NegativeException(n);
            System.out.println("Square root = " + Math.sqrt(n));
        } catch (NegativeException e) {
            System.out.println(e.getMessage());
        }
    }
}` },
        ],
      },
    ],
  },
  {
    id: 'patterns', module: 3, title: 'Design Patterns: Singleton & Adapter',
    summary: 'An introduction to design patterns in Java through the Singleton (creational) and Adapter (structural) patterns.',
    subtopics: ['Design patterns', 'Singleton pattern', 'Adapter pattern'],
    takeaways: [
      'A design pattern is a proven, reusable solution to a common software design problem.',
      'Singleton ensures a class has only one instance and gives a global access point to it.',
      'Singleton recipe: private constructor + private static instance + public static getInstance().',
      'Adapter converts the interface of one class into another interface that clients expect.',
      'Adapter lets classes with incompatible interfaces work together without changing them.',
    ],
    anims: ['trace:singleton'],
    sections: [
      {
        id: 'intro', title: 'What is a design pattern?',
        blocks: [
          { t: 'table', head: ['Category', 'Concern', 'Examples'], rows: [
            ['Creational', 'How objects are created', 'Singleton, Factory, Builder'], ['Structural', 'How classes and objects are composed', 'Adapter, Decorator, Facade'], ['Behavioural', 'How objects communicate', 'Observer, Strategy, Iterator'],
          ] },
        ],
      },
      {
        id: 'singleton', title: 'Singleton pattern (creational)',
        blocks: [
          { t: 'diagram', id: 'uml-singleton' },
          { t: 'code', title: 'Lazy singleton', trace: true, code: `class Singleton {
    private static Singleton instance;      // the one and only object
    private int counter = 0;

    private Singleton() {                   // no one else can call new
        System.out.println("Singleton instance created");
    }

    public static Singleton getInstance() {
        if (instance == null)
            instance = new Singleton();     // created on first use
        return instance;
    }

    public int nextNumber() { return ++counter; }
}

public class Main {
    public static void main(String[] args) {
        Singleton s1 = Singleton.getInstance();
        Singleton s2 = Singleton.getInstance();
        System.out.println("s1 == s2 ? " + (s1 == s2));
        System.out.println(s1.nextNumber());
        System.out.println(s2.nextNumber());
        // Singleton s3 = new Singleton();   // error: Singleton() has private access
    }
}` },
          { t: 'list', items: ['**Uses:** logging, configuration settings, database connection manager, caches.', '**Eager initialisation:** `private static final Singleton INSTANCE = new Singleton();` — created when the class loads.', '**Lazy initialisation:** created inside `getInstance()` only when first needed.'] },
        ],
      },
      {
        id: 'adapter', title: 'Adapter pattern (structural)',
        blocks: [
          { t: 'diagram', id: 'uml-adapter' },
          { t: 'list', items: ['**Target** — the interface the client expects (`MediaPlayer`).', '**Adaptee** — an existing class with an incompatible interface (`AdvancedMediaPlayer`).', '**Adapter** — implements Target and translates calls to the Adaptee (`MediaAdapter`).', '**Client** — works only with the Target interface (`AudioPlayer`).'] },
          { t: 'code', title: 'Media player adapter', code: `interface MediaPlayer {                    // Target
    void play(String audioType, String fileName);
}

class AdvancedMediaPlayer {                  // Adaptee
    void playVlc(String fileName) { System.out.println("Playing vlc file: " + fileName); }
    void playMp4(String fileName) { System.out.println("Playing mp4 file: " + fileName); }
}

class MediaAdapter implements MediaPlayer {  // Adapter
    AdvancedMediaPlayer advanced = new AdvancedMediaPlayer();
    public void play(String audioType, String fileName) {
        if (audioType.equalsIgnoreCase("vlc")) advanced.playVlc(fileName);
        else if (audioType.equalsIgnoreCase("mp4")) advanced.playMp4(fileName);
    }
}

class AudioPlayer implements MediaPlayer {   // Client
    MediaAdapter adapter = new MediaAdapter();
    public void play(String audioType, String fileName) {
        if (audioType.equalsIgnoreCase("mp3"))
            System.out.println("Playing mp3 file: " + fileName);
        else if (audioType.equalsIgnoreCase("vlc") || audioType.equalsIgnoreCase("mp4"))
            adapter.play(audioType, fileName);
        else
            System.out.println("Invalid media. " + audioType + " format not supported");
    }
}

public class Main {
    public static void main(String[] args) {
        AudioPlayer player = new AudioPlayer();
        player.play("mp3", "beyond_the_horizon.mp3");
        player.play("mp4", "alone.mp4");
        player.play("vlc", "far_far_away.vlc");
        player.play("avi", "mind_me.avi");
    }
}` },
          { t: 'callout', kind: 'idea', title: 'Real-world analogy', text: 'A travel plug adapter: your laptop charger (client) expects one socket shape (target); the hotel wall socket (adaptee) is different; the adapter sits between them so neither has to change.' },
        ],
      },
    ],
  },
];
