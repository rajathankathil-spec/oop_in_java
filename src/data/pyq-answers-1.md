@@ p1
Java source is not compiled to machine code for one processor. The compiler `javac` turns it into **bytecode**, a compact instruction set for an imaginary machine, the Java Virtual Machine. Each operating system has its own JVM that knows how to run that bytecode.

```
Hello.java  --javac-->  Hello.class (bytecode)  --JVM-->  Windows / Linux / macOS
```

- The `.class` file is the same on every platform, so it is compiled once and carried anywhere. This is why Java is called **Write Once, Run Anywhere**.
- Only the JVM is platform specific. Moving to a new platform needs a new JVM, not a change to the program.
- Sizes of primitive types are fixed by the language (an `int` is always 32 bits), so results do not depend on the machine.
- Bytecode is also verified by the JVM before it runs, which keeps downloaded code safe.

@@ p2
### JVM (Java Virtual Machine)
The JVM is the software machine that loads and runs bytecode. Its parts are:
- **Class loader** brings `.class` files into memory.
- **Memory areas** hold the method area, heap, stacks and registers.
- **Execution engine** runs the bytecode using an interpreter, the JIT compiler and the garbage collector.

### JIT (Just-In-Time) compiler
Interpreting bytecode one instruction at a time is slow. The JIT compiler watches for code that runs often (hot code) and compiles it to native machine code once, so later calls run at native speed.

### Steps in Java compilation
1. Write the source in `Hello.java`.
2. `javac Hello.java` checks syntax and types and produces `Hello.class` (bytecode).
3. `java Hello` starts the JVM, which loads the class, verifies it and executes it.

### JDK, JRE and JVM
| | JDK | JRE | JVM |
|---|---|---|---|
| Full form | Java Development Kit | Java Runtime Environment | Java Virtual Machine |
| Contains | JRE + compiler (`javac`) + tools | JVM + core libraries | Class loader, execution engine |
| Used for | Writing and compiling programs | Running programs | Executing bytecode |

JDK contains JRE, and JRE contains JVM.

@@ p3
### Robust
Java is robust because it is built to avoid and handle errors:
- **Strong typing** and compile-time checking catch many mistakes before the program runs.
- **Exception handling** (`try`, `catch`, `finally`) deals with run-time errors.
- **Automatic garbage collection** frees memory, so there are no memory leaks or dangling references.
- **No pointers**, so no invalid memory access.

### Java buzzwords
| Buzzword | Meaning |
|---|---|
| Simple | Small, familiar syntax; no pointers, operator overloading or header files |
| Object-oriented | Everything is built from classes and objects |
| Platform independent | Bytecode runs on any JVM |
| Secure | No pointers, bytecode verifier and a security manager |
| Robust | Strong typing, exceptions and garbage collection |
| Multithreaded | Built-in support for running tasks concurrently |
| Architecture neutral | Behaviour does not depend on the processor |
| Portable | Fixed sizes of primitive types |
| High performance | JIT compiler gives near-native speed |
| Distributed | Networking classes for working across machines |
| Dynamic | Classes are loaded when they are needed |

For a 4 or 6 mark question, write any four or six rows with one line each.

@@ p4
```java
public static void main(String[] args)
```
- **public**: the JVM calls `main` from outside the class, so it must be visible everywhere. With any other access level the JVM could not call it.
- **static**: the JVM must call `main` before any object exists. A static method belongs to the class, so it runs without creating an object.
- **void**: `main` returns nothing to the JVM, because the JVM has no use for a return value.
- `String[] args` receives the command-line arguments.

@@ p4.2
A Java program is organised in these parts, in this order:
1. **Documentation / comments** describing the program.
2. **Package statement** (optional) naming the package.
3. **Import statements** for classes from other packages.
4. **Class definitions**, each with data members and methods.
5. **The `main` class** containing `public static void main(String[] args)`, where execution starts.

```java
package demo;                 // package statement
import java.util.Scanner;     // import statement

public class Main {           // class definition
    int count;                // data member
    void show() { }           // method
    public static void main(String[] args) {   // entry point
        System.out.println("Hello");
    }
}
```

@@ p5
Java has **eight primitive data types** and everything else is a reference type.

