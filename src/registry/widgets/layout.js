// ============================================================
// STAC BUILDER — Layout Widget Definitions
// Source: docs.stac.dev/widgets (Layout section)
// ============================================================
import { F, S_PAD, S_DECORATION, S_CONSTRAINTS } from "../field-factory";
import { ALIGNMENTS, MAIN_AXIS, CROSS_AXIS, MAIN_SIZE, VERTICAL_DIR, WRAP_ALIGN, SCROLL_DIR, CLIP, BOX_FIT, } from "../styles/enums";
export const LAYOUT_WIDGETS = [
    {
        type: "align", label: "Align", icon: "⊕", cat: "layout", kids: true,
        dp: { alignment: "center" },
        schema: [
            F.s("alignment", "Alignment", [...ALIGNMENTS]),
            F.n("widthFactor", "Width Factor"),
            F.n("heightFactor", "Height Factor"),
        ],
    },
    {
        type: "aspectRatio", label: "AspectRatio", icon: "⬡", cat: "layout", kids: true,
        dp: { aspectRatio: 1 },
        schema: [F.n("aspectRatio", "Aspect Ratio (W/H)")],
    },
    {
        type: "center", label: "Center", icon: "⊙", cat: "layout", kids: true,
        dp: {},
        schema: [
            F.n("widthFactor", "Width Factor"),
            F.n("heightFactor", "Height Factor"),
        ],
    },
    {
        type: "column", label: "Column", icon: "↕", cat: "layout", kids: true,
        dp: { mainAxisAlignment: "start", crossAxisAlignment: "center", mainAxisSize: "max" },
        schema: [
            F.s("mainAxisAlignment", "Main Axis Alignment", [...MAIN_AXIS]),
            F.s("crossAxisAlignment", "Cross Axis Alignment", [...CROSS_AXIS]),
            F.s("mainAxisSize", "Main Axis Size", [...MAIN_SIZE]),
            F.s("verticalDirection", "Vertical Direction", [...VERTICAL_DIR]),
            F.n("spacing", "Spacing (px)"),
        ],
    },
    {
        type: "container", label: "Container", icon: "⬜", cat: "layout", kids: true,
        dp: {},
        schema: [
            F.s("alignment", "Alignment", [...ALIGNMENTS]),
            F.n("width", "Width"),
            F.n("height", "Height"),
            F.c("color", "Background Color"),
            F.s("clipBehavior", "Clip Behavior", [...CLIP]),
            S_PAD("padding"),
            S_PAD("margin"),
            S_DECORATION(),
            S_CONSTRAINTS(),
        ],
    },
    {
        type: "expanded", label: "Expanded", icon: "⤢", cat: "layout", kids: true,
        dp: { flex: 1 },
        schema: [F.n("flex", "Flex")],
    },
    {
        type: "flexible", label: "Flexible", icon: "⤡", cat: "layout", kids: true,
        dp: { flex: 1, fit: "loose" },
        schema: [
            F.n("flex", "Flex"),
            F.s("fit", "Fit", ["tight", "loose"]),
        ],
    },
    {
        type: "fittedBox", label: "FittedBox", icon: "⊟", cat: "layout", kids: true,
        dp: { fit: "contain", alignment: "center" },
        schema: [
            F.s("fit", "Fit", [...BOX_FIT]),
            F.s("alignment", "Alignment", [...ALIGNMENTS]),
            F.s("clipBehavior", "Clip Behavior", [...CLIP]),
        ],
    },
    {
        type: "fractionallySizedBox", label: "FractSizedBox", icon: "⊠", cat: "layout", kids: true,
        dp: { widthFactor: 0.5, heightFactor: 0.5, alignment: "center" },
        schema: [
            F.n("widthFactor", "Width Factor (0-1)"),
            F.n("heightFactor", "Height Factor (0-1)"),
            F.s("alignment", "Alignment", [...ALIGNMENTS]),
        ],
    },
    {
        type: "limitedBox", label: "LimitedBox", icon: "⊡", cat: "layout", kids: true,
        dp: { maxWidth: 100, maxHeight: 100 },
        schema: [
            F.n("maxWidth", "Max Width"),
            F.n("maxHeight", "Max Height"),
        ],
    },
    {
        type: "padding", label: "Padding", icon: "▣", cat: "layout", kids: true,
        dp: { padding: { top: 16, bottom: 16, left: 16, right: 16 } },
        schema: [S_PAD("padding")],
    },
    {
        type: "positioned", label: "Positioned", icon: "📌", cat: "layout", kids: true,
        dp: {},
        schema: [
            F.n("top", "Top"),
            F.n("bottom", "Bottom"),
            F.n("left", "Left"),
            F.n("right", "Right"),
            F.n("width", "Width"),
            F.n("height", "Height"),
        ],
    },
    {
        type: "row", label: "Row", icon: "↔", cat: "layout", kids: true,
        dp: { mainAxisAlignment: "start", crossAxisAlignment: "center", mainAxisSize: "max" },
        schema: [
            F.s("mainAxisAlignment", "Main Axis Alignment", [...MAIN_AXIS]),
            F.s("crossAxisAlignment", "Cross Axis Alignment", [...CROSS_AXIS]),
            F.s("mainAxisSize", "Main Axis Size", [...MAIN_SIZE]),
            F.s("verticalDirection", "Vertical Direction", [...VERTICAL_DIR]),
            F.n("spacing", "Spacing (px)"),
        ],
    },
    {
        type: "safeArea", label: "SafeArea", icon: "🔲", cat: "layout", kids: true,
        dp: {},
        schema: [
            F.b("top", "Safe Top"),
            F.b("bottom", "Safe Bottom"),
            F.b("left", "Safe Left"),
            F.b("right", "Safe Right"),
            F.n("minimum.top", "Min Padding Top"),
            F.n("minimum.bottom", "Min Padding Bottom"),
            F.n("minimum.left", "Min Padding Left"),
            F.n("minimum.right", "Min Padding Right"),
        ],
    },
    {
        type: "sizedBox", label: "SizedBox", icon: "↔", cat: "layout", kids: false,
        dp: { height: 16 },
        schema: [
            F.n("width", "Width"),
            F.n("height", "Height"),
        ],
    },
    {
        type: "spacer", label: "Spacer", icon: "⋯", cat: "layout", kids: false,
        dp: { flex: 1 },
        schema: [F.n("flex", "Flex")],
    },
    {
        type: "stack", label: "Stack", icon: "🗂", cat: "layout", kids: true,
        dp: { alignment: "topLeft" },
        schema: [
            F.s("alignment", "Alignment", [...ALIGNMENTS]),
            F.s("fit", "Fit", ["loose", "expand", "passthrough"]),
            F.s("clipBehavior", "Clip Behavior", [...CLIP]),
        ],
    },
    {
        type: "tooltip", label: "Tooltip", icon: "💬", cat: "layout", kids: true,
        dp: { message: "Tooltip" },
        schema: [
            F.t("message", "Message"),
            F.b("preferBelow", "Prefer Below"),
            F.n("waitDuration", "Wait Duration (ms)"),
            F.n("showDuration", "Show Duration (ms)"),
            F.n("verticalOffset", "Vertical Offset"),
            F.b("excludeFromSemantics", "Exclude From Semantics"),
        ],
    },
    {
        type: "wrap", label: "Wrap", icon: "↩", cat: "layout", kids: true,
        dp: { spacing: 8, runSpacing: 8 },
        schema: [
            F.s("direction", "Direction", [...SCROLL_DIR]),
            F.s("alignment", "Alignment", [...WRAP_ALIGN]),
            F.n("spacing", "Spacing"),
            F.s("runAlignment", "Run Alignment", [...WRAP_ALIGN]),
            F.n("runSpacing", "Run Spacing"),
            F.s("crossAxisAlignment", "Cross Axis Alignment", ["start", "end", "center"]),
            F.s("verticalDirection", "Vertical Direction", [...VERTICAL_DIR]),
        ],
    },
    // ── Sliver Layout ─────────────────────────────────────────
    {
        type: "sliverPadding", label: "SliverPadding", icon: "▣", cat: "layout", kids: true,
        dp: {},
        schema: [S_PAD("padding")],
    },
    {
        type: "sliverToBoxAdapter", label: "SliverToBoxAdapter", icon: "⊟", cat: "layout", kids: true,
        dp: {},
        schema: [],
    },
];
