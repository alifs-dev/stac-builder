// ============================================================
// STAC BUILDER — Field Factory
// Creates prop schema field definitions (Factory pattern)
// ============================================================

import type { SchemaField, GroupField } from "../types";

/** Field factory — creates strongly-typed schema field definitions */
export const F = {
  /** Text input */
  t: (k: string, l: string, p = ""): SchemaField =>
    ({ k, l, type: "text" as const, p }),

  /** Number input */
  n: (k: string, l: string, p = ""): SchemaField =>
    ({ k, l, type: "num" as const, p }),

  /** Color picker + hex input */
  c: (k: string, l: string): SchemaField =>
    ({ k, l, type: "color" as const, p: "" }),

  /** Select dropdown */
  s: (k: string, l: string, o: string[]): SchemaField =>
    ({ k, l, type: "sel" as const, o }),

  /** Boolean toggle */
  b: (k: string, l: string): SchemaField =>
    ({ k, l, type: "bool" as const, p: "" }),

  /** Collapsible group of fields */
  g: (l: string, f: SchemaField[]): GroupField =>
    ({ type: "group" as const, l, f }),
} as const;

// ─── Shared schema blocks ─────────────────────────────────────

import {
  ALIGNMENTS, MAIN_AXIS, CROSS_AXIS, MAIN_SIZE, VERTICAL_DIR,
  TEXT_ALIGN, TEXT_OVERFLOW, FONT_WEIGHT, FONT_STYLE, TEXT_DECORATION,
  BOX_FIT, CLIP, BORDER_STYLE, GRADIENT_TYPE, SCROLL_DIR, DRAG_START,
  FAB_LOCATION,
} from "./styles/enums";

/** StacTextStyle fields under a given prefix */
export const S_TEXTSTYLE = (prefix: string): SchemaField =>
  F.g("Text Style", [
    F.c(`${prefix}.color`,           "Color"),
    F.n(`${prefix}.fontSize`,        "Font Size"),
    F.s(`${prefix}.fontWeight`,      "Font Weight",   [...FONT_WEIGHT]),
    F.s(`${prefix}.fontStyle`,       "Font Style",    [...FONT_STYLE]),
    F.n(`${prefix}.letterSpacing`,   "Letter Spacing"),
    F.n(`${prefix}.wordSpacing`,     "Word Spacing"),
    F.n(`${prefix}.height`,          "Line Height"),
    F.s(`${prefix}.decoration`,      "Decoration",    [...TEXT_DECORATION]),
    F.c(`${prefix}.decorationColor`, "Decoration Color"),
    F.c(`${prefix}.backgroundColor`, "Background"),
    F.t(`${prefix}.fontFamily`,      "Font Family"),
  ]);

/** StacEdgeInsets under a given prefix */
export const S_PAD = (prefix: string): SchemaField =>
  F.g("Padding", [
    F.n(`${prefix}.top`,    "Top"),
    F.n(`${prefix}.bottom`, "Bottom"),
    F.n(`${prefix}.left`,   "Left"),
    F.n(`${prefix}.right`,  "Right"),
  ]);

/** StacBoxDecoration fields */
export const S_DECORATION = (): SchemaField =>
  F.g("Decoration", [
    F.c("decoration.color",                "Fill Color"),
    F.g("Border Radius", [
      F.n("decoration.borderRadius.topLeft",     "Top Left"),
      F.n("decoration.borderRadius.topRight",    "Top Right"),
      F.n("decoration.borderRadius.bottomLeft",  "Bottom Left"),
      F.n("decoration.borderRadius.bottomRight", "Bottom Right"),
    ]),
    F.g("Border", [
      F.c("decoration.border.color",  "Color"),
      F.n("decoration.border.width",  "Width"),
      F.s("decoration.border.style",  "Style",  [...BORDER_STYLE]),
    ]),
    F.g("Box Shadow", [
      F.c("decoration.boxShadow.color",        "Color"),
      F.n("decoration.boxShadow.blurRadius",   "Blur"),
      F.n("decoration.boxShadow.spreadRadius", "Spread"),
      F.n("decoration.boxShadow.offsetX",      "Offset X"),
      F.n("decoration.boxShadow.offsetY",      "Offset Y"),
    ]),
    F.g("Gradient", [
      F.s("decoration.gradient.type",   "Type",  [...GRADIENT_TYPE]),
      F.t("decoration.gradient.colors", "Colors (comma hex)"),
      F.s("decoration.gradient.begin",  "Begin", [...ALIGNMENTS]),
      F.s("decoration.gradient.end",    "End",   [...ALIGNMENTS]),
    ]),
  ]);

/** StacButtonStyle fields under a given prefix */
export const S_BTN_STYLE = (prefix: string): SchemaField =>
  F.g("Style (StacButtonStyle)", [
    F.c(`${prefix}.backgroundColor`,    "Background"),
    F.c(`${prefix}.foregroundColor`,    "Foreground"),
    F.c(`${prefix}.overlayColor`,       "Overlay"),
    F.c(`${prefix}.shadowColor`,        "Shadow"),
    F.c(`${prefix}.surfaceTintColor`,   "Surface Tint"),
    F.n(`${prefix}.elevation`,          "Elevation"),
    F.n(`${prefix}.borderRadius`,       "Border Radius"),
    F.n(`${prefix}.padding.top`,        "Pad Top"),
    F.n(`${prefix}.padding.bottom`,     "Pad Bottom"),
    F.n(`${prefix}.padding.left`,       "Pad Left"),
    F.n(`${prefix}.padding.right`,      "Pad Right"),
    F.n(`${prefix}.minimumSize.width`,  "Min W"),
    F.n(`${prefix}.minimumSize.height`, "Min H"),
    F.n(`${prefix}.fixedSize.width`,    "Fixed W"),
    F.n(`${prefix}.fixedSize.height`,   "Fixed H"),
    F.c(`${prefix}.side.color`,         "Border Color"),
    F.n(`${prefix}.side.width`,         "Border Width"),
    F.s(`${prefix}.alignment`,          "Alignment",  [...ALIGNMENTS]),
  ]);

/** StacBoxConstraints */
export const S_CONSTRAINTS = (): SchemaField =>
  F.g("Constraints", [
    F.n("constraints.minWidth",  "Min Width"),
    F.n("constraints.maxWidth",  "Max Width"),
    F.n("constraints.minHeight", "Min Height"),
    F.n("constraints.maxHeight", "Max Height"),
  ]);
