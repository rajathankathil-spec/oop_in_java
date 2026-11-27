
interface Callback { int MAX = 10; void callback(int param); default void info() { System.out.println("default method, MAX=" + MAX); } }
interface Shape extends Callback { double area(); }
class Client implements Callback { public void callback(int p) { System.out.println("callback called with " + p); } void nonIfaceMeth() { System.out.println("extra"); } }
class AnotherClient implements Callback { public void callback(int p) { System.out.println("Another version of callback"); System.out.println("p squared is " + (p * p)); } }
class Sq implements Shape { double s; Sq(double s) { this.s = s; } public double area() { return s * s; } public void callback(int p) {} }
public class Main {
    public static void main(String[] args) {
        Callback c = new Client(); c.callback(42); c.info();
        c = new AnotherClient(); c.callback(42);
        Shape sh = new Sq(3); System.out.println(sh.area() + " " + Callback.MAX + " " + Shape.MAX);
        System.out.println(sh instanceof Callback);
    }
}