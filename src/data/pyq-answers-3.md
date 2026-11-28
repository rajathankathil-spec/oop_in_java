@@ p29
### Idea
Write the number as a 32-bit pattern first, apply the operator on the bits, then read the result back as a signed int.

### Shift operators
| Operator | Name | Fills the left with | Effect |
|---|---|---|---|
| `n >> k` | signed right shift | copies of the sign bit | divides by 2^k (rounds down), sign is kept |
| `n >>> k` | unsigned right shift | zeros | always gives a non-negative result for k > 0 |
| `n << k` | left shift | zeros on the right | multiplies by 2^k |
| `~n` | bitwise NOT | flips every bit | equals -(n + 1) |

### Other bitwise operators
`&` AND, `|` OR, `^` XOR work bit by bit on two operands. For positive numbers `>>` and `>>>` give the same answer. They differ only for negative numbers.

```java
public class Ops {
    public static void main(String[] args) {
        int a = 12, b = 5;                   // 1100 and 0101
        System.out.println(a + b);           // 17
        System.out.println(a % b);           // 2
        System.out.println(a & b);           // 4   (0100)
        System.out.println(a | b);           // 13  (1101)
        System.out.println(a ^ b);           // 9   (1001)
        System.out.println(a << 2);          // 48
        System.out.println(-16 >> 2);        // -4
        System.out.println(-16 >>> 2);       // 1073741820
    }
}
```

@@ sem25:2
### Working
`n = 29` is `00000000 00000000 00000000 00011101` in binary.

- `n >> 1` moves every bit one place right: `...00001110`, which is **14**.
- `n >>> 1` gives the same bits for a positive number, so **14**.
- `~n` flips all 32 bits, which equals `-(29 + 1)`, so **-30**.

The value of `n` itself is still **29**, because none of these expressions assigns back to `n`.

@@ model24:2
`-1` is 32 ones in two's complement. `>>` copies the sign bit into the vacated places, so shifting right by 4 gives 32 ones again.

**a = -1**

(With `>>>` the result would be 268435455, because zeros are filled in.)

@@ s1-26:2
### Working
`-16` in 32 bits is `11111111 11111111 11111111 11110000`.

- `x >> 2` keeps the sign by filling with 1s: `...11111100` which is **-4**.
- `x >>> 2` fills with 0s: `00111111 11111111 11111111 11111100` which is **1073741820**.

### Why they differ
`>>` is the signed shift and preserves the sign of a negative number. `>>>` treats the bits as unsigned and always fills the left with zeros, so a negative number becomes a large positive number.

@@ sem25:3
### Output
```
Animal constructor called
Dog constructor called
Dog barks
```

### Why
`new Dog()` runs the `Dog` constructor, whose first statement `super()` runs the `Animal` constructor first, so the parent line prints before the child line. `d.sound()` calls the version in `Dog` because the method is overridden and the object really is a `Dog`.

@@ model24:3
### (a) The statement
```java
super();
```

### (b)
`super()` calls the no-argument constructor of `Vehicle`, which prints "Vehicle created". It must be the first statement in the constructor. (If you leave it out, the compiler adds it for you.)

`type` inside `Car` refers to the field declared in `Car`, which hides the field in `Vehicle`. `super.type` goes to the parent's copy of the field, so it prints "Generic Vehicle".

@@ model24:6
| Line | What can happen | Exception | Kind |
|---|---|---|---|
| 7 | `new FileInputStream(path)` when the file is missing | `FileNotFoundException` (a subclass of `IOException`) | checked |
| 8 | `fis.close()` | `IOException` | checked |
| 15 | call to `readFile`, which declares `throws IOException` | `IOException` | checked |
| 4 | `a / b` with `b = 0` | `ArithmeticException` | unchecked |
| 11 | `args[0]` when no argument is given | `ArrayIndexOutOfBoundsException` | unchecked |
| 12, 13 | `Integer.parseInt("abc")` | `NumberFormatException` | unchecked |

### Why
Checked exceptions extend `Exception` but not `RuntimeException`. The compiler forces you to catch them or declare them with `throws`, which is why `readFile` declares it and `main` catches it. Unchecked exceptions extend `RuntimeException`. They come from programming mistakes, and the compiler does not force you to handle them.

@@ p30
### The five principles
| Letter | Principle | One line |
|---|---|---|
| S | Single Responsibility | A class has one reason to change |
| O | Open/Closed | Open for extension, closed for modification |
| L | Liskov Substitution | A subclass can stand in for its parent without breaking the program |
| I | Interface Segregation | Many small interfaces are better than one large one |
| D | Dependency Inversion | Depend on abstractions, not on concrete classes |

### Small example (Open/Closed and Dependency Inversion)
```java
interface Shape { double area(); }
class Circle implements Shape {
    private final double r;
    Circle(double r) { this.r = r; }
    public double area() { return Math.PI * r * r; }
}
class Rect implements Shape {
    private final double w, h;
    Rect(double w, double h) { this.w = w; this.h = h; }
    public double area() { return w * h; }
}
class AreaPrinter {
    void print(Shape s) { System.out.println(s.area()); }  // works for any new Shape
}
public class Main {
    public static void main(String[] args) {
        AreaPrinter p = new AreaPrinter();
        p.print(new Circle(2));
        p.print(new Rect(3, 4));
    }
}
```
Adding a new shape means adding a class. `AreaPrinter` never changes.

