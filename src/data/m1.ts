import type { Topic } from './types';

export const M1: Topic[] = [
  {
    id: 'java-intro', module: 1, title: 'Introduction to Java',
    summary: 'How a Java program is structured, how javac turns it into bytecode, and how the JDK, JRE and JVM work together to run it anywhere.',
    subtopics: ['Structure of a simple Java program', 'Programming & runtime environment', 'Java compiler', 'JDK, JRE and JVM', 'JVM architecture'],
    takeaways: [
      'Every Java program lives inside a class; execution starts at public static void main(String[] args).',
      'javac compiles Main.java into platform-neutral bytecode (Main.class); the JVM runs that bytecode.',
      'JDK = JRE + development tools (javac, java, javadoc, jdb). JRE = JVM + class libraries.',
      '"Write once, run anywhere": the same .class file runs on any OS that has a JVM.',
      'The JIT compiler turns frequently-run bytecode into native machine code for speed.',
      'JVM memory areas: method area, heap, stack, PC registers and native method stacks.',
    ],
    anims: ['jvm-pipeline'],
    sections: [
      {
        id: 'structure', title: 'Structure of a simple Java program',
        blocks: [
          { t: 'p', text: 'A Java source file is organised in a fixed order. Only the **class definition** with the `main` method is compulsory; the other sections are optional.' },
          { t: 'table', caption: 'Sections of a Java program (top to bottom)', head: ['Section', 'Purpose', 'Example'], rows: [
            ['Documentation', 'Comments describing the program', '`/** Sum of two numbers */`'],
            ['Package declaration', 'Puts the class into a package (optional, at most one)', '`package mypack;`'],
            ['Import statements', 'Bring in classes from other packages', '`import java.util.Scanner;`'],
            ['Interface section', 'Interfaces used by the program (optional)', '`interface Shape { … }`'],
            ['Class definitions', 'Other classes of the program', '`class Box { … }`'],
            ['Main method class', 'Class holding `main()` — the entry point', '`public class Main { … }`'],
          ] },
          { t: 'code', title: 'First Java program', code: `/* Main.java — the classic first program */
public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, Java!");
        System.out.println("Welcome to Object-Oriented Programming");
    }
}` },
          { t: 'list', items: [
            '`public` — main must be callable by the JVM from outside the class.',
            '`static` — the JVM calls main without creating an object of the class.',
            '`void` — main returns nothing to the JVM.',
            '`String[] args` — receives command-line arguments.',
            '`System.out.println()` — prints a line to standard output (`out` is a static PrintStream object in class `System`).',
          ] },
          { t: 'callout', kind: 'exam', title: 'Frequently asked', text: 'Why is main declared **public, static and void**? Give one reason for each keyword — it appears in almost every paper as a 3-mark question.' },
          { t: 'table', caption: 'Three kinds of comments', head: ['Kind', 'Syntax', 'Use'], rows: [
            ['Single-line', '`// text`', 'Short notes'], ['Multi-line', '`/* text */`', 'Longer explanations'], ['Documentation', '`/** text */`', 'Read by the javadoc tool to build HTML docs'],
          ] },
        ],
      },
      {
        id: 'environment', title: 'Programming environment, compiler and runtime',
        blocks: [
          { t: 'p', text: 'A Java program goes through **five phases**: it is *written* (edit), *compiled* by `javac` into bytecode, *loaded* by the class loader, *verified* by the bytecode verifier and finally *executed* by the JVM.' },
          { t: 'diagram', id: 'compile-flow', caption: 'From source code to output' },
          { t: 'syntax', title: 'Command line', code: `javac Main.java      // compile: creates Main.class (bytecode)
java Main            // run: the JVM loads and executes Main.class
java Main 10 20      // run with command-line arguments` },
          { t: 'p', text: 'You can work from the **command line** (a text editor plus `javac`/`java`) or an **IDE** such as Eclipse, IntelliJ IDEA, NetBeans or VS Code, which combine an editor, compiler, debugger and project tools in one window.' },
          { t: 'table', caption: 'Compiler vs interpreter', head: ['Compiler', 'Interpreter'], rows: [
            ['Translates the whole program at once', 'Translates and runs one statement at a time'], ['Errors are reported after compiling the whole program', 'Stops at the first error'], ['Generates an intermediate file (Java: bytecode)', 'No intermediate file'], ['Example: `javac`', 'Example: the JVM\'s bytecode interpreter'],
          ] },
          { t: 'callout', kind: 'idea', title: 'Why is Java both compiled and interpreted?', text: '`javac` **compiles** source code to bytecode; the JVM then **interprets** (and JIT-compiles) that bytecode on the target machine.' },
        ],
      },
      {
        id: 'jdk-jre-jvm', title: 'JDK, JRE and JVM',
        blocks: [
          { t: 'diagram', id: 'jdk-jre-jvm', caption: 'JDK ⊃ JRE ⊃ JVM' },
          { t: 'table', head: ['', 'JDK', 'JRE', 'JVM'], rows: [
            ['Full form', 'Java Development Kit', 'Java Runtime Environment', 'Java Virtual Machine'],
            ['Contains', 'JRE + javac, java, javadoc, jar, jdb', 'JVM + core class libraries', 'Class loader, memory areas, execution engine'],
            ['Used for', 'Developing and running programs', 'Running programs only', 'Executing bytecode'],
            ['Platform', 'Platform dependent', 'Platform dependent', 'Platform dependent (bytecode is not)'],
          ] },
          { t: 'p', text: '**Bytecode** is a highly optimised set of instructions for the JVM. Because every OS has its own JVM that understands the same bytecode, the compiled `.class` file is **platform independent** — this is how Java achieves *Write Once, Run Anywhere* (WORA).' },
          { t: 'callout', kind: 'exam', title: 'Platform independence in one line', text: 'Source → (javac) → bytecode → (JVM of any OS) → machine code. The bytecode never changes; only the JVM differs per platform.' },
        ],
      },
      {
        id: 'jvm-arch', title: 'Architecture of the JVM',
        blocks: [
          { t: 'diagram', id: 'jvm-arch', caption: 'JVM architecture' },
          { t: 'list', ordered: true, items: [
            '**Class Loader subsystem** — loads `.class` files, links them (verify, prepare, resolve) and initialises static variables.',
            '**Runtime data areas** — *Method area* (class code, static variables), *Heap* (all objects and arrays), *Stack* (one per thread; a stack frame per method call holding local variables), *PC register* (address of the current instruction) and *Native method stack*.',
            '**Execution engine** — the *interpreter* runs bytecode line by line, the *JIT compiler* compiles hot code to native code, and the *Garbage Collector* frees unreachable objects.',
            '**Java Native Interface (JNI)** — lets Java call native (C/C++) libraries.',
            '**Native method libraries** — the native libraries needed by the execution engine.',
          ] },
          { t: 'callout', kind: 'idea', title: 'JIT compiler', text: 'The Just-In-Time compiler watches which methods run often ("hot spots") and compiles them to native machine code once, so later calls run at native speed.' },
        ],
      },
      {
        id: 'buzzwords', title: 'Java buzzwords (features)',
        blocks: [
          { t: 'table', head: ['Feature', 'Meaning'], rows: [
            ['Simple', 'Syntax like C/C++ without pointers, operator overloading or manual memory management'],
            ['Object-oriented', 'Everything is organised into classes and objects'],
            ['Platform independent / Portable', 'Bytecode runs on any JVM'],
            ['Robust', 'Strong type checking, exception handling and automatic garbage collection — no pointer bugs'],
            ['Secure', 'No pointers, bytecode verifier, programs run inside the JVM sandbox'],
            ['Multithreaded', 'Built-in support for running several tasks at once'],
            ['Architecture neutral', 'Size of primitive types is fixed (int is always 32 bits)'],
            ['Interpreted & high performance', 'Bytecode is interpreted, and the JIT makes it fast'],
            ['Distributed & dynamic', 'Designed for networked programs; classes are loaded on demand'],
          ] },
          { t: 'callout', kind: 'exam', text: 'Questions like "Why is Java robust?" or "Explain any six buzzwords" repeat every year — memorise this table.' },
        ],
      },
    ],
  },
  {
    id: 'data-types', module: 1, title: 'Data Types, Casting & Operators',
    summary: 'The eight primitive types, wrapper classes, type casting, autoboxing and every Java operator with its precedence.',
    subtopics: ['Primitive data types', 'Wrapper types', 'Casting', 'Autoboxing & unboxing', 'Operators', 'Operator precedence'],
    takeaways: [
      'Eight primitives: byte, short, int, long (integers), float, double (real), char (16-bit Unicode), boolean.',
      'Widening (int → double) is automatic; narrowing (double → int) needs an explicit cast and may lose data.',
      'Each primitive has a wrapper class (int → Integer, char → Character …) in java.lang.',
      'Autoboxing converts primitive → wrapper automatically; unboxing converts back.',
      'Integer division truncates: 7 / 2 is 3, but 7.0 / 2 is 3.5.',
      '>> keeps the sign bit; >>> fills with zeros (unsigned shift).',
    ],
    anims: ['trace:operators'],
    sections: [
      {
        id: 'primitives', title: 'Primitive data types',
        blocks: [
          { t: 'p', text: 'Java data types fall into two groups: **primitive** types (store a value directly) and **non-primitive / reference** types (classes, arrays, interfaces, String — store a reference to an object).' },
          { t: 'table', caption: 'The eight primitive types', head: ['Type', 'Size', 'Range / values', 'Default'], rows: [
            ['byte', '8 bits', '−128 to 127', '0'], ['short', '16 bits', '−32,768 to 32,767', '0'], ['int', '32 bits', '−2,147,483,648 to 2,147,483,647', '0'], ['long', '64 bits', '−2⁶³ to 2⁶³−1 (suffix L)', '0L'],
            ['float', '32 bits', '≈ ±3.4 × 10³⁸, 6–7 digits (suffix f)', '0.0f'], ['double', '64 bits', '≈ ±1.7 × 10³⁰⁸, 15 digits', '0.0d'], ['char', '16 bits', '\\u0000 to \\uffff (Unicode)', "'\\u0000'"], ['boolean', 'JVM-defined', 'true / false', 'false'],
          ] },
          { t: 'code', title: 'Primitive types in action', code: `public class Main {
    public static void main(String[] args) {
        byte b = 100;
        short s = 30000;
        int i = 100000;
        long l = 15000000000L;
        float f = 5.75f;
        double d = 19.99;
        char c = 'A';
        boolean flag = true;
        System.out.println("byte: " + b + ", short: " + s);
        System.out.println("int: " + i + ", long: " + l);
        System.out.println("float: " + f + ", double: " + d);
        System.out.println("char: " + c + ", boolean: " + flag);
        System.out.println("Unicode of A = " + (int) c);
    }
}` },
          { t: 'callout', kind: 'note', title: 'Literals', text: 'Integer literals can be decimal `26`, octal `032`, hexadecimal `0x1A` or binary `0b11010`. Floating literals are double by default — write `3.14f` for float. Character literals use single quotes `\'a\'`, strings use double quotes `"abc"`.' },
        ],
      },
      {
        id: 'wrappers', title: 'Wrapper classes, casting and autoboxing',
        blocks: [
          { t: 'table', caption: 'Primitive → wrapper', head: ['Primitive', 'Wrapper', 'Primitive', 'Wrapper'], rows: [
            ['byte', 'Byte', 'float', 'Float'], ['short', 'Short', 'double', 'Double'], ['int', 'Integer', 'char', 'Character'], ['long', 'Long', 'boolean', 'Boolean'],
          ] },
          { t: 'p', text: '**Widening (implicit) casting** happens automatically from a smaller to a larger type: `byte → short → int → long → float → double`. **Narrowing (explicit) casting** goes the other way and must be written with the cast operator; the fractional part or high-order bits can be lost.' },
          { t: 'code', title: 'Casting and autoboxing', code: `public class Main {
    public static void main(String[] args) {
        // widening: automatic
        int marks = 85;
        double avg = marks;
        System.out.println("Widened: " + avg);

        // narrowing: explicit cast
        double price = 99.99;
        int rounded = (int) price;
        System.out.println("Narrowed: " + rounded);

        int big = 300;
        byte small = (byte) big;          // 300 % 256
        System.out.println("byte from 300: " + small);

        // autoboxing and unboxing
        Integer boxed = 50;               // int -> Integer
        int unboxed = boxed;              // Integer -> int
        System.out.println("Boxed + 1 = " + (boxed + 1));

        // wrapper utility methods
        int n = Integer.parseInt("123");
        double x = Double.parseDouble("4.5");
        System.out.println(n + x);
        System.out.println("Max int: " + Integer.MAX_VALUE);
    }
}` },
          { t: 'callout', kind: 'warn', title: 'Object type casting', text: '**Upcasting** (subclass reference → superclass type) is automatic. **Downcasting** needs an explicit cast `(Dog) animal` and throws `ClassCastException` at run time if the object is not really a Dog — check with `instanceof` first.' },
        ],
      },
      {
        id: 'operators', title: 'Operators',
        blocks: [
          { t: 'table', head: ['Category', 'Operators'], rows: [
            ['Arithmetic', '`+  -  *  /  %  ++  --`'], ['Relational', '`==  !=  >  <  >=  <=`  (result is boolean)'], ['Boolean logical', '`&&  ||  !` (short-circuit), `&  |  ^` (always evaluate both)'],
            ['Bitwise', '`&  |  ^  ~  <<  >>  >>>`'], ['Assignment', '`=  +=  -=  *=  /=  %=  &=  |=  ^=  <<=  >>=`'], ['Conditional (ternary)', '`condition ? value1 : value2`'],
          ] },
          { t: 'code', title: 'Arithmetic, increment and ternary', code: `public class Main {
    public static void main(String[] args) {
        int a = 17, b = 5;
        System.out.println("a / b = " + a / b);       // integer division
        System.out.println("a % b = " + a % b);       // remainder
        System.out.println("17.0 / 5 = " + 17.0 / b);

        int x = 10;
        int y = x++;        // y gets 10, then x becomes 11
        int z = ++x;        // x becomes 12, then z gets 12
        System.out.println("x=" + x + " y=" + y + " z=" + z);

        int max = (a > b) ? a : b;
        System.out.println("Larger = " + max);

        boolean ok = (a > 10) && (b < 10);
        System.out.println("Both true? " + ok);
    }
}` },
          { t: 'code', title: 'Bitwise and shift operators', code: `public class Main {
    public static void main(String[] args) {
        int a = 12;   // 1100
        int b = 10;   // 1010
        System.out.println("a & b  = " + (a & b));   // 1000 = 8
        System.out.println("a | b  = " + (a | b));   // 1110 = 14
        System.out.println("a ^ b  = " + (a ^ b));   // 0110 = 6
        System.out.println("~a     = " + (~a));      // -13
        System.out.println("a << 2 = " + (a << 2));  // 48
        System.out.println("a >> 2 = " + (a >> 2));  // 3
        int neg = -16;
        System.out.println("-16 >> 2  = " + (neg >> 2));
        System.out.println("-16 >>> 28 = " + (neg >>> 28));
    }
}` },
          { t: 'table', caption: 'Operator precedence (highest first)', head: ['Level', 'Operators', 'Associativity'], rows: [
            ['1', '`()  []  .`', 'left → right'], ['2', '`++  --  ~  !  (cast)` unary', 'right → left'], ['3', '`*  /  %`', 'left → right'], ['4', '`+  -`', 'left → right'], ['5', '`<<  >>  >>>`', 'left → right'],
            ['6', '`<  <=  >  >=  instanceof`', 'left → right'], ['7', '`==  !=`', 'left → right'], ['8', '`&`', 'left → right'], ['9', '`^`', 'left → right'], ['10', '`|`', 'left → right'], ['11', '`&&`', 'left → right'], ['12', '`||`', 'left → right'], ['13', '`?:`', 'right → left'], ['14', '`=  +=  -=` …', 'right → left'],
          ] },
          { t: 'callout', kind: 'warn', title: 'String + number', text: '`"Sum: " + 2 + 3` prints `Sum: 23` because + is evaluated left to right and the left side is already a String. Write `"Sum: " + (2 + 3)` to get `Sum: 5`.' },
        ],
      },
    ],
  },
  {
    id: 'control', module: 1, title: 'Control Statements',
    summary: 'Selection (if, switch), iteration (while, do-while, for, for-each) and jump statements (break, continue, return).',
    subtopics: ['Selection statements', 'Iteration statements', 'Jump statements'],
    takeaways: [
      'if / if-else / else-if ladder / nested if choose between paths using a boolean condition.',
      'switch compares one value against case constants; without break, execution falls through.',
      'while is entry-controlled (may run zero times); do-while is exit-controlled (runs at least once).',
      'The for-each loop walks every element of an array or collection without an index.',
      'break leaves the loop/switch, continue skips to the next iteration, return leaves the method.',
      'Labelled break/continue act on an outer loop.',
    ],
    anims: ['trace:loops'],
    sections: [
      {
        id: 'selection', title: 'Selection statements',
        blocks: [
          { t: 'syntax', code: `if (condition) {
    // runs when condition is true
} else if (other) {
    // ...
} else {
    // otherwise
}

switch (expression) {
    case value1: statements; break;
    case value2: statements; break;
    default:     statements;
}` },
          { t: 'code', title: 'Month name using switch', input: '4', code: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.print("Enter month number: ");
        int month = sc.nextInt();
        String name;
        switch (month) {
            case 1: name = "January"; break;
            case 2: name = "February"; break;
            case 3: name = "March"; break;
            case 4: name = "April"; break;
            case 5: name = "May"; break;
            case 6: name = "June"; break;
            case 7: name = "July"; break;
            case 8: name = "August"; break;
            case 9: name = "September"; break;
            case 10: name = "October"; break;
            case 11: name = "November"; break;
            case 12: name = "December"; break;
            default: name = "Invalid month";
        }
        System.out.println(name);
    }
}` },
          { t: 'code', title: 'Largest of three numbers (else-if ladder)', input: '12 45 30', code: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.print("Enter three numbers: ");
        int a = sc.nextInt(), b = sc.nextInt(), c = sc.nextInt();
        if (a >= b && a >= c)
            System.out.println(a + " is the largest");
        else if (b >= a && b >= c)
            System.out.println(b + " is the largest");
        else
            System.out.println(c + " is the largest");
    }
}` },
        ],
      },
      {
        id: 'iteration', title: 'Iteration statements',
        blocks: [
          { t: 'table', head: ['while', 'do-while'], rows: [
            ['Entry-controlled: condition checked first', 'Exit-controlled: condition checked after the body'], ['Body may run zero times', 'Body runs at least once'], ['`while (cond) { … }`', '`do { … } while (cond);` — note the semicolon'],
          ] },
          { t: 'code', title: 'Reverse of a number and palindrome check', input: '12321', code: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.print("Enter a number: ");
        int num = sc.nextInt();
        int temp = num, rev = 0;
        while (temp != 0) {
            int digit = temp % 10;
            rev = rev * 10 + digit;
            temp = temp / 10;
        }
        System.out.println("Reverse = " + rev);
        if (rev == num)
            System.out.println(num + " is a palindrome");
        else
            System.out.println(num + " is not a palindrome");
    }
}` },
          { t: 'code', title: 'for, nested for and for-each', code: `public class Main {
    public static void main(String[] args) {
        // multiplication table
        for (int i = 1; i <= 5; i++)
            System.out.println("7 x " + i + " = " + (7 * i));

        // star pattern with nested loops
        for (int i = 1; i <= 4; i++) {
            for (int j = 1; j <= i; j++)
                System.out.print("* ");
            System.out.println();
        }

        // for-each over an array
        int[] marks = {78, 91, 66};
        int total = 0;
        for (int m : marks)
            total += m;
        System.out.println("Total = " + total);

        // do-while runs at least once
        int k = 10;
        do {
            System.out.println("do-while ran with k = " + k);
        } while (k < 5);
    }
}` },
        ],
      },
      {
        id: 'jump', title: 'Jump statements',
        blocks: [
          { t: 'code', title: 'break, continue and labelled break', code: `public class Main {
    public static void main(String[] args) {
        for (int i = 1; i <= 10; i++) {
            if (i == 6) break;          // leave the loop
            if (i % 2 == 0) continue;   // skip even numbers
            System.out.print(i + " ");
        }
        System.out.println();

        outer:
        for (int i = 1; i <= 3; i++) {
            for (int j = 1; j <= 3; j++) {
                if (j == 3) continue outer;
                if (i == 3) break outer;
                System.out.println("i=" + i + " j=" + j);
            }
        }
        System.out.println("Done");
    }
}` },
          { t: 'callout', kind: 'note', title: 'return', text: '`return` ends the current method immediately and optionally sends a value back to the caller. In `main`, a plain `return;` ends the program.' },
        ],
      },
    ],
  },
  {
    id: 'arrays-strings', module: 1, title: 'Arrays, Strings & Vector',
    summary: 'One- and multi-dimensional arrays, the immutable String class, StringBuilder/StringBuffer and the growable Vector class.',
    subtopics: ['Arrays', 'Multidimensional arrays', 'Strings', 'StringBuilder & StringBuffer', 'Vector class'],
    takeaways: [
      'An array is a fixed-size, indexed collection of one type; indexes run from 0 to length − 1.',
      'arr.length is a field (no brackets); s.length() is a String method.',
      'Strings are immutable objects; literals are shared from the String constant pool.',
      '== compares references, equals() compares contents.',
      'StringBuilder (fast, not synchronized) and StringBuffer (thread-safe) are mutable.',
      'Vector is a growable, synchronized array in java.util; its capacity doubles when full.',
    ],
    anims: ['trace:arrays'],
    sections: [
      {
        id: 'arrays', title: 'Arrays',
        blocks: [
          { t: 'syntax', code: `int[] marks;                 // declare
marks = new int[5];          // allocate (all elements 0)
int[] nums = {10, 20, 30};   // declare + initialise
int[][] matrix = new int[3][4];
int[][] jagged = new int[3][];   // rows of different lengths` },
          { t: 'code', title: 'Sort an array and find sum/average', code: `public class Main {
    public static void main(String[] args) {
        int[] a = {42, 7, 19, 73, 5};
        // bubble sort
        for (int i = 0; i < a.length - 1; i++) {
            for (int j = 0; j < a.length - 1 - i; j++) {
                if (a[j] > a[j + 1]) {
                    int t = a[j];
                    a[j] = a[j + 1];
                    a[j + 1] = t;
                }
            }
        }
        int sum = 0;
        System.out.print("Sorted: ");
        for (int x : a) {
            System.out.print(x + " ");
            sum += x;
        }
        System.out.println();
        System.out.println("Sum = " + sum + ", Average = " + (double) sum / a.length);
    }
}` },
          { t: 'code', title: 'Matrix addition and multiplication', code: `public class Main {
    static void print(int[][] m) {
        for (int[] row : m) {
            for (int v : row) System.out.print(v + "\\t");
            System.out.println();
        }
    }
    public static void main(String[] args) {
        int[][] a = {{1, 2}, {3, 4}};
        int[][] b = {{5, 6}, {7, 8}};
        int[][] sum = new int[2][2];
        int[][] prod = new int[2][2];
        for (int i = 0; i < 2; i++) {
            for (int j = 0; j < 2; j++) {
                sum[i][j] = a[i][j] + b[i][j];
                for (int k = 0; k < 2; k++)
                    prod[i][j] += a[i][k] * b[k][j];
            }
        }
        System.out.println("Sum:");
        print(sum);
        System.out.println("Product:");
        print(prod);
    }
}` },
          { t: 'callout', kind: 'warn', text: 'Accessing `a[a.length]` throws **ArrayIndexOutOfBoundsException** at run time — the last valid index is `length - 1`.' },
        ],
      },
      {
        id: 'strings', title: 'Strings',
        blocks: [
          { t: 'p', text: 'A `String` is an object of class `java.lang.String` and is **immutable** — methods like `toUpperCase()` return a *new* String. A **literal** (`"Java"`) is stored once in the **String constant pool** and shared; `new String("Java")` always creates a new object on the heap.' },
          { t: 'diagram', id: 'string-pool', caption: 'Literals share one pooled object; new String() makes a separate one' },
          { t: 'table', caption: 'Common String methods', head: ['Method', 'Returns'], rows: [
            ['`length()`', 'number of characters'], ['`charAt(i)`', 'character at index i'], ['`substring(b, e)`', 'characters from b up to e−1'], ['`indexOf(x)` / `lastIndexOf(x)`', 'first / last position or −1'],
            ['`equals(s)` / `equalsIgnoreCase(s)`', 'content comparison'], ['`compareTo(s)`', '0 if equal, <0 or >0 by dictionary order'], ['`toUpperCase()` / `toLowerCase()`', 'converted copy'], ['`trim()`', 'copy without leading/trailing spaces'],
            ['`replace(a, b)`', 'copy with a replaced by b'], ['`concat(s)`', 'joined string'], ['`split(regex)`', 'array of parts'], ['`toCharArray()`', 'char[] of the characters'],
          ] },
          { t: 'code', title: 'String handling', code: `public class Main {
    public static void main(String[] args) {
        String s1 = "Java";
        String s2 = "Java";
        String s3 = new String("Java");
        System.out.println("s1 == s2      : " + (s1 == s2));      // same pooled object
        System.out.println("s1 == s3      : " + (s1 == s3));      // different objects
        System.out.println("s1.equals(s3) : " + s1.equals(s3));   // same content

        String msg = "Object Oriented Programming";
        System.out.println("Length: " + msg.length());
        System.out.println("charAt(7): " + msg.charAt(7));
        System.out.println("substring(16): " + msg.substring(16));
        System.out.println("indexOf('O'): " + msg.indexOf('O'));
        System.out.println("Upper: " + msg.toUpperCase());
        System.out.println("compareTo: " + "apple".compareTo("banana"));

        String[] words = msg.split(" ");
        for (String w : words) System.out.println(w);
    }
}` },
          { t: 'code', title: 'Count vowels and find duplicate characters', input: 'programming', code: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.print("Enter a word: ");
        String s = sc.next().toLowerCase();
        int vowels = 0;
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if ("aeiou".indexOf(c) != -1) vowels++;
        }
        System.out.println("Vowels: " + vowels);

        System.out.print("Duplicate characters: ");
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (s.indexOf(c) != i) continue;           // count each char once
            if (s.lastIndexOf(c) != i) System.out.print(c + " ");
        }
        System.out.println();
    }
}` },
          { t: 'table', caption: 'String vs StringBuilder vs StringBuffer', head: ['Feature', 'String', 'StringBuilder', 'StringBuffer'], rows: [
            ['Mutability', 'Immutable', 'Mutable', 'Mutable'], ['Thread-safe', 'Yes (immutable)', 'No', 'Yes (synchronized)'], ['Speed', 'Slow for repeated changes', 'Fastest', 'Slower than StringBuilder'], ['Use when', 'Text rarely changes', 'Single-threaded string building', 'Multi-threaded string building'],
          ] },
          { t: 'code', title: 'StringBuilder / StringBuffer', code: `public class Main {
    public static void main(String[] args) {
        StringBuilder sb = new StringBuilder("Hello");
        sb.append(" World");
        sb.insert(0, ">> ");
        System.out.println(sb);
        sb.reverse();
        System.out.println(sb);

        StringBuffer buf = new StringBuffer("Java");
        System.out.println("length = " + buf.length() + ", capacity = " + buf.capacity());
        buf.append(" Programming").deleteCharAt(0);
        System.out.println(buf);
    }
}` },
        ],
      },
      {
        id: 'vector', title: 'The Vector class',
        blocks: [
          { t: 'p', text: '`java.util.Vector` implements a **dynamic array**: it grows automatically, is **synchronized** (thread-safe) and keeps elements in insertion order. Its default capacity is 10 and it **doubles** when full.' },
          { t: 'table', caption: 'Array vs Vector', head: ['Array', 'Vector'], rows: [
            ['Fixed size', 'Grows and shrinks automatically'], ['Holds primitives or objects', 'Holds objects only (primitives are autoboxed)'], ['`length` field', '`size()` method'], ['Not synchronized', 'Synchronized'], ['Part of the language', 'Class in java.util'],
          ] },
          { t: 'table', caption: 'Commonly used Vector methods', head: ['Method', 'Description'], rows: [
            ['`add(e)` / `addElement(e)`', 'Adds at the end'], ['`add(i, e)`', 'Inserts at index i'], ['`get(i)` / `elementAt(i)`', 'Element at index i'], ['`set(i, e)`', 'Replaces element at i'], ['`remove(i)` / `remove(obj)`', 'Removes by index / first occurrence'],
            ['`size()` / `capacity()`', 'Number of elements / current capacity'], ['`contains(obj)` / `indexOf(obj)`', 'Search'], ['`firstElement()` / `lastElement()`', 'Ends of the vector'], ['`isEmpty()` / `clear()`', 'Check / remove all'],
          ] },
          { t: 'code', title: 'Vector demo', code: `import java.util.Vector;

