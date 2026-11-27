@@ p18
### What is a package
A **package** is a named group of related classes and interfaces. It organises code, avoids name clashes and controls access. Package names map to folders: `pack1.Man` lives in `pack1/Man.java`.

### Advantages
1. **Organisation**: related classes are kept together.
2. **No name conflicts**: two classes with the same name can live in different packages.
3. **Access control**: `protected` and default members are visible inside the package.
4. **Reuse**: a package is imported wherever it is needed.

### Creating a user-defined package
1. Put `package mypack;` as the first line of the source file.
2. Save the file in a folder named `mypack`.
3. Compile it: `javac mypack/Hello.java` (or `javac -d . Hello.java`).
4. In another program, `import mypack.Hello;` (or `import mypack.*;`) and use the class.
5. Run with the package-qualified name: `java mypack.Main`.

```java
package mypack;
public class Hello {
    public void greet() { System.out.println("Hello from mypack"); }
}
```
```java
import mypack.Hello;
public class Main {
    public static void main(String[] args) { new Hello().greet(); }
}
```

### Package hierarchy
Packages can nest: `java.util`, `java.io`, `java.lang` are sub-packages of `java`, stored in folders `java/util`, `java/io` and so on.

@@ p18.0
**CLASSPATH** is an environment variable that tells the JVM and `javac` **where to look for class files and packages**. It holds a list of folders and JAR files. If a package such as `mypack` is not under the current folder, add its parent folder to CLASSPATH, or pass it with `java -cp`.

```
set CLASSPATH=C:\projects;.        (Windows)
export CLASSPATH=/home/user/projects:.   (Linux)
```
Without it, the compiler reports `package mypack does not exist`.

@@ p18.5
Built-in packages: `java.lang` (basic classes, imported automatically), `java.util` (collections, Scanner), `java.io` (input and output), `java.sql` (JDBC), `java.awt` (basic GUI) and `javax.swing` (Swing GUI). `java.net` and `java.text` are also commonly listed.

@@ p18.9
```java
package pack1;
public class Man {
    public void show() { System.out.println("I am a Man from pack1"); }
}
```
```java
package pack2;
public class Woman {
    public void show() { System.out.println("I am a Woman from pack2"); }
}
```
```java
import pack1.Man;
import pack2.Woman;

public class Main {
    public static void main(String[] args) {
        new Man().show();
        new Woman().show();
    }
}
```
Both packages are compiled first (`javac pack1/Man.java pack2/Woman.java`), then `Main`. Classes and methods used from outside the package must be `public`.

@@ p18.10
Steps: create the folder `AdMath`, put the file `Factorial.java` in it, compile, and import it.
```java
package AdMath;
public class Factorial {
    public static long fact(int n) {
        long f = 1;
        for (int i = 2; i <= n; i++) f *= i;
        return f;
    }
}
```
```java
import AdMath.Factorial;
public class Main {
    public static void main(String[] args) {
        System.out.println(Factorial.fact(5));   // 120
    }
}
```

@@ p18.11
```java
package reversepackage;
public class Rev {
    public static String reverse(String s) {
        return new StringBuilder(s).reverse().toString();
    }
}
```
```java
import reversepackage.Rev;
public class Main {
    public static void main(String[] args) {
        if (args.length == 0) { System.out.println("Give a string"); return; }
        System.out.println(Rev.reverse(args[0]));
    }
}
```
`java Main hello` prints `olleh`.

@@ p19
### Interface
An **interface** is a contract that lists methods a class must provide. A class uses it with `implements`. It gives Java a form of multiple inheritance and a way to program to a type without fixing the implementation.

### Properties
- Methods are `public abstract` by default (Java 8 also allows `default` and `static` methods).
- Variables are `public static final` constants.
- It cannot be instantiated and has no constructors.
- A class can implement many interfaces; an interface can extend other interfaces.