### Why it improves maintainability
A change touches fewer classes, classes can be tested alone, and new features are added without editing working code.

@@ model24:10b
### Refactored classes
```java
class Book {                       // only holds data
    private final String title, author;
    private final double price;
    Book(String title, String author, double price) {
        this.title = title; this.author = author; this.price = price;
    }
    String getTitle() { return title; }
    String getAuthor() { return author; }
    double getPrice() { return price; }
}
class BookValidator {              // only validates
    static boolean isValid(Book b) {
        return !b.getTitle().isBlank() && !b.getAuthor().isBlank() && b.getPrice() > 0;
    }
}
class BookPrinter {                // only does output
    void print(Book b) {
        System.out.println(b.getTitle() + " by " + b.getAuthor() + " : " + b.getPrice());
    }
}
public class Main {
    public static void main(String[] args) {
        Book b = new Book("Java", "Schildt", 450);
        if (BookValidator.isValid(b)) new BookPrinter().print(b);
    }
}
```

### Principle
**Single Responsibility Principle.** `Book` used to store data, check it and print it, so it had three reasons to change. Now each class has one. Changing the print format no longer touches validation or the data class.

@@ model24:16b
### Problem
A controller that creates `new JdbcStudentDao()` inside itself cannot be tested without a real database.

### Fix with Dependency Inversion
The controller depends on an interface. The concrete class is handed in from outside (constructor injection).

```java
interface StudentRepository {
    void save(String name);
}
class JdbcStudentRepository implements StudentRepository {   // real: uses JDBC
    public void save(String name) { /* INSERT INTO ... */ }
}
class FakeRepository implements StudentRepository {          // test: no database
    String lastSaved;
    public void save(String name) { lastSaved = name; }
}
class Controller {
    private final StudentRepository repo;
    Controller(StudentRepository repo) { this.repo = repo; }  // injected
    void onSave(String name) { repo.save(name); }
}
public class Main {
    public static void main(String[] args) {
        FakeRepository fake = new FakeRepository();
        new Controller(fake).onSave("Asha");
        System.out.println(fake.lastSaved);   // Asha, no database used
    }
}
```
In the real app you pass `new JdbcStudentRepository()`. In a unit test you pass the fake.

@@ p31
### Adapter pattern
**Intent:** make a class with the wrong interface work where another interface is expected, without changing either class.

Structure: `Client -> Target interface <- Adapter -> Adaptee (existing class)`.

### Singleton pattern
**Intent:** only one object of the class ever exists, with a global access point.

Three rules: a **private constructor**, a **private static instance**, and a **public static `getInstance()`**.

```java
class Config {
    private static Config instance;
    private Config() { }
    public static synchronized Config getInstance() {
        if (instance == null) instance = new Config();
        return instance;
    }
}
public class Main {
    public static void main(String[] args) {
        System.out.println(Config.getInstance() == Config.getInstance());  // true
    }
}
```

@@ model24:13,s2-25:6a
### Target and adaptee
```java
interface Logger {                       // what our code expects
    void log(String message);
}
class AnalyticsService {                 // third party, cannot be changed
    void sendEvent(String event) {
        System.out.println("Event sent: " + event);
    }
}
```

### Adapter
```java
class AnalyticsLoggerAdapter implements Logger {
    private final AnalyticsService service;
    AnalyticsLoggerAdapter(AnalyticsService service) { this.service = service; }
    public void log(String message) {
        service.sendEvent(message);      // translate log() into sendEvent()
    }
}
public class Main {
    public static void main(String[] args) {
        Logger logger = new AnalyticsLoggerAdapter(new AnalyticsService());
        logger.log("User logged in");
    }
}
```
The client only knows `Logger`. The adapter holds the incompatible class and converts each call.

@@ model24:14
```java
import java.io.FileWriter;
import java.io.IOException;

class Logger {
    private static Logger instance;
    private final String file = "app.log";

    private Logger() { }                           // nobody else can call new Logger()

    public static synchronized Logger getInstance() {
        if (instance == null) instance = new Logger();
        return instance;
    }

    public synchronized void log(String message) {
        try (FileWriter fw = new FileWriter(file, true)) {
            fw.write(message + System.lineSeparator());
        } catch (IOException e) {
            System.out.println("Could not write log: " + e.getMessage());
        }
    }
}
public class Main {
    public static void main(String[] args) {
        Logger a = Logger.getInstance();
        Logger b = Logger.getInstance();
        a.log("started");
        b.log("stopped");
        System.out.println(a == b);   // true
    }
}
```

### How a single instance is ensured
The constructor is private, so other classes cannot create objects. The only way to get one is `getInstance()`, which creates the object the first time and returns the same one every time after. `synchronized` stops two threads from creating two objects at once.

@@ p32
### Command-line arguments
`main(String[] args)` receives the words typed after the class name. They are always **Strings**, so convert with `Integer.parseInt()` or `Double.parseDouble()`. Always check `args.length` before using `args[0]`.

```
java Demo 5 7      ->  args[0] = "5", args[1] = "7", args.length = 2
```

### Recursion
A method that calls itself with a smaller input. It needs a **base case** (stops the calls) and a **recursive case** (moves toward the base case).

