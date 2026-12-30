import java.util.*;

class TreeNode {
    int val;
    TreeNode left;
    TreeNode right;

    TreeNode() {}

    TreeNode(int val) {
        this.val = val;
    }

    TreeNode(int val, TreeNode left, TreeNode right) {
        this.val = val;
        this.left = left;
        this.right = right;
    }
}

class SquidTree {
    static TreeNode root;

    static TreeNode read(Object v) {
        List<?> values = SquidIO.list(v);
        root = null;
        if (values.isEmpty()) return null;
        root = new TreeNode(SquidIO.toInt(values.get(0)));
        List<TreeNode> queue = new ArrayList<>();
        queue.add(root);
        // Position i of the values is a left child when i is odd.
        for (int i = 1, parent = 0; i < values.size(); i++) {
            if (values.get(i) != null) {
                TreeNode child = new TreeNode(SquidIO.toInt(values.get(i)));
                if (i % 2 == 1) queue.get(parent).left = child;
                else queue.get(parent).right = child;
                queue.add(child);
            }
            if (i % 2 == 0) parent++;
        }
        return root;
    }

    /** A node of the tree, given by value. */
    static TreeNode find(Object v) {
        return find(root, SquidIO.toInt(v));
    }

    private static TreeNode find(TreeNode node, int val) {
        if (node == null || node.val == val) return node;
        TreeNode left = find(node.left, val);
        return left != null ? left : find(node.right, val);
    }

    static String json(TreeNode node) {
        List<TreeNode> queue = new ArrayList<>();
        List<Object> out = new ArrayList<>();
        queue.add(node);
        for (int i = 0; i < queue.size(); i++) {
            TreeNode n = queue.get(i);
            out.add(n == null ? null : (Object) n.val);
            if (n != null) {
                queue.add(n.left);
                queue.add(n.right);
            }
            if (i > SquidIO.MAX_NODES * 2) throw new IllegalStateException("The returned tree never ends. Check for a cycle.");
        }
        while (!out.isEmpty() && out.get(out.size() - 1) == null) out.remove(out.size() - 1);
        return SquidIO.json(out);
    }

    static String val(TreeNode node) {
        return node == null ? "null" : "" + node.val;
    }
}