```java
interface Shape { double area(); }
class Circle implements Shape {
    double r; Circle(double r) { this.r = r; }
    public double area() { return Math.PI * r * r; }
}
class Rectangle implements Shape {
    double l, b; Rectangle(double l, double b) { this.l = l; this.b = b; }
    public double area() { return l * b; }
}
```
Implementing methods must be `public`.

### Interface vs abstract class
| Interface | Abstract class |
|---|---|
| Implemented with `implements` | Extended with `extends` |
| Only constants, no instance fields | Can have instance fields |
| Methods abstract by default | Abstract and concrete methods |
| No constructors | Can have constructors |
| A class can implement many | A class extends only one |
| Describes what a class can do | Describes what a class is |

@@ p19.8
- **extends** is used by a class to inherit from one superclass (`class B extends A`), and by an interface to inherit from other interfaces (`interface I2 extends I1`).
- **implements** is used by a class to provide the methods of one or more interfaces (`class C implements I1, I2`).

@@ p19.10
```java
interface Queue {
    void insert(int item);
    int remove();
}
```
Put it in a package, as a public interface in its own file, so that it can be used from any other package:
```java
package qpack;
public interface Queue {
    void insert(int item);
    int remove();
}
```
```java
package qpack;
public class FixedQueue implements Queue {
    private int[] q = new int[10];
    private int front = 0, rear = 0;
    public void insert(int item) {
        if (rear == q.length) { System.out.println("Queue full"); return; }
        q[rear++] = item;
    }
    public int remove() {
        if (front == rear) { System.out.println("Queue empty"); return -1; }
        return q[front++];
    }
}
```
Items leave in the order they entered (first in, first out). Other packages import `qpack.Queue` and `qpack.FixedQueue`.

@@ p20
### The five keywords
| Keyword | Purpose |
|---|---|
| `try` | Block of code that may raise an exception |
| `catch` | Handles a specific type of exception |
| `finally` | Always runs, used for clean-up |
| `throw` | Raises an exception object explicitly |
| `throws` | Declares in a method header the exceptions it may pass to its caller |

```java
public class Demo {
    static void check(int age) throws Exception {          // throws
        if (age < 18) throw new Exception("Under age");    // throw
        System.out.println("Allowed");
    }
    public static void main(String[] args) {
        try {                                              // try
            check(15);
        } catch (Exception e) {                            // catch
            System.out.println("Caught: " + e.getMessage());
        } finally {                                        // finally
            System.out.println("Finally runs");
        }
    }
}
```
Output: `Caught: Under age` then `Finally runs`.

### Flow of control in try-catch-finally
```
try block --no exception--> finally --> statement after
    |
 exception --> matching catch --> finally --> statement after
    |
 no matching catch --> finally --> exception goes to the caller
```

### throw vs throws
| throw | throws |
|---|---|
| Statement that raises an exception | Clause in the method header |
| Followed by an object: `throw new X()` | Followed by class names: `throws X, Y` |
| Inside a method body | Part of the method declaration |
| Throws one exception at a time | Can list several |

### try-catch vs throws
`try-catch` **handles** the exception where it happens. `throws` **passes** the responsibility to the caller, who must handle it. Use `throws` when the caller is better placed to decide, for example a library method that reads a file.

### finally
It runs whether or not an exception occurs, even after a `return`, so it is used to close files, connections and other resources.

@@ p21
### What happens when exceptions are not handled
The program stops, the JVM prints the exception name and stack trace, and the remaining statements do not run.

### Checked vs unchecked
| Checked | Unchecked |
|---|---|
| Checked by the **compiler** | Occur at **run time** and are not checked |
| Must be caught or declared with `throws` | No need to catch or declare |
| Subclasses of `Exception` except `RuntimeException` | Subclasses of `RuntimeException` and `Error` |
| `IOException`, `SQLException`, `ClassNotFoundException` | `ArithmeticException`, `NullPointerException`, `ArrayIndexOutOfBoundsException` |

### Some built-in exceptions and when they occur
- **ArithmeticException**: integer division by zero, `10 / 0`.
- **NumberFormatException**: `Integer.parseInt("abc")` on text that is not a number.
- **ArrayIndexOutOfBoundsException**: using an index outside the array, `a[5]` on a 3-element array.
- **NullPointerException**: calling a method on a `null` reference.

