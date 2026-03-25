// ============================================================
// STAC BUILDER — Central Type Definitions
// Mirrors docs.stac.dev/widgets, /actions, /styles
// ============================================================

// ─── Widget node (internal tree representation) ─────────────
export interface WidgetNode {
  id: string;
  type: string;
  props: Record<string, unknown>;
  children: WidgetNode[];
}

// ─── Screen ─────────────────────────────────────────────────
export interface Screen {
  id: string;
  name: string;
  route: string;
  root: WidgetNode;
}

// ─── Field schema (prop editor) ─────────────────────────────
export type FieldType = "text" | "num" | "color" | "sel" | "bool" | "group";

export interface BaseField {
  type: FieldType;
  k: string;
  l: string;
  p?: string; // placeholder
}

export interface TextField    extends BaseField { type: "text" | "num" | "color" }
export interface SelectField  extends BaseField { type: "sel"; o: string[] }
export interface BoolField    extends BaseField { type: "bool" }
export interface GroupField   { type: "group"; l: string; f: SchemaField[] }

export type SchemaField = TextField | SelectField | BoolField | GroupField;

// ─── Widget definition (registry entry) ─────────────────────
export interface WidgetDef {
  type: string;
  label: string;
  icon: string;
  cat: "layout" | "display" | "interactive" | "data";
  kids: boolean;           // can accept children
  dp: Record<string, unknown>; // default props
  schema: SchemaField[];
}

// ─── Category metadata ────────────────────────────────────────
export interface CategoryMeta {
  l: string;  // label
  c: string;  // color
  i: string;  // icon
}

export type CategoryId = "layout" | "display" | "interactive" | "data";

// ─── Drag state ───────────────────────────────────────────────
export type DragSource =
  | { kind: "palette"; widgetType: string }
  | { kind: "node";    nodeId: string }
  | null;

// ─── Compiled JSON (output) ───────────────────────────────────
export type StacJson = Record<string, unknown>;
