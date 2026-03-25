// ============================================================
// STAC BUILDER — Style Enums
// Source: docs.stac.dev/styles
// ============================================================

// StacAlignment
export const ALIGNMENTS = [
  "topLeft","topCenter","topRight",
  "centerLeft","center","centerRight",
  "bottomLeft","bottomCenter","bottomRight",
] as const;

// StacAlignmentDirectional
export const ALIGN_DIRECTIONAL = [
  "topStart","topCenter","topEnd",
  "centerStart","center","centerEnd",
  "bottomStart","bottomCenter","bottomEnd",
] as const;

// StacMainAxisAlignment
export const MAIN_AXIS = [
  "start","end","center","spaceBetween","spaceAround","spaceEvenly",
] as const;

// StacCrossAxisAlignment
export const CROSS_AXIS = ["start","end","center","stretch","baseline"] as const;

// StacMainAxisSize
export const MAIN_SIZE = ["max","min"] as const;

// StacBoxFit
export const BOX_FIT = [
  "fill","contain","cover","fitWidth","fitHeight","none","scaleDown",
] as const;

// StacClip
export const CLIP = [
  "none","hardEdge","antiAlias","antiAliasWithSaveLayer",
] as const;

// StacTextAlign
export const TEXT_ALIGN = [
  "left","right","center","justify","start","end",
] as const;

// StacTextOverflow
export const TEXT_OVERFLOW = ["clip","ellipsis","fade","visible"] as const;

// StacFontWeight
export const FONT_WEIGHT = [
  "w100","w200","w300","w400","w500","w600","w700","w800","w900","bold","normal",
] as const;

// StacTextDecoration
export const TEXT_DECORATION = [
  "none","underline","lineThrough","overline",
] as const;

// StacFontStyle
export const FONT_STYLE = ["normal","italic"] as const;

// StacImageType
export const IMAGE_TYPE = ["asset","network","file"] as const;

// StacImageRepeat
export const IMAGE_REPEAT = [
  "noRepeat","repeat","repeatX","repeatY",
] as const;

// StacFilterQuality
export const FILTER_QUALITY = ["none","low","medium","high"] as const;

// StacTextInputType
export const KEYBOARD_TYPE = [
  "text","multiline","number","phone","datetime",
  "emailAddress","url","visiblePassword","name",
] as const;

// StacTextInputAction
export const INPUT_ACTION = [
  "none","done","go","search","send","next",
  "previous","continueAction","newline",
] as const;

// StacFloatingActionButtonLocation
export const FAB_LOCATION = [
  "startTop","centerTop","endTop",
  "startFloat","centerFloat","endFloat",
  "startDocked","centerDocked","endDocked",
] as const;

// StacVerticalDirection
export const VERTICAL_DIR = ["up","down"] as const;

// WrapAlignment
export const WRAP_ALIGN = [
  "start","end","center","spaceBetween","spaceAround","spaceEvenly",
] as const;

// StacScrollDirection
export const SCROLL_DIR = ["vertical","horizontal"] as const;

// StacDragStartBehavior
export const DRAG_START = ["start","down"] as const;

// JavaScriptMode (WebView)
export const JS_MODES = ["unrestricted","disabled"] as const;

// StacTableCellVerticalAlignment
export const TABLE_CELL_VA = [
  "top","middle","bottom","baseline","fill","intrinsicHeight",
] as const;

// BorderStyle
export const BORDER_STYLE = ["solid","none"] as const;

// StacScrollPhysics
export const SCROLL_PHYSICS = [
  "bouncing","clamping","fixed","never","page","rangeMaintaining",
] as const;

// GradientType
export const GRADIENT_TYPE = ["linear","radial","sweep"] as const;

// NavigationStyle — from docs.stac.dev/actions/navigate
export const NAV_STYLE = [
  "push","pop","pushReplacement","pushAndRemoveAll","popAll",
  "pushNamed","pushReplacementNamed","pushNamedAndRemoveAll",
] as const;

// ActionType
export const ACTION_TYPES = [
  "navigate","showSnackBar","showDialog","none",
  "setValue","delay","multi","networkRequest","formValidate",
] as const;

// HTTP Methods
export const HTTP_METHODS = ["GET","POST","PUT","DELETE","PATCH"] as const;

// OptionsViewOpenDirection (AutoComplete)
export const OPTIONS_DIR = ["down","up"] as const;

// DropdownMenu filter
export const COLUMN_WIDTH_TYPE = [
  "flex","fixed","fraction","intrinsic","max","min",
] as const;
