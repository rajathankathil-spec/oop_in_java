
class Box {
    double width, height, depth;
    Box() { this(1, 1, 1); System.out.println("default ctor"); }
    Box(double w, double h, double d) { width = w; height = h; depth = d; }
    Box(double len) { width = height = depth = len; }
    double volume() { return width * height * depth; }
}
class BoxWeight extends Box {
    double weight;
    BoxWeight(double w, double h, double d, double m) { super(w, h, d); weight = m; }
    BoxWeight(BoxWeight ob) { super(ob.width, ob.height, ob.depth); weight = ob.weight; }
}
public class Main {
    public static void main(String[] args) {
        Box b1 = new Box(10, 20, 15), b2 = new Box(), b3 = new Box(7);
        System.out.println("Volume is " + b1.volume());
        System.out.println("Volume is " + b2.volume());
        System.out.println("Volume is " + b3.volume());
        Box b4 = b1; b4.width = 1; System.out.println(b1.width);
        BoxWeight mybox = new BoxWeight(10, 20, 15, 34.3); BoxWeight myclone = new BoxWeight(mybox);
        System.out.println("Weight of myclone is " + myclone.weight + " vol " + myclone.volume());
        Box ref = mybox; System.out.println(ref.volume());
        System.out.println(b1 instanceof Box); System.out.println(ref instanceof BoxWeight);
    }
}