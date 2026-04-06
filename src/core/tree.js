// ============================================================
// STAC BUILDER — Tree Utilities
// Pure functions for manipulating the internal WidgetNode tree
// ============================================================
let _idCounter = 1;
export const genId = () => `n${_idCounter++}`;
export const resetIdCounter = () => { _idCounter = 1; };
// ─── Read ────────────────────────────────────────────────────
/** Find a node by ID anywhere in the tree */
export const findNode = (root, id) => {
    if (!root)
        return null;
    if (root.id === id)
        return root;
    for (const child of root.children) {
        const found = findNode(child, id);
        if (found)
            return found;
    }
    return null;
};
/** Find the parent of a node */
export const findParent = (root, id, parent = null) => {
    if (root.id === id)
        return parent;
    for (const child of root.children) {
        const found = findParent(child, id, root);
        if (found !== null)
            return found;
    }
    return null;
};
/** Collect all node IDs in the tree */
export const collectIds = (root) => {
    const ids = new Set();
    const visit = (n) => {
        ids.add(n.id);
        n.children.forEach(visit);
    };
    visit(root);
    return ids;
};
/** Count all nodes (including root) */
export const countNodes = (root) => {
    if (!root)
        return 0;
    return 1 + root.children.reduce((acc, c) => acc + countNodes(c), 0);
};
// ─── Write (immutable) ───────────────────────────────────────
/** Update a node, returning a new tree (immutable) */
export const updateNode = (root, id, updater) => {
    if (!root)
        return root;
    if (root.id === id)
        return updater(root);
    return {
        ...root,
        children: root.children.map(c => updateNode(c, id, updater)),
    };
};
/** Delete a node by ID (cannot delete root) */
export const deleteNode = (root, id) => {
    return {
        ...root,
        children: root.children
            .filter(c => c.id !== id)
            .map(c => deleteNode(c, id)),
    };
};
/** Add a child to a parent node */
export const addChild = (root, parentId, child) => {
    if (!root)
        return root;
    if (root.id === parentId) {
        return { ...root, children: [...root.children, child] };
    }
    return {
        ...root,
        children: root.children.map(c => addChild(c, parentId, child)),
    };
};
/** Insert a child at a specific index in a parent */
export const insertChild = (root, parentId, child, index) => {
    if (!root)
        return root;
    if (root.id === parentId) {
        const children = [...root.children];
        children.splice(index, 0, child);
        return { ...root, children };
    }
    return {
        ...root,
        children: root.children.map(c => insertChild(c, parentId, child, index)),
    };
};
/** Move an existing node to a new parent */
export const moveNode = (root, nodeId, newParentId) => {
    if (nodeId === newParentId)
        return root;
    // Prevent moving a node into its own descendant
    const node = findNode(root, nodeId);
    if (!node)
        return root;
    const descendantIds = collectIds(node);
    if (descendantIds.has(newParentId))
        return root; // would create cycle
    let r = deleteNode(root, nodeId);
    r = addChild(r, newParentId, node);
    return r;
};
/** Reorder children within a parent */
export const reorderChildren = (root, parentId, fromIndex, toIndex) => {
    return updateNode(root, parentId, parent => {
        const children = [...parent.children];
        const [moved] = children.splice(fromIndex, 1);
        children.splice(toIndex, 0, moved);
        return { ...parent, children };
    });
};
// ─── Prop helpers ────────────────────────────────────────────
/** Get a nested value by dot-path: "decoration.borderRadius.topLeft" */
export const getNestedValue = (obj, path) => {
    if (!obj || !path)
        return "";
    return path.split(".").reduce((current, key) => {
        if (current && typeof current === "object") {
            return current[key];
        }
        return "";
    }, obj) ?? "";
};
/** Set a nested value by dot-path (immutable deep clone) */
export const setNestedValue = (obj, path, value) => {
    const keys = path.split(".");
    const result = JSON.parse(JSON.stringify(obj ?? {}));
    let current = result;
    for (let i = 0; i < keys.length - 1; i++) {
        const key = keys[i];
        if (!current[key] || typeof current[key] !== "object") {
            current[key] = {};
        }
        current = current[key];
    }
    const lastKey = keys[keys.length - 1];
    if (value === null || value === undefined || value === "") {
        delete current[lastKey];
    }
    else {
        current[lastKey] = value;
    }
    return result;
};