public class Main {
    public static void main(String[] args) {
        Vector<String> fruits = new Vector<>();
        fruits.add("Apple");
        fruits.add("Banana");
        fruits.addElement("Cherry");
        fruits.add(1, "Orange");                 // insert at index 1
        System.out.println("Vector: " + fruits);
        System.out.println("Element at 2: " + fruits.get(2));
        fruits.set(0, "Mango");
        fruits.remove("Banana");
        System.out.println("After set/remove: " + fruits);
        System.out.println("Size: " + fruits.size() + ", Capacity: " + fruits.capacity());
        System.out.println("Contains Cherry? " + fruits.contains("Cherry"));
        System.out.println("First: " + fruits.firstElement() + ", Last: " + fruits.lastElement());
        for (String f : fruits) System.out.println("- " + f);
    }
}` },
        ],
      },
    ],
  },
  {
    id: 'functions', module: 1, title: 'Functions, Command-line & Varargs',
    summary: 'Defining and calling methods, passing command-line arguments to main and writing methods that accept a variable number of arguments.',
    subtopics: ['Functions (methods)', 'Command line arguments', 'Variable length arguments'],
    takeaways: [
      'A method has a return type, name, parameter list and body; void methods return nothing.',
      'Command-line arguments arrive in main as String[] args — convert numbers with Integer.parseInt.',
      'Varargs (type... name) let a method accept zero or more arguments as an array.',
      'Only one varargs parameter is allowed and it must be the last parameter.',
    ],
    anims: [],
    sections: [
      {
        id: 'methods', title: 'Functions (methods)',
        blocks: [
          { t: 'syntax', code: `accessModifier returnType methodName(parameterList) {
    // body
    return value;      // omitted for void methods
}` },
          { t: 'code', title: 'Static helper methods', code: `public class Main {
    static int square(int n) {
        return n * n;
    }
    static boolean isPrime(int n) {
        if (n < 2) return false;
        for (int i = 2; i * i <= n; i++)
            if (n % i == 0) return false;
        return true;
    }
    static void printLine(int len) {
        for (int i = 0; i < len; i++) System.out.print("-");
        System.out.println();
    }
    public static void main(String[] args) {
        System.out.println("Square of 9 = " + square(9));
        printLine(20);
        System.out.print("Primes below 30: ");
        for (int i = 2; i < 30; i++)
            if (isPrime(i)) System.out.print(i + " ");
        System.out.println();
    }
}` },
        ],
      },
      {
        id: 'cmdline', title: 'Command line arguments',
        blocks: [
          { t: 'p', text: 'Values typed after the class name — `java Main 10 20 30` — are passed to `main` as the `String[] args` array. `args.length` tells how many were given. In the compiler on this site, type them into the **Arguments** box.' },
          { t: 'code', title: 'Average of numbers passed on the command line', args: '10 20 30 40', code: `public class Main {
    public static void main(String[] args) {
        if (args.length == 0) {
            System.out.println("Usage: java Main n1 n2 ...");
            return;
        }
        int sum = 0;
        for (int i = 0; i < args.length; i++)
            sum += Integer.parseInt(args[i]);
        System.out.println("Count   = " + args.length);
        System.out.println("Sum     = " + sum);
        System.out.println("Average = " + (double) sum / args.length);
    }
}` },
          { t: 'code', title: 'Concatenate two strings from the command line', args: 'Object Oriented', code: `public class Main {
    public static void main(String[] args) {
        String result = args[0] + " " + args[1];
        System.out.println("Concatenated: " + result);
        System.out.println("Using concat(): " + args[0].concat(args[1]));
    }
}` },
        ],
      },
      {
        id: 'varargs', title: 'Variable length arguments (varargs)',
        blocks: [
          { t: 'syntax', code: `static int sum(int... nums) { }     // nums is an int[] inside the method
