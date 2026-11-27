
import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.print("Enter name: "); String name = sc.nextLine();
        System.out.print("Enter two numbers: "); int a = sc.nextInt(); int b = sc.nextInt();
        System.out.print("Enter a double: "); double d = sc.nextDouble();
        sc.nextLine();
        System.out.print("Enter a line: "); String line = sc.nextLine();
        System.out.println("Hi " + name + ", sum=" + (a + b) + ", d*2=" + (d * 2) + ", line=" + line);
        int n = sc.nextInt(); int[] arr = new int[n]; for (int i = 0; i < n; i++) arr[i] = sc.nextInt();
        int max = arr[0]; for (int v : arr) if (v > max) max = v; System.out.println("max=" + max);
    }
}