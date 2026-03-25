// ============================================================
// STAC BUILDER — Widget Registry
// Aggregates all widget definitions via Factory + Registry pattern
// ============================================================

import type { WidgetDef, CategoryMeta, CategoryId } from "../../types";
import { LAYOUT_WIDGETS }      from "./layout";
import { DISPLAY_WIDGETS }     from "./display";
import { INTERACTIVE_WIDGETS } from "./interactive";
import { DATA_WIDGETS }        from "./data";

// ─── Master registry ──────────────────────────────────────────
export const WIDGET_REGISTRY: WidgetDef[] = [
  ...LAYOUT_WIDGETS,
  ...DISPLAY_WIDGETS,
  ...INTERACTIVE_WIDGETS,
  ...DATA_WIDGETS,
];

// ─── Category metadata ────────────────────────────────────────
export const CATEGORIES: Record<CategoryId, CategoryMeta> = {
  layout:      { l: "Layout",      c: "#6366f1", i: "⬜" },
  display:     { l: "Display",     c: "#ec4899", i: "🎨" },
  interactive: { l: "Interactive", c: "#f59e0b", i: "🖱"  },
  data:        { l: "Data",        c: "#10b981", i: "📊" },
};

// ─── Lookup helpers ───────────────────────────────────────────
/** Get widget definition by type key */
export const getDef = (type: string): WidgetDef | undefined =>
  WIDGET_REGISTRY.find(w => w.type === type);

/** Get the category colour for a widget type */
export const getCatColor = (type: string): string =>
  CATEGORIES[getDef(type)?.cat ?? "layout"]?.c ?? "#6B7280";

/** Get widgets for a specific category */
export const getByCategory = (cat: CategoryId): WidgetDef[] =>
  WIDGET_REGISTRY.filter(w => w.cat === cat);

/** Search widgets by type or label (case-insensitive) */
export const searchWidgets = (query: string): WidgetDef[] => {
  const q = query.toLowerCase();
  return WIDGET_REGISTRY.filter(
    w => w.type.toLowerCase().includes(q) || w.label.toLowerCase().includes(q)
  );
};

// ─── Multi-child types (needed by compiler & DnD engine) ─────
export const MULTI_CHILD_TYPES = new Set([
  "column", "row", "stack", "wrap",
  "listView", "gridView",
  "singleChildScrollView", "pageView",
  "customScrollView",
  "sliverGrid", "sliverList", "sliverFillRemaining",
  "sliverVisibility", "sliverOpacity", "sliverSafeArea",
  "sliverPadding",
  "table", "tableRow",
]);

/** True if a widget can receive children */
export const canHaveChildren = (type: string): boolean =>
  getDef(type)?.kids === true ||
  MULTI_CHILD_TYPES.has(type) ||
  type === "scaffold";