| Type | Size | Range / values | Example |
|---|---|---|---|
| `byte` | 1 byte | -128 to 127 | `byte b = 10;` |
| `short` | 2 bytes | -32,768 to 32,767 | `short s = 500;` |
| `int` | 4 bytes | about -2.1 billion to 2.1 billion | `int n = 42;` |
| `long` | 8 bytes | very large integers | `long l = 99999L;` |
| `float` | 4 bytes | single precision decimal | `float f = 2.5f;` |
| `double` | 8 bytes | double precision decimal | `double d = 3.14;` |
| `char` | 2 bytes | one Unicode character | `char c = 'A';` |
| `boolean` | 1 bit (true/false) | `true` or `false` | `boolean ok = true;` |

### Literals
A literal is a fixed value written in the source.
- **Integer literal**: `100`, `0x1F` (hex), `017` (octal), `100L` (long)
- **Floating-point literal**: `3.14`, `2.5f`, `1.2e3`
- **Character literal**: `'A'`, `'\n'`
- **String literal**: `"Java"`
- **Boolean literal**: `true`, `false`
- **null literal**: `null`

Each primitive also has a **wrapper class** (`Integer`, `Double`, `Character`, ...) so it can be used as an object.

@@ p6
### Object-oriented concepts
- **Abstraction**: showing only what is essential and hiding the details. A `Car` can be driven without knowing how the engine works.
- **Encapsulation**: binding data and the methods that use it into one class and controlling access with `private` fields and public getters and setters.
- **Inheritance**: a class acquires the fields and methods of another using `extends`, which gives reuse (`class Dog extends Animal`).
- **Polymorphism**: one name, many forms. Method overloading is compile-time, method overriding is run-time.

```java
class Animal { void sound() { System.out.println("..."); } }
class Dog extends Animal { void sound() { System.out.println("Woof"); } }   // inheritance + polymorphism
```

### Function-oriented vs object-oriented design
| Point | Function-oriented | Object-oriented |
|---|---|---|
| Basic unit | Functions (procedures) | Objects (data and methods together) |
| Approach | Top-down, divide the task into functions | Bottom-up, identify objects and their interactions |
| Data | Shared global data, functions act on it | Data hidden inside objects |
| Reuse | Limited | High, through inheritance and polymorphism |
| Maintenance | Harder, a change to data affects many functions | Easier, changes stay inside a class |
| Example | C | Java |

@@ p7
### Commonly asked String methods
| Method | Signature | Use |
|---|---|---|
| `length` | `int length()` | Number of characters |
| `charAt` | `char charAt(int index)` | Character at an index |
| `substring` | `String substring(int begin, int end)` | Part of a string |
| `indexOf` | `int indexOf(String s)` | First position of `s`, or -1 |
| `equals` | `boolean equals(Object o)` | Content comparison |
| `compareTo` | `int compareTo(String s)` | 0 if equal, negative or positive by dictionary order |
| `toUpperCase` | `String toUpperCase()` | Upper-case copy |
| `concat` | `String concat(String s)` | Joins two strings |

### Methods that compare strings
```java
String a = "java", b = "Java";
System.out.println(a.equals(b));            // false, case matters
System.out.println(a.equalsIgnoreCase(b));  // true
System.out.println(a.compareTo(b));         // 32, positive because 'j' > 'J'
```
`==` compares references, not content, so always use `equals` for text.

### Special string operations
Concatenation with `+`, string literals as objects, and conversion of other types to a string by `+`.

@@ p7.5
```java
public class Permute {
    static void permute(String prefix, String rest) {
        if (rest.isEmpty()) {
            System.out.println(prefix);
            return;
        }
        for (int i = 0; i < rest.length(); i++)
            permute(prefix + rest.charAt(i), rest.substring(0, i) + rest.substring(i + 1));
    }
    public static void main(String[] args) {
        permute("", "ABC");
    }
}
```
Output: `ABC ACB BAC BCA CAB CBA` (one per line). Each call fixes one character and permutes the rest.

@@ p7.6
```java
public class Duplicates {
    public static void main(String[] args) {
        String s = "programming";
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (s.indexOf(c) == i && s.indexOf(c, i + 1) != -1)
                System.out.println(c);
        }
    }
}
```
Output: `r`, `g`, `m`. A character is printed once, at its first position, if it appears again later.

@@ p7.7
```java
public class Join {
    public static void main(String[] args) {
        if (args.length < 2) {
            System.out.println("Usage: java Join first second");
            return;
        }
        String result = args[0] + args[1];
        System.out.println(result);
    }
}
```
Run `java Join Hello World` to print `HelloWorld`. The arguments arrive as `String` values in `args`.