@@ model24:9a
```java
public class AreaCalc {
    public static void main(String[] args) {
        try {
            if (args.length == 1) {
                double s = Double.parseDouble(args[0]);
                System.out.println("Area of square = " + s * s);
            } else if (args.length == 2) {
                double l = Double.parseDouble(args[0]);
                double b = Double.parseDouble(args[1]);
                System.out.println("Area of rectangle = " + l * b);
            } else {
                System.out.println("Error: give 1 argument (square) or 2 arguments (rectangle).");
            }
        } catch (NumberFormatException e) {
            System.out.println("Error: arguments must be numbers.");
        }
    }
}
```
Run: `java AreaCalc 4` prints 16.0, and `java AreaCalc 4 5` prints 20.0.

@@ s1-25:5a,s1-26:6b
```java
public class Factorial {
    static long fact(int n) {
        if (n <= 1) return 1;          // base case
        return n * fact(n - 1);        // recursive case
    }
    public static void main(String[] args) {
        if (args.length != 1) {
            System.out.println("Usage: java Factorial <number>");
            return;
        }
        int n = Integer.parseInt(args[0]);
        if (n < 0) System.out.println("Factorial is not defined for negative numbers");
        else System.out.println(n + "! = " + fact(n));
    }
}
```
`java Factorial 5` prints `5! = 120`. The calls stack as `fact(5) -> 5 * fact(4) -> ... -> fact(1) = 1`, then return in reverse.

@@ p33
| | Type casting | Autoboxing / unboxing |
|---|---|---|
| What changes | one primitive type into another | a primitive into its wrapper object, or back |
| Example | `int x = (int) 3.9;` | `Integer i = 5;` and `int j = i;` |
| Who does it | you, with `(type)` for narrowing | the compiler, automatically |
| Data loss | possible when narrowing (3.9 becomes 3) | none |

- **Widening** (int to double) is automatic. **Narrowing** (double to int) needs an explicit cast.
- **Autoboxing** wraps a primitive in `Integer`, `Double` and so on. **Unboxing** extracts the primitive.

@@ s1-25:5b
```java
public class Demo {
    public static void main(String[] args) {
        // type casting
        double d = 9.78;
        int n = (int) d;             // narrowing, fraction lost
        long big = n;                // widening, automatic
        System.out.println(n + " " + big);   // 9 9

        // autoboxing and unboxing
        Integer boxed = 42;          // autoboxing
        int plain = boxed;           // unboxing
        System.out.println(boxed + " " + plain);
    }
}
```
Casting converts between primitive types and can lose data. Autoboxing and unboxing convert between a primitive and its wrapper and never lose data.

@@ s1-26:5b
### Difference
- **Autoboxing:** the compiler converts a primitive into its wrapper object automatically (`int` to `Integer`).
- **Unboxing:** the compiler converts a wrapper object back to its primitive (`Integer` to `int`).

```java
import java.util.ArrayList;

public class BoxDemo {
    public static void main(String[] args) {
        Integer a = 10;                  // autoboxing: Integer.valueOf(10)
        int b = a;                       // unboxing: a.intValue()
        System.out.println(a + " " + b);

        ArrayList<Integer> list = new ArrayList<>();
        list.add(5);                     // autoboxing int to Integer
        list.add(7);
        int sum = 0;
        for (int x : list) sum += x;     // unboxing each Integer
        System.out.println("Sum = " + sum);   // 12
    }
}
```
Collections hold only objects, which is why autoboxing is used so often. Unboxing a `null` wrapper throws `NullPointerException`.

@@ sem25:9a
```java
class Student {
    String name, regNo;
    double m1, m2, m3;

    Student() {                                   // default constructor
        name = "Unknown"; regNo = "0000";
        m1 = m2 = m3 = 0;
    }
    Student(String name, String regNo, double m1, double m2, double m3) {
        this.name = name; this.regNo = regNo;
        this.m1 = m1; this.m2 = m2; this.m3 = m3;
    }
    void display() {
        System.out.println(regNo + "  " + name + "  " + m1 + " " + m2 + " " + m3);
    }
}
public class StudentDemo {
    public static void main(String[] args) {
        Student[] s = new Student[3];
        s[0] = new Student();                                 // default
        s[1] = new Student("Asha", "R101", 78, 85, 90);       // parameterized
        s[2] = new Student("Ravi", "R102", 66, 72, 80);
        for (Student st : s) st.display();
    }
}
```
`new Student[3]` only creates three empty references, so each element still needs `new`.

@@ model24:10a
```java
class Book {
    String title, author;
    double price;
    Book() { title = "Not set"; author = "Unknown"; price = 0.0; }
    Book(String title, String author, double price) {
        this.title = title; this.author = author; this.price = price;
    }
    void display() {
        System.out.println(title + " | " + author + " | " + price);
    }
}
public class BookDemo {
    public static void main(String[] args) {
        Book b1 = new Book();
        Book b2 = new Book("Core Java", "Horstmann", 650.0);
        b1.display();
        b2.display();
    }
}
```

