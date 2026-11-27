
class Singleton {
  private static Singleton instance; private int counter = 0;
  private Singleton() { System.out.println("Singleton instance created"); }
  public static Singleton getInstance() { if (instance == null) instance = new Singleton(); return instance; }
  public int next() { return ++counter; }
}
interface MediaPlayer { void play(String type, String file); }
class AdvancedPlayer { void playMp4(String f) { System.out.println("Playing mp4: " + f); } }
class MediaAdapter implements MediaPlayer { AdvancedPlayer adv = new AdvancedPlayer(); public void play(String t, String f) { if (t.equalsIgnoreCase("mp4")) adv.playMp4(f); } }
class AudioPlayer implements MediaPlayer { MediaAdapter ad; public void play(String t, String f) { if (t.equals("mp3")) System.out.println("Playing mp3: " + f); else { ad = new MediaAdapter(); ad.play(t, f); } } }
public class Main { public static void main(String[] args) { Singleton a = Singleton.getInstance(), b = Singleton.getInstance(); System.out.println(a == b); System.out.println(a.next() + " " + b.next());
  AudioPlayer p = new AudioPlayer(); p.play("mp3", "song.mp3"); p.play("mp4", "movie.mp4"); } }