@@ p8
### Array vs Vector
| Array | Vector |
|---|---|
| Fixed length once created | Grows and shrinks automatically |
| Holds primitives or objects | Holds objects only (use wrappers for numbers) |
| Faster | Slightly slower because methods are synchronized |
| Accessed with `a[i]` | Accessed with `get(i)`, `add(x)`, `remove(i)` |
| `length` field | `size()` method |

### ArrayList: create and access
```java
import java.util.ArrayList;

public class ListDemo {
    public static void main(String[] args) {
        ArrayList<String> names = new ArrayList<>();   // creation
        names.add("Asha");
        names.add("Ravi");
        names.add("Meera");
        System.out.println(names.get(1));              // access by index -> Ravi
        for (String n : names) System.out.println(n);  // access with for-each
        System.out.println(names.size());              // 3
    }
}
```
Elements are accessed with `get(index)` or a for-each loop, and an index starts at 0.

@@ p8.1
```java
public class SortDemo {
    public static void main(String[] args) {
        int[] a = {42, 7, 19, 3, 25};
        for (int i = 0; i < a.length - 1; i++)
            for (int j = 0; j < a.length - 1 - i; j++)
                if (a[j] > a[j + 1]) { int t = a[j]; a[j] = a[j + 1]; a[j + 1] = t; }
        for (int x : a) System.out.print(x + " ");
    }
}
```
Output: `3 7 19 25 42`. This is bubble sort, comparing neighbours and swapping.

@@ p8.2
```java
public class MatrixSum {
    public static void main(String[] args) {
        int[][] a = {{1, 2}, {3, 4}};
        int[][] b = {{5, 6}, {7, 8}};
        int[][] c = new int[2][2];
        for (int i = 0; i < 2; i++)
            for (int j = 0; j < 2; j++)
                c[i][j] = a[i][j] + b[i][j];
        for (int[] row : c) {
            for (int x : row) System.out.print(x + " ");
            System.out.println();
        }
    }
}
```
Output: `6 8` and `10 12`. Matrices must have the same order to be added.

@@ p8.3
```java
public class MatrixProduct {
    static int[][] multiply(int[][] a, int[][] b) {
        int[][] c = new int[a.length][b[0].length];
        for (int i = 0; i < a.length; i++)
            for (int j = 0; j < b[0].length; j++)
                for (int k = 0; k < b.length; k++)
                    c[i][j] += a[i][k] * b[k][j];
        return c;
    }
    static void print(int[][] m) {
        for (int[] row : m) {
            for (int x : row) System.out.print(x + " ");
            System.out.println();
        }
    }
    public static void main(String[] args) {
        int[][] a = {{1, 2}, {3, 4}};
        int[][] b = {{5, 6}, {7, 8}};
        print(multiply(a, b));
    }
}
```
Output: `19 22` and `43 50`. The number of columns of `a` must equal the number of rows of `b`.

@@ p9
### while vs do-while
| while | do-while |
|---|---|
| Condition is checked **before** the body (entry-controlled) | Condition is checked **after** the body (exit-controlled) |
| Body may run zero times | Body runs at least once |
| No semicolon after the condition | Semicolon after the condition |

```java
int i = 5;
while (i < 3) { System.out.println("while"); }       // prints nothing
do { System.out.println("do-while"); } while (i < 3); // prints once
```

### Control statements in Java
- **Selection**: `if`, `if-else`, `switch`
- **Iteration**: `for`, `while`, `do-while`, enhanced `for`
- **Jump**: `break`, `continue`, `return`

@@ p9.2
```java
import java.util.Scanner;

public class MonthName {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.print("Month number: ");
        int m = sc.nextInt();
        switch (m) {
            case 1: System.out.println("January"); break;
            case 2: System.out.println("February"); break;
            case 3: System.out.println("March"); break;
            case 4: System.out.println("April"); break;
            case 5: System.out.println("May"); break;
            case 6: System.out.println("June"); break;
            case 7: System.out.println("July"); break;
            case 8: System.out.println("August"); break;
            case 9: System.out.println("September"); break;
            case 10: System.out.println("October"); break;
            case 11: System.out.println("November"); break;
            case 12: System.out.println("December"); break;
            default: System.out.println("Invalid month");
        }
    }
}
```

