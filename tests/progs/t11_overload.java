
class OverloadDemo {
  void test() { System.out.println("No parameters"); }
  void test(int a) { System.out.println("a: " + a); }
  void test(int a, int b) { System.out.println("a and b: " + a + " " + b); }
  double test(double a) { System.out.println("double a: " + a); return a * a; }
}
class Shapes { void area(double r) { System.out.println("Circle " + (3.14 * r * r)); } void area(double l, double b) { System.out.println("Rect " + (l * b)); } void area(int s) { System.out.println("Square " + s * s); } }
class Test { int a, b; Test(int i, int j) { a = i; b = j; } boolean equalTo(Test o) { return o.a == a && o.b == b; } Test incrByTen() { return new Test(a + 10, b); } void meth(Test o) { o.a *= 2; o.b /= 2; } }
public class Main {
  static void change(int x) { x = 99; }
  public static void main(String[] args) {
    OverloadDemo ob = new OverloadDemo(); ob.test(); ob.test(10); ob.test(10, 20); double r = ob.test(123.25); System.out.println("Result of ob.test(123.25): " + r);
    ob.test('a');
    Shapes s = new Shapes(); s.area(2.0); s.area(3, 4); s.area(5); s.area(2.5f);
    Test t1 = new Test(100, 22), t2 = new Test(100, 22), t3 = new Test(-1, -1);
    System.out.println("ob1 == ob2: " + t1.equalTo(t2)); System.out.println("ob1 == ob3: " + t1.equalTo(t3));
    Test t4 = t1.incrByTen(); System.out.println(t4.a); t1.meth(t1); System.out.println(t1.a + " " + t1.b);
    int v = 5; change(v); System.out.println(v);
  }
}