@@ s1-25:3
```java
class Shape {
    private double a, b;
    private boolean circle;
    Shape(double length, double breadth) { a = length; b = breadth; circle = false; }  // rectangle
    Shape(double radius) { a = radius; circle = true; }                                // circle
    double calculateArea() { return circle ? Math.PI * a * a : a * b; }
}
public class Main {
    public static void main(String[] args) {
        Shape r = new Shape(4, 5);
        Shape c = new Shape(3);
        System.out.println("Rectangle area = " + r.calculateArea());   // 20.0
        System.out.println("Circle area = " + c.calculateArea());      // 28.27...
    }
}
```
The compiler picks the constructor from the number of arguments, which is constructor overloading.

@@ s1-25:4
```java
public final class Util {
    private Util() { }                         // cannot be instantiated
    public static int square(int x) { return x * x; }
}
```
- A **private constructor** stops `new Util()` from outside the class.
- **`final`** stops any class from extending it. Without it, a subclass could not call the private constructor anyway, but `final` states the intent clearly.
- Members are `static` so they can be used as `Util.square(4)`. `java.lang.Math` is built this way.

@@ s1-25:6a
```java
class LoanAccount {
    private int accountNumber;
    private double loanAmount, interestRate;     // rate in percent per year

    LoanAccount(int no, double amount, double rate) { accountNumber = no; loanAmount = amount; interestRate = rate; }
    void setLoanAmount(double a) { loanAmount = a; }
    void setInterestRate(double r) { interestRate = r; }
    int getAccountNumber() { return accountNumber; }
    double getLoanAmount() { return loanAmount; }
    double getInterestRate() { return interestRate; }

    double totalPayable() {                      // simple interest for 2 years
        return loanAmount + (loanAmount * interestRate * 2) / 100;
    }
    void applyBonus() {
        if (loanAmount > 100000) interestRate -= 1;
    }
}
public class Main {
    public static void main(String[] args) {
        LoanAccount[] acc = { new LoanAccount(1, 150000, 10), new LoanAccount(2, 50000, 9) };
        for (LoanAccount a : acc) {
            a.applyBonus();
            System.out.println(a.getAccountNumber() + " rate=" + a.getInterestRate()
                + " payable=" + a.totalPayable());
        }
    }
}
```
Account 1 qualifies for the bonus (rate 9), so it pays 150000 + 150000 x 9 x 2 / 100 = 177000. Account 2 stays at 9 and pays 59000.

@@ s1-25:6b
```java
import java.util.Scanner;

public class ReverseArray {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.print("How many elements? ");
        int n = sc.nextInt();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = sc.nextInt();

        for (int i = 0, j = n - 1; i < j; i++, j--) {   // swap the two ends, move inward
            int t = a[i]; a[i] = a[j]; a[j] = t;
        }
        for (int x : a) System.out.print(x + " ");
    }
}
```
It uses no second array, so memory use is constant. For `1 2 3 4 5` the output is `5 4 3 2 1`.

@@ s1-25:8a
```java
import java.util.Scanner;

abstract class Appliance {
    abstract double calculateEnergyConsumption();      // kWh
}
class Fan extends Appliance {
    double watts, hours;
    Fan(double w, double h) { watts = w; hours = h; }
    double calculateEnergyConsumption() { return watts * hours / 1000; }
}
class Refrigerator extends Appliance {
    double watts, hours;
    Refrigerator(double w, double h) { watts = w; hours = h; }
    double calculateEnergyConsumption() { return watts * hours / 1000; }
}
class WashingMachine extends Appliance {
    double watts, hours;
    WashingMachine(double w, double h) { watts = w; hours = h; }
    double calculateEnergyConsumption() { return watts * hours / 1000; }
}
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        Appliance[] list = new Appliance[3];
        String[] names = { "Fan", "Refrigerator", "Washing machine" };
        for (int i = 0; i < 3; i++) {
            System.out.print(names[i] + " watts and hours: ");
            double w = sc.nextDouble(), h = sc.nextDouble();
            list[i] = i == 0 ? new Fan(w, h) : i == 1 ? new Refrigerator(w, h) : new WashingMachine(w, h);
        }
        for (int i = 0; i < 3; i++)
            System.out.println(names[i] + " uses " + list[i].calculateEnergyConsumption() + " kWh");
    }
}
```
An abstract class cannot be instantiated. Each subclass must override the abstract method, and the `Appliance` reference calls the right version at run time.

@@ s1-26:5a
```java
class Circle {
    private double radius;
    Circle(double radius) { this.radius = radius; }
    double getArea() { return Math.PI * radius * radius; }
    double getPerimeter() { return 2 * Math.PI * radius; }
    void setRadius(double radius) { this.radius = radius; }
    double getRadius() { return radius; }
}
public class CircleDemo {
    static void show(Circle c) {
        System.out.printf("radius=%.1f area=%.2f perimeter=%.2f%n", c.getRadius(), c.getArea(), c.getPerimeter());
    }
    public static void main(String[] args) {
        Circle c1 = new Circle(1), c2 = new Circle(5), c3 = new Circle(25);
        show(c1); show(c2); show(c3);
        c3.setRadius(50);
        show(c3);
    }
}
```
`radius` is private, so it can only change through `setRadius`. This is encapsulation.

@@ s1-26:6a
### Access specifiers
| Modifier | Same class | Same package | Subclass in another package | Other packages |
|---|---|---|---|---|
| `private` | yes | no | no | no |
| default (none) | yes | yes | no | no |
| `protected` | yes | yes | yes | no |
| `public` | yes | yes | yes | yes |

