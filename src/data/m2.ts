import type { Topic } from './types';

export const M2: Topic[] = [
  {
    id: 'overloading', module: 2, title: 'Method Overloading, Objects & Recursion',
    summary: 'Compile-time polymorphism through method and constructor overloading, passing and returning objects, and recursive methods.',
    subtopics: ['Method overloading', 'Using objects as parameters', 'Argument passing', 'Returning objects', 'Recursion'],
    takeaways: [
      'Overloading: same method name, different parameter lists (number, type or order of parameters).',
      'The return type alone cannot distinguish overloaded methods.',
      'Overload resolution happens at compile time — static (compile-time) polymorphism.',
      'Java is always pass-by-value: primitives copy the value; objects copy the reference.',
      'A method can return an object, e.g. a new modified copy of the current object.',
      'Recursion = a method calling itself; it needs a base case to stop.',
    ],
    anims: ['trace:recursion', 'trace:passing'],
    sections: [
      {
        id: 'method-overloading', title: 'Method overloading',
        blocks: [
          { t: 'p', text: 'Two or more methods in the same class can share a name as long as their **parameter declarations differ**. When an overloaded method is called, Java picks the version whose parameters match the arguments. If no exact match exists, automatic type conversion (e.g. int → double) is tried.' },
          { t: 'code', title: 'Overloading demo', code: `class OverloadDemo {
    void test() {
        System.out.println("No parameters");
    }
    void test(int a) {
        System.out.println("a: " + a);
    }
    void test(int a, int b) {
        System.out.println("a and b: " + a + " " + b);
    }
    double test(double a) {
        System.out.println("double a: " + a);
        return a * a;
    }
}

public class Main {
    public static void main(String[] args) {
        OverloadDemo ob = new OverloadDemo();
        ob.test();
        ob.test(10);
        ob.test(10, 20);
        double result = ob.test(123.25);
        System.out.println("Result of ob.test(123.25): " + result);
    }
}` },
          { t: 'code', title: 'Area of shapes using overloading', input: '7\n4 5\n6 3', code: `import java.util.Scanner;

class Shapes {
    void area(double r) {
        System.out.println("Area of circle = " + (3.14 * r * r));
    }
    void area(double l, double b) {
        System.out.println("Area of rectangle = " + (l * b));
    }
    void area(int base, int height) {
        System.out.println("Area of triangle = " + (0.5 * base * height));
    }
}

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        Shapes s = new Shapes();
        System.out.print("Radius: ");
        s.area(sc.nextDouble());
        System.out.print("Length and breadth: ");
        s.area(sc.nextDouble(), sc.nextDouble());
        System.out.print("Base and height: ");
        s.area(sc.nextInt(), sc.nextInt());
    }
}` },
          { t: 'callout', kind: 'warn', text: '`int sum(int a)` and `double sum(int a)` cannot coexist — the compiler cannot tell which one a call means. Parameters must differ.' },
          { t: 'p', text: '**Constructors can be overloaded too** — see the Box class in Module 1 with `Box()`, `Box(double len)` and `Box(double w, double h, double d)`.' },
        ],
      },
      {
        id: 'objects-params', title: 'Objects as parameters and argument passing',
        blocks: [
          { t: 'table', head: ['Call by value (primitive argument)', 'Call by reference (object argument)'], rows: [
            ['A copy of the value is passed', 'A copy of the reference is passed'], ['Changes inside the method do not affect the caller', 'Changes to the object\'s fields are seen by the caller'], ['`void f(int x)`', '`void f(Test ob)`'],
          ] },
          { t: 'code', title: 'Call by value vs passing an object', trace: true, code: `class Test {
    int a, b;
    Test(int i, int j) { a = i; b = j; }

    void meth(Test o) {          // object passed: fields can change
        o.a *= 2;
        o.b /= 2;
    }
    void meth(int i, int j) {    // primitives passed: only copies change
        i *= 2;
        j /= 2;
    }
}

public class Main {
    public static void main(String[] args) {
        Test ob = new Test(15, 20);
        int a = 15, b = 20;
        ob.meth(a, b);
        System.out.println("a and b after call: " + a + " " + b);
        System.out.println("ob.a and ob.b before call: " + ob.a + " " + ob.b);
        ob.meth(ob);
        System.out.println("ob.a and ob.b after call: " + ob.a + " " + ob.b);
    }
}` },
          { t: 'code', title: 'Comparing objects passed as parameters', code: `class Test {
    int a, b;
    Test(int i, int j) { a = i; b = j; }
    boolean equalTo(Test o) {
        return o.a == a && o.b == b;
    }
}

public class Main {
    public static void main(String[] args) {
        Test ob1 = new Test(100, 22);
        Test ob2 = new Test(100, 22);
        Test ob3 = new Test(-1, -1);
        System.out.println("ob1 == ob2: " + ob1.equalTo(ob2));
        System.out.println("ob1 == ob3: " + ob1.equalTo(ob3));
    }
}` },
        ],
      },
      {
        id: 'returning', title: 'Returning objects',
        blocks: [
          { t: 'code', title: 'A method that returns a new object', code: `class Test {
    int a;
    Test(int i) { a = i; }
    Test incrByTen() {
        Test temp = new Test(a + 10);
        return temp;
    }
}

public class Main {
    public static void main(String[] args) {
        Test ob1 = new Test(2);
        Test ob2 = ob1.incrByTen();
        System.out.println("ob1.a: " + ob1.a);
        System.out.println("ob2.a: " + ob2.a);
        ob2 = ob2.incrByTen();
        System.out.println("ob2.a after second increase: " + ob2.a);
    }
}` },
          { t: 'code', title: 'Sum of two complex numbers', code: `class Complex {
    double real, imag;
    Complex(double r, double i) { real = r; imag = i; }
    Complex add(Complex c) {
        return new Complex(real + c.real, imag + c.imag);
    }
    void show() {
        System.out.println(real + " + " + imag + "i");
    }
}

public class Main {
    public static void main(String[] args) {
        Complex c1 = new Complex(3.5, 2.0);
        Complex c2 = new Complex(1.5, 4.5);
        Complex sum = c1.add(c2);
        System.out.print("Sum = ");
        sum.show();
    }
}` },
        ],
      },
      {
        id: 'recursion', title: 'Recursion',
        blocks: [
          { t: 'p', text: 'A **recursive method** calls itself. Every call gets its own stack frame with its own local variables. A **base case** stops the recursion; without it the stack fills up and Java throws `StackOverflowError`.' },
          { t: 'code', title: 'Factorial and Fibonacci', trace: true, code: `public class Main {
    static int fact(int n) {
        if (n == 1) return 1;          // base case
        return n * fact(n - 1);        // recursive case
    }
    static int fib(int n) {
        if (n <= 1) return n;
        return fib(n - 1) + fib(n - 2);
    }
    public static void main(String[] args) {
        System.out.println("Factorial of 4 is " + fact(4));
        System.out.print("Fibonacci: ");
        for (int i = 0; i < 8; i++) System.out.print(fib(i) + " ");
        System.out.println();
    }
}` },
          { t: 'code', title: 'Print array elements recursively', code: `class RecTest {
    int[] values;
    RecTest(int i) { values = new int[i]; }

    void printArray(int i) {
        if (i == 0) return;
        printArray(i - 1);
        System.out.println("[" + (i - 1) + "] " + values[i - 1]);
    }
}

public class Main {
    public static void main(String[] args) {
        RecTest ob = new RecTest(5);
        for (int i = 0; i < 5; i++) ob.values[i] = i * 10;
        ob.printArray(5);
    }
}` },
        ],
      },
    ],
  },
  {
    id: 'static-final-inner', module: 2, title: 'Static Members, final & Inner Classes',
    summary: 'Class-level (static) variables, methods and blocks, final variables, and the four kinds of nested classes.',
    subtopics: ['Static members', 'Final variables', 'Inner classes'],
    takeaways: [
      'A static variable has one copy shared by all objects; it belongs to the class.',
      'Static methods can be called without an object, can only use static data directly and cannot use this or super.',
      'A static block runs once, when the class is first loaded — before main.',
      'A final variable is a constant: it can be assigned only once.',
      'Inner (non-static nested) classes can access all members of the outer object, even private ones.',
      'Static nested, inner, local and anonymous classes are the four kinds of nested class.',
    ],
    anims: ['trace:static'],
    sections: [
      {
        id: 'static', title: 'Static members',
        blocks: [
          { t: 'diagram', id: 'static-shared', caption: 'One static copy, many instance copies' },
          { t: 'code', title: 'Static variable, method and block', code: `class UseStatic {
    static int a = 3;
    static int b;

    static void meth(int x) {
        System.out.println("x = " + x);
        System.out.println("a = " + a);
        System.out.println("b = " + b);
    }
    static {
        System.out.println("Static block initialized.");
        b = a * 4;
    }
}

public class Main {
    public static void main(String[] args) {
        UseStatic.meth(42);
    }
}` },
          { t: 'code', title: 'Counting objects with a static variable', trace: true, code: `class Student {
    static int count = 0;      // shared by all students
    int rollNo;                // one per student
    String name;

    Student(String name) {
        count++;
        rollNo = count;
        this.name = name;
    }
    static void showCount() {
        System.out.println("Students created: " + count);
    }
}

public class Main {
    public static void main(String[] args) {
        Student s1 = new Student("Anu");
        Student s2 = new Student("Binu");
        Student s3 = new Student("Cinu");
        System.out.println(s3.name + " has roll no " + s3.rollNo);
        Student.showCount();
    }
}` },
          { t: 'table', caption: 'Static vs instance', head: ['Static member', 'Instance member'], rows: [
            ['Belongs to the class', 'Belongs to each object'], ['One copy shared by all objects', 'Separate copy per object'], ['Accessed as `ClassName.member`', 'Accessed as `object.member`'], ['Static methods cannot use `this`/`super`', 'Instance methods can'],
          ] },
          { t: 'callout', kind: 'exam', title: 'Why can\'t this/super be used in a static method?', text: 'A static method runs without any object, so there is no "current object" for `this` (or its superclass part `super`) to refer to.' },
        ],
      },
      {
        id: 'final', title: 'Final variables',
        blocks: [
          { t: 'list', items: ['`final int MAX = 100;` — value fixed after first assignment (a constant). By convention named in UPPER_CASE.', 'A **blank final** field can be assigned once inside every constructor.', 'A `final` parameter cannot be changed inside the method.', '`final` on methods and classes is covered under inheritance.'] },
          { t: 'code', title: 'final variables', code: `class Circle {
    static final double PI = 3.14159;
    final double radius;           // blank final: set once in constructor

    Circle(double r) { radius = r; }

    double area() { return PI * radius * radius; }

    void grow(final int by) {
        // by = 5;   // error: final parameter by may not be assigned
        System.out.println("Would grow by " + by);
    }
}

public class Main {
    public static void main(String[] args) {
        Circle c = new Circle(2);
        System.out.println("Area = " + c.area());
        c.grow(3);
        // c.radius = 10;  // error: cannot assign a value to final variable radius
    }
}` },
        ],
      },
      {
        id: 'inner', title: 'Inner (nested) classes',
        blocks: [
          { t: 'table', head: ['Kind', 'Declared', 'Key point'], rows: [
            ['Static nested class', '`static class B` inside A', 'Cannot use A\'s instance members directly; create as `new A.B()`'], ['Inner (non-static) class', '`class B` inside A', 'Has full access to A\'s members, even private'], ['Local class', 'Inside a method', 'Visible only within that block'], ['Anonymous class', '`new Interface() { … }`', 'No name; defined and instantiated in one expression'],
          ] },
          { t: 'code', title: 'Inner and static nested classes', code: `class Outer {
    private int outer_x = 100;

    void test() {
        Inner inner = new Inner();
        inner.display();
    }

    class Inner {                       // inner class
        int y = 10;
        void display() {
            System.out.println("display: outer_x = " + outer_x);
        }
    }

    static class Nested {               // static nested class
        void show() {
            System.out.println("Inside static nested class");
        }
    }
}

public class Main {
    public static void main(String[] args) {
        Outer outer = new Outer();
        outer.test();
        Outer.Inner in = outer.new Inner();
        System.out.println("Inner y = " + in.y);
        Outer.Nested n = new Outer.Nested();
        n.show();
    }
}` },
          { t: 'code', title: 'Local and anonymous classes', code: `interface Greeting {
    void greet(String name);
}

public class Main {
    public static void main(String[] args) {
        class Local {                          // local class
            void hello() { System.out.println("Hello from a local class"); }
        }
        new Local().hello();

        Greeting g = new Greeting() {          // anonymous class
            public void greet(String name) {
                System.out.println("Good morning, " + name);
            }
        };
        g.greet("Meera");
    }
}` },
        ],
      },
    ],
  },
  {
    id: 'inheritance', module: 2, title: 'Inheritance & the super Keyword',
    summary: 'Superclasses and subclasses, the types of inheritance, the super keyword, protected members and the order in which constructors run.',
    subtopics: ['Super class & sub class', 'Types of inheritance', 'The super keyword', 'protected members', 'Calling order of constructors'],
    takeaways: [
      'class B extends A — B inherits all non-private members of A ("B is an A").',
      'Java supports single, multilevel and hierarchical inheritance with classes; multiple inheritance only through interfaces.',
      'super(args) calls the superclass constructor and must be the first statement.',
      'super.member reaches a superclass field or method hidden/overridden by the subclass.',
      'protected members are visible in the same package and in subclasses in any package.',
      'Constructors execute from the top of the hierarchy down: superclass first, then subclass.',
    ],
    anims: ['trace:ctor-order', 'trace:super'],
    sections: [
      {
        id: 'basics', title: 'Superclass and subclass',
        blocks: [
          { t: 'syntax', code: `class SubClass extends SuperClass {
    // extra fields and methods
}` },
          { t: 'diagram', id: 'uml-boxweight', caption: 'BoxWeight is a Box' },
          { t: 'code', title: 'Box and BoxWeight', code: `class Box {
    double width, height, depth;
    Box(double w, double h, double d) {
        width = w; height = h; depth = d;
    }
    double volume() { return width * height * depth; }
}

class BoxWeight extends Box {
    double weight;
    BoxWeight(double w, double h, double d, double m) {
        super(w, h, d);          // call superclass constructor
        weight = m;
    }
}

public class Main {
    public static void main(String[] args) {
        BoxWeight mybox1 = new BoxWeight(10, 20, 15, 34.3);
        BoxWeight mybox2 = new BoxWeight(2, 3, 4, 0.076);
        System.out.println("Volume of mybox1 is " + mybox1.volume());
        System.out.println("Weight of mybox1 is " + mybox1.weight);
        System.out.println("Volume of mybox2 is " + mybox2.volume());
        System.out.println("Weight of mybox2 is " + mybox2.weight);

        Box plainbox = mybox1;   // superclass reference to subclass object
        System.out.println("Volume via Box ref is " + plainbox.volume());
        // plainbox.weight      // error: Box has no member weight
    }
}` },
          { t: 'callout', kind: 'idea', text: 'A **superclass reference can refer to a subclass object**, but it can only access members the superclass knows about. This is the foundation of runtime polymorphism.' },
        ],
      },
      {
        id: 'types', title: 'Types of inheritance',
        blocks: [
          { t: 'diagram', id: 'inheritance-types' },
          { t: 'table', head: ['Type', 'Shape', 'Supported with classes?'], rows: [
            ['Single', 'A → B', 'Yes'], ['Multilevel', 'A → B → C', 'Yes'], ['Hierarchical', 'A → B, A → C', 'Yes'], ['Multiple', 'A, B → C', 'No — only via interfaces'], ['Hybrid', 'Mix of the above', 'Only via interfaces'],
          ] },
          { t: 'callout', kind: 'exam', title: 'Does Java support multiple inheritance?', text: 'Not with classes: if two superclasses had a method with the same signature, the subclass could not decide which to inherit (the *diamond problem*). A class can, however, implement many interfaces.' },
          { t: 'code', title: 'Hierarchical inheritance: Person → Student, Teacher', code: `class Person {
    String name;
    int age;
    Person(String name, int age) { this.name = name; this.age = age; }
    void displayPerson() {
        System.out.println("Name: " + name + ", Age: " + age);
    }
}

class Student extends Person {
    String course;
    Student(String n, int a, String c) { super(n, a); course = c; }
    void display() {
        displayPerson();
        System.out.println("Course: " + course);
    }
}

class Teacher extends Person {
    String subject;
    double salary;
    Teacher(String n, int a, String s, double sal) { super(n, a); subject = s; salary = sal; }
    void display() {
        displayPerson();
        System.out.println("Subject: " + subject + ", Salary: " + salary);
    }
}

public class Main {
    public static void main(String[] args) {
        new Student("Arjun", 19, "B.Tech CSE").display();
        new Teacher("Dr. Leena", 45, "OOP", 85000).display();
    }
}` },
          { t: 'code', title: 'Multilevel inheritance', code: `class Box {
    double width, height, depth;
    Box(double w, double h, double d) { width = w; height = h; depth = d; }
    double volume() { return width * height * depth; }
}
class BoxWeight extends Box {
    double weight;
    BoxWeight(double w, double h, double d, double m) { super(w, h, d); weight = m; }
}
class Shipment extends BoxWeight {
    double cost;
    Shipment(double w, double h, double d, double m, double c) {
        super(w, h, d, m);
        cost = c;
    }
}

public class Main {
    public static void main(String[] args) {
        Shipment s = new Shipment(10, 20, 15, 10, 3.41);
        System.out.println("Volume is " + s.volume());
        System.out.println("Weight is " + s.weight);
        System.out.println("Shipping cost: $" + s.cost);
    }
}` },
        ],
      },
      {
        id: 'super', title: 'The super keyword',
        blocks: [
          { t: 'list', ordered: true, items: ['`super(args)` — calls the immediate superclass constructor; must be the first statement in the subclass constructor.', '`super.member` — accesses a superclass member hidden by a subclass member with the same name.', '`super.method()` — calls the superclass version of an overridden method.'] },
          { t: 'code', title: 'super to reach hidden members', trace: true, code: `class A {
    int i;
    void show() { System.out.println("A's show: i = " + i); }
}

class B extends A {
    int i;                   // hides A's i

    B(int a, int b) {
        super.i = a;         // i in A
        i = b;               // i in B
    }
    void show() {
        System.out.println("i in superclass: " + super.i);
        System.out.println("i in subclass: " + i);
        super.show();        // call A's version
    }
}

public class Main {
    public static void main(String[] args) {
        B subOb = new B(1, 2);
        subOb.show();
    }
}` },
        ],
      },
      {
        id: 'protected', title: 'protected members',
        blocks: [
          { t: 'p', text: 'A `protected` member is accessible inside its own package (like default access) **and** in subclasses even when they are in a different package. It is the usual choice for data that subclasses need but outside code should not touch.' },
          { t: 'code', title: 'protected access in a subclass', code: `class Vehicle {
    protected String brand = "Generic";
    protected int speed;
    protected void honk() { System.out.println("Beep beep!"); }
}

class Car extends Vehicle {
    String model = "Sedan";
    void info() {
        speed = 120;                  // inherited protected field
        honk();                       // inherited protected method
        System.out.println(brand + " " + model + " at " + speed + " km/h");
    }
}

public class Main {
    public static void main(String[] args) {
        new Car().info();
    }
}` },
        ],
      },
      {
        id: 'ctor-order', title: 'Calling order of constructors',
        blocks: [
          { t: 'p', text: 'In a class hierarchy constructors complete in order of derivation — **from superclass to subclass**. If `super()` is not written, Java inserts an implicit call to the superclass\'s no-argument constructor.' },
          { t: 'code', title: 'Constructor order in a multilevel hierarchy', trace: true, code: `class A {
    A() { System.out.println("Inside A's constructor."); }
}
class B extends A {
    B() { System.out.println("Inside B's constructor."); }
}
class C extends B {
    C() { System.out.println("Inside C's constructor."); }
}

public class Main {
    public static void main(String[] args) {
        C c = new C();
    }
}` },
        ],
      },
    ],
  },
  {
    id: 'overriding', module: 2, title: 'Method Overriding & Dynamic Dispatch',
    summary: 'Redefining inherited methods, runtime polymorphism through dynamic method dispatch, abstract classes in a hierarchy and the uses of final with inheritance.',
    subtopics: ['Method overriding', 'Dynamic method dispatch', 'Using final with inheritance'],
    takeaways: [
      'Overriding: subclass method with the same name, parameters and return type as the superclass method.',
      'The overriding method cannot have weaker access (public cannot become private).',
      'Dynamic method dispatch: the JVM chooses the overridden method by the object\'s actual type at run time.',
      'A superclass reference + overridden method = runtime polymorphism.',
      'final method → cannot be overridden; final class → cannot be inherited.',
      'static, private and final methods are not overridden.',
    ],
    anims: ['trace:dispatch', 'trace:figure'],
    sections: [
      {
        id: 'override', title: 'Method overriding',
        blocks: [
          { t: 'code', title: 'Overriding show()', code: `class A {
    int i, j;
    A(int a, int b) { i = a; j = b; }
    void show() {
        System.out.println("i and j: " + i + " " + j);
    }
}

class B extends A {
    int k;
    B(int a, int b, int c) { super(a, b); k = c; }
    void show() {                       // overrides A's show()
        super.show();
        System.out.println("k: " + k);
    }
}

public class Main {
    public static void main(String[] args) {
        B subOb = new B(1, 2, 3);
        subOb.show();
    }
}` },
          { t: 'table', caption: 'Overloading vs overriding', head: ['Method overloading', 'Method overriding'], rows: [
            ['Same name, different parameters', 'Same name, same parameters, same return type'], ['Within one class (or inherited)', 'Between superclass and subclass'], ['Compile-time (static) polymorphism', 'Run-time (dynamic) polymorphism'], ['Return type may differ', 'Return type must be the same (or a subtype)'], ['static, private and final methods can be overloaded', 'static, private and final methods cannot be overridden'],
          ] },
        ],
      },
      {
        id: 'dispatch', title: 'Dynamic method dispatch',
        blocks: [
          { t: 'p', text: '**Dynamic method dispatch** is the mechanism by which a call to an overridden method is resolved at **run time**, not compile time. When an overridden method is called through a superclass reference, Java looks at the *type of the object* being referred to — not the type of the reference variable — to decide which version runs.' },
          { t: 'code', title: 'Dynamic method dispatch', trace: true, code: `class A {
    void callme() { System.out.println("Inside A's callme method"); }
}
class B extends A {
    void callme() { System.out.println("Inside B's callme method"); }
}
class C extends A {
    void callme() { System.out.println("Inside C's callme method"); }
}

public class Main {
    public static void main(String[] args) {
        A a = new A();
        B b = new B();
        C c = new C();
        A r;            // reference of type A

        r = a; r.callme();
        r = b; r.callme();
        r = c; r.callme();
    }
}` },
          { t: 'diagram', id: 'uml-figure', caption: 'Figure hierarchy used for area()' },
          { t: 'code', title: 'Runtime polymorphism with an abstract class', code: `abstract class Figure {
    double dim1, dim2;
    Figure(double a, double b) { dim1 = a; dim2 = b; }
    abstract double area();
}

class Rectangle extends Figure {
    Rectangle(double a, double b) { super(a, b); }
    double area() {
        System.out.println("Inside Area for Rectangle.");
        return dim1 * dim2;
    }
}

class Triangle extends Figure {
    Triangle(double a, double b) { super(a, b); }
    double area() {
        System.out.println("Inside Area for Triangle.");
        return dim1 * dim2 / 2;
    }
}

public class Main {
    public static void main(String[] args) {
        Figure[] figs = { new Rectangle(9, 5), new Triangle(10, 8) };
        for (Figure f : figs)
            System.out.println("Area is " + f.area());
    }
}` },
          { t: 'code', title: 'Shape → Circle, Triangle, Square (draw/erase)', code: `class Shape {
    void draw() { System.out.println("Drawing Shape"); }
    void erase() { System.out.println("Erasing Shape"); }
}
class Circle extends Shape {
    void draw() { System.out.println("Drawing Circle"); }
    void erase() { System.out.println("Erasing Circle"); }
}
class Triangle extends Shape {
    void draw() { System.out.println("Drawing Triangle"); }
    void erase() { System.out.println("Erasing Triangle"); }
}
class Square extends Shape {
    void draw() { System.out.println("Drawing Square"); }
    void erase() { System.out.println("Erasing Square"); }
}

public class Main {
    public static void main(String[] args) {
        Shape[] shapes = { new Circle(), new Triangle(), new Square() };
        for (Shape s : shapes) {
            s.draw();
            s.erase();
        }
    }
}` },
        ],
      },
      {
        id: 'final-inherit', title: 'Using final with inheritance',
        blocks: [
          { t: 'table', head: ['Use', 'Effect', 'Example'], rows: [
            ['final variable', 'Constant — cannot be reassigned', '`final int MAX = 10;`'], ['final method', 'Cannot be overridden by subclasses', '`final void meth() { }`'], ['final class', 'Cannot be inherited', '`final class A { }` — e.g. `String`'],
          ] },
          { t: 'code', title: 'final method and final class', code: `class A {
    final void meth() {
        System.out.println("This is a final method.");
    }
}

class B extends A {
    // void meth() { }   // error: meth() in B cannot override meth() in A
    void other() { System.out.println("B adds a new method."); }
}

final class Constants {
    static final int MAX_USERS = 100;
}
// class More extends Constants { }   // error: cannot inherit from final Constants

public class Main {
    public static void main(String[] args) {
        B b = new B();
        b.meth();
        b.other();
        System.out.println("MAX_USERS = " + Constants.MAX_USERS);
    }
}`, note: 'Uncomment either marked line in the compiler to see the javac error.' },
          { t: 'callout', kind: 'exam', title: 'Can final be used with an abstract class?', text: '**No.** An abstract class exists only to be extended, while final forbids extension — `final abstract class X` is a compile error.' },
        ],
      },
    ],
  },
];