static void show(String label, int... values) { }   // varargs must be last` },
          { t: 'code', title: 'Varargs demo', code: `public class Main {
    static int sum(int... nums) {
        System.out.print("Number of args: " + nums.length + "  ");
        int total = 0;
        for (int n : nums) total += n;
        return total;
    }
    static void show(String label, double... values) {
        System.out.print(label + ": ");
        for (double v : values) System.out.print(v + " ");
        System.out.println();
    }
    public static void main(String[] args) {
        System.out.println("Sum = " + sum());
        System.out.println("Sum = " + sum(5));
        System.out.println("Sum = " + sum(1, 2, 3, 4));
        show("Marks", 78.5, 91.0, 66.25);
    }
}` },
          { t: 'callout', kind: 'note', text: 'Varargs replace the older approach of passing an explicit array. A call `sum(1, 2, 3)` is compiled into `sum(new int[]{1, 2, 3})`.' },
        ],
      },
    ],
  },
  {
    id: 'oop-concepts', module: 1, title: 'OOP Concepts',
    summary: 'Abstraction, encapsulation, inheritance and polymorphism; procedural vs object-oriented programming; and an introduction to microservices.',
    subtopics: ['Data abstraction', 'Encapsulation', 'Inheritance', 'Polymorphism', 'Procedural vs OOP', 'Microservices'],
    takeaways: [
      'Abstraction shows only essential features and hides implementation details.',
      'Encapsulation wraps data and methods into one unit (a class) and hides data with private.',
      'Inheritance lets a class acquire the members of another class — reuse through "is-a".',
      'Polymorphism: one name, many forms — overloading (compile time) and overriding (run time).',
      'Procedural programming is function-centred and top-down; OOP is object-centred and bottom-up.',
      'Microservices split an application into small, independently deployable services.',
    ],
    anims: [],
    sections: [
      {
        id: 'pillars', title: 'The four pillars',
        blocks: [
          { t: 'diagram', id: 'oop-pillars' },
          { t: 'table', head: ['Concept', 'Idea', 'In Java'], rows: [
            ['Data abstraction', 'Expose *what* an object does, hide *how*', 'abstract classes, interfaces'], ['Encapsulation', 'Bundle data + methods; protect data', '`private` fields with public getters/setters'], ['Inheritance', 'New class reuses an existing class', '`extends`, `implements`'], ['Polymorphism', 'Same call behaves differently', 'method overloading & overriding'],
          ] },
          { t: 'code', title: 'Encapsulation with getters and setters', code: `class Account {
    private String holder;
    private double balance;       // hidden from other classes

    Account(String holder) { this.holder = holder; }

    public void deposit(double amt) {
        if (amt > 0) balance += amt;
    }
    public boolean withdraw(double amt) {
        if (amt <= balance) { balance -= amt; return true; }
        return false;
    }
    public double getBalance() { return balance; }
    public String getHolder() { return holder; }
}

public class Main {
    public static void main(String[] args) {
        Account acc = new Account("Anu");
        acc.deposit(5000);
        System.out.println("Withdraw 7000: " + acc.withdraw(7000));
        System.out.println("Withdraw 1500: " + acc.withdraw(1500));
        System.out.println(acc.getHolder() + "'s balance = " + acc.getBalance());
    }
}` },
          { t: 'callout', kind: 'idea', title: 'Real-world view', text: 'A car is a good analogy: you use the steering and pedals (abstraction) without seeing the engine wiring (encapsulation); a sports car *is a* car (inheritance); "accelerate" behaves differently in petrol and electric cars (polymorphism).' },
        ],
      },
      {
        id: 'paradigms', title: 'Procedural vs object-oriented programming',
        blocks: [
          { t: 'table', head: ['Procedural (function-oriented)', 'Object-oriented'], rows: [
            ['Program is divided into functions', 'Program is divided into objects'], ['Top-down approach', 'Bottom-up approach'], ['Data moves freely between functions (global data)', 'Data is hidden inside objects'], ['Adding new data/functions is hard', 'Easy to extend with new classes'],
            ['No access specifiers', 'public, private, protected, default'], ['Overloading not possible', 'Overloading and overriding supported'], ['Example: C, Pascal, FORTRAN', 'Example: Java, C++, Python'],
          ] },
          { t: 'p', text: 'In **function-oriented design** the system is seen as a set of functions transforming data, decomposed step by step (stepwise refinement). In **object-oriented design** the system is a set of interacting objects, each with its own state and behaviour; design proceeds by identifying classes and their relationships.' },
        ],
      },
      {
        id: 'microservices', title: 'Microservices',
        blocks: [
          { t: 'p', text: 'A **microservice architecture** builds one application as a collection of small services. Each service handles one business capability (for example *orders*, *payments*, *users*), runs in its own process and talks to others through lightweight APIs such as HTTP/REST.' },
          { t: 'table', caption: 'Monolithic vs microservices', head: ['Monolithic', 'Microservices'], rows: [
            ['One large deployable unit', 'Many small, independently deployable services'], ['One technology stack', 'Each service can use its own stack'], ['A failure can bring down the whole app', 'Failures are isolated to one service'], ['Scale the whole app', 'Scale only the busy service'],
          ] },
          { t: 'list', items: ['**Advantages:** independent deployment, fault isolation, easier scaling, small focused teams, technology freedom.', '**Challenges:** network calls between services, distributed data, more complex testing and monitoring.'] },
          { t: 'callout', kind: 'idea', text: 'OOP ideas carry over: each microservice *encapsulates* its own data and exposes only an interface (its API), just as a class hides its fields behind methods.' },
        ],
      },
    ],
  },
  {
    id: 'classes-objects', module: 1, title: 'Classes, Objects & Constructors',
    summary: 'Declaring classes and objects, object references, methods, constructors, access modifiers, the this keyword, and a first look at abstract classes and interfaces.',
    subtopics: ['Classes', 'Declaring objects', 'Object reference', 'Introduction to methods', 'Constructors', 'Access modifiers', 'this keyword', 'Abstract classes', 'Interfaces'],
    takeaways: [
      'A class is a blueprint; an object is an instance created with new and stored on the heap.',
      'A reference variable holds the address of an object; assigning a reference copies the address, not the object.',
      'A constructor has the class name, no return type and runs automatically when an object is created.',
      'If you write no constructor, Java supplies a default no-argument constructor.',
      'private → class only; default → package; protected → package + subclasses; public → everywhere.',
      'this refers to the current object: resolves name clashes, calls another constructor (this(...)) and passes the object.',
    ],
    anims: ['trace:objects', 'trace:this'],
    sections: [
      {
        id: 'class-object', title: 'Classes and objects',
        blocks: [
          { t: 'syntax', code: `class ClassName {
    type instanceVariable1;          // fields: the state
    type methodName(parameters) {    // methods: the behaviour
        // body
    }
}` },
          { t: 'diagram', id: 'uml-box', caption: 'UML class diagram: name, attributes, operations' },
          { t: 'p', text: 'Creating an object is a two-step process: **declare** a reference variable, then **allocate** the object with `new`, which reserves memory on the heap, runs the constructor and returns a reference.' },
          { t: 'syntax', code: `Box mybox;            // 1. declare a reference (value: null)
mybox = new Box();    // 2. allocate an object and store its reference
Box b2 = new Box();   // both steps in one line` },
          { t: 'code', title: 'Class Box with a method', trace: true, code: `class Box {
    double width;
    double height;
    double depth;

    double volume() {
        return width * height * depth;
    }
}

public class Main {
    public static void main(String[] args) {
        Box mybox1 = new Box();
        Box mybox2 = new Box();
        mybox1.width = 10;
        mybox1.height = 20;
        mybox1.depth = 15;
        mybox2.width = 3;
        mybox2.height = 6;
        mybox2.depth = 9;
        System.out.println("Volume is " + mybox1.volume());
        System.out.println("Volume is " + mybox2.volume());
    }
}` },
          { t: 'table', caption: 'Class vs object', head: ['Class', 'Object'], rows: [
            ['Blueprint / template', 'Instance of the class'], ['Logical entity — no memory for fields', 'Physical entity — occupies heap memory'], ['Declared once with `class`', 'Created many times with `new`'], ['Example: `Student`', 'Example: `new Student("Anu")`'],
          ] },
        ],
      },
      {
        id: 'references', title: 'Object references',
        blocks: [
          { t: 'p', text: 'Object reference variables act differently from primitives: `Box b2 = b1;` does **not** copy the object. Both variables now refer to the *same* object, so a change made through `b2` is visible through `b1`.' },
          { t: 'diagram', id: 'memory', caption: 'References on the stack, objects on the heap' },
          { t: 'code', title: 'Two references, one object', trace: true, code: `class Box {
    double width;
}

public class Main {
    public static void main(String[] args) {
        Box b1 = new Box();
        b1.width = 10;
        Box b2 = b1;            // copies the reference only
        b2.width = 99;
        System.out.println("b1.width = " + b1.width);
        b1 = null;              // b2 still refers to the object
        System.out.println("b2.width = " + b2.width);
    }
}` },
          { t: 'callout', kind: 'note', title: 'Garbage collection', text: 'When no reference points to an object it becomes *unreachable*, and the JVM\'s garbage collector reclaims its memory automatically — Java has no `delete` operator. `System.gc()` only *requests* collection.' },
        ],
      },
      {
        id: 'constructors', title: 'Constructors',
        blocks: [
          { t: 'list', items: ['Same name as the class.', 'No return type — not even void.', 'Called automatically by `new`.', 'Can be overloaded (several constructors with different parameters).', 'If none is written, the compiler adds a default no-argument constructor. Once you write any constructor, that default is no longer added.'] },
          { t: 'code', title: 'Default, parameterized, overloaded and copy constructors', code: `class Box {
    double width, height, depth;

    Box() {                                   // default constructor
        width = height = depth = 1;
    }
    Box(double w, double h, double d) {       // parameterized
        width = w; height = h; depth = d;
    }
    Box(double len) {                         // cube
        width = height = depth = len;
    }
    Box(Box ob) {                             // copy constructor
        width = ob.width; height = ob.height; depth = ob.depth;
    }
    double volume() { return width * height * depth; }
}

public class Main {
    public static void main(String[] args) {
        Box mybox1 = new Box(10, 20, 15);
        Box mybox2 = new Box();
        Box mycube = new Box(7);
        Box myclone = new Box(mybox1);
        System.out.println("Volume of mybox1 is " + mybox1.volume());
        System.out.println("Volume of mybox2 is " + mybox2.volume());
        System.out.println("Volume of mycube is " + mycube.volume());
        System.out.println("Volume of clone is " + myclone.volume());
    }
}` },
          { t: 'table', caption: 'Constructor vs method', head: ['Feature', 'Constructor', 'Method'], rows: [
            ['Name', 'Same as class', 'Any name'], ['Return type', 'None', 'Must have one (or void)'], ['Invocation', 'Automatically when an object is created', 'Called explicitly'], ['Purpose', 'Initialise the object', 'Perform an operation'], ['Inherited?', 'No', 'Yes'],
          ] },
          { t: 'callout', kind: 'exam', text: '"Is `A ob = new A();` valid if class A has only a parameterized constructor?" — **No.** Writing any constructor removes the default one, so the compiler reports *constructor A in class A cannot be applied to given types*.' },
        ],
      },
      {
        id: 'access', title: 'Access modifiers',
        blocks: [
          { t: 'diagram', id: 'access-matrix', caption: 'Who can see a member?' },
          { t: 'code', title: 'private members are hidden', code: `class Student {
    private int rollNo;          // only Student can touch this
    String name;                 // default (package) access
    public String college = "CET";

    public void setRollNo(int r) {
        if (r > 0) rollNo = r;
    }
    public int getRollNo() { return rollNo; }
}

public class Main {
    public static void main(String[] args) {
        Student s = new Student();
        s.name = "Rahul";
        s.setRollNo(42);
        // s.rollNo = 42;   // error: rollNo has private access in Student
        System.out.println(s.name + " " + s.getRollNo() + " " + s.college);
    }
}`, note: 'Uncomment the marked line in the compiler to see the javac error.' },
        ],
      },
      {
        id: 'this', title: 'The this keyword',
        blocks: [
          { t: 'list', ordered: true, items: ['Refer to the current object\'s instance variable when a parameter has the same name (`this.name = name`).', 'Call another constructor of the same class: `this(...)` — must be the first statement.', 'Call a method of the current object: `this.display()`.', 'Pass the current object as an argument: `obj.process(this)`.', 'Return the current object from a method: `return this;`.'] },
          { t: 'code', title: 'Uses of this', trace: true, code: `class Student {
    String name;
    int age;

    Student(String name, int age) {
        this.name = name;          // field = parameter
        this.age = age;
    }
    Student(String name) {
        this(name, 18);            // constructor chaining
    }
    Student older() {
        age++;
        return this;               // return current object
    }
    void display() {
        System.out.println(name + " is " + age + " years old.");
    }
}

public class Main {
    public static void main(String[] args) {
        Student s1 = new Student("Alice", 20);
        Student s2 = new Student("Bob");
        s1.display();
        s2.older().older().display();
    }
}` },
        ],
      },
      {
        id: 'abstract-intro', title: 'Abstract classes and interfaces (introduction)',
        blocks: [
          { t: 'p', text: 'An **abstract class** is declared with `abstract`, cannot be instantiated and may contain **abstract methods** (no body) that subclasses must implement. It can also have fields, constructors and normal methods — giving 0–100% abstraction.' },
          { t: 'p', text: 'An **interface** declares *what* a class must do. Its methods are implicitly `public abstract` and its variables `public static final`. A class `implements` an interface and provides bodies for every method — giving full abstraction. Both are covered in depth in Module 3.' },
          { t: 'code', title: 'Abstract class and interface', code: `abstract class Animal {
    String name;
    Animal(String name) { this.name = name; }
    abstract void sound();               // no body
    void sleep() { System.out.println(name + " is sleeping"); }
}

interface Pet {
    void play();                         // implicitly public abstract
}

class Dog extends Animal implements Pet {
    Dog(String n) { super(n); }
    void sound() { System.out.println(name + " says: Woof"); }
    public void play() { System.out.println(name + " fetches the ball"); }
}

public class Main {
    public static void main(String[] args) {
        Dog d = new Dog("Bruno");
        d.sound();
        d.sleep();
        d.play();
        // Animal a = new Animal("x");   // error: Animal is abstract
    }
}` },
          { t: 'callout', kind: 'exam', title: 'How do you prevent a class from being instantiated?', text: 'Declare it **abstract**, or make all its constructors **private** (as in the Singleton pattern).' },
        ],
      },
    ],
  },
];
