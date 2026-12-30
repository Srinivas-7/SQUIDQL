import java.util.*;

class Node {
    int val;
    Node next;
    Node random;

    Node(int val) {
        this.val = val;
    }
}

class SquidRandom {
    static List<Node> originals = new ArrayList<>();

    /** [[value, index of random or null], ...] */
    static Node read(Object v) {
        List<?> values = SquidIO.list(v);
        for (Object pair : values) originals.add(new Node(SquidIO.toInt(SquidIO.list(pair).get(0))));
        for (int i = 0; i < values.size(); i++) {
            Object to = SquidIO.list(values.get(i)).get(1);
            originals.get(i).next = i + 1 < values.size() ? originals.get(i + 1) : null;
            originals.get(i).random = to == null ? null : originals.get(SquidIO.toInt(to));
        }
        return originals.isEmpty() ? null : originals.get(0);
    }

    private static int indexOf(List<Node> nodes, Node node) {
        for (int i = 0; i < nodes.size(); i++) if (nodes.get(i) == node) return i;
        return -1;
    }

    static String json(Node head) {
        List<Node> nodes = new ArrayList<>();
        for (Node n = head; n != null; n = n.next) {
            if (indexOf(originals, n) >= 0) throw new IllegalStateException("The result uses a node of the original. Make a new node for each one.");
            nodes.add(n);
            if (nodes.size() > SquidIO.MAX_NODES) throw new IllegalStateException("The returned list never ends. Check for a cycle.");
        }
        List<Object> out = new ArrayList<>();
        for (Node n : nodes) {
            int to = indexOf(nodes, n.random);
            if (n.random != null && to < 0) throw new IllegalStateException("A random pointer leads outside the copied list.");
            out.add(Arrays.asList(n.val, n.random == null ? null : (Integer) to));
        }
        return SquidIO.json(out);
    }
}
