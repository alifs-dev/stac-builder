// ============================================================
// STAC BUILDER — JSON Compiler
// Converts internal WidgetNode tree → valid Stac JSON output
// Source: docs.stac.dev/widgets (compilation strategies)
// ============================================================
import { getDef, MULTI_CHILD_TYPES } from "../registry/widgets";
/** Remove null / undefined / empty-string leaves recursively */
const clean = (obj) => {
    if (obj === null || obj === undefined || obj === "")
        return undefined;
    if (typeof obj === "boolean" || typeof obj === "number")
        return obj;
    if (typeof obj === "string")
        return obj;
    if (Array.isArray(obj)) {
        const arr = obj.map(clean).filter(v => v !== undefined);
        return arr.length > 0 ? arr : undefined;
    }
    if (typeof obj === "object") {
        const out = {};
        for (const [k, v] of Object.entries(obj)) {
            const c = clean(v);
            if (c !== undefined)
                out[k] = c;
        }
        return Object.keys(out).length > 0 ? out : undefined;
    }
    return undefined;
};
// ─── Button types that take a single child ───────────────────
const BUTTON_TYPES = new Set([
    "elevatedButton", "filledButton", "outlinedButton", "textButton",
]);
// ─── Scaffold special children ───────────────────────────────
const SCAFFOLD_SLOTS = new Set([
    "appBar", "floatingActionButton", "bottomNavigationBar", "drawer", "endDrawer",
]);
// ─── Compile a single node ───────────────────────────────────
/** Compile a WidgetNode to a Stac JSON object */
export const compileNode = (node) => {
    if (!node)
        return null;
    // Merge type + cleaned props
    const result = {
        type: node.type,
        ...(clean(node.props) ?? {}),
    };
    // Compile children
    const compiledChildren = node.children
        .map(c => compileNode(c))
        .filter((c) => c !== null);
    // ── Scaffold: special slot-based compilation ──────────────
    if (node.type === "scaffold") {
        const appBar = compiledChildren.find(c => c["type"] === "appBar");
        const fab = compiledChildren.find(c => c["type"] === "floatingActionButton");
        const nav = compiledChildren.find(c => c["type"] === "bottomNavigationBar");
        const drawer = compiledChildren.find(c => c["type"] === "drawer");
        const endDrawer = compiledChildren.find(c => c["type"] === "endDrawer");
        const body = compiledChildren.filter(c => !SCAFFOLD_SLOTS.has(c["type"]));
        if (appBar)
            result["appBar"] = appBar;
        if (fab)
            result["floatingActionButton"] = fab;
        if (nav)
            result["bottomNavigationBar"] = nav;
        if (drawer)
            result["drawer"] = drawer;
        if (endDrawer)
            result["endDrawer"] = endDrawer;
        if (body.length === 1)
            result["body"] = body[0];
        else if (body.length > 1)
            result["body"] = { type: "column", children: body };
        return result;
    }
    // ── CustomScrollView: slivers[] ──────────────────────────
    if (node.type === "customScrollView") {
        if (compiledChildren.length > 0)
            result["slivers"] = compiledChildren;
        return result;
    }
    // ── Multi-child widgets: children[] ──────────────────────
    if (MULTI_CHILD_TYPES.has(node.type)) {
        if (compiledChildren.length > 0)
            result["children"] = compiledChildren;
        return result;
    }
    // ── Button types: child (single or row-wrapped) ──────────
    if (BUTTON_TYPES.has(node.type)) {
        if (compiledChildren.length === 1)
            result["child"] = compiledChildren[0];
        else if (compiledChildren.length > 1)
            result["child"] = { type: "row", children: compiledChildren };
        return result;
    }
    // ── Single-child container widgets: child ────────────────
    const def = getDef(node.type);
    if (def?.kids) {
        if (compiledChildren.length === 1)
            result["child"] = compiledChildren[0];
        else if (compiledChildren.length > 1)
            result["child"] = { type: "column", children: compiledChildren };
        return result;
    }
    return result;
};
// ─── Compile a full screen to a named route entry ────────────
export const compileScreen = (root, route) => {
    const compiled = compileNode(root);
    if (!compiled)
        return {};
    return { [route]: compiled };
};
// ─── Compile all screens ─────────────────────────────────────
export const compileAllScreens = (screens) => {
    return screens.reduce((acc, screen) => {
        const compiled = compileNode(screen.root);
        if (compiled)
            acc[screen.route] = compiled;
        return acc;
    }, {});
};