### Exception
An **exception** is an event at run time that disrupts the normal flow of a program. It must be handled so that the program can recover, report a clear message and continue instead of crashing.

@@ p21.9
```java
import java.util.Scanner;

public class Quotient {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        try {
            int a = Integer.parseInt(sc.next());
            int b = Integer.parseInt(sc.next());
            System.out.println("Quotient = " + (a / b));
        } catch (ArithmeticException e) {
            System.out.println("Cannot divide by zero");
        } catch (NumberFormatException e) {
            System.out.println("Please enter integers only");
        } catch (Exception e) {
            System.out.println("Error: " + e);
        }
    }
}
```
Input `10 0` prints `Cannot divide by zero`; input `ten 2` prints `Please enter integers only`.

@@ p21.10
```java
public class Divide {
    static int divide(int a, int b) {
        if (b == 0) throw new IllegalArgumentException("b must not be zero");
        return a / b;
    }
    public static void main(String[] args) {
        try {
            System.out.println(divide(10, 2));
            System.out.println(divide(5, 0));
        } catch (IllegalArgumentException e) {
            System.out.println("Error: " + e.getMessage());
        }
    }
}
```
Output: `5` then `Error: b must not be zero`.

@@ p22
A user-defined exception is a class that extends `Exception` (checked) or `RuntimeException` (unchecked).
1. Create the class and pass a message to `super`.
2. `throw` an object of it when the condition fails.
3. `catch` it in the caller (or declare it with `throws`).

```java
class NegativeException extends Exception {
    NegativeException(String msg) { super(msg); }
}
public class Main {
    static void check(int n) throws NegativeException {
        if (n < 0) throw new NegativeException("Negative number: " + n);
        System.out.println("OK: " + n);
    }
    public static void main(String[] args) {
        try {
            check(5);
            check(-3);
        } catch (NegativeException e) {
            System.out.println("Caught: " + e.getMessage());
        }
    }
}
```
Output: `OK: 5` and `Caught: Negative number: -3`.

@@ p22.0
```java
import java.util.Scanner;

class NegativeException extends Exception {
    NegativeException(String msg) { super(msg); }
}
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.print("Enter a number: ");
        int n = sc.nextInt();
        try {
            if (n < 0) throw new NegativeException("Negative value entered: " + n);
            System.out.println("You entered " + n);
        } catch (NegativeException e) {
            System.out.println("Caught: " + e.getMessage());
        }
    }
}
```

@@ p22.1
```java
class InvalidAgeException extends Exception {
    InvalidAgeException(String msg) { super(msg); }
}
public class AgeCheck {
    public static void main(String[] args) {
        try {
            int age = Integer.parseInt(args[0]);
            if (age < 18) throw new InvalidAgeException("Age " + age + " is below 18");
            System.out.println("Valid age");
        } catch (InvalidAgeException e) {
            System.out.println("Caught: " + e.getMessage());
        } catch (ArrayIndexOutOfBoundsException e) {
            System.out.println("Give the age as an argument");
        } catch (NumberFormatException e) {
            System.out.println("Age must be a number");
        }
    }
}
```
`java AgeCheck 15` prints `Caught: Age 15 is below 18`.

@@ p22.2
```java
class AverageException extends Exception {
    AverageException(String msg) { super(msg); }
}
public class Avg {
    public static void main(String[] args) {
        try {
            int sum = 0;
            for (String s : args) sum += Integer.parseInt(s);
            double avg = (double) sum / args.length;
            if (avg > 100) throw new AverageException("Average " + avg + " exceeds 100");
            System.out.println("Average = " + avg);
        } catch (AverageException e) {
            System.out.println("Caught: " + e.getMessage());
        } catch (NumberFormatException e) {
            System.out.println("All arguments must be numbers");
        } catch (ArithmeticException e) {
            System.out.println("No numbers given");
        }
    }
}
```
`java Avg 90 120 150` prints `Caught: Average 120.0 exceeds 100`. (When no arguments are given, the division by zero of doubles gives `NaN`, so a check on `args.length` can be added.)

