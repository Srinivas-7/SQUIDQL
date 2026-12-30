import java.util.*;

/** Reads the test input and writes the answer as JSON. Added to every Java run by runJava.ts. */
class SquidIO {
    static final int MAX_NODES = 10000;

    // ---------- reading ----------

    private final String text;
    private int at = 0;

    private SquidIO(String text) {
        this.text = text;
    }

    /** Lists, strings, Long, Double, Boolean and null. */
    static List<?> parse(String text) {
        return (List<?>) new SquidIO(text).value();
    }

    // The text comes from JSON.stringify, so it has no spaces and is always valid.
    private Object value() {
        char c = text.charAt(at);
        if (c == '[') {
            List<Object> items = new ArrayList<>();
            at++;
            while (text.charAt(at) != ']') {
                items.add(value());
                if (text.charAt(at) == ',') at++;
            }
            at++;
            return items;
        }
        if (c == '"') return string();
        int start = at;
        while (at < text.length() && ",]".indexOf(text.charAt(at)) < 0) at++;
        String word = text.substring(start, at);
        switch (word) {
            case "null": return null;
            case "true": return true;
            case "false": return false;
        }
        if (word.indexOf('.') >= 0 || word.indexOf('e') >= 0) return Double.parseDouble(word);
        return Long.parseLong(word);
    }

    private String string() {
        StringBuilder out = new StringBuilder();
        at++;
        while (text.charAt(at) != '"') {
            char c = text.charAt(at++);
            if (c != '\\') {
                out.append(c);
                continue;
            }
            c = text.charAt(at++);
            switch (c) {
                case 'n': out.append('\n'); break;
                case 't': out.append('\t'); break;
                case 'r': out.append('\r'); break;
                case 'b': out.append('\b'); break;
                case 'f': out.append('\f'); break;
                case 'u':
                    out.append((char) Integer.parseInt(text.substring(at, at + 4), 16));
                    at += 4;
                    break;
                default: out.append(c);
            }
        }
        at++;
        return out.toString();
    }

    static List<?> list(Object v) {
        return (List<?>) v;
    }

    static int toInt(Object v) {
        return (int) ((Number) v).longValue();
    }

    static long toLong(Object v) {
        return ((Number) v).longValue();
    }

    static double toDouble(Object v) {
        return ((Number) v).doubleValue();
    }

    static boolean toBool(Object v) {
        return (Boolean) v;
    }

    static String toStr(Object v) {
        return (String) v;
    }

    static int[] toInts(Object v) {
        int[] out = new int[list(v).size()];
        for (int i = 0; i < out.length; i++) out[i] = toInt(list(v).get(i));
        return out;
    }

    static int[][] toIntGrid(Object v) {
        int[][] out = new int[list(v).size()][];
        for (int i = 0; i < out.length; i++) out[i] = toInts(list(v).get(i));
        return out;
    }

    static double[] toDoubles(Object v) {
        double[] out = new double[list(v).size()];
        for (int i = 0; i < out.length; i++) out[i] = toDouble(list(v).get(i));
        return out;
    }

    static char[] toChars(Object v) {
        char[] out = new char[list(v).size()];
        for (int i = 0; i < out.length; i++) out[i] = toStr(list(v).get(i)).charAt(0);
        return out;
    }

    static char[][] toCharGrid(Object v) {
        char[][] out = new char[list(v).size()][];
        for (int i = 0; i < out.length; i++) out[i] = toChars(list(v).get(i));
        return out;
    }

    static String[] toStrs(Object v) {
        return toStrList(v).toArray(new String[0]);
    }

    static List<String> toStrList(Object v) {
        List<String> out = new ArrayList<>();
        for (Object x : list(v)) out.add(toStr(x));
        return out;
    }

    static List<List<String>> toStrLists(Object v) {
        List<List<String>> out = new ArrayList<>();
        for (Object x : list(v)) out.add(toStrList(x));
        return out;
    }

    static List<List<Integer>> toIntLists(Object v) {
        List<List<Integer>> out = new ArrayList<>();
        for (Object row : list(v)) {
            List<Integer> items = new ArrayList<>();
            for (Object x : list(row)) items.add(toInt(x));
            out.add(items);
        }
        return out;
    }

    // ---------- writing ----------

    static String json(Object v) {
        StringBuilder out = new StringBuilder();
        write(v, out);
        return out.toString();
    }

    private static void write(Object v, StringBuilder out) {
        if (v == null || v instanceof Boolean || v instanceof Integer || v instanceof Long) {
            out.append(v);
        } else if (v instanceof Double || v instanceof Float) {
            double d = ((Number) v).doubleValue();
            if (Double.isNaN(d) || Double.isInfinite(d)) throw new IllegalArgumentException("The result is infinite or not a number.");
            out.append(d);
        } else if (v instanceof String || v instanceof Character) {
            quote(v.toString(), out);
        } else if (v instanceof Iterable) {
            out.append('[');
            String gap = "";
            for (Object x : (Iterable<?>) v) {
                out.append(gap);
                write(x, out);
                gap = ",";
            }
            out.append(']');
        } else {
            write(items(v), out);
        }
    }

    private static List<Object> items(Object v) {
        List<Object> out = new ArrayList<>();
        if (v instanceof int[]) for (int x : (int[]) v) out.add(x);
        else if (v instanceof long[]) for (long x : (long[]) v) out.add(x);
        else if (v instanceof double[]) for (double x : (double[]) v) out.add(x);
        else if (v instanceof boolean[]) for (boolean x : (boolean[]) v) out.add(x);
        else if (v instanceof char[]) for (char x : (char[]) v) out.add(x);
        else if (v instanceof Object[]) for (Object x : (Object[]) v) out.add(x);
        else throw new IllegalArgumentException("The tests cannot read this return type. Keep the one from the starter code.");
        return out;
    }

    /** Only plain ASCII goes out, so the console cannot change it. */
    private static void quote(String s, StringBuilder out) {
        out.append('"');
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (c == '"' || c == '\\') out.append('\\').append(c);
            else if (c >= 32 && c < 127) out.append(c);
            else {
                out.append("\\u");
                for (int shift = 12; shift >= 0; shift -= 4) out.append("0123456789abcdef".charAt((c >> shift) & 15));
            }
        }
        out.append('"');
    }

    /** The first items of an array, for tasks that return how many to keep. */
    static String prefix(int[] items, int size) {
        return json(Arrays.copyOf(items, Math.min(size, items.length)));
    }

    /** The type of the error, the line in the user's code when it is known, and the message. */
    static String describe(Throwable e) {
        String where = "";
        for (StackTraceElement step : e.getStackTrace()) {
            if (step.getFileName() != null && step.getFileName().endsWith("Solution.java") && step.getLineNumber() > 0) {
                where = " on line " + step.getLineNumber();
                break;
            }
        }
        String name = e.getClass().getName();
        return name.substring(name.lastIndexOf('.') + 1) + where + (e.getMessage() == null ? "" : ": " + e.getMessage());
    }
}