### Default vs protected
```java
// file pack1/Base.java
package pack1;
public class Base {
    int d = 1;               // default: only classes in pack1
    protected int p = 2;     // protected: pack1 and subclasses anywhere
}
```
```java
// file pack2/Child.java
package pack2;
import pack1.Base;
public class Child extends Base {
    void show() {
        System.out.println(p);     // works: inherited protected member
        // System.out.println(d);  // error: d is not visible outside pack1
    }
    public static void main(String[] args) { new Child().show(); }
}
```
Within the same package both are visible. The difference shows up only across packages, where protected is reachable from a subclass and default is not.

@@ s1-26:7a
```java
class BankAccount {
    static String bankName = "SAC Bank";          // one copy shared by all accounts
    private int accountNumber;
    private double balance;

    BankAccount(int no, double balance) { accountNumber = no; this.balance = balance; }
    void deposit(double amount) { balance += amount; }
    static void changeBankName(String newName) { bankName = newName; }
    void displayAccount() {
        System.out.println(bankName + " | " + accountNumber + " | " + balance);
    }
}
public class BankDemo {
    public static void main(String[] args) {
        BankAccount a = new BankAccount(101, 5000);
        BankAccount b = new BankAccount(102, 9000);
        a.displayAccount();
        b.displayAccount();
        BankAccount.changeBankName("Kerala Bank");
        a.displayAccount();          // shows the new bank name
    }
}
```
`bankName` is `static`, so there is one copy for the whole class. Changing it through any path changes it for every account.

@@ s1-26:7b
### Dynamic method dispatch
When a superclass reference points to a subclass object, the overridden method that runs is chosen **at run time** from the actual object, not from the reference type.

```java
class Employee {
    void role() { System.out.println("Employee"); }
}
class Manager extends Employee {
    @Override void role() { System.out.println("Manager plans and leads"); }
}
class Developer extends Employee {
    @Override void role() { System.out.println("Developer writes code"); }
}
public class Dispatch {
    public static void main(String[] args) {
        Employee e;
        e = new Manager();   e.role();     // Manager plans and leads
        e = new Developer(); e.role();     // Developer writes code
    }
}
```
It is how Java achieves runtime polymorphism.

@@ s1-26:8a
```java
class LibraryItem {
    String title; int itemId;
    LibraryItem(String title, int itemId) { this.title = title; this.itemId = itemId; }
    void displayDetails() { System.out.println("Item " + itemId + ": " + title); }
}
class Book extends LibraryItem {
    String author; int numberOfPages;
    Book(String title, int itemId, String author, int pages) {
        super(title, itemId);                 // sets the inherited fields
        this.author = author; this.numberOfPages = pages;
    }
    @Override void displayDetails() {
        super.displayDetails();
        System.out.println("Author: " + author + ", Pages: " + numberOfPages);
    }
}
public class LibraryDemo {
    public static void main(String[] args) {
        Book b = new Book("Programming in Java", 7, "Balagurusamy", 480);
        b.displayDetails();
    }
}
```

@@ s1-26:8b
### final
| Used on | Effect |
|---|---|
| variable | value can be assigned only once (a constant) |
| method | cannot be overridden by a subclass |
| class | cannot be extended (`String` is final) |

### abstract and final together
An abstract class is incomplete, so it exists only to be extended and have its abstract methods filled in. A final class cannot be extended. The two requirements contradict each other, so the compiler rejects `abstract final class X`. The same applies to `abstract final` on a method.

@@ model24:11a
```java
class Calculator {
    int add(int a, int b) { return a + b; }
    double add(double a, double b) { return a + b; }
    int add(int a, int b, int c) { return a + b + c; }
}
public class Main {
    public static void main(String[] args) {
        Calculator c = new Calculator();
        System.out.println(c.add(2, 3));          // 5
        System.out.println(c.add(2.5, 3.5));      // 6.0
        System.out.println(c.add(1, 2, 3));       // 6
    }
}
```
The methods share a name but differ in the number or type of parameters. The compiler picks one from the arguments at compile time.

@@ model24:11b
```java
class Counter {
    static int count = 0;
    Counter() { count++; }
}
public class Main {
    public static void main(String[] args) {
        new Counter();
        new Counter();
        new Counter();
        System.out.println("Objects created: " + Counter.count);   // 3
    }
}
```
A `static` variable belongs to the class, so every object shares one copy.

@@ model24:12
```java
class Animal {
    void makeSound() { System.out.println("Some generic sound"); }
}
class Dog extends Animal {
    @Override void makeSound() { System.out.println("Bark"); }
}
class Cat extends Animal {
    @Override void makeSound() { System.out.println("Meow"); }
}
public class Main {
    public static void main(String[] args) {
        Animal a1 = new Dog();
        Animal a2 = new Cat();
        a1.makeSound();     // Bark
        a2.makeSound();     // Meow
    }
}
```
The reference type is `Animal`, but the version that runs depends on the real object, decided at run time.