@@ p23
| Point | AWT | Swing |
|---|---|---|
| Package | `java.awt` | `javax.swing` |
| Components | Heavyweight, use native OS components | Lightweight, drawn by Java |
| Look and feel | Depends on the platform | Pluggable, same on every platform |
| Number of components | Few | Many (tables, trees, tabbed panes) |
| Architecture | Not MVC based | Follows MVC |
| Class names | `Button`, `Frame` | `JButton`, `JFrame` |

### Features of Swing
1. **Lightweight** components, so they are faster and not tied to the OS.
2. **Pluggable look and feel**, so the appearance can be changed at run time.
3. **MVC architecture**, which separates data, display and control.
4. A rich component set (`JTable`, `JTree`, `JTabbedPane`) and better event support.

@@ p24
### MVC (Model-View-Controller)
```
User --input--> Controller --updates--> Model --notifies--> View --shown to--> User
```
- **Model**: holds the data and logic.
- **View**: displays the model.
- **Controller**: takes user input and updates the model.

**Advantages**: separation of concerns, several views of one model, easier testing and maintenance.

### Components and containers
A **component** is a visible element such as `JButton`, `JLabel`, `JTextField`. A **container** is a component that holds other components, such as `JFrame`, `JPanel`, `JDialog`.

### Layout managers
A **layout manager** decides how components are placed and sized in a container.
| Layout | Behaviour | Constructor |
|---|---|---|
| `FlowLayout` | Left to right, wraps to the next row; the default for `JPanel` | `new FlowLayout()` |
| `BorderLayout` | Five regions: NORTH, SOUTH, EAST, WEST, CENTER; the default for `JFrame` | `new BorderLayout()` |
| `GridLayout` | Equal cells in rows and columns | `new GridLayout(2, 2)` |

```java
import javax.swing.*;
import java.awt.*;

public class FlowDemo {
    public static void main(String[] args) {
        JFrame f = new JFrame("FlowLayout");
        f.setLayout(new FlowLayout());
        f.add(new JButton("One"));
        f.add(new JButton("Two"));
        f.add(new JButton("Three"));
        f.setSize(300, 100);
        f.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        f.setVisible(true);
    }
}
```

### Common classes
Components: `JButton`, `JLabel`, `JTextField`, `JCheckBox`. Containers: `JFrame`, `JPanel`, `JDialog`, `JApplet`.

@@ p24.8
| Class | Behaviour |
|---|---|
| `JButton` | Ordinary push button that triggers an action |
| `JCheckBox` | Two-state box, many can be selected at once |
| `JRadioButton` | Two-state button; grouped with `ButtonGroup`, only one is selected |

All three extend `AbstractButton`, so they share methods such as `setText()` and `addActionListener()`.

@@ p24.9
**1. Create an object of `JFrame` in the program.**
```java
JFrame f = new JFrame("Title");
f.setSize(300, 200);
f.setVisible(true);
```
**2. Extend `JFrame` (inheritance).**
```java
import javax.swing.*;
class MyFrame extends JFrame {
    MyFrame() {
        setTitle("Title");
        setSize(300, 200);
        setDefaultCloseOperation(EXIT_ON_CLOSE);
        setVisible(true);
    }
    public static void main(String[] args) { new MyFrame(); }
}
```

@@ p25
A Swing program follows one template: create a frame, add components with a layout, register an `ActionListener` on the button, and read or write the text fields in `actionPerformed`.

```java
import javax.swing.*;
import java.awt.*;
import java.awt.event.*;

public class Welcome extends JFrame implements ActionListener {
    JTextField tf = new JTextField(20);
    JButton b = new JButton("Show");
    JLabel l = new JLabel("Message:");

    Welcome() {
        setLayout(new FlowLayout());
        add(l); add(tf); add(b);
        b.addActionListener(this);
        setSize(350, 120);
        setDefaultCloseOperation(EXIT_ON_CLOSE);
        setVisible(true);
    }
    public void actionPerformed(ActionEvent e) {
        tf.setText("Welcome to Java Swing");
    }
    public static void main(String[] args) { new Welcome(); }
}
```
Clicking **Show** puts the message in the text field. The same template works for the JFrame, JTextField and JLabel question by changing the text.