@@ p9.3
```java
public class Reverse {
    public static void main(String[] args) {
        int n = 1234, rev = 0;
        while (n > 0) {
            int digit = n % 10;
            rev = rev * 10 + digit;
            n = n / 10;
        }
        System.out.println(rev);
    }
}
```
Output: `4321`. `n % 10` takes the last digit and `n / 10` removes it.

@@ p9.4
```java
public class Palindrome {
    public static void main(String[] args) {
        int n = 121, original = n, rev = 0;
        while (n > 0) {
            rev = rev * 10 + n % 10;
            n /= 10;
        }
        System.out.println(original == rev ? "Palindrome" : "Not a palindrome");
    }
}
```
Output: `Palindrome`. A number is a palindrome if it equals its reverse.

@@ p10
### Constructor
A **constructor** is a special method that initialises an object when it is created with `new`.

### Properties
1. Its name is the **same as the class** name.
2. It has **no return type**, not even `void`.
3. It is **called automatically** when an object is created.
4. It can be **overloaded**.
5. It is **not inherited**, although a subclass can call it with `super(...)`.

### Uses
Giving fields their initial values, forcing an object to be created with required data, and running set-up code once.

### Types
```java
class Student {
    String name; int mark;
    Student() { name = "Unknown"; mark = 0; }                       // default
    Student(String n, int m) { name = n; mark = m; }                // parameterized
    Student(Student s) { name = s.name; mark = s.mark; }            // copy
}
```

### Constructor overloading
Several constructors with different parameter lists, as above. The compiler chooses by the arguments: `new Student()`, `new Student("Asha", 90)`.

@@ p10.9
Constructors are overloaded by changing the number or type of parameters.
```java
class Rect {
    int w, h;
    Rect() { w = 1; h = 1; }
    Rect(int s) { w = h = s; }
    Rect(int w, int h) { this.w = w; this.h = h; }
    int area() { return w * h; }
}
public class Main {
    public static void main(String[] args) {
        System.out.println(new Rect().area());      // 1
        System.out.println(new Rect(4).area());     // 16
        System.out.println(new Rect(3, 5).area());  // 15
    }
}
```

@@ p10.10
**No.** When a class defines any constructor, the compiler does not add the default one. If the only constructor is parameterized, `A ob = new A();` gives a compile-time error such as `constructor A in class A cannot be applied to given types`.

To allow both forms, add a no-argument constructor too:
```java
class A {
    int x;
    A(int x) { this.x = x; }
    A() { this(0); }
}
```

@@ p10.11
```java
class Box {
    double length, width, height;
    Box(double l, double w, double h) {
        length = l; width = w; height = h;
    }
    double volume() { return length * width * height; }
}
public class Main {
    public static void main(String[] args) {
        Box b = new Box(2, 3, 4);
        System.out.println("Volume = " + b.volume());
    }
}
```
Output: `Volume = 24.0`.

@@ p11
`private`, default (no keyword), `protected` and `public` decide who can see a member.

| Modifier | Same class | Same package | Subclass in other package | Other package |
|---|---|---|---|---|
| `private` | Yes | No | No | No |
| default | Yes | Yes | No | No |
| `protected` | Yes | Yes | Yes | No |
| `public` | Yes | Yes | Yes | Yes |

- **private**: hides data inside the class, which supports encapsulation.
- **protected**: for members that subclasses may use.
- **public**: part of the class interface, visible everywhere.

With packages, a class from another package can use only `public` members, plus `protected` members through inheritance.

@@ p12
### Uses of `this`
1. Refer to the current object's field when a parameter has the same name.
2. Call another constructor of the same class: `this(0, 0);`
3. Pass the current object as an argument or return it.

```java
class Point {
    int x, y;
    Point(int x, int y) { this.x = x; this.y = y; }   // 1: this.x is the field
    Point() { this(0, 0); }                           // 2: constructor call
    Point self() { return this; }                     // 3: return current object
}
```

@@ p12.2
`this` is the reference to the current object. In `this.x = x;` the left side is the field and the right side is the parameter, so the field is not hidden by the parameter (see the code above for the other two uses).

@@ p12.3
| Class | Object |
|---|---|
| Blueprint or template | Instance built from the blueprint |
| Logical, defined once | Physical, created many times with `new` |
| No memory for fields until an object is made | Occupies memory on the heap |
| Example: `class Car` | Example: `Car c = new Car();` |

