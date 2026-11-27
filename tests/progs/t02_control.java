
public class Main {
    public static void main(String[] args) {
        for (int i = 1; i <= 5; i++) { if (i == 3) continue; System.out.print(i + " "); }
        System.out.println();
        int n = 10; while (n > 0) { n -= 3; } System.out.println(n);
        int k = 0; do { k++; } while (k < 5); System.out.println(k);
        outer: for (int i = 0; i < 3; i++) { for (int j = 0; j < 3; j++) { if (j == 2) continue outer; if (i == 2) break outer; System.out.println(i + "," + j); } }
        int day = 3;
        switch (day) { case 1: System.out.println("Mon"); break; case 3: System.out.println("Wed"); case 4: System.out.println("Thu (fallthrough)"); break; default: System.out.println("Other"); }
        String s = "two";
        switch (s) { case "one": System.out.println(1); break; case "two": System.out.println(2); break; }
        char grade = 'B';
        switch (grade) { case 'A': case 'B': System.out.println("Good"); break; default: System.out.println("?"); }
        int[] arr = {5, 3, 9, 1};
        int sum = 0; for (int v : arr) sum += v; System.out.println("sum=" + sum);
        for (int i = 0; i < 5; i++) { for (int j = 0; j <= i; j++) System.out.print("*"); System.out.println(); }
        int num = 12321, rev = 0, t = num; while (t != 0) { rev = rev * 10 + t % 10; t /= 10; }
        System.out.println(num == rev ? "Palindrome" : "Not palindrome");
    }
}