@@ sem25:11
```java
class Bank {
    String bankName, branch;
    Bank(String bankName, String branch) { this.bankName = bankName; this.branch = branch; }
    void displayBankDetails() { System.out.println("Bank: " + bankName + ", Branch: " + branch); }
}
class SBAccount extends Bank {
    String accountHolder; double balance;
    SBAccount(String bankName, String branch, String holder, double balance) {
        super(bankName, branch);                // superclass constructor first
        this.accountHolder = holder; this.balance = balance;
    }
    void displaySBDetails() {
        displayBankDetails();
        System.out.println("Savings account of " + accountHolder + ", balance " + balance);
    }
}
class CurrentAccount extends Bank {
    String accountHolder; double balance;
    CurrentAccount(String bankName, String branch, String holder, double balance) {
        super(bankName, branch);
        this.accountHolder = holder; this.balance = balance;
    }
    void displayCurrentDetails() {
        displayBankDetails();
        System.out.println("Current account of " + accountHolder + ", balance " + balance);
    }
}
public class BankDemo {
    public static void main(String[] args) {
        SBAccount s = new SBAccount("SBI", "Trivandrum", "Asha", 25000);
        CurrentAccount c = new CurrentAccount("SBI", "Kochi", "Ravi", 80000);
        s.displaySBDetails();
        c.displayCurrentDetails();
    }
}
```

@@ sem25:13
### Directory structure
```
project/
├── College/
│   └── Student.java
└── MyClass.java
```

### College/Student.java
```java
package College;

public class Student {
    private String name, rollNumber;
    private char grade;

    public Student(String name, String rollNumber, char grade) {
        this.name = name; this.rollNumber = rollNumber; this.grade = grade;
    }
    public void displayInfo() {
        System.out.println(rollNumber + " " + name + " grade " + grade);
    }
    public int calculateGradePoint() {
        switch (grade) {
            case 'A': return 10;
            case 'B': return 8;
            case 'C': return 6;
            case 'D': return 4;
            default:  return 0;      // F
        }
    }
}
```

### MyClass.java
```java
import College.Student;

public class MyClass {
    public static void main(String[] args) {
        Student s1 = new Student("Asha", "R101", 'A');
        Student s2 = new Student("Ravi", "R102", 'C');
        s1.displayInfo();  System.out.println("Grade point: " + s1.calculateGradePoint());
        s2.displayInfo();  System.out.println("Grade point: " + s2.calculateGradePoint());
    }
}
```

### Compile and run
```
cd project
javac College/Student.java
javac MyClass.java
java MyClass
```
The package name must match the folder name. The class and its methods used from another package must be `public`.

@@ sem25:15a
```java
import javax.swing.*;
import java.awt.event.*;

public class LoginWindow {
    public static void main(String[] args) {
        JFrame f = new JFrame("Login");
        JLabel lu = new JLabel("User ID:");     lu.setBounds(30, 30, 80, 25);
        JTextField tu = new JTextField();        tu.setBounds(120, 30, 150, 25);
        JLabel lp = new JLabel("Password:");     lp.setBounds(30, 70, 80, 25);
        JPasswordField tp = new JPasswordField(); tp.setBounds(120, 70, 150, 25);
        JButton submit = new JButton("Submit");  submit.setBounds(120, 110, 100, 28);
        JLabel status = new JLabel("");          status.setBounds(120, 150, 150, 25);

        submit.addActionListener(new ActionListener() {
            public void actionPerformed(ActionEvent e) { status.setText("Welcome"); }
        });

        f.add(lu); f.add(tu); f.add(lp); f.add(tp); f.add(submit); f.add(status);
        f.setSize(320, 240);
        f.setLayout(null);
        f.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        f.setVisible(true);
    }
}
```
Clicking the button fires an `ActionEvent`. The listener registered with `addActionListener` runs `actionPerformed`, which sets the status label.

@@ model24:15
```java
import javax.swing.*;
import java.awt.event.*;
import java.sql.*;

public class GreetApp extends JFrame implements ActionListener {
    JTextField name = new JTextField(15);
    JLabel out = new JLabel(" ");
    JButton greet = new JButton("Greet"), clear = new JButton("Clear"), save = new JButton("Save");

    GreetApp() {
        super("Greeter");
        setLayout(new java.awt.FlowLayout());
        add(new JLabel("Name:")); add(name);
        add(greet); add(clear); add(save); add(out);
        greet.addActionListener(this);
        clear.addActionListener(this);
        save.addActionListener(this);
        setSize(380, 150);
        setDefaultCloseOperation(EXIT_ON_CLOSE);
        setVisible(true);
    }

    public void actionPerformed(ActionEvent e) {
        if (e.getSource() == greet) {
            out.setText("Hello, " + name.getText() + "!");
        } else if (e.getSource() == clear) {
            name.setText("");
            out.setText(" ");
        } else if (e.getSource() == save) {
            String sql = "INSERT INTO greetings(name) VALUES (?)";
            try (Connection con = DriverManager.getConnection("jdbc:mysql://localhost:3306/test", "root", "password");
                 PreparedStatement ps = con.prepareStatement(sql)) {
                ps.setString(1, name.getText());
                ps.executeUpdate();
                out.setText("Saved");
            } catch (SQLException ex) {
                out.setText("Database error: " + ex.getMessage());
            }
        }
    }

    public static void main(String[] args) { new GreetApp(); }
}
```
One class is both the view and the listener. Using `PreparedStatement` with `?` avoids SQL injection. `try-with-resources` closes the connection and statement even when an exception occurs.