@@ p12.4,p12.5
**Garbage collection** automatically frees the memory of objects that can no longer be reached. An object becomes eligible when no reference points to it.
```java
Student s = new Student();
s = null;               // the object is now unreachable
Student a = new Student();
a = new Student();      // the first object loses its reference
```
The JVM's garbage collector runs in the background, so the programmer does not free memory. `System.gc()` only suggests a run. Before an object is removed, its `finalize()` method may be called.

@@ p12.6
Make the constructor **private**. Code outside the class then cannot call `new`.
```java
class Util {
    private Util() { }
    static int twice(int x) { return 2 * x; }
}
```
Declaring the class `abstract` also prevents `new` on it directly, and a class with a private constructor is the basis of the Singleton pattern.

@@ p12.7
An abstract class:
- is declared with the `abstract` keyword and **cannot be instantiated**;
- may contain abstract methods (no body) and ordinary methods with bodies;
- can have fields, constructors and static members;
- must be extended, and the subclass must implement every abstract method or be abstract itself;
- cannot be `final`, because it exists only to be extended.

@@ p12.8
```java
class Student {
    private int roll;
    private String name;
    private int mark;

    Student(int roll, String name, int mark) {
        this.roll = roll; this.name = name; this.mark = mark;
    }
    void display() {
        System.out.println(roll + " " + name + " " + mark);
    }
    boolean passed() { return mark >= 40; }
}
public class Main {
    public static void main(String[] args) {
        Student s = new Student(1, "Asha", 78);
        s.display();
        System.out.println(s.passed());
    }
}
```
Output: `1 Asha 78` and `true`.

@@ p13
**Method overloading** means defining several methods in the same class with the **same name but different parameter lists** (different number, type or order). The compiler picks the version from the arguments at compile time, so it is **compile-time (static) polymorphism**. The return type alone cannot distinguish two overloads.

```java
class Calc {
    int add(int a, int b) { return a + b; }
    double add(double a, double b) { return a + b; }
    int add(int a, int b, int c) { return a + b + c; }
}
public class Main {
    public static void main(String[] args) {
        Calc c = new Calc();
        System.out.println(c.add(2, 3));       // 5
        System.out.println(c.add(2.5, 3.5));   // 6.0
        System.out.println(c.add(1, 2, 3));    // 6
    }
}
```

@@ p13.7
```java
class Shape {
    double area(double r) { return Math.PI * r * r; }                 // circle
    double area(double l, double b) { return l * b; }                 // rectangle
    double area(double b, double h, boolean triangle) { return 0.5 * b * h; }  // triangle
}
public class Main {
    public static void main(String[] args) {
        Shape s = new Shape();
        System.out.println("Circle: " + s.area(5));
        System.out.println("Rectangle: " + s.area(4, 6));
        System.out.println("Triangle: " + s.area(4, 6, true));
    }
}
```
All three methods are named `area`; the argument list selects the shape. Output: `Circle: 78.53981633974483`, `Rectangle: 24.0`, `Triangle: 12.0`.

@@ p14
Java is **always call by value**. The value of the argument is copied into the parameter.
- For a **primitive**, the copy is the number, so changes inside the method do not affect the caller.
- For an **object**, the copy is the **reference**. The method and the caller point to the same object, so changes to its fields are visible to the caller, but reassigning the parameter does not change the caller's variable.

```java
class Test {
    int a;
    Test(int a) { this.a = a; }
    void meth(int i, Test o) {
        i = i * 2;       // local copy only
        o.a = o.a * 2;   // changes the shared object
    }
}
public class Main {
    public static void main(String[] args) {
        Test ob = new Test(15);
        int x = 15;
        ob.meth(x, ob);
        System.out.println(x + " " + ob.a);   // 15 30
    }
}
```

@@ p15
### static
- **static variable**: one copy shared by all objects of the class.
- **static method**: called with the class name, no object needed; it can use only static members directly.
- **static block**: runs once when the class is loaded, used to initialise static data.

```java
class Counter {
    static int count;
    static { count = 100; }                        // static block
    Counter() { count++; }
    static void show() { System.out.println(count); }   // static method
}
```
`new Counter(); new Counter(); Counter.show();` prints `102`.

### final
- **final variable**: a constant, assigned once (`final double PI = 3.14;`).
- **final method**: cannot be overridden.
- **final class**: cannot be extended (`String` is final).

@@ p15.1
**No.** `final` on a class forbids inheritance, while `abstract` requires inheritance, since an abstract class can only be used through a subclass. The two modifiers contradict each other, so the compiler rejects `final abstract class A`.

