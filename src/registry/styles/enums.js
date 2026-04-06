// ============================================================
// STAC BUILDER — Style Enums
// Source: docs.stac.dev/styles
// ============================================================
// StacAlignment
export const ALIGNMENTS = [
    "topLeft", "topCenter", "topRight",
    "centerLeft", "center", "centerRight",
    "bottomLeft", "bottomCenter", "bottomRight",
];
// StacAlignmentDirectional
export const ALIGN_DIRECTIONAL = [
    "topStart", "topCenter", "topEnd",
    "centerStart", "center", "centerEnd",
    "bottomStart", "bottomCenter", "bottomEnd",
];
// StacMainAxisAlignment
export const MAIN_AXIS = [
    "start", "end", "center", "spaceBetween", "spaceAround", "spaceEvenly",
];
// StacCrossAxisAlignment
export const CROSS_AXIS = ["start", "end", "center", "stretch", "baseline"];
// StacMainAxisSize
export const MAIN_SIZE = ["max", "min"];
// StacBoxFit
export const BOX_FIT = [
    "fill", "contain", "cover", "fitWidth", "fitHeight", "none", "scaleDown",
];
// StacClip
export const CLIP = [
    "none", "hardEdge", "antiAlias", "antiAliasWithSaveLayer",
];
// StacTextAlign
export const TEXT_ALIGN = [
    "left", "right", "center", "justify", "start", "end",
];
// StacTextOverflow
export const TEXT_OVERFLOW = ["clip", "ellipsis", "fade", "visible"];
// StacFontWeight
export const FONT_WEIGHT = [
    "w100", "w200", "w300", "w400", "w500", "w600", "w700", "w800", "w900", "bold", "normal",
];
// StacTextDecoration
export const TEXT_DECORATION = [
    "none", "underline", "lineThrough", "overline",
];
// StacFontStyle
export const FONT_STYLE = ["normal", "italic"];
// StacImageType
export const IMAGE_TYPE = ["asset", "network", "file"];
// StacImageRepeat
export const IMAGE_REPEAT = [
    "noRepeat", "repeat", "repeatX", "repeatY",
];
// StacFilterQuality
export const FILTER_QUALITY = ["none", "low", "medium", "high"];
// StacTextInputType
export const KEYBOARD_TYPE = [
    "text", "multiline", "number", "phone", "datetime",
    "emailAddress", "url", "visiblePassword", "name",
];
// StacTextInputAction
export const INPUT_ACTION = [
    "none", "done", "go", "search", "send", "next",
    "previous", "continueAction", "newline",
];
// StacFloatingActionButtonLocation
export const FAB_LOCATION = [
    "startTop", "centerTop", "endTop",
    "startFloat", "centerFloat", "endFloat",
    "startDocked", "centerDocked", "endDocked",
];
// StacVerticalDirection
export const VERTICAL_DIR = ["up", "down"];
// WrapAlignment
export const WRAP_ALIGN = [
    "start", "end", "center", "spaceBetween", "spaceAround", "spaceEvenly",
];
// StacScrollDirection
export const SCROLL_DIR = ["vertical", "horizontal"];
// StacDragStartBehavior
export const DRAG_START = ["start", "down"];
// JavaScriptMode (WebView)
export const JS_MODES = ["unrestricted", "disabled"];
// StacTableCellVerticalAlignment
export const TABLE_CELL_VA = [
    "top", "middle", "bottom", "baseline", "fill", "intrinsicHeight",
];
// BorderStyle
export const BORDER_STYLE = ["solid", "none"];
// StacScrollPhysics
export const SCROLL_PHYSICS = [
    "bouncing", "clamping", "fixed", "never", "page", "rangeMaintaining",
];
// GradientType
export const GRADIENT_TYPE = ["linear", "radial", "sweep"];
// NavigationStyle — from docs.stac.dev/actions/navigate
export const NAV_STYLE = [
    "push", "pop", "pushReplacement", "pushAndRemoveAll", "popAll",
    "pushNamed", "pushReplacementNamed", "pushNamedAndRemoveAll",
];
// ActionType
export const ACTION_TYPES = [
    "navigate", "showSnackBar", "showDialog", "none",
    "setValue", "delay", "multi", "networkRequest", "formValidate",
];
// HTTP Methods
export const HTTP_METHODS = ["GET", "POST", "PUT", "DELETE", "PATCH"];
// OptionsViewOpenDirection (AutoComplete)
export const OPTIONS_DIR = ["down", "up"];
// DropdownMenu filter
export const COLUMN_WIDTH_TYPE = [
    "flex", "fixed", "fraction", "intrinsic", "max", "min",
];
