// ============================================================
// STAC BUILDER — Display Widget Definitions
// Source: docs.stac.dev/widgets (Display section)
// ============================================================
import { F } from "../field-factory";
import { ALIGNMENTS, BOX_FIT, CLIP, IMAGE_TYPE, IMAGE_REPEAT, FILTER_QUALITY, } from "../styles/enums";
export const DISPLAY_WIDGETS = [
    {
        type: "backdropFilter", label: "BackdropFilter", icon: "🌫", cat: "display", kids: true,
        dp: {},
        schema: [
            F.n("filter.sigmaX", "Blur X"),
            F.n("filter.sigmaY", "Blur Y"),
            F.s("blendMode", "Blend Mode", ["normal", "multiply", "screen", "overlay", "darken", "lighten"]),
            F.s("clipBehavior", "Clip Behavior", [...CLIP]),
        ],
    },
    {
        type: "badge", label: "Badge", icon: "🔴", cat: "display", kids: true,
        dp: {},
        schema: [
            F.t("label", "Label"),
            F.c("backgroundColor", "Background Color"),
            F.c("textColor", "Text Color"),
            F.n("smallSize", "Small Size"),
            F.n("largeSize", "Large Size"),
            F.n("padding.horizontal", "Horizontal Padding"),
            F.s("alignment", "Alignment", [...ALIGNMENTS]),
        ],
    },
    {
        type: "card", label: "Card", icon: "🃏", cat: "display", kids: true,
        dp: { elevation: 4 },
        schema: [
            F.c("color", "Card Color"),
            F.c("shadowColor", "Shadow Color"),
            F.c("surfaceTintColor", "Surface Tint"),
            F.n("elevation", "Elevation"),
            F.s("clipBehavior", "Clip Behavior", [...CLIP]),
            F.g("Shape (Border Radius)", [
                F.n("shape.borderRadius.topLeft", "Top Left"),
                F.n("shape.borderRadius.topRight", "Top Right"),
                F.n("shape.borderRadius.bottomLeft", "Bottom Left"),
                F.n("shape.borderRadius.bottomRight", "Bottom Right"),
            ]),
            F.b("borderOnForeground", "Border On Foreground"),
            F.n("margin.top", "Margin Top"),
            F.n("margin.bottom", "Margin Bottom"),
            F.n("margin.left", "Margin Left"),
            F.n("margin.right", "Margin Right"),
        ],
    },
    {
        type: "carouselView", label: "CarouselView", icon: "🎠", cat: "display", kids: true,
        dp: {},
        schema: [
            F.n("itemExtent", "Item Extent"),
            F.n("itemSnapping", "Item Snapping"),
            F.b("reverse", "Reverse"),
            F.b("enableSplash", "Enable Splash"),
        ],
    },
    {
        type: "circleAvatar", label: "CircleAvatar", icon: "👤", cat: "display", kids: false,
        dp: { radius: 24, backgroundColor: "#E0E0E0" },
        schema: [
            F.n("radius", "Radius"),
            F.n("minRadius", "Min Radius"),
            F.n("maxRadius", "Max Radius"),
            F.c("backgroundColor", "Background Color"),
            F.c("foregroundColor", "Foreground Color"),
            F.t("backgroundImage.src", "Image Source"),
            F.s("backgroundImage.imageType", "Image Type", [...IMAGE_TYPE]),
        ],
    },
    {
        type: "clipOval", label: "ClipOval", icon: "○", cat: "display", kids: true,
        dp: {},
        schema: [F.s("clipBehavior", "Clip Behavior", [...CLIP])],
    },
    {
        type: "clipRRect", label: "ClipRRect", icon: "◻", cat: "display", kids: true,
        dp: {},
        schema: [
            F.s("clipBehavior", "Clip Behavior", [...CLIP]),
            F.g("Border Radius", [
                F.n("borderRadius.topLeft", "Top Left"),
                F.n("borderRadius.topRight", "Top Right"),
                F.n("borderRadius.bottomLeft", "Bottom Left"),
                F.n("borderRadius.bottomRight", "Bottom Right"),
            ]),
        ],
    },
    {
        type: "coloredBox", label: "ColoredBox", icon: "🎨", cat: "display", kids: true,
        dp: { color: "#F0F0F0" },
        schema: [F.c("color", "Color")],
    },
    {
        type: "conditional", label: "Conditional", icon: "?", cat: "display", kids: false,
        dp: { condition: true },
        schema: [
            F.b("condition", "Condition Value"),
            F.t("conditionKey", "Condition Key (state)"),
        ],
    },
    {
        type: "divider", label: "Divider", icon: "─", cat: "display", kids: false,
        dp: { color: "#E0E0E0" },
        schema: [
            F.c("color", "Color"),
            F.n("height", "Height (logical)"),
            F.n("thickness", "Thickness"),
            F.n("indent", "Indent (start)"),
            F.n("endIndent", "End Indent"),
        ],
    },
    {
        type: "hero", label: "Hero", icon: "🦸", cat: "display", kids: true,
        dp: { tag: "hero-1" },
        schema: [F.t("tag", "Hero Tag")],
    },
    {
        type: "icon", label: "Icon", icon: "★", cat: "display", kids: false,
        dp: { icon: "home", iconType: "material", size: 24 },
        schema: [
            F.t("icon", "Icon Name (snake_case)"),
            F.s("iconType", "Icon Type", ["material", "cupertino"]),
            F.n("size", "Size"),
            F.c("color", "Color"),
            F.n("fill", "Fill (0-1)"),
            F.n("weight", "Weight"),
            F.n("grade", "Grade"),
            F.n("opticalSize", "Optical Size"),
            F.t("semanticLabel", "Semantic Label"),
        ],
    },
    {
        type: "image", label: "Image", icon: "🖼", cat: "display", kids: false,
        dp: { src: "assets/images/photo.jpg", imageType: "asset", fit: "cover" },
        schema: [
            F.t("src", "Source Path/URL"),
            F.s("imageType", "Image Type", [...IMAGE_TYPE]),
            F.n("width", "Width"),
            F.n("height", "Height"),
            F.s("fit", "Box Fit", [...BOX_FIT]),
            F.s("alignment", "Alignment", [...ALIGNMENTS]),
            F.c("color", "Color Filter"),
            F.s("repeat", "Repeat", [...IMAGE_REPEAT]),
            F.s("filterQuality", "Filter Quality", [...FILTER_QUALITY]),
            F.t("semanticLabel", "Semantic Label"),
            F.b("excludeFromSemantics", "Exclude From Semantics"),
        ],
    },
    {
        type: "opacity", label: "Opacity", icon: "◌", cat: "display", kids: true,
        dp: { opacity: 0.5 },
        schema: [
            F.n("opacity", "Opacity (0.0 - 1.0)"),
            F.b("alwaysIncludeSemantics", "Always Include Semantics"),
        ],
    },
    {
        type: "placeholder", label: "Placeholder", icon: "□", cat: "display", kids: false,
        dp: {},
        schema: [
            F.c("color", "Color"),
            F.n("strokeWidth", "Stroke Width"),
            F.n("fallbackWidth", "Fallback Width"),
            F.n("fallbackHeight", "Fallback Height"),
        ],
    },
    {
        type: "setValue", label: "SetValue", icon: "📦", cat: "display", kids: true,
        dp: { values: [] },
        schema: [
            F.t("values[0].key", "Key 1"),
            F.t("values[0].value", "Value 1"),
            F.t("values[1].key", "Key 2"),
            F.t("values[1].value", "Value 2"),
        ],
    },
    {
        type: "visibility", label: "Visibility", icon: "👁", cat: "display", kids: true,
        dp: { visible: true },
        schema: [
            F.b("visible", "Visible"),
            F.b("maintainState", "Maintain State"),
            F.b("maintainAnimation", "Maintain Animation"),
            F.b("maintainSize", "Maintain Size"),
            F.b("maintainSemantics", "Maintain Semantics"),
            F.b("maintainInteractivity", "Maintain Interactivity"),
        ],
    },
];
