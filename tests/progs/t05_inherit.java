
class A { int i = 1; A() { System.out.println("Inside A's constructor."); } void show() { System.out.println("A.show i=" + i); } void callme() { System.out.println("Inside A's callme method"); } }
class B extends A { int i = 2; B() { System.out.println("Inside B's constructor."); } void show() { System.out.println("B.show i=" + i + " super.i=" + super.i); super.show(); } void callme() { System.out.println("Inside B's callme method"); } }
class C extends B { C() { System.out.println("Inside C's constructor."); } void callme() { System.out.println("Inside C's callme method"); } }
abstract class Figure { double d1, d2; Figure(double a, double b) { d1 = a; d2 = b; } abstract double area(); }
class Rectangle extends Figure { Rectangle(double a, double b) { super(a, b); } double area() { System.out.println("Inside Area for Rectangle."); return d1 * d2; } }
class Triangle extends Figure { Triangle(double a, double b) { super(a, b); } double area() { System.out.println("Inside Area for Triangle."); return d1 * d2 / 2; } }
public class Main {
    public static void main(String[] args) {
        C c = new C();
        A a = new A(); B b = new B(); A r;
        r = a; r.callme(); r = b; r.callme(); r = c; r.callme();
        b.show();
        Figure f; Rectangle rr = new Rectangle(9, 5); Triangle t = new Triangle(10, 8);
        f = rr; System.out.println("Area is " + f.area()); f = t; System.out.println("Area is " + f.area());
        System.out.println(r.getClass().getName());
    }
}