@@ p15.6
`this` and `super` refer to the **current object**. A static method belongs to the class and can run when **no object exists**, so there is no current object for `this` or `super` to refer to. The compiler reports `non-static variable this cannot be referenced from a static context`.

@@ p16
### Types of inheritance
- **Single**: B extends A.
- **Multilevel**: C extends B, B extends A.
- **Hierarchical**: B and C both extend A.

### Uses of `super`
1. Access a superclass member hidden by the subclass: `super.name`
2. Call an overridden superclass method: `super.show()`
3. Call the superclass constructor: `super(args)`, which must be the first statement.

```java
class Animal {
    String name = "Animal";
    Animal(String n) { name = n; }
    void show() { System.out.println("I am " + name); }
}
class Dog extends Animal {
    Dog() { super("Dog"); }                     // 3
    void show() { super.show(); System.out.println("I bark"); }   // 2
}
```

@@ p16.0
**No, not with classes.** Java does not allow a class to extend more than one class, because of the **diamond problem**. If B and C both extend A and override a method, a class D that extends both B and C would not know which version to inherit. Java avoids this ambiguity.

Multiple inheritance of **type** is supported through **interfaces**: `class D implements I1, I2`.

@@ p16.3
Inheritance lets a class (subclass) acquire the members of another (superclass) with `extends`, so code is reused.

Hierarchical inheritance, with one superclass and several subclasses:
```java
class Employee {
    String name;
    Employee(String n) { name = n; }
    void show() { System.out.println("Name: " + name); }
}
class Manager extends Employee {
    Manager(String n) { super(n); }
    void role() { System.out.println(name + " manages a team"); }
}
class Clerk extends Employee {
    Clerk(String n) { super(n); }
    void role() { System.out.println(name + " handles records"); }
}
public class Main {
    public static void main(String[] args) {
        Manager m = new Manager("Asha");
        Clerk c = new Clerk("Ravi");
        m.show(); m.role();
        c.show(); c.role();
    }
}
```

@@ p16.4
```java
class Person {
    String name; int age;
    Person(String name, int age) { this.name = name; this.age = age; }
    void read(String n, int a) { name = n; age = a; }
    void display() { System.out.println(name + ", " + age); }
}
class Student extends Person {
    int mark;
    Student(String n, int a, int m) { super(n, a); mark = m; }
    void display() { super.display(); System.out.println("Mark: " + mark); }
}
class Teacher extends Person {
    double salary; String subject;
    Teacher(String n, int a, double s, String sub) { super(n, a); salary = s; subject = sub; }
    void display() {
        super.display();
        System.out.println("Salary: " + salary + ", Subject: " + subject);
    }
}
public class Main {
    public static void main(String[] args) {
        new Student("Asha", 20, 88).display();
        new Teacher("Ravi", 40, 55000, "Java").display();
    }
}
```

@@ p17
### Method overriding
A subclass gives its own body to a method that it inherits, with the **same name, parameters and return type**. It is **run-time polymorphism**, because the version that runs depends on the object, not the reference type.

### Dynamic method dispatch
When a superclass reference holds a subclass object, a call to an overridden method is resolved **at run time** from the actual object.

```java
class A { void callme() { System.out.println("Inside A"); } }
class B extends A { void callme() { System.out.println("Inside B"); } }
class C extends A { void callme() { System.out.println("Inside C"); } }
public class Dispatch {
    public static void main(String[] args) {
        A r = new A();
        r.callme();       // Inside A
        r = new B();
        r.callme();       // Inside B
        r = new C();
        r.callme();       // Inside C
    }
}
```
**Is overriding polymorphism?** Yes. One call `r.callme()` takes many forms depending on the object, which is run-time (dynamic) polymorphism.

@@ p17.5
```java
class Shape {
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
        for (Shape s : shapes) { s.draw(); s.erase(); }
    }
}
```
Each call goes to the subclass version, so the same loop shows polymorphic behaviour.

@@ p17.6
```java
class BaseClass { void show() { System.out.println("Base"); } }
class DerivedClass extends BaseClass {
    @Override
    void show() { System.out.println("Derived"); }
}
// BaseClass b = new DerivedClass(); b.show();   // prints Derived
```
Overriding happens because `DerivedClass` redefines `show()` with the same signature. It is **run-time polymorphism** because the call `b.show()` is bound to `DerivedClass.show()` when the program runs, using the actual object.
