// Core java.lang classes written in Java and loaded before the user's program.
const ex = (name: string, sup: string) => `class ${name} extends ${sup} {
  public ${name}() { super(); }
  public ${name}(String message) { super(message); }
  public ${name}(String message, Throwable cause) { super(message, cause); }
  public ${name}(Throwable cause) { super(cause); }
}`;

export const PRELUDE = `
class Object { }
interface Cloneable { }
interface Runnable { void run(); }
interface Comparable<T> { int compareTo(T o); }
interface Comparator<T> { int compare(T a, T b); }
interface AutoCloseable { void close(); }
interface Iterable<T> { }
class Enum {
  public native String toString();
  public final native String name();
  public final native int ordinal();
}
class Throwable {
  private String message;
  private Throwable cause;
  public Throwable() { }
  public Throwable(String message) { this.message = message; }
  public Throwable(String message, Throwable cause) { this.message = message; this.cause = cause; }
  public Throwable(Throwable cause) { this.cause = cause; if (cause != null) this.message = cause.toString(); }
  public String getMessage() { return message; }
  public String getLocalizedMessage() { return getMessage(); }
  public Throwable getCause() { return cause; }
  public Throwable initCause(Throwable c) { this.cause = c; return this; }
  public String toString() {
    String n = getClass().getName();
    String m = getLocalizedMessage();
    return (m != null) ? (n + ": " + m) : n;
  }
  public native void printStackTrace();
}
${ex('Exception', 'Throwable')}
${ex('Error', 'Throwable')}
${ex('RuntimeException', 'Exception')}
${ex('ArithmeticException', 'RuntimeException')}
${ex('IndexOutOfBoundsException', 'RuntimeException')}
${ex('ArrayIndexOutOfBoundsException', 'IndexOutOfBoundsException')}
${ex('StringIndexOutOfBoundsException', 'IndexOutOfBoundsException')}
${ex('NullPointerException', 'RuntimeException')}
${ex('ClassCastException', 'RuntimeException')}
${ex('IllegalArgumentException', 'RuntimeException')}
${ex('NumberFormatException', 'IllegalArgumentException')}
${ex('IllegalStateException', 'RuntimeException')}
${ex('NegativeArraySizeException', 'RuntimeException')}
${ex('UnsupportedOperationException', 'RuntimeException')}
${ex('ArrayStoreException', 'RuntimeException')}
${ex('NoSuchElementException', 'RuntimeException')}
${ex('InputMismatchException', 'NoSuchElementException')}
${ex('EmptyStackException', 'RuntimeException')}
${ex('ConcurrentModificationException', 'RuntimeException')}
${ex('SecurityException', 'RuntimeException')}
${ex('IllegalMonitorStateException', 'RuntimeException')}
${ex('IllegalThreadStateException', 'IllegalArgumentException')}
${ex('MissingFormatArgumentException', 'IllegalArgumentException')}
${ex('IllegalFormatConversionException', 'IllegalArgumentException')}
${ex('UnknownFormatConversionException', 'IllegalArgumentException')}
${ex('IncompatibleClassChangeError', 'Error')}
${ex('StackOverflowError', 'Error')}
${ex('OutOfMemoryError', 'Error')}
${ex('CloneNotSupportedException', 'Exception')}
${ex('InterruptedException', 'Exception')}
${ex('ClassNotFoundException', 'Exception')}
${ex('IllegalAccessException', 'Exception')}
${ex('InstantiationException', 'Exception')}
${ex('NoSuchFieldException', 'Exception')}
${ex('NoSuchMethodException', 'Exception')}
${ex('IOException', 'Exception')}
${ex('FileNotFoundException', 'IOException')}
${ex('EOFException', 'IOException')}
${ex('SQLException', 'Exception')}
`;
