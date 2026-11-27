
class Counter { static int count = 0; int id; Counter() { count++; id = count; } static void show() { System.out.println("count=" + count); } }
class UseStatic { static int a = 3; static int b; static void meth(int x) { System.out.println("x = " + x); System.out.println("a = " + a); System.out.println("b = " + b); } static { System.out.println("Static block initialized."); b = a * 4; } }
class Outer { int outer_x = 100; void test() { Inner inner = new Inner(); inner.display(); }
  class Inner { int y = 10; void display() { System.out.println("display: outer_x = " + outer_x); } }
  static class Nested { void hi() { System.out.println("static nested"); } } }
interface Greeting { void greet(String n); }
public class Main {
    static final double PI = 3.14159;
    static int sum(int... nums) { int s = 0; for (int n : nums) s += n; return s; }
    static int fact(int n) { if (n <= 1) return 1; return n * fact(n - 1); }
    static long factL(int n) { return n <= 1 ? 1 : n * factL(n - 1); }
    static int fib(int n) { return n < 2 ? n : fib(n - 1) + fib(n - 2); }
    public static void main(String[] args) {
        new Counter(); new Counter(); Counter c3 = new Counter(); Counter.show(); System.out.println(c3.id);
        UseStatic.meth(42);
        Outer o = new Outer(); o.test(); Outer.Inner in = o.new Inner(); System.out.println(in.y); new Outer.Nested().hi();
        System.out.println(sum() + " " + sum(1, 2, 3) + " " + sum(new int[]{4, 5}));
        System.out.println(fact(5) + " " + factL(20) + " " + fib(15));
        Greeting g = new Greeting() { public void greet(String n) { System.out.println("Hello, " + n); } }; g.greet("Anu");
        final int k = 5; System.out.println(PI * k);
    }
}