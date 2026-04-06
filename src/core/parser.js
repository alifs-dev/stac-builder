// ============================================================
// STAC BUILDER — JSON Parser (Importer)
// Converts Stac JSON → internal WidgetNode tree
// ============================================================
import { genId } from "./tree";
import { MULTI_CHILD_TYPES } from "../registry/widgets";
// ─── Structural keys (not props) ─────────────────────────────
const STRUCTURAL_KEYS = new Set([
    "type", "children", "child", "slivers",
    "appBar", "body", "bottomNavigationBar",
    "floatingActionButton", "drawer", "endDrawer",
    "persistentFooterButtons",
]);
// ─── Parse a single JSON node ─────────────────────────────────
export const parseJsonNode = (json) => {
    if (!json || typeof json !== "object" || !json["type"])
        return null;
    const type = json["type"];
    // Extract props (everything except structural keys)
    const props = {};
    for (const [k, v] of Object.entries(json)) {
        if (!STRUCTURAL_KEYS.has(k))
            props[k] = v;
    }
    // Rebuild children array from structural shape
    const children = [];
    const push = (raw) => {
        if (!raw)
            return;
        const parsed = parseJsonNode(raw);
        if (parsed)
            children.push(parsed);
    };
    const pushAll = (arr) => arr.forEach(push);
    if (type === "scaffold") {
        // Scaffold slots
        if (json["appBar"])
            push(json["appBar"]);
        if (json["body"])
            push(json["body"]);
        if (json["bottomNavigationBar"])
            push(json["bottomNavigationBar"]);
        if (json["floatingActionButton"])
            push(json["floatingActionButton"]);
        if (json["drawer"])
            push(json["drawer"]);
        if (json["endDrawer"])
            push(json["endDrawer"]);
    }
    else if (type === "customScrollView" && Array.isArray(json["slivers"])) {
        pushAll(json["slivers"]);
    }
    else if (MULTI_CHILD_TYPES.has(type) && Array.isArray(json["children"])) {
        pushAll(json["children"]);
    }
    else if (json["child"]) {
        push(json["child"]);
    }
    else if (Array.isArray(json["children"])) {
        pushAll(json["children"]);
    }
    return {
        id: genId(),
        type,
        props,
        children: children.filter(Boolean),
    };
};
// ─── Parse errors ─────────────────────────────────────────────
export class ParseError extends Error {
    constructor(message) {
        super(message);
        this.name = "ParseError";
    }
}
// ─── Top-level import (3 formats) ────────────────────────────
//   1. Single screen JSON    { type: "scaffold", ... }
//   2. Route map             { "/home": {...}, "/login": {...} }
//   3. Array of screens      [{ type: "scaffold",...}, ...]
export const parseImportedJson = (raw, filename = "") => {
    if (!raw || typeof raw !== "object") {
        throw new ParseError("Invalid JSON: not an object or array");
    }
    const results = [];
    const buildScreen = (json, name, route) => {
        const root = parseJsonNode(json);
        if (!root)
            throw new ParseError(`Cannot parse node: missing "type" field`);
        return { id: genId(), name, route, root };
    };
    // Case 1: root has "type" → single screen
    if (raw["type"]) {
        const name = filename.replace(/\.(json|txt)$/i, "") || "Imported";
        results.push(buildScreen(raw, name, "/" + name.toLowerCase().replace(/\s+/g, "-")));
        return results;
    }
    // Case 2: array of screens
    if (Array.isArray(raw)) {
        raw.forEach((item, i) => {
            const obj = item;
            if (obj?.["type"]) {
                const name = `Screen ${i + 1}`;
                results.push(buildScreen(obj, name, `/screen-${i + 1}`));
            }
        });
        if (results.length > 0)
            return results;
    }
    // Case 3: route map object
    const entries = Object.entries(raw);
    if (entries.length > 0) {
        entries.forEach(([route, json]) => {
            const obj = json;
            if (obj?.["type"]) {
                const name = route
                    .replace(/^\//, "")
                    .replace(/-/g, " ")
                    .replace(/\b\w/g, c => c.toUpperCase()) || "Screen";
                results.push(buildScreen(obj, name, route.startsWith("/") ? route : "/" + route));
            }
        });
        if (results.length > 0)
            return results;
    }
    throw new ParseError("Unrecognised JSON format.\n" +
        "Expected:\n" +
        '  • Single screen: { "type": "scaffold", ... }\n' +
        '  • Route map: { "/home": {...}, "/login": {...} }\n' +
        '  • Array: [ { "type": "scaffold",... }, ... ]');
};