@@ s2-25:1
```java
// file shapes/Circle.java
package shapes;
public class Circle {
    private double r;
    public Circle(double r) { this.r = r; }
    public double area() { return Math.PI * r * r; }
}
```
```java
// file Main.java
import shapes.Circle;
public class Main {
    public static void main(String[] args) {
        Circle c = new Circle(3);
        System.out.println("Area = " + c.area());
    }
}
```
Compile with `javac shapes/Circle.java Main.java` and run with `java Main`. The class and its members are `public` so that code in another package can use them.

@@ s2-25:2
### Implementing an interface
```java
interface Drawable {
    void draw();
}
class Circle implements Drawable {
    public void draw() { System.out.println("Drawing circle"); }   // must be public
}
```
Use the `implements` keyword and define every abstract method. Interface methods are implicitly `public`, so the implementation must be `public` too.

### If a method is left out
A compile-time error: the class "is not abstract and does not override abstract method". The only way out is to declare the class `abstract`, and then a subclass has to finish the job.

@@ s2-25:5a
```java
interface Account {
    void deposit(double amount);
    void withdraw(double amount);
    double getBalance();
}
class SavingsAccount implements Account {
    private double balance;
    SavingsAccount(double opening) { balance = opening; }
    public void deposit(double amount) {
        if (amount > 0) balance += amount;
    }
    public void withdraw(double amount) {
        if (amount > 0 && amount <= balance) balance -= amount;
        else System.out.println("Insufficient balance");
    }
    public double getBalance() { return balance; }
}
public class Main {
    public static void main(String[] args) {
        Account a = new SavingsAccount(1000);
        a.deposit(500);
        a.withdraw(300);
        a.withdraw(5000);
        System.out.println("Balance = " + a.getBalance());   // 1200.0
    }
}
```

@@ s2-25:5b
```java
class NegativeNumberException extends Exception {
    NegativeNumberException(String msg) { super(msg); }
}
public class Main {
    static void check(int[] nums) throws NegativeNumberException {
        for (int n : nums)
            if (n < 0) throw new NegativeNumberException("Negative number found: " + n);
        System.out.println("All numbers are fine");
    }
    public static void main(String[] args) {
        int[] data = { 4, 9, -3, 7 };
        try {
            check(data);
        } catch (NegativeNumberException e) {
            System.out.println(e.getMessage());     // Negative number found: -3
        }
    }
}
```
Extending `Exception` makes it a checked exception, so `check` must declare `throws`.

@@ s2-25:7b,s2-26:8a
```java
import java.sql.*;

public class JdbcDemo {
    public static void main(String[] args) {
        String url = "jdbc:mysql://localhost:3306/college";
        try (Connection con = DriverManager.getConnection(url, "root", "password");
             Statement st = con.createStatement()) {

            st.executeUpdate("CREATE TABLE IF NOT EXISTS student(id INT PRIMARY KEY, name VARCHAR(50))");
            int rows = st.executeUpdate("INSERT INTO student VALUES (1, 'Asha')");
            System.out.println(rows + " row inserted");

        } catch (SQLException e) {
            System.out.println("SQL error: " + e.getMessage());
        }
    }
}
```
`executeUpdate` is used for CREATE, INSERT, UPDATE and DELETE and returns the number of rows affected. Use `executeQuery` for SELECT. The MySQL connector jar must be on the classpath.

@@ s2-25:8a
```java
import javax.swing.*;
import java.awt.*;
import java.awt.event.*;

public class Calc extends JFrame implements ActionListener {
    JTextField display = new JTextField();
    double first = 0; String op = "";
    boolean fresh = true;

    Calc() {
        super("Calculator");
        display.setEditable(false);
        add(display, BorderLayout.NORTH);
        JPanel p = new JPanel(new GridLayout(4, 4, 4, 4));
        String[] keys = { "7","8","9","+", "4","5","6","-", "1","2","3","*", "0","C","=","%" };
        for (String k : keys) {
            JButton b = new JButton(k);
            b.addActionListener(this);
            p.add(b);
        }
        add(p, BorderLayout.CENTER);
        setSize(260, 280);
        setDefaultCloseOperation(EXIT_ON_CLOSE);
        setVisible(true);
    }

    public void actionPerformed(ActionEvent e) {
        String c = e.getActionCommand();
        if (Character.isDigit(c.charAt(0))) {
            display.setText(fresh ? c : display.getText() + c);
            fresh = false;
        } else if (c.equals("C")) {
            display.setText(""); first = 0; op = ""; fresh = true;
        } else if (c.equals("=")) {
            try {
                double second = Double.parseDouble(display.getText());
                double r = 0;
                switch (op) {
                    case "+": r = first + second; break;
                    case "-": r = first - second; break;
                    case "*": r = first * second; break;
                    case "%":
                        if (second == 0) throw new ArithmeticException("Divide by zero");
                        r = first % second; break;
                    default:  r = second;
                }
                display.setText(String.valueOf(r));
            } catch (ArithmeticException ex) {
                display.setText("Error: " + ex.getMessage());
            } catch (NumberFormatException ex) {
                display.setText("Error");
            }
            fresh = true; op = "";
        } else {                                   // + - * %
            try { first = Double.parseDouble(display.getText()); } catch (NumberFormatException ex) { first = 0; }
            op = c; fresh = true;
        }
    }

    public static void main(String[] args) { new Calc(); }
}
```
Every button shares one listener, and `getActionCommand()` gives the button text. The divide by zero check covers the `%` operation, since a remainder by zero also fails.

