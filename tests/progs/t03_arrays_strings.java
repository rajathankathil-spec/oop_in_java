
import java.util.*;
public class Main {
    public static void main(String[] args) {
        int[][] m = {{1, 2}, {3, 4}}; int[][] p = new int[2][2];
        for (int i = 0; i < 2; i++) for (int j = 0; j < 2; j++) for (int k = 0; k < 2; k++) p[i][j] += m[i][k] * m[k][j];
        for (int[] row : p) System.out.println(Arrays.toString(row));
        int[] a = {5, 2, 8, 1}; Arrays.sort(a); System.out.println(Arrays.toString(a) + " len=" + a.length);
        int[][] jag = new int[3][]; jag[0] = new int[1]; jag[1] = new int[2]; jag[2] = new int[3]; System.out.println(jag[2].length);
        String s = "Hello World";
        System.out.println(s.length() + " " + s.charAt(4) + " " + s.substring(6) + " " + s.indexOf('o') + " " + s.toUpperCase() + " " + s.replace('l', 'L'));
        System.out.println(s.equals("hello world") + " " + s.equalsIgnoreCase("hello world") + " " + "apple".compareTo("banana") + " " + s.contains("World"));
        String s1 = "Java", s2 = "Java", s3 = new String("Java");
        System.out.println((s1 == s2) + " " + (s1 == s3) + " " + s1.equals(s3));
        String[] words = "a,b,,c".split(","); System.out.println(words.length + " " + String.join("|", words));
        StringBuilder sb = new StringBuilder("abc"); sb.append(1).append('x').reverse(); System.out.println(sb);
        char[] cs = s.toCharArray(); System.out.println(cs.length + " " + cs[0]); System.out.println(cs);
        Vector<String> v = new Vector<>(); v.add("Apple"); v.add("Banana"); v.addElement("Cherry"); v.add(1, "Orange");
        System.out.println(v + " size=" + v.size() + " cap=" + v.capacity() + " " + v.get(2) + " " + v.firstElement() + " " + v.contains("Cherry"));
        v.remove("Banana"); v.remove(0); System.out.println(v);
        ArrayList<Integer> list = new ArrayList<>(); for (int i = 0; i < 5; i++) list.add(i * i);
        System.out.println(list + " " + list.get(3)); list.remove(Integer.valueOf(9)); System.out.println(list);
        Iterator<Integer> it = list.iterator(); while (it.hasNext()) System.out.print(it.next() + ";"); System.out.println();
        String t = " trim me "; System.out.println("[" + t.trim() + "]");
        System.out.println(String.valueOf(3.5) + String.valueOf(true));
        try { int[] z = new int[3]; z[3] = 1; } catch (ArrayIndexOutOfBoundsException e) { System.out.println("Caught: " + e); }
        try { "abc".charAt(5); } catch (StringIndexOutOfBoundsException e) { System.out.println(e.getMessage()); }
    }
}