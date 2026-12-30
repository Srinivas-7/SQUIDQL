import java.util.*;

class ListNode {
    int val;
    ListNode next;

    ListNode() {}

    ListNode(int val) {
        this.val = val;
    }

    ListNode(int val, ListNode next) {
        this.val = val;
        this.next = next;
    }
}

class SquidList {
    // Each test case runs in a new program, so these start empty every time.
    static List<ListNode> nodes = new ArrayList<>();
    static ListNode shared;
    static boolean hasShared;

    static ListNode link(Object values, ListNode tail) {
        nodes = new ArrayList<>();
        for (Object v : SquidIO.list(values)) nodes.add(new ListNode(SquidIO.toInt(v)));
        for (int i = 0; i < nodes.size(); i++) nodes.get(i).next = i + 1 < nodes.size() ? nodes.get(i + 1) : tail;
        return nodes.isEmpty() ? tail : nodes.get(0);
    }

    static ListNode read(Object values) {
        return link(values, null);
    }

    static ListNode[] readAll(Object lists) {
        ListNode[] out = new ListNode[SquidIO.list(lists).size()];
        for (int i = 0; i < out.length; i++) out[i] = read(SquidIO.list(lists).get(i));
        return out;
    }

    /** [values, index the tail links to] */
    static ListNode cyclic(Object v) {
        ListNode head = read(SquidIO.list(v).get(0));
        int to = SquidIO.toInt(SquidIO.list(v).get(1));
        if (to >= 0) nodes.get(nodes.size() - 1).next = nodes.get(to);
        return head;
    }

    /** [own values, values shared with the other list] */
    static ListNode joined(Object v) {
        if (!hasShared) {
            shared = read(SquidIO.list(v).get(1));
            hasShared = true;
        }
        return link(SquidIO.list(v).get(0), shared);
    }

    static String json(ListNode head) {
        List<Integer> out = new ArrayList<>();
        for (ListNode n = head; n != null; n = n.next) {
            out.add(n.val);
            if (out.size() > SquidIO.MAX_NODES) throw new IllegalStateException("The returned list never ends. Check for a cycle.");
        }
        return SquidIO.json(out);
    }

    static String index(ListNode node) {
        for (int i = 0; i < nodes.size(); i++) if (nodes.get(i) == node) return "" + i;
        return "-1";
    }
}
