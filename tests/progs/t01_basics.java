
public class Main {
    public static void main(String[] args) {
        int a = 7, b = 2;
        System.out.println(a / b + " " + a % b + " " + (double) a / b);
        double d = 10;
        System.out.println(d + " " + 1.0/3 + " " + 100.0 + " " + 1e7 + " " + 0.0001 + " " + 123456789.0);
        float f = 3.14f; System.out.println(f + " " + (f * 2));
        long big = 1L << 40; System.out.println(big + " " + Long.MAX_VALUE);
        int ov = Integer.MAX_VALUE; ov++; System.out.println(ov);
        char c = 'A'; c++; System.out.println(c + " " + (c + 1) + " " + (char)(c + 1));
        System.out.println('a' + 'b' + "c" + 'd' + 1 + 2);
        byte by = (byte) 200; short sh = (short) 70000; System.out.println(by + " " + sh);
        System.out.println(5 & 3); System.out.println(5 | 3); System.out.println(5 ^ 3); System.out.println(~5);
        System.out.println(-16 >> 2); System.out.println(-16 >>> 28); System.out.println(1 << 33);
        int x = 5; int y = x++ + ++x; System.out.println(x + " " + y);
        boolean t = true, fl = false; System.out.println(t && !fl || fl); System.out.println(t ^ fl);
        int max = (a > b) ? a : b; System.out.println("max = " + max);
        x += 3.7; System.out.println(x);
        System.out.println(10 == 10.0);
        System.out.println(Math.sqrt(16) + " " + Math.pow(2, 10) + " " + Math.abs(-5) + " " + Math.max(3, 9) + " " + Math.round(2.5) + " " + Math.ceil(4.1));
        System.out.println(Integer.parseInt("42") + 1); System.out.println(Double.parseDouble("2.5") * 2);
        Integer boxed = 100; int unboxed = boxed; System.out.println(boxed + unboxed);
        System.out.println((int) 3.99 + " " + (int) -3.99 + " " + (long) 1e10);
        System.out.println(0.1 + 0.2);
        System.out.printf("%d %5.2f %s %c %-5s| %05d%n", 42, 3.14159, "hi", 'z', "ab", 42);
        System.out.println(String.format("%.3f", 2.0/3));
        System.out.println(Integer.toBinaryString(10) + " " + Integer.MAX_VALUE + " " + Integer.MIN_VALUE);
    }
}