
class InvalidAgeException extends Exception { InvalidAgeException(String msg) { super(msg); } }
class MyException extends Exception { private int detail; MyException(int a) { detail = a; } public String toString() { return "MyException[" + detail + "]"; } }
public class Main {
    static void compute(int a) throws MyException { System.out.println("Called compute(" + a + ")"); if (a > 10) throw new MyException(a); System.out.println("Normal exit"); }
    static void procA() { try { System.out.println("inside procA"); throw new RuntimeException("demo"); } finally { System.out.println("procA's finally"); } }
    static void procB() { try { System.out.println("inside procB"); return; } finally { System.out.println("procB's finally"); } }
    static void check(int age) throws InvalidAgeException { if (age < 18) throw new InvalidAgeException("Age " + age + " is not valid to vote"); System.out.println("Welcome to vote"); }
    static void demoproc() { try { throw new NullPointerException("demo"); } catch (NullPointerException e) { System.out.println("Caught inside demoproc."); throw e; } }
    public static void main(String[] args) {
        try { int d = 0; int a = 42 / d; } catch (ArithmeticException e) { System.out.println("Division by zero: " + e); }
        try { int[] c = {1}; c[42] = 99; } catch (ArithmeticException e) { System.out.println("Divide by 0: " + e); } catch (ArrayIndexOutOfBoundsException e) { System.out.println("Array index oob: " + e); }
        try { compute(1); compute(20); } catch (MyException e) { System.out.println("Caught " + e); }
        try { procA(); } catch (Exception e) { System.out.println("Exception caught"); }
        procB();
        try { check(15); } catch (InvalidAgeException e) { System.out.println("Exception: " + e.getMessage()); System.out.println(e); }
        try { demoproc(); } catch (NullPointerException e) { System.out.println("Recaught: " + e); }
        try { Integer.parseInt("abc"); } catch (NumberFormatException e) { System.out.println(e.getMessage()); }
        try { Object o = "x"; Integer i = (Integer) o; } catch (ClassCastException e) { System.out.println("CCE"); }
        try { String s = null; s.length(); } catch (NullPointerException e) { System.out.println("NPE caught"); }
        try { try { int x = 1 / 0; } finally { System.out.println("inner finally"); } } catch (ArithmeticException | NullPointerException e) { System.out.println("multi: " + e.getMessage()); }
        int[] arr = new int[2];
        System.out.println(arr[5]);
    }
}