@@ p25.3
```java
import javax.swing.*;
import java.awt.*;
import java.awt.event.*;

public class Convert extends JFrame implements ActionListener {
    JTextField c = new JTextField(8), f = new JTextField(8);
    JButton b = new JButton("Convert");

    Convert() {
        setLayout(new FlowLayout());
        add(new JLabel("Celsius:")); add(c);
        add(b);
        add(new JLabel("Fahrenheit:")); add(f);
        f.setEditable(false);
        b.addActionListener(this);
        setSize(260, 150);
        setDefaultCloseOperation(EXIT_ON_CLOSE);
        setVisible(true);
    }
    public void actionPerformed(ActionEvent e) {
        try {
            double cel = Double.parseDouble(c.getText());
            f.setText(String.valueOf(cel * 9 / 5 + 32));
        } catch (NumberFormatException ex) {
            f.setText("Invalid");
        }
    }
    public static void main(String[] args) { new Convert(); }
}
```
Entering 100 gives 212.0.

@@ p25.4,p25.5
```java
import javax.swing.*;
import java.awt.*;
import java.awt.event.*;

public class Calc extends JFrame implements ActionListener {
    JTextField t1 = new JTextField(6), t2 = new JTextField(6), res = new JTextField(10);
    JButton add = new JButton("Add"), sub = new JButton("Subtract"), mul = new JButton("Multiply");

    Calc() {
        setLayout(new FlowLayout());
        add(new JLabel("A:")); add(t1);
        add(new JLabel("B:")); add(t2);
        add(add); add(sub); add(mul);
        add(new JLabel("Result:")); add(res);
        res.setEditable(false);
        add.addActionListener(this); sub.addActionListener(this); mul.addActionListener(this);
        setSize(300, 180);
        setDefaultCloseOperation(EXIT_ON_CLOSE);
        setVisible(true);
    }
    public void actionPerformed(ActionEvent e) {
        try {
            int a = Integer.parseInt(t1.getText());
            int b = Integer.parseInt(t2.getText());
            Object s = e.getSource();
            if (s == add) res.setText("" + (a + b));
            else if (s == sub) res.setText("" + (a - b));
            else res.setText("" + (a * b));
        } catch (NumberFormatException ex) {
            res.setText("Invalid");
        }
    }
    public static void main(String[] args) { new Calc(); }
}
```
`e.getSource()` tells which button was clicked. Remove the Multiply button for a calculator with only Add and Subtract.

@@ p25.6
An AWT version uses the classes from `java.awt` (`Frame`, `TextField`, `Button`, `Label`) and a `WindowListener` or adapter to close the window.
```java
import java.awt.*;
import java.awt.event.*;

public class AwtCalc extends Frame implements ActionListener {
    TextField t1 = new TextField(6), t2 = new TextField(6), res = new TextField(10);
    Button add = new Button("+"), sub = new Button("-"), mul = new Button("*"), div = new Button("/");

    AwtCalc() {
        setLayout(new FlowLayout());
        add(t1); add(t2);
        add(add); add(sub); add(mul); add(div);
        add(res);
        add.addActionListener(this); sub.addActionListener(this);
        mul.addActionListener(this); div.addActionListener(this);
        addWindowListener(new WindowAdapter() {
            public void windowClosing(WindowEvent e) { dispose(); }
        });
        setSize(260, 160);
        setVisible(true);
    }
    public void actionPerformed(ActionEvent e) {
        try {
            double a = Double.parseDouble(t1.getText());
            double b = Double.parseDouble(t2.getText());
            double r;
            Object s = e.getSource();
            if (s == add) r = a + b;
            else if (s == sub) r = a - b;
            else if (s == mul) r = a * b;
            else r = a / b;
            res.setText(String.valueOf(r));
        } catch (NumberFormatException ex) {
            res.setText("Invalid");
        }
    }
    public static void main(String[] args) { new AwtCalc(); }
}
```

