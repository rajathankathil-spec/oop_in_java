import type { PyqCluster } from './types';
import { PAPER_QS } from './papers';

// Question banks printed at the end of each module in the course notes.
// Variants of the same question are grouped so repeats are easy to see.
export const PYQ_SOURCE = 'Module-wise question banks in the PBCST304 course notes, plus the KTU model paper, the November 2025 semester exam and four internal exams (series 1 and 2) from College of Engineering Trivandrum. Marks, CO and K level as printed.';

const BASE: PyqCluster[] = [
  // ---------------- Module 1
  { id: 'p1', m: 1, topic: 'java-intro', title: 'Platform independence & bytecode', tip: 'Draw source → javac → bytecode → JVM (Windows / Linux / Mac). Say "Write Once, Run Anywhere".', questions: [
    { q: 'How is platform independence achieved in Java?' }, { q: 'Why is Java said to be platform independent?' }, { q: 'Outline the reasons why Java programs are known as "Write Once and Run Anywhere".' },
    { q: 'Explain the significance of byte code in Java.' }, { q: 'Why are Java programs said to be platform independent?' }, { q: 'Explain how platform independence is achieved in Java.' }, { q: 'Explain how byte code helps in achieving platform independence.' },
  ] },
  { id: 'p2', m: 1, topic: 'java-intro', title: 'JVM, JIT and compilation steps', tip: 'JVM: class loader, memory areas, execution engine (interpreter + JIT + GC). JIT = compiles hot bytecode to native code.', questions: [
    { q: 'What is the role of a Java Virtual Machine?' }, { q: 'Write a note on Java Virtual Machine.' }, { q: 'What is Just-In-Time compiler?' }, { q: 'Describe the role of JIT compiler.' }, { q: 'Illustrate the steps involved in Java compilation.' }, { q: 'Write short notes on JDK, JRE and JVM.', marks: 6 },
  ] },
  { id: 'p3', m: 1, topic: 'java-intro', title: 'Java buzzwords / features & robustness', tip: 'Learn 6 buzzwords with one line each; "robust" = strong typing + exceptions + GC + no pointers.', questions: [
    { q: 'Why are Java programs said to be robust?' }, { q: 'Why is Java said to be robust?' }, { q: 'Describe any six features of Java language.', marks: 6 }, { q: 'Write briefly about any four features of Java.', marks: 4 },
    { q: 'Describe buzzwords of Java that define the Java programming language.', marks: 10 }, { q: 'Explain any six buzzwords using which Java can be characterized.', marks: 6 },
  ] },
  { id: 'p4', m: 1, topic: 'java-intro', title: 'main() is public, static and void', tip: 'One reason per keyword: JVM calls it from outside, without an object, and expects no return value.', questions: [
    { q: 'Why is the "main" method in Java qualified as public, static and void?' }, { q: 'Why is the main method in Java qualified as public, static, and void?' }, { q: 'Describe programming structure of Java that deals with the organization of Java code.', marks: 4 },
  ] },
  { id: 'p5', m: 1, topic: 'data-types', title: 'Data types and literals', tip: 'Table of 8 primitives with size and range; mention wrapper classes.', questions: [
    { q: 'List out any three literal types in Java. Give examples for each.' }, { q: 'Briefly explain the primitive data types used in Java.' }, { q: 'Explain different data types in Java. Give examples.', marks: 8 }, { q: 'Summarize the different data types in Java.', marks: 5 },
  ] },
  { id: 'p6', m: 1, topic: 'oop-concepts', title: 'OOP concepts & function- vs object-oriented design', tip: 'Four pillars with a one-line example each; then a 5-row comparison table of the two design approaches.', questions: [
    { q: 'Explain any three OOP concepts.' }, { q: 'Write short notes on any two Object Oriented concepts.' }, { q: 'Explain any four object oriented features of Java with suitable examples.', marks: 8 },
    { q: 'Bring out the difference between function oriented software design approach and object oriented design approach.' }, { q: 'Differentiate between function oriented and object oriented software design approaches.' }, { q: 'Distinguish between function oriented and object oriented design paradigms with an example.' }, { q: 'Differentiate between the two main approaches of software design.', marks: 7 },
  ] },
  { id: 'p7', m: 1, topic: 'arrays-strings', title: 'String methods and string programs', tip: 'Know length, charAt, substring, indexOf, equals, compareTo, toUpperCase with signatures; practise reverse / duplicate / permutation programs.', questions: [
    { q: 'Illustrate the working of any two methods of String class that compare strings.' }, { q: 'Explain any three special string operations in Java.' }, { q: 'Discuss any four methods used for string processing in Java.', marks: 4 }, { q: 'Write short notes on any four methods of String class.', marks: 8 },
    { q: 'List out any five String handling functions in Java with their signature.', marks: 5 }, { q: 'Write a Java program to print all permutations of a given string.', marks: 8 }, { q: 'Write a Java program to find the duplicate characters in a string.', marks: 8 }, { q: 'Write a Java program to perform concatenation of two strings read as command line arguments.' },
  ] },
  { id: 'p8', m: 1, topic: 'arrays-strings', title: 'Arrays, matrices, Vector & ArrayList', tip: 'Array vs Vector table; sort and matrix programs are short and score easily.', questions: [
    { q: 'Differentiate between Arrays and Vector class in Java.' }, { q: 'Write a Java program to sort an array of integers.', marks: 3 }, { q: 'Write a Java program to find the sum of two matrices.', marks: 4 }, { q: 'Write a Java program to find the product of two matrices. Use suitable methods.' },
    { q: 'How do you access the elements in an ArrayList? Illustrate with an example.', marks: 6 }, { q: 'Illustrate the creation of ArrayList with the help of a sample program.' },
  ] },
  { id: 'p9', m: 1, topic: 'control', title: 'Control statements & small programs', tip: 'while vs do-while table; palindrome and reverse use digit = n % 10, rev = rev * 10 + digit.', questions: [
    { q: 'Differentiate between while and do-while iterative statements.' }, { q: 'Describe the control statements in Java.', marks: 5 }, { q: 'Write a Java program that reads a month number and prints the corresponding month name using a switch-case.' },
    { q: 'Write a Java program to find the reverse of a number.' }, { q: 'Write a simple Java program to check whether a given number is palindrome or not.', marks: 4 },
  ] },
  { id: 'p10', m: 1, topic: 'classes-objects', title: 'Constructors: properties and uses', tip: 'Five properties (name, no return type, auto-called, overloadable, not inherited) + default/parameterized/copy examples.', questions: [
    { q: 'Define a constructor. State its properties.' }, { q: 'List the properties of a constructor.' }, { q: 'What are the roles of a constructor?' }, { q: 'What is a constructor? What are its uses?' }, { q: 'Explain the properties of a constructor.' }, { q: 'Outline the properties of a constructor.' },
    { q: 'Summarize the need of constructors in Java and list the different types of constructors.' }, { q: 'Define constructor. State its properties. Explain its uses with examples.', marks: 7 }, { q: 'What is the use of constructor in Java? Give examples.', marks: 4 }, { q: 'Illustrate constructor overloading with the help of an example.', marks: 4 },
    { q: 'Is it possible to create an object for class A using A ob = new A(); if the class contains only a parameterized constructor?', marks: 4 }, { q: 'Create a class Box that uses a parameterized constructor to initialize the dimensions of a box.' },
  ] },
  { id: 'p11', m: 1, topic: 'classes-objects', title: 'Access modifiers', tip: 'Draw the 4 × 4 visibility matrix (same class / package / subclass / other package).', questions: [
    { q: 'Discuss the use of public, private and protected access specifiers.' }, { q: 'Compare private, protected, and public access modifiers.' }, { q: 'Explain how access modifiers are used to control the visibility of identifiers.', marks: 4 }, { q: 'Discuss different access specifiers used in Java.', marks: 6 },
    { q: 'Explain the role of access modifiers when packages are used in Java.', marks: 7 }, { q: 'Explain the visibility of all access specifiers available in Java language.', marks: 4 },
  ] },
  { id: 'p12', m: 1, topic: 'classes-objects', title: 'this keyword, class vs object, GC', tip: 'List 3 uses of this with a snippet each; class = blueprint, object = instance.', questions: [
    { q: 'State the uses of this keyword.' }, { q: 'List out any three uses of this keyword.' }, { q: 'Point out the significance of "this" keyword with an example.', marks: 4 }, { q: 'Differentiate between a class and an object.' },
    { q: 'Explain how garbage collection is done in Java.' }, { q: 'Explain garbage collection in Java with examples.', marks: 4 }, { q: 'How can we prevent a class from instantiation?' }, { q: 'State the properties of an abstract class.' }, { q: 'Write a Java program by creating a "Student" class with suitable data members and methods.' },
  ] },
  // ---------------- Module 2
  { id: 'p13', m: 2, topic: 'overloading', title: 'Method overloading', tip: 'Define, then the area-of-shapes program (circle / rectangle / triangle) — appears as a 9-mark question.', questions: [
    { q: 'Explain briefly about method overloading with an example.' }, { q: 'Explain the concept of method overloading.' }, { q: 'Explain method overloading with an example.', marks: 6 }, { q: 'Explain the concept of method overloading with the help of a program.', marks: 7 },
    { q: 'With an example demonstrate how compile time polymorphism is achieved in Java.', marks: 5 }, { q: 'Explain method overloading with the help of an example.', marks: 3 }, { q: 'Illustrate method overloading with the help of an example.', marks: 4 },
    { q: 'Write a Java program to calculate the area of different shapes namely circle, rectangle and triangle using the concept of method overloading.', marks: 9 },
  ] },
  { id: 'p14', m: 2, topic: 'overloading', title: 'Passing objects / argument passing', tip: 'Show call-by-value with an int and the effect of passing an object (Test.meth example).', questions: [
    { q: 'Describe the process of passing objects as parameters in a function in Java.' }, { q: 'Explain how objects are passed as function parameters with a suitable example.' }, { q: 'What are the different ways of passing parameters in Java?' },
    { q: 'With a simple example, explain the argument passing mechanism used in Java to pass arguments from one method to another.', marks: 5 }, { q: 'Demonstrate how objects are passed as function parameters with a suitable example.', marks: 8 },
  ] },
  { id: 'p15', m: 2, topic: 'static-final-inner', title: 'static and final keywords', tip: 'static: variable, method, block. final: variable, method, class — one line + snippet each.', questions: [
    { q: 'Explain the use of static variable with the help of an example.' }, { q: 'Can final modifier be used with an abstract class? Justify your answer.' }, { q: 'Outline the use of final keyword.' }, { q: 'State the uses of final keyword.' },
    { q: 'Outline the uses of the final keyword using a suitable code snippet.' }, { q: 'Discuss the uses of final keyword citing examples.', marks: 6 }, { q: 'Why can\'t we use the "super" and "this" keywords in a static method in Java?' },
  ] },
  { id: 'p16', m: 2, topic: 'inheritance', title: 'Inheritance types & super keyword', tip: 'Draw single / multilevel / hierarchical; explain why multiple inheritance is not allowed; 3 uses of super.', questions: [
    { q: 'Does Java support multiple inheritance? Justify your answer.' }, { q: 'State the uses of super keyword.' }, { q: 'Outline the uses of super keyword using suitable code snippets.' }, { q: 'What is inheritance? Illustrate hierarchical inheritance using a sample program.', marks: 7 },
    { q: 'Design classes Person, Student and Teacher (with salary and subject) and write methods to read and display their details.', marks: 9 },
  ] },
  { id: 'p17', m: 2, topic: 'overriding', title: 'Overriding & dynamic method dispatch', tip: 'Superclass reference + overridden method; use the A/B/C callme() or Shape draw()/erase() program.', questions: [
    { q: 'Explain Dynamic Method Dispatch in Java.' }, { q: 'Explain the concept of method overriding with an example.' }, { q: 'Is method overriding a polymorphism concept? Support the answer with valid arguments.' },
    { q: 'Explain dynamic method dispatch with an example.', marks: 8 }, { q: 'Explain dynamic method dispatch with the help of an example.', marks: 8 },
    { q: 'Create class Shape with draw() and erase() printing "Drawing Shape"/"Erasing Shape", and subclasses Circle, Triangle and Square overriding them. Demonstrate polymorphic behaviour.', marks: 9 },
    { q: 'Given BaseClass and DerivedClass that both define a method, state the code that leads to method overriding and why it is run-time polymorphism.', marks: 2 },
  ] },
  // ---------------- Module 3
  { id: 'p18', m: 3, topic: 'packages', title: 'Packages: creation, benefits, CLASSPATH', tip: 'Steps: package statement → folder with same name → compile → import. Then 4 advantages.', questions: [
    { q: 'Explain the significance of CLASSPATH environment variable in Java.' }, { q: 'What is a package?', marks: 2 }, { q: 'What are the advantages of using a package?', marks: 3 }, { q: 'State the benefits that can be achieved through the use of packages in Java.' },
    { q: 'List the advantages of using packages in Java programming.' }, { q: 'List any six built-in packages in Java.', marks: 2 }, { q: 'What are packages? Explain how packages are created in Java.' }, { q: 'What are packages? Illustrate package hierarchy in Java with the help of an example.', marks: 6 },
    { q: 'What are the steps involved in creating a user defined package with example?', marks: 8 }, { q: 'Define classes Man and Woman in packages pack1 and pack2 and use them from another class.', marks: 5 },
    { q: 'Write the steps and Java code for creating a package named "AdMath" containing a method to calculate the factorial of a number.', marks: 4 }, { q: 'Create a package "reversepackage" with a method to reverse a string passed as a command line argument.', marks: 7 },
  ] },
  { id: 'p19', m: 3, topic: 'interfaces', title: 'Interfaces & interface vs abstract class', tip: '6-row comparison table + a Shape interface implemented by two classes.', questions: [
    { q: 'Describe the concept of interface in Java.' }, { q: 'What are interfaces? How are interfaces used in Java?' }, { q: 'State the properties of an interface.' }, { q: 'Write an example of implementing an interface in Java.' }, { q: 'What is the use of interface in Java? Give example.' },
    { q: 'Differentiate between interface and abstract class.' }, { q: 'List out three differences between abstract classes and interfaces.' }, { q: 'Compare and contrast abstract classes and interfaces.', marks: 3 }, { q: 'Explain the uses of "extends" and "implements" keywords.', marks: 4 }, { q: 'Explain the use of interface in Java.', marks: 6 },
    { q: 'Write an interface for a queue (first-in, first-out) and implement it so that it is usable from any package.' },
  ] },
  { id: 'p20', m: 3, topic: 'exceptions', title: 'try, catch, throw, throws, finally', tip: 'Explain all five keywords with one combined program; include the try-catch-finally flowchart.', questions: [
    { q: 'Differentiate between the usage of keywords throw and throws.' }, { q: 'Differentiate between try-catch and throws statements.', marks: 4.5 }, { q: 'What are the uses of "finally" statement in exception handling?' }, { q: 'What is a finally block? Explain with a suitable example.' },
    { q: 'What are the exception handling keywords in Java?', marks: 7 }, { q: 'Demonstrate the significance of the keywords try, catch, finally, throw and throws in exception handling with appropriate examples.', marks: 10 }, { q: 'Explain the use of try, catch, throw, throws and finally in detail.', marks: 7 },
    { q: 'Differentiate between try-catch, throw and throws keywords.', marks: 6 }, { q: 'With a flowchart illustrate the flow of control in the execution of try-catch-finally statement.', marks: 4 }, { q: 'Explain in detail how exception handling is done in Java using throw and throws.', marks: 5 },
    { q: 'Outline the uses of finally keyword in Java.', marks: 4 }, { q: 'Explain a scenario where the throws keyword can be used.', marks: 4 }, { q: 'Explain in detail the exception handling mechanism in Java.', marks: 9 },
  ] },
  { id: 'p21', m: 3, topic: 'exceptions', title: 'Checked vs unchecked; built-in exceptions', tip: 'Table + 3 examples each. Know when NumberFormatException, ArithmeticException and ArrayIndexOutOfBoundsException occur.', questions: [
    { q: 'What happens if exceptions are not handled?' }, { q: 'Distinguish between checked and unchecked exceptions.' }, { q: 'Give the difference between checked and unchecked exceptions.' }, { q: 'What are checked exceptions? Give an example.' },
    { q: 'Present an outline of Java\'s checked exceptions defined in java.lang.' }, { q: 'Differentiate between checked and unchecked exceptions in Java with examples.', marks: 4 }, { q: 'What is an exception? Why does it need to be handled?', marks: 3 },
    { q: 'What is exception? List any four exception classes in Java. Briefly explain the exception handling keywords with examples.', marks: 9 }, { q: 'Explain the scenario under which NumberFormatException, ArithmeticException and ArrayIndexOutOfBoundsException occur.', marks: 5 },
    { q: 'Write a Java program to read two integers and display their quotient. Handle all possible exceptions.', marks: 4 }, { q: 'Change a divide method so that it throws an IllegalArgumentException with an appropriate message if b is zero, and catch it in the caller.' },
  ] },
  { id: 'p22', m: 3, topic: 'exceptions', title: 'User-defined exceptions', tip: 'class X extends Exception { X(String m) { super(m); } } + throw inside an if + catch in main.', questions: [
    { q: 'Write a Java program that catches NegativeException, caused when a negative number is entered by the user.', marks: 6 }, { q: 'Create a user defined exception InvalidAgeException. Take age as a command line argument and raise the exception if age is less than 18.', marks: 7 },
    { q: 'Write a Java program to find the average of n numbers entered as command line arguments. Raise a user defined exception if the average exceeds 100.', marks: 8 }, { q: 'How do you create user defined exceptions in Java? Give a program.', marks: 8 },
  ] },
  // ---------------- Module 4
  { id: 'p23', m: 4, topic: 'swing', title: 'AWT vs Swing & Swing features', tip: '5-point table (platform, weight, look and feel, components, MVC) + 3 features.', questions: [
    { q: 'Compare Swing API and AWT API.' }, { q: 'Discuss the advantages of Swing over AWT.' }, { q: 'Explain the difference between AWT and Swing.' }, { q: 'Summarize any three features of Swing API.' }, { q: 'Describe the features of Swing.' },
    { q: 'Compare and contrast AWT and Swing in the context of Java graphical user interface.' }, { q: 'Compare Swing and AWT in Java.', marks: 5 }, { q: 'Compare the different features of AWT and Swing packages.', marks: 4 }, { q: 'What is the use of Swing package in Java? Discuss any two features.', marks: 6 }, { q: 'Differentiate between Swing and AWT.', marks: 5 },
  ] },
  { id: 'p24', m: 4, topic: 'swing', title: 'MVC, components, containers & layouts', tip: 'MVC diagram with arrows; FlowLayout / BorderLayout / GridLayout with one-line constructors.', questions: [
    { q: 'Discuss the Model View Controller (MVC) architecture using a diagram. Also list the advantages of MVC-based programs.', marks: 7 }, { q: 'Differentiate between components and containers in Swing.' }, { q: 'List any four container and component classes of Swing API.' },
    { q: 'What are layout managers? List any two layout managers.' }, { q: 'Discuss any three layout managers in Swing.', marks: 6 }, { q: 'List and explain different types of layout managers with suitable examples.', marks: 7 }, { q: 'What are layout managers? Discuss any one layout manager with a suitable example.', marks: 6 },
    { q: 'Outline the use of FlowLayout manager with an example.', marks: 5 }, { q: 'Compare any three types of Swing button classes.' }, { q: 'Describe the two different ways to create frames using Swing package with appropriate examples.', marks: 5 },
  ] },
  { id: 'p25', m: 4, topic: 'swing', title: 'Swing GUI programs', tip: 'Template: JFrame + FlowLayout/GridLayout + JTextFields + JButton with ActionListener; parse with Integer.parseInt.', questions: [
    { q: 'Write a program to illustrate the use of JFrame, JTextField and JLabel.', marks: 8 }, { q: 'Write a simple Swing program which prints a message on a text box when a button is clicked.', marks: 6 }, { q: 'Display "Welcome to Java Swing" in a text field when a button is clicked.', marks: 8 },
    { q: 'Two text fields and a button: convert a Celsius temperature to Fahrenheit, F = (C × 9/5) + 32.', marks: 9 }, { q: 'GUI to input two values and perform addition, subtraction and multiplication, displaying the result.', marks: 5 },
    { q: 'Design a simple calculator GUI with two input fields, an output field and Add / Subtract buttons.' }, { q: 'Write an AWT based Java program to implement a basic calculator.', marks: 10 },
  ] },
  { id: 'p26', m: 4, topic: 'events', title: 'Delegation event model', tip: 'Diagram: source → event object → registered listener; then the OK/Cancel ActionListener program.', questions: [
    { q: 'List any six event listener interfaces.' }, { q: 'List any three event sources and their corresponding event types and listeners.' }, { q: 'What is an event? Explain any three event classes.' }, { q: 'How are events handled in Java Swing?', marks: 4 },
    { q: 'Explain the delegation event model in Java with a program example.', marks: 7 }, { q: 'Explain the working of Delegation Event Model.', marks: 4 }, { q: 'List out the various event sources and their corresponding listeners.', marks: 4 }, { q: 'With a neat diagram illustrate the Event Delegation Model in Java.', marks: 5 },
    { q: 'Explain the delegation event model with the help of a neat sketch.', marks: 5 }, { q: 'List any five event sources and their corresponding event types and listeners used.', marks: 5 },
    { q: 'State the advantages of using adapter classes (WindowAdapter, MouseAdapter) instead of listener interfaces.', marks: 2 }, { q: 'Write a GUI program that closes a frame when the Close (X) symbol is clicked.', marks: 4 },
  ] },
  { id: 'p27', m: 4, topic: 'jdbc', title: 'JDBC architecture & connection steps', tip: 'Numbered steps with one line of code each — this single answer covers more than ten repeated questions.', questions: [
    { q: 'Describe the architecture of JDBC with a neat diagram.', marks: 6 }, { q: 'With a diagram explain the overall architecture of the JDBC aspect in Java.', marks: 5 }, { q: 'Illustrate the role of JDBC driver in the database handling process. What are the different types of drivers?' },
    { q: 'Illustrate the different steps involved in connecting Java with a database.', marks: 5 }, { q: 'Outline the various steps involved in connecting Java with a database.', marks: 8 }, { q: 'Explain with sample code the steps in establishing JDBC connectivity.', marks: 8 },
    { q: 'With a sample program show the steps in developing a JDBC based Java program that executes a query on a database.', marks: 10 }, { q: 'Explain the steps for connecting a Java program to a database using JDBC API with a proper example.', marks: 10 }, { q: 'What are the steps followed to establish a connection with a JDBC driver and a Java application?', marks: 7 },
    { q: 'How do you establish connection between a Java program and database? Explain the steps with sample code.', marks: 10 }, { q: 'Write the steps for connecting a Java program to a database, executing a select query and fetching the results with sample code.', marks: 10 }, { q: 'Explain the sequence of steps involved in writing a JDBC application.', marks: 4 },
  ] },
  { id: 'p28', m: 4, topic: 'jdbc', title: 'JDBC programs (insert, login, topper)', tip: 'Reuse one skeleton: Class.forName → getConnection → prepareStatement with ? → executeUpdate/executeQuery.', questions: [
    { q: 'Write a Java program using JDBC API to verify the login credentials of a user.' }, { q: 'Develop a GUI using JDBC to check the login credentials of a user.' }, { q: 'Write a Java program which inserts a set of values into a database table "student".', marks: 6 },
    { q: 'Store marks of students in three subjects in a database: create the table and find the student who topped the class.' }, { q: 'Write a Java program to create a table in a database and store the details of students using JDBC.', marks: 5 },
  ] },
  // ---------------- Patterns that appear in the supplied papers
  { id: 'p29', m: 1, topic: 'data-types', title: 'Operators: shift, bitwise and arithmetic', tip: 'Write the 32-bit pattern first, then apply the shift. >> keeps the sign, >>> fills zeros.', questions: [] },
  { id: 'p30', m: 4, topic: 'solid', title: 'SOLID principles and dependency inversion', tip: 'Name the five principles with one line each, then tie one to a small before-and-after example.', questions: [] },
  { id: 'p31', m: 3, topic: 'patterns', title: 'Design patterns: Adapter and Singleton', tip: 'Show the class diagram in words, then the code: Adapter wraps, Singleton hides the constructor.', questions: [] },
  { id: 'p32', m: 1, topic: 'functions', title: 'Command-line arguments and recursion programs', tip: 'Check args.length first, parse with Integer.parseInt, then write the recursive method.', questions: [] },
  { id: 'p33', m: 1, topic: 'data-types', title: 'Type casting, autoboxing and unboxing', tip: 'Casting changes a primitive type; boxing converts between a primitive and its wrapper class.', questions: [] },
];

// Paper questions are added to the pattern they belong to, after the bank questions.
export const PYQ: PyqCluster[] = BASE.map(c => ({
  ...c,
  questions: [...c.questions, ...PAPER_QS.filter(x => x.pattern === c.id).map(x => ({ q: x.text, marks: x.marks, paper: x.paper, no: x.no, co: x.co, k: x.k, code: x.code, key: x.key }))],
}));
