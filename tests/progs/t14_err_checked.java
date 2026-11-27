
class E extends Exception {}
public class Main { static void f() { throw new E(); } public static void main(String[] args) { f(); } }