@@ p26
### Event and event classes
An **event** is an object describing something that happened in the user interface. Common classes (in `java.awt.event`): `ActionEvent` (button click), `MouseEvent` (mouse action), `KeyEvent` (key press), `WindowEvent` (window opened or closed).

### Delegation event model
Handling is **delegated** to listener objects.
```
Event source --generates--> Event object --sent to--> Registered listener (handles it)
 (JButton)                  (ActionEvent)               (ActionListener)
```
1. A **source** (a component) generates an event.
2. The listener registers with the source: `button.addActionListener(listener)`.
3. When the event occurs, the source calls the listener's method with an event object.
4. The **listener** handles it. Listeners that are not registered receive nothing.

```java
import javax.swing.*;
import java.awt.*;
import java.awt.event.*;

public class Buttons extends JFrame implements ActionListener {
    JLabel msg = new JLabel("Press a button");
    JButton ok = new JButton("OK"), cancel = new JButton("Cancel");

    Buttons() {
        setLayout(new FlowLayout());
        add(ok); add(cancel); add(msg);
        ok.addActionListener(this);
        cancel.addActionListener(this);
        setSize(260, 100);
        setDefaultCloseOperation(EXIT_ON_CLOSE);
        setVisible(true);
    }
    public void actionPerformed(ActionEvent e) {
        msg.setText(e.getActionCommand() + " pressed");
    }
    public static void main(String[] args) { new Buttons(); }
}
```

### Sources, events and listeners
| Source | Event | Listener interface |
|---|---|---|
| `JButton`, `JTextField` | `ActionEvent` | `ActionListener` |
| `JCheckBox`, `JComboBox` | `ItemEvent` | `ItemListener` |
| Component (mouse) | `MouseEvent` | `MouseListener`, `MouseMotionListener` |
| Component (keyboard) | `KeyEvent` | `KeyListener` |
| `JFrame` (window) | `WindowEvent` | `WindowListener` |
| `JTextField` (text) | `TextEvent` | `TextListener` |

@@ p26.10
**Adapter classes** are ready-made classes (`WindowAdapter`, `MouseAdapter`, `KeyAdapter`) that implement a listener interface with **empty methods**. 
- A listener interface forces you to write every method, even unused ones (`WindowListener` has seven).
- With an adapter you extend the class and override only the method you need, so the code is shorter and clearer.

@@ p26.11
```java
import javax.swing.*;
import java.awt.event.*;

public class CloseFrame extends JFrame {
    CloseFrame() {
        setSize(300, 150);
        addWindowListener(new WindowAdapter() {
            public void windowClosing(WindowEvent e) {
                System.out.println("Closing");
                dispose();
                System.exit(0);
            }
        });
        setVisible(true);
    }
    public static void main(String[] args) { new CloseFrame(); }
}
```
Clicking the close (X) symbol generates a `WindowEvent`, and `windowClosing` handles it. Using `setDefaultCloseOperation(EXIT_ON_CLOSE)` is the shorter alternative in Swing.

@@ p27
### JDBC architecture
```
Java application --> JDBC API --> JDBC Driver Manager --> JDBC Driver --> Database
```
- **JDBC API** (`java.sql`) gives the classes `Connection`, `Statement`, `ResultSet`.
- **Driver Manager** picks the right driver for the database URL.
- **JDBC driver** translates JDBC calls into the database's own protocol.

### Types of drivers
Type 1 (JDBC-ODBC bridge), Type 2 (native API), Type 3 (network protocol) and Type 4 (pure Java, thin driver). Type 4 is the most used today.

