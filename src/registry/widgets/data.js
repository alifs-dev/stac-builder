// ============================================================
// STAC BUILDER — Data Widget Definitions
// Source: docs.stac.dev/widgets (Data section)
// ============================================================
import { F, S_TEXTSTYLE, S_PAD } from "../field-factory";
import { SCROLL_DIR, CLIP, DRAG_START, TEXT_ALIGN, TEXT_OVERFLOW, TABLE_CELL_VA, COLUMN_WIDTH_TYPE, } from "../styles/enums";
export const DATA_WIDGETS = [
    // ── CustomScrollView ─────────────────────────────────────
    {
        type: "customScrollView", label: "CustomScrollView", icon: "📜", cat: "data", kids: true,
        dp: {},
        schema: [
            F.s("scrollDirection", "Scroll Direction", [...SCROLL_DIR]),
            F.b("reverse", "Reverse"),
            S_PAD("padding"),
            F.b("primary", "Primary"),
            F.s("clipBehavior", "Clip Behavior", [...CLIP]),
            F.s("dragStartBehavior", "Drag Start", [...DRAG_START]),
            F.t("restorationId", "Restoration ID"),
            F.s("keyboardDismissBehavior", "Keyboard Dismiss", ["manual", "onDrag"]),
        ],
    },
    // ── GridView ─────────────────────────────────────────────
    {
        type: "gridView", label: "GridView", icon: "⊞", cat: "data", kids: true,
        dp: { crossAxisCount: 2 },
        schema: [
            F.s("scrollDirection", "Scroll Direction", [...SCROLL_DIR]),
            F.b("reverse", "Reverse"),
            F.b("shrinkWrap", "Shrink Wrap"),
            F.n("crossAxisCount", "Cross Axis Count"),
            F.n("mainAxisSpacing", "Main Axis Spacing"),
            F.n("crossAxisSpacing", "Cross Axis Spacing"),
            F.n("childAspectRatio", "Child Aspect Ratio"),
            F.n("mainAxisExtent", "Main Axis Extent"),
            F.n("cacheExtent", "Cache Extent"),
            S_PAD("padding"),
            F.s("clipBehavior", "Clip Behavior", [...CLIP]),
        ],
    },
    // ── SelectableText ───────────────────────────────────────
    {
        type: "selectableText", label: "SelectableText", icon: "📋", cat: "data", kids: false,
        dp: { data: "Selectable text" },
        schema: [
            F.t("data", "Text Content"),
            S_TEXTSTYLE("style"),
            F.s("textAlign", "Text Align", [...TEXT_ALIGN]),
            F.n("maxLines", "Max Lines"),
            F.c("selectionColor", "Selection Color"),
            F.t("semanticsLabel", "Semantics Label"),
            F.b("showCursor", "Show Cursor"),
            F.n("cursorWidth", "Cursor Width"),
            F.n("cursorHeight", "Cursor Height"),
            F.c("cursorColor", "Cursor Color"),
        ],
    },
    // ── Table ────────────────────────────────────────────────
    {
        type: "table", label: "Table", icon: "⊞", cat: "data", kids: true,
        dp: {},
        schema: [
            F.s("defaultVerticalAlignment", "Default V-Alignment", [...TABLE_CELL_VA]),
            F.s("textDirection", "Text Direction", ["ltr", "rtl"]),
            F.g("Border", [
                F.c("border.color", "Color"),
                F.n("border.width", "Width"),
                F.s("border.style", "Style", ["solid", "none"]),
                F.n("border.borderRadius", "Border Radius"),
            ]),
            F.g("Default Column Width", [
                F.s("defaultColumnWidth.type", "Type", [...COLUMN_WIDTH_TYPE]),
                F.n("defaultColumnWidth.value", "Value"),
            ]),
        ],
    },
    // ── TableRow ─────────────────────────────────────────────
    {
        type: "tableRow", label: "TableRow", icon: "─", cat: "data", kids: true,
        dp: {},
        schema: [F.c("color", "Row Color")],
    },
    // ── TableCell ────────────────────────────────────────────
    {
        type: "tableCell", label: "TableCell", icon: "⬜", cat: "data", kids: true,
        dp: {},
        schema: [F.s("verticalAlignment", "Vertical Alignment", [...TABLE_CELL_VA])],
    },
    // ── Text ─────────────────────────────────────────────────
    {
        type: "text", label: "Text", icon: "T", cat: "data", kids: false,
        dp: { data: "Hello World", style: { fontSize: 16, color: "#121212" } },
        schema: [
            F.t("data", "Text Content"),
            S_TEXTSTYLE("style"),
            F.s("textAlign", "Text Align", [...TEXT_ALIGN]),
            F.s("overflow", "Overflow", [...TEXT_OVERFLOW]),
            F.b("softWrap", "Soft Wrap"),
            F.n("maxLines", "Max Lines"),
            F.n("textScaleFactor", "Text Scale Factor"),
            F.t("semanticsLabel", "Semantics Label"),
            F.c("selectionColor", "Selection Color"),
        ],
    },
    // ── VerticalDivider ──────────────────────────────────────
    {
        type: "verticalDivider", label: "VerticalDivider", icon: "│", cat: "data", kids: false,
        dp: { color: "#E0E0E0" },
        schema: [
            F.c("color", "Color"),
            F.n("width", "Width"),
            F.n("thickness", "Thickness"),
            F.n("indent", "Indent"),
            F.n("endIndent", "End Indent"),
        ],
    },
];
