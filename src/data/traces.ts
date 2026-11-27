import type { TraceDemo } from './types';

export const TRACES: TraceDemo[] = [
  { id: 'trace:operators', topic: 'data-types', title: 'Increment operators step by step', desc: 'Watch x, y and z change as postfix and prefix ++ run, and see integer vs real division.', code: `public class Main {
    public static void main(String[] args) {
        int x = 10;
        int y = x++;
        int z = ++x;
        int q = 7 / 2;
        double r = 7.0 / 2;
        boolean big = (z > y) && (q < 4);
        System.out.println(x + " " + y + " " + z + " " + q + " " + r + " " + big);
    }
}` },
  { id: 'trace:loops', topic: 'control', title: 'Reverse a number with a while loop', desc: 'Follow digit, rev and temp through every iteration of the loop.', code: `public class Main {
    public static void main(String[] args) {
        int num = 472;
        int temp = num, rev = 0;
        while (temp != 0) {
            int digit = temp % 10;
            rev = rev * 10 + digit;
            temp = temp / 10;
        }
        System.out.println("Reverse of " + num + " is " + rev);
    }
}` },
  { id: 'trace:arrays', topic: 'arrays-strings', title: 'Array on the heap', desc: 'An array is an object: the variable on the stack holds a reference to the elements on the heap.', code: `public class Main {
    public static void main(String[] args) {
        int[] marks = new int[4];
        marks[0] = 78;
        marks[1] = 91;
        marks[3] = 66;
        int[] copy = marks;
        copy[2] = 50;
        int sum = 0;
        for (int m : marks) sum += m;
        System.out.println("Sum = " + sum);
    }
}` },
  { id: 'trace:objects', topic: 'classes-objects', title: 'Stack vs heap: creating objects', desc: 'new allocates the object on the heap; the reference variable lives in main\'s stack frame. Assigning a reference copies the arrow, not the object. Setting a reference to null leaves the object for the garbage collector once nothing points to it.', code: `class Box {
    double width, height;
    Box(double w, double h) {
        width = w;
        height = h;
    }
    double area() {
        return width * height;
    }
}

public class Main {
    public static void main(String[] args) {
        Box b1 = new Box(4, 5);
        Box b2 = new Box(2, 3);
        Box b3 = b1;
        b3.width = 10;
        double a = b1.area();
        b1 = null;
        b2 = null;
        System.out.println("Area = " + a);
    }
}` },
  { id: 'trace:this', topic: 'classes-objects', title: 'this and constructor chaining', desc: 'this(...) hands control to another constructor of the same class; this.name refers to the field, not the parameter.', code: `class Student {
    String name;
    int age;
    Student(String name, int age) {
        this.name = name;
        this.age = age;
    }
    Student(String name) {
        this(name, 18);
    }
}

public class Main {
    public static void main(String[] args) {
        Student s = new Student("Bob");
        System.out.println(s.name + " " + s.age);
    }
}` },
  { id: 'trace:recursion', topic: 'overloading', title: 'Recursion: factorial on the call stack', desc: 'Every call to fact pushes a new frame with its own n. The frames unwind as each call returns its result.', code: `public class Main {
    static int fact(int n) {
        if (n == 1)
            return 1;
        int smaller = fact(n - 1);
        return n * smaller;
    }
    public static void main(String[] args) {
        int result = fact(4);
        System.out.println("4! = " + result);
    }
}` },
  { id: 'trace:passing', topic: 'overloading', title: 'Pass-by-value vs passing an object', desc: 'The int parameter is a copy — changing it does nothing to the caller. The object parameter is a copy of the reference, so both arrows point at the same object.', code: `class Counter {
    int value;
}

public class Main {
    static void bump(int n) {
        n = n + 100;
    }
    static void bump(Counter c) {
        c.value = c.value + 100;
    }
    public static void main(String[] args) {
        int x = 5;
        Counter cnt = new Counter();
        cnt.value = 5;
        bump(x);
        bump(cnt);
        System.out.println(x + " " + cnt.value);
    }
}` },
  { id: 'trace:static', topic: 'static-final-inner', title: 'One static copy, many objects', desc: 'count lives with the class (shown as a static field) and is shared; every object gets its own id.', code: `class Ticket {
    static int count = 0;
    int id;
    Ticket() {
        count++;
        id = count;
    }
}

public class Main {
    public static void main(String[] args) {
        Ticket t1 = new Ticket();
        Ticket t2 = new Ticket();
        Ticket t3 = new Ticket();
        System.out.println(t3.id + " of " + Ticket.count);
    }
}` },
  { id: 'trace:ctor-order', topic: 'inheritance', title: 'Constructor calling order', desc: 'new C() starts C\'s constructor, which first calls B\'s (implicit super()), which first calls A\'s. Bodies finish top-down: A, then B, then C.', code: `class A {
    A() {
        System.out.println("A's constructor");
    }
}
class B extends A {
    B() {
        System.out.println("B's constructor");
    }
}
class C extends B {
    C() {
        System.out.println("C's constructor");
    }
}

public class Main {
    public static void main(String[] args) {
        C obj = new C();
    }
}` },
  { id: 'trace:super', topic: 'inheritance', title: 'super(...) builds the superclass part', desc: 'BoxWeight\'s constructor passes the dimensions up to Box with super(w, h, d) before setting its own weight field.', code: `class Box {
    double width, height, depth;
    Box(double w, double h, double d) {
        width = w;
        height = h;
        depth = d;
    }
    double volume() {
        return width * height * depth;
    }
}
class BoxWeight extends Box {
    double weight;
    BoxWeight(double w, double h, double d, double m) {
        super(w, h, d);
        weight = m;
    }
}

public class Main {
    public static void main(String[] args) {
        BoxWeight bw = new BoxWeight(2, 3, 4, 1.5);
        System.out.println(bw.volume() + " " + bw.weight);
    }
}` },
  { id: 'trace:dispatch', topic: 'overriding', title: 'Dynamic method dispatch', desc: 'The same call r.callme() runs different code depending on which object r refers to at run time — watch the frame name change.', code: `class A {
    void callme() {
        System.out.println("Inside A's callme");
    }
}
class B extends A {
    void callme() {
        System.out.println("Inside B's callme");
    }
}
class C extends A {
    void callme() {
        System.out.println("Inside C's callme");
    }
}

public class Main {
    public static void main(String[] args) {
        A r;
        r = new A();
        r.callme();
        r = new B();
        r.callme();
        r = new C();
        r.callme();
    }
}` },
  { id: 'trace:figure', topic: 'overriding', title: 'Abstract class + runtime polymorphism', desc: 'A Figure reference holds a Rectangle and then a Triangle; area() dispatches to the right subclass each time.', code: `abstract class Figure {
    double d1, d2;
    Figure(double a, double b) {
        d1 = a;
        d2 = b;
    }
    abstract double area();
}
class Rectangle extends Figure {
    Rectangle(double a, double b) { super(a, b); }
    double area() { return d1 * d2; }
}
class Triangle extends Figure {
    Triangle(double a, double b) { super(a, b); }
    double area() { return d1 * d2 / 2; }
}

public class Main {
    public static void main(String[] args) {
        Figure f = new Rectangle(9, 5);
        double a1 = f.area();
        f = new Triangle(10, 8);
        double a2 = f.area();
        System.out.println(a1 + " " + a2);
    }
}` },
  { id: 'trace:interface', topic: 'interfaces', title: 'Calling through an interface reference', desc: 'c has the interface type Callback; it can point at any implementing object and the matching callback() runs.', code: `interface Callback {
    void callback(int p);
}
class Client implements Callback {
    public void callback(int p) {
        System.out.println("Client got " + p);
    }
}
class AnotherClient implements Callback {
    public void callback(int p) {
        System.out.println("Another got " + (p * p));
    }
}

public class Main {
    public static void main(String[] args) {
        Callback c = new Client();
        c.callback(7);
        c = new AnotherClient();
        c.callback(7);
    }
}` },
  { id: 'trace:exception', topic: 'exceptions', title: 'Stack unwinding to a catch block', desc: 'divide() throws; it has no handler, so its frame is popped and Java keeps searching down the stack until main\'s catch matches.', code: `public class Main {
    static int divide(int a, int b) {
        int q = a / b;
        return q;
    }
    static int compute(int x) {
        int r = divide(x, 0);
        return r + 1;
    }
    public static void main(String[] args) {
        try {
            int v = compute(42);
            System.out.println("Result " + v);
        } catch (ArithmeticException e) {
            System.out.println("Caught: " + e.getMessage());
        }
        System.out.println("Program continues");
    }
}` },
  { id: 'trace:finally', topic: 'exceptions', title: 'finally runs on every path', desc: 'One call returns early, one throws — the finally block runs in both cases before control leaves the method.', code: `public class Main {
    static void early() {
        try {
            System.out.println("early: returning");
            return;
        } finally {
            System.out.println("early: finally");
        }
    }
    static void fails() {
        try {
            throw new IllegalStateException("oops");
        } finally {
            System.out.println("fails: finally");
        }
    }
    public static void main(String[] args) {
        early();
        try {
            fails();
        } catch (IllegalStateException e) {
            System.out.println("main caught " + e.getMessage());
        }
    }
}` },
  { id: 'trace:singleton', topic: 'patterns', title: 'Only one Singleton object', desc: 'The first getInstance() call creates the object; the second returns the same reference — both variables point at one heap object.', code: `class Singleton {
    private static Singleton instance;
    private Singleton() {
        System.out.println("created");
    }
    static Singleton getInstance() {
        if (instance == null)
            instance = new Singleton();
        return instance;
    }
}

public class Main {
    public static void main(String[] args) {
        Singleton a = Singleton.getInstance();
        Singleton b = Singleton.getInstance();
        System.out.println(a == b);
    }
}` },
];