### Steps to connect and run a query
1. **Import** the package: `import java.sql.*;`
2. **Load the driver**: `Class.forName("com.mysql.cj.jdbc.Driver");`
3. **Open a connection**: `Connection con = DriverManager.getConnection(url, user, password);`
4. **Create a statement**: `Statement st = con.createStatement();`
5. **Execute the query**: `ResultSet rs = st.executeQuery("select * from student");`
6. **Process the results**: `while (rs.next()) { ... }`
7. **Close** the connection: `con.close();`

```java
import java.sql.*;

public class ReadStudents {
    public static void main(String[] args) {
        try {
            Class.forName("com.mysql.cj.jdbc.Driver");
            Connection con = DriverManager.getConnection(
                "jdbc:mysql://localhost:3306/college", "root", "password");
            Statement st = con.createStatement();
            ResultSet rs = st.executeQuery("select id, name, mark from student");
            while (rs.next())
                System.out.println(rs.getInt(1) + " " + rs.getString(2) + " " + rs.getInt(3));
            con.close();
        } catch (Exception e) {
            System.out.println(e);
        }
    }
}
```

@@ p28
All JDBC programs use the same skeleton: `Class.forName`, `getConnection`, a `PreparedStatement` with `?` placeholders, then `executeUpdate()` for insert, update and delete or `executeQuery()` for select.

```java
Connection con = DriverManager.getConnection(url, user, pass);
PreparedStatement ps = con.prepareStatement("select * from users where name=? and pass=?");
ps.setString(1, "asha");
ps.setString(2, "1234");
ResultSet rs = ps.executeQuery();
```
Placeholders also protect against SQL injection.

@@ p28.0,p28.1
```java
import java.sql.*;
import java.util.Scanner;

public class Login {
    public static void main(String[] args) throws Exception {
        Scanner sc = new Scanner(System.in);
        System.out.print("User: "); String u = sc.next();
        System.out.print("Password: "); String p = sc.next();
        Class.forName("com.mysql.cj.jdbc.Driver");
        Connection con = DriverManager.getConnection(
            "jdbc:mysql://localhost:3306/college", "root", "password");
        PreparedStatement ps = con.prepareStatement("select * from users where name=? and pass=?");
        ps.setString(1, u);
        ps.setString(2, p);
        ResultSet rs = ps.executeQuery();
        System.out.println(rs.next() ? "Login successful" : "Invalid credentials");
        con.close();
    }
}
```
For the GUI version, read the two values from `JTextField` and `JPasswordField` in the `actionPerformed` method of a login button and run the same query.

@@ p28.2
```java
import java.sql.*;

public class InsertStudent {
    public static void main(String[] args) throws Exception {
        Class.forName("com.mysql.cj.jdbc.Driver");
        Connection con = DriverManager.getConnection(
            "jdbc:mysql://localhost:3306/college", "root", "password");
        PreparedStatement ps = con.prepareStatement("insert into student values(?,?,?)");
        ps.setInt(1, 101);
        ps.setString(2, "Asha");
        ps.setInt(3, 88);
        int rows = ps.executeUpdate();
        System.out.println(rows + " row inserted");
        con.close();
    }
}
```
`executeUpdate()` returns the number of rows changed.

@@ p28.3,p28.4
```java
import java.sql.*;

public class Topper {
    public static void main(String[] args) throws Exception {
        Class.forName("com.mysql.cj.jdbc.Driver");
        Connection con = DriverManager.getConnection(
            "jdbc:mysql://localhost:3306/college", "root", "password");
        Statement st = con.createStatement();
        st.executeUpdate("create table if not exists marks(roll int, name varchar(30), m1 int, m2 int, m3 int)");
        st.executeUpdate("insert into marks values(1,'Asha',80,90,85),(2,'Ravi',70,60,75)");
        ResultSet rs = st.executeQuery(
            "select name, m1 + m2 + m3 as total from marks order by total desc limit 1");
        if (rs.next())
            System.out.println("Topper: " + rs.getString("name") + " with " + rs.getInt("total"));
        con.close();
    }
}
```
`create table` uses `executeUpdate`, and the topper is the row with the highest total, found with `order by total desc limit 1`.
