
class Point { int x, y; Point(int x, int y) { this.x = x; this.y = y; } public String toString() { return "(" + x + ", " + y + ")"; } public boolean equals(Object o) { if (!(o instanceof Point)) return false; Point p = (Point) o; return p.x == x && p.y == y; } }
enum Day { MON, TUE, WED }
public class Main { public static void main(String[] args) { Point p = new Point(1, 2); System.out.println(p); System.out.println("P=" + p); System.out.println(p.equals(new Point(1, 2)));
  for (Day d : Day.values()) System.out.print(d + ":" + d.ordinal() + " "); System.out.println(); Day d = Day.TUE; switch (d) { case TUE: System.out.println("Tuesday"); break; default: System.out.println("x"); }
  Object o = new Object(); System.out.println(o.equals(o)); StringBuffer sb = new StringBuffer("Hello"); System.out.println(sb.length() + " " + sb.capacity()); sb.insert(0, "Java "); System.out.println(sb); } }