@@ s2-26:2
**No.** An `import` statement does not copy or load anything. It only lets you use a class by its short name.

- `import pack.*;` makes every **class and interface directly inside** `pack` usable by short name.
- It does **not** include classes in sub-packages. `import java.awt.*;` does not give you `java.awt.event.ActionListener`, which needs `import java.awt.event.*;`.
- Only `public` types are visible from another package.

@@ s2-26:4
```java
import javax.swing.*;
import java.awt.event.*;

public class MouseDemo extends JFrame implements MouseListener {
    JLabel info = new JLabel("Use the mouse in this window");

    MouseDemo() {
        add(info);
        addMouseListener(this);                   // register the listener
        setSize(300, 200);
        setDefaultCloseOperation(EXIT_ON_CLOSE);
        setVisible(true);
    }
    public void mouseClicked(MouseEvent e)  { info.setText("Clicked at " + e.getX() + ", " + e.getY()); }
    public void mousePressed(MouseEvent e)  { info.setText("Pressed"); }
    public void mouseReleased(MouseEvent e) { info.setText("Released"); }
    public void mouseEntered(MouseEvent e)  { info.setText("Mouse entered"); }
    public void mouseExited(MouseEvent e)   { info.setText("Mouse exited"); }

    public static void main(String[] args) { new MouseDemo(); }
}
```
Mouse events follow the delegation event model. The component is the source, `MouseListener` is the interface for these events, and `addMouseListener` registers the listener. All five methods must be defined, or extend `MouseAdapter` and override only the ones you need. Moves and drags use `MouseMotionListener`.

@@ s2-26:5a
```java
import java.util.Scanner;

class InvalidNumberException extends Exception {
    InvalidNumberException(String msg) { super(msg); }
}
public class Average {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.print("How many numbers? ");
        int n = sc.nextInt();
        double sum = 0;
        try {
            for (int i = 1; i <= n; i++) {
                System.out.print("Number " + i + ": ");
                double x = sc.nextDouble();
                if (x <= 0) throw new InvalidNumberException("Invalid number: " + x + " (must be positive)");
                sum += x;
            }
            System.out.println("Average = " + sum / n);
        } catch (InvalidNumberException e) {
            System.out.println(e.getMessage());
        }
    }
}
```

@@ s2-26:5b
### Why interfaces
Java allows a class to extend **only one class**, because inheriting from two classes could bring two conflicting versions of the same method or field (the diamond problem). A class can however implement **any number of interfaces**. `SmartWatch` already extends `Device`, so `GPS` and `Bluetooth` can only be added as interfaces.

```java
class Device {
    String model;
    Device(String model) { this.model = model; }
}
interface GPS       { void locate(); }
interface Bluetooth { void pair(String name); }

class SmartWatch extends Device implements GPS, Bluetooth {
    SmartWatch(String model) { super(model); }
    public void locate() { System.out.println(model + " location found"); }
    public void pair(String name) { System.out.println(model + " paired with " + name); }
}
public class Main {
    public static void main(String[] args) {
        SmartWatch w = new SmartWatch("Fit-1");
        w.locate();
        w.pair("Phone");
    }
}
```

@@ s2-26:6b
```java
interface Polygon {
    void getArea(int length, int breadth);
}
class Rectangle implements Polygon {
    public void getArea(int length, int breadth) {
        System.out.println("Area of rectangle = " + length * breadth);
    }
}
public class Main {
    public static void main(String[] args) {
        Polygon p = new Rectangle();
        p.getArea(6, 4);       // Area of rectangle = 24
    }
}
```

@@ s2-26:7b
```java
import javax.swing.*;
import java.awt.*;
import java.awt.event.*;

public class TempConverter extends JFrame {
    JTextField celsius = new JTextField(8), fahrenheit = new JTextField(8);
    JButton convert = new JButton("Convert");

    TempConverter() {
        super("Celsius to Fahrenheit");
        setLayout(new FlowLayout());
        fahrenheit.setEditable(false);
        add(new JLabel("Celsius:"));    add(celsius);
        add(convert);
        add(new JLabel("Fahrenheit:")); add(fahrenheit);

        convert.addActionListener(e -> {
            try {
                double c = Double.parseDouble(celsius.getText().trim());
                fahrenheit.setText(String.valueOf((c * 9 / 5) + 32));
            } catch (NumberFormatException ex) {
                fahrenheit.setText("Enter a number");
            }
        });
        setSize(300, 140);
        setDefaultCloseOperation(EXIT_ON_CLOSE);
        setVisible(true);
    }
    public static void main(String[] args) { new TempConverter(); }
}
```
`c * 9 / 5` is done in `double`, so there is no integer truncation.

@@ s1-26:3
| | Hierarchical inheritance | Multiple inheritance |
|---|---|---|
| Shape | one parent, many children | one child, many parents |
| With classes in Java | **allowed** | **not allowed** |
| Example | `Dog` and `Cat` both extend `Animal` | `class C extends A, B` is a compile error |
| Reason | no ambiguity | two parents may define the same method (diamond problem) |

Java gets the effect of multiple inheritance with interfaces: `class C extends A implements I, J`.
