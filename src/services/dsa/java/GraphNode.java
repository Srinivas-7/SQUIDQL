import java.util.*;

class Node {
    public int val;
    public List<Node> neighbors;

    public Node() {
        this(0);
    }

    public Node(int val) {
        this(val, new ArrayList<>());
    }

    public Node(int val, ArrayList<Node> neighbors) {
        this.val = val;
        this.neighbors = neighbors;
    }
}

class SquidGraph {
    static List<Node> originals = new ArrayList<>();

    /** Adjacency list. Node values start at 1. */
    static Node read(Object v) {
        List<?> values = SquidIO.list(v);
        for (int i = 0; i < values.size(); i++) originals.add(new Node(i + 1));
        for (int i = 0; i < values.size(); i++) {
            for (Object near : SquidIO.list(values.get(i))) originals.get(i).neighbors.add(originals.get(SquidIO.toInt(near) - 1));
        }
        return originals.isEmpty() ? null : originals.get(0);
    }

    static String json(Node start) {
        Map<Integer, Node> seen = new TreeMap<>();
        List<Node> queue = new ArrayList<>();
        if (start != null) {
            seen.put(start.val, start);
            queue.add(start);
        }
        for (int i = 0; i < queue.size(); i++) {
            Node node = queue.get(i);
            for (Node o : originals) {
                if (o == node) throw new IllegalStateException("The result uses a node of the original. Make a new node for each one.");
            }
            for (Node near : node.neighbors) if (seen.putIfAbsent(near.val, near) == null) queue.add(near);
        }
        List<Object> out = new ArrayList<>();
        for (Node node : seen.values()) {
            List<Integer> near = new ArrayList<>();
            for (Node n : node.neighbors) near.add(n.val);
            out.add(near);
        }
        return SquidIO.json(out);
    }
}
