import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { getDef } from "../registry/widgets";
import { startNodeDrag, handleDragOver, handleDragLeave, getDraggedWidgetType, isPaletteDragActive, } from "../dnd/engine";
const WL = ({ t, c = "#FC6011" }) => (_jsx("div", { className: "m3-widget-label", style: { backgroundColor: c }, children: t }));
const DH = ({ l = "Drop here", highlight = false, palette = false }) => (_jsx("div", { className: `m3-drop-zone${highlight ? " highlighted" : palette ? " palette" : ""}`, children: highlight ? "⬇ Drop here" : palette ? "+ drop here" : l }));
// Material icon map (emoji fallbacks)
const MI = {
    home: "⌂", search: "🔍", person: "👤", settings: "⚙", notifications: "🔔",
    favorite: "♥", star: "★", add: "+", remove: "−", close: "✕", check: "✓",
    menu: "☰", delete: "🗑", arrow_back: "←", arrow_forward: "→",
    shopping_cart: "🛒", location_on: "📍", email: "✉", phone: "📞",
    lock: "🔒", camera_alt: "📷", edit: "✎", share: "↗", check_circle: "✓",
    keyboard_arrow_down: "⌄", access_time: "⏱", delivery_dining: "🚚",
    credit_card: "💳", fastfood: "🍔", restaurant: "🍽", favorite_border: "♡",
};
const MatIcon = ({ n = "", sz = 24, cl = "#49454F" }) => (_jsx("span", { style: {
        fontSize: sz * 0.75, color: cl,
        display: "inline-flex", width: sz, height: sz,
        alignItems: "center", justifyContent: "center", flexShrink: 0,
        userSelect: "none",
    }, children: MI[n] ?? n.charAt(0) ?? "◆" }));
export const CanvasNode = ({ node, selId, dropTargetId, paletteDrag, onSel, onDropTarget, onDropPalette, onDragEndNode, }) => {
    const isSel = node.id === selId;
    const isDrop = node.id === dropTargetId;
    const p = node.props;
    const kids = node.children;
    const def = getDef(node.type);
    // ── Selection / drop CSS class ────────────────────────────
    const selClass = [
        "m3-sel-box",
        isSel ? "selected" : "",
        isDrop ? "drop-target" : "",
        !isSel && !isDrop && paletteDrag && def?.kids ? "drop-candidate" : "",
    ].filter(Boolean).join(" ");
    // ── Event handlers ────────────────────────────────────────
    const clk = (e) => { e.stopPropagation(); onSel(node.id); };
    const onDragStart = (e) => {
        e.stopPropagation();
        if (!isPaletteDragActive()) {
            const label = def?.label ?? node.type;
            const icon = def?.icon ?? "◆";
            startNodeDrag(e, node.id, icon, label);
        }
    };
    const onDragOver = (e) => {
        handleDragOver(e, node.id);
        onDropTarget(node.id);
    };
    const onDragLeaveEvt = (e) => {
        handleDragLeave(e, node.id);
    };
    const onDropEvt = (e) => {
        e.preventDefault();
        e.stopPropagation();
        const widgetType = getDraggedWidgetType();
        if (widgetType)
            onDropPalette(node.id, widgetType);
    };
    const dnd = {
        draggable: true,
        onDragStart,
        onDragOver,
        onDragLeave: onDragLeaveEvt,
        onDrop: onDropEvt,
    };
    // ── Recursive render helpers ──────────────────────────────
    const renderChildren = (ch = kids) => ch.map(c => (_jsx(CanvasNode, { node: c, selId: selId, dropTargetId: dropTargetId, paletteDrag: paletteDrag, onSel: onSel, onDropTarget: onDropTarget, onDropPalette: onDropPalette, onDragEndNode: onDragEndNode }, c.id)));
    const DropZone = () => kids.length === 0
        ? _jsx(DH, { highlight: isDrop, palette: paletteDrag && !isDrop })
        : _jsxs(_Fragment, { children: [renderChildren(), isDrop && _jsx(DH, { highlight: true, l: "\u2B07 Add here" }), paletteDrag && !isDrop && _jsx(DH, { palette: true, l: "+ drop here" })] });
    // ─── Helpers ─────────────────────────────────────
    const pStr = (key, def = "") => p[key] || def;
    const pNum = (key, def = 0) => p[key] ?? def;
    const pBool = (key, def = false) => p[key] ?? def;
    // ─── Switch on widget type ─────────────────────────────────
    switch (node.type) {
        // ── Layout ─────────────────────────────────────────────────
        case "scaffold": return (_jsxs("div", { onClick: clk, ...dnd, className: selClass, style: {
                display: "flex", flexDirection: "column", flex: 1,
                backgroundColor: pStr("backgroundColor", "#FAFAFA"), minHeight: "100%",
            }, children: [isSel && _jsx(WL, { t: "scaffold" }), renderChildren()] }));
        case "column": return (_jsxs("div", { onClick: clk, ...dnd, className: selClass, style: {
                display: "flex", flexDirection: "column",
                gap: pNum("spacing", 0),
                alignItems: { start: "flex-start", end: "flex-end", center: "center", stretch: "stretch", baseline: "baseline" }[pStr("crossAxisAlignment")] || "stretch",
                justifyContent: { start: "flex-start", end: "flex-end", center: "center", spaceBetween: "space-between", spaceAround: "space-around", spaceEvenly: "space-evenly" }[pStr("mainAxisAlignment")] || "flex-start",
                flex: pStr("mainAxisSize") === "max" ? 1 : undefined,
            }, children: [isSel && _jsx(WL, { t: "column", c: "#10b981" }), _jsx(DropZone, {})] }));
        case "row": return (_jsxs("div", { onClick: clk, ...dnd, className: selClass, style: {
                display: "flex", flexDirection: "row", flexWrap: "wrap",
                gap: pNum("spacing", 4),
                alignItems: { start: "flex-start", end: "flex-end", center: "center", stretch: "stretch" }[pStr("crossAxisAlignment")] || "center",
                justifyContent: { start: "flex-start", end: "flex-end", center: "center", spaceBetween: "space-between", spaceAround: "space-around", spaceEvenly: "space-evenly" }[pStr("mainAxisAlignment")] || "flex-start",
            }, children: [isSel && _jsx(WL, { t: "row", c: "#10b981" }), _jsx(DropZone, {})] }));
        case "container": {
            const d = p["decoration"] || {};
            const br = d["borderRadius"] || {};
            const border = d["border"];
            const shadow = d["boxShadow"];
            return (_jsxs("div", { onClick: clk, ...dnd, className: selClass, style: {
                    backgroundColor: d["color"] || p["color"] || "transparent",
                    width: p["width"] ? `${p["width"]}px` : undefined,
                    height: p["height"] ? `${p["height"]}px` : undefined,
                    padding: p["padding"] ? `${p["padding"].top || 0}px ${p["padding"].right || 0}px ${p["padding"].bottom || 0}px ${p["padding"].left || 0}px` : undefined,
                    margin: p["margin"] ? `${p["margin"].top || 0}px ${p["margin"].right || 0}px ${p["margin"].bottom || 0}px ${p["margin"].left || 0}px` : undefined,
                    borderRadius: `${br.topLeft || 0}px ${br.topRight || 0}px ${br.bottomRight || 0}px ${br.bottomLeft || 0}px`,
                    border: border ? `${border["width"] || 1}px ${border["style"] || "solid"} ${border["color"] || "#E0E0E0"}` : undefined,
                    boxShadow: shadow ? `${shadow["offsetX"] || 0}px ${shadow["offsetY"] || 2}px ${shadow["blurRadius"] || 8}px ${shadow["spreadRadius"] || 0}px ${shadow["color"] || "rgba(0,0,0,.1)"}` : undefined,
                    display: "flex", flexDirection: "column",
                    alignItems: { topLeft: "flex-start", topCenter: "center", topRight: "flex-end", centerLeft: "flex-start", center: "center", centerRight: "flex-end", bottomLeft: "flex-start", bottomCenter: "center", bottomRight: "flex-end" }[pStr("alignment")] || "stretch",
                }, children: [isSel && _jsx(WL, { t: "container", c: "#10b981" }), _jsx(DropZone, {})] }));
        }
        case "center": return (_jsxs("div", { onClick: clk, ...dnd, className: selClass, style: { display: "flex", alignItems: "center", justifyContent: "center", flex: 1 }, children: [isSel && _jsx(WL, { t: "center", c: "#10b981" }), _jsx(DropZone, {})] }));
        case "padding": {
            const pad = p["padding"] || { top: 16, bottom: 16, left: 16, right: 16 };
            return (_jsxs("div", { onClick: clk, ...dnd, className: selClass, style: { padding: `${pad.top || 0}px ${pad.right || 0}px ${pad.bottom || 0}px ${pad.left || 0}px`, display: "flex", flexDirection: "column" }, children: [isSel && _jsx(WL, { t: "padding", c: "#10b981" }), _jsx(DropZone, {})] }));
        }
        case "stack": return (_jsxs("div", { onClick: clk, ...dnd, className: selClass, style: { position: "relative", minHeight: 80 }, children: [isSel && _jsx(WL, { t: "stack", c: "#10b981" }), _jsx(DropZone, {})] }));
        case "expanded": return (_jsxs("div", { onClick: clk, ...dnd, className: selClass, style: { flex: pNum("flex", 1), display: "flex", flexDirection: "column" }, children: [isSel && _jsx(WL, { t: `expanded(${pNum("flex", 1)})`, c: "#10b981" }), _jsx(DropZone, {})] }));
        case "flexible": return (_jsxs("div", { onClick: clk, ...dnd, className: selClass, style: { flex: pNum("flex", 1), display: "flex", flexDirection: "column" }, children: [isSel && _jsx(WL, { t: `flexible(${pNum("flex", 1)})`, c: "#10b981" }), _jsx(DropZone, {})] }));
        case "sizedBox": return (_jsx("div", { onClick: clk, ...dnd, className: selClass, style: {
                width: p["width"] ? `${p["width"]}px` : undefined,
                height: pNum("height", 8),
                background: isSel ? "rgba(252,96,17,.06)" : "transparent",
                display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
            }, children: isSel && _jsxs("span", { style: { fontSize: 9, color: "#FC6011", fontFamily: "monospace" }, children: ["SizedBox h:", pNum("height", 8)] }) }));
        case "spacer": return (_jsx("div", { onClick: clk, ...dnd, className: selClass, style: {
                flex: pNum("flex", 1), minHeight: 4,
                background: isSel ? "rgba(252,96,17,.04)" : "transparent",
            }, children: isSel && _jsx("span", { style: { fontSize: 9, color: "#FC6011", padding: "0 4px", fontFamily: "monospace" }, children: "spacer" }) }));
        case "wrap": return (_jsxs("div", { onClick: clk, ...dnd, className: selClass, style: {
                display: "flex", flexWrap: "wrap",
                gap: `${pNum("runSpacing", 8)}px ${pNum("spacing", 8)}px`,
            }, children: [isSel && _jsx(WL, { t: "wrap", c: "#10b981" }), _jsx(DropZone, {})] }));
        case "safeArea":
        case "sliverSafeArea": return (_jsxs("div", { onClick: clk, ...dnd, className: selClass, style: { padding: 16, display: "flex", flexDirection: "column", flex: 1 }, children: [isSel && _jsx(WL, { t: node.type, c: "#10b981" }), _jsx(DropZone, {})] }));
        case "singleChildScrollView": return (_jsxs("div", { onClick: clk, ...dnd, className: selClass, style: {
                flex: 1, overflow: "auto", display: "flex",
                flexDirection: pStr("scrollDirection") === "horizontal" ? "row" : "column",
            }, children: [isSel && _jsx(WL, { t: "scrollView", c: "#10b981" }), _jsx(DropZone, {})] }));
        case "align": return (_jsxs("div", { onClick: clk, ...dnd, className: selClass, style: {
                display: "flex", flex: 1,
                alignItems: { topLeft: "flex-start", topCenter: "flex-start", topRight: "flex-start", centerLeft: "center", center: "center", centerRight: "center", bottomLeft: "flex-end", bottomCenter: "flex-end", bottomRight: "flex-end" }[pStr("alignment", "center")] || "center",
                justifyContent: { topLeft: "flex-start", topCenter: "center", topRight: "flex-end", centerLeft: "flex-start", center: "center", centerRight: "flex-end", bottomLeft: "flex-start", bottomCenter: "center", bottomRight: "flex-end" }[pStr("alignment", "center")] || "center",
            }, children: [isSel && _jsx(WL, { t: "align", c: "#10b981" }), renderChildren()] }));
        // ── Display ──────────────────────────────────────────────
        case "text": {
            const s = p["style"] || {};
            const fw = { w700: 700, w800: 800, w900: 900, w600: 600, w500: 500, bold: 700, w400: 400, w300: 300 };
            return (_jsxs("div", { onClick: clk, ...dnd, className: selClass, style: { display: "inline-block" }, children: [isSel && _jsx(WL, { t: "text", c: "#ec4899" }), _jsx("span", { style: {
                            fontSize: s["fontSize"] || 14,
                            fontWeight: fw[s["fontWeight"]] || 400,
                            color: s["color"] || "#1C1B1F",
                            fontStyle: s["fontStyle"] === "italic" ? "italic" : "normal",
                            textDecoration: { underline: "underline", lineThrough: "line-through", overline: "overline", none: "none" }[s["decoration"]] || "none",
                            letterSpacing: s["letterSpacing"] ? `${s["letterSpacing"]}px` : undefined,
                            fontFamily: "var(--md-font)",
                        }, children: pStr("data", "Text") })] }));
        }
        case "selectableText": return (_jsxs("div", { onClick: clk, ...dnd, className: selClass, style: { display: "inline-block", userSelect: "text" }, children: [isSel && _jsx(WL, { t: "selectableText", c: "#10b981" }), _jsx("span", { style: { fontSize: p["style"]?.["fontSize"] || 14, color: p["style"]?.["color"] || "#1C1B1F", fontFamily: "var(--md-font)" }, children: pStr("data", "Selectable text") })] }));
        case "icon": return (_jsxs("div", { onClick: clk, ...dnd, className: selClass, style: {
                display: "inline-flex", alignItems: "center", justifyContent: "center",
                width: pNum("size", 24), height: pNum("size", 24),
            }, children: [isSel && _jsx(WL, { t: "icon", c: "#ec4899" }), _jsx(MatIcon, { n: p["icon"], sz: pNum("size", 24), cl: pStr("color", "#49454F") })] }));
        case "image": return (_jsxs("div", { onClick: clk, ...dnd, className: selClass, style: {
                width: pNum("width", 200), height: pNum("height", 120),
                backgroundColor: "#E8ECF0", borderRadius: 4,
                display: "flex", alignItems: "center", justifyContent: "center",
                overflow: "hidden", flexShrink: 0,
            }, children: [isSel && _jsx(WL, { t: "image", c: "#ec4899" }), _jsxs("span", { style: { fontSize: 11, color: "#9CA3AF", fontFamily: "var(--md-font)" }, children: ["\uD83D\uDDBC ", p["src"]?.split("/").pop() || "img"] })] }));
        case "circleAvatar": return (_jsxs("div", { onClick: clk, ...dnd, className: selClass, style: {
                width: (pNum("radius", 24)) * 2,
                height: (pNum("radius", 24)) * 2,
                borderRadius: "50%",
                backgroundColor: pStr("backgroundColor", "#E8ECF0"),
                display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
            }, children: [isSel && _jsx(WL, { t: "avatar", c: "#ec4899" }), _jsx("span", { style: { fontSize: pNum("radius", 24) * 0.8 }, children: "\uD83D\uDC64" })] }));
        case "card": {
            const br = p["shape"]?.["borderRadius"] || {};
            const elevation = pNum("elevation", 1);
            const shadowMap = {
                0: "none", 1: "0 1px 2px rgba(0,0,0,.12), 0 1px 3px 1px rgba(0,0,0,.08)",
                2: "0 1px 2px rgba(0,0,0,.20), 0 2px 6px 2px rgba(0,0,0,.10)",
                3: "0 4px 8px 3px rgba(0,0,0,.12), 0 1px 3px rgba(0,0,0,.20)",
            };
            return (_jsxs("div", { onClick: clk, ...dnd, className: `m3-sel-box m3-card${isSel ? " selected" : ""}${isDrop ? " drop-target" : ""}`, style: {
                    backgroundColor: pStr("color", "#FFFFFF"),
                    borderRadius: `${br.topLeft || 12}px ${br.topRight || 12}px ${br.bottomRight || 12}px ${br.bottomLeft || 12}px`,
                    boxShadow: shadowMap[Math.min(elevation, 3)] ?? shadowMap[1],
                }, children: [isSel && _jsx(WL, { t: "card", c: "#ec4899" }), _jsx(DropZone, {})] }));
        }
        case "clipRRect": {
            const br = p["borderRadius"] || {};
            return (_jsxs("div", { onClick: clk, ...dnd, className: selClass, style: { borderRadius: `${br.topLeft || 12}px ${br.topRight || 12}px ${br.bottomRight || 12}px ${br.bottomLeft || 12}px`, overflow: "hidden" }, children: [isSel && _jsx(WL, { t: "clipRRect", c: "#ec4899" }), renderChildren()] }));
        }
        case "clipOval": return (_jsxs("div", { onClick: clk, ...dnd, className: selClass, style: { borderRadius: "50%", overflow: "hidden" }, children: [isSel && _jsx(WL, { t: "clipOval", c: "#ec4899" }), renderChildren()] }));
        case "coloredBox": return (_jsxs("div", { onClick: clk, ...dnd, className: selClass, style: { backgroundColor: pStr("color", "#F3F4F6") }, children: [isSel && _jsx(WL, { t: "coloredBox", c: "#ec4899" }), _jsx(DropZone, {})] }));
        case "opacity":
        case "sliverOpacity": return (_jsxs("div", { onClick: clk, ...dnd, className: selClass, style: { opacity: p["opacity"] ?? 0.5 }, children: [isSel && _jsx(WL, { t: node.type, c: "#ec4899" }), _jsx(DropZone, {})] }));
        case "visibility":
        case "sliverVisibility": return (_jsxs("div", { onClick: clk, ...dnd, className: selClass, style: { opacity: pBool("visible", true) ? 1 : 0.2 }, children: [isSel && _jsx(WL, { t: node.type, c: "#ec4899" }), _jsx(DropZone, {})] }));
        case "hero": return (_jsxs("div", { onClick: clk, ...dnd, className: selClass, children: [isSel && _jsx(WL, { t: `hero(${pStr("tag", "?")})`, c: "#ec4899" }), renderChildren()] }));
        case "divider": return (_jsx("div", { onClick: clk, ...dnd, className: `m3-sel-box m3-divider${isSel ? " selected" : ""}`, style: { height: pNum("height", 1), backgroundColor: pStr("color", "#E0E0E0") }, children: isSel && _jsx(WL, { t: "divider", c: "#ec4899" }) }));
        case "verticalDivider": return (_jsx("div", { onClick: clk, ...dnd, className: `m3-sel-box m3-divider-vertical${isSel ? " selected" : ""}`, style: { width: pNum("width", 1), backgroundColor: pStr("color", "#E0E0E0") }, children: isSel && _jsx(WL, { t: "vDivider", c: "#10b981" }) }));
        case "conditional": return (_jsxs("div", { onClick: clk, ...dnd, className: `${selClass} m3-logic-box`, children: [isSel && _jsx(WL, { t: "conditional", c: "#6366f1" }), _jsxs("span", { className: "m3-logic-badge", children: ["if ", pStr("conditionKey", "condition")] })] }));
        case "setValue": return (_jsxs("div", { onClick: clk, ...dnd, className: `${selClass} m3-logic-box`, style: { backgroundColor: "#F0FDF4", borderColor: "rgba(16,185,129,.4)" }, children: [isSel && _jsx(WL, { t: "setValue", c: "#10b981" }), _jsx("span", { className: "m3-logic-badge", style: { color: "#10b981", backgroundColor: "#DCFCE7" }, children: "\uD83D\uDCE6 Set State Values" }), _jsx("div", { style: { marginTop: 4 }, children: _jsx(DropZone, {}) })] }));
        // ── Interactive ────────────────────────────────────────────
        case "circularProgressIndicator": return (_jsxs("div", { onClick: clk, ...dnd, className: `${selClass} m3-progress-circular`, style: { width: 36, height: 36 }, children: [isSel && _jsx(WL, { t: "spinner" }), _jsx("div", { className: "m3-progress-spinner", style: {
                        width: 28, height: 28,
                        border: `${pNum("strokeWidth", 4)}px solid ${pStr("backgroundColor", "#FFE0CC")}`,
                        borderTopColor: pStr("color", "#FC6011"),
                    } })] }));
        case "linearProgressIndicator": return (_jsxs("div", { onClick: clk, ...dnd, className: `${selClass} m3-progress-linear`, style: { backgroundColor: pStr("backgroundColor", "#FFE0CC"), height: pNum("minHeight", 4) }, children: [isSel && _jsx(WL, { t: "linearProgress" }), _jsx("div", { className: "m3-progress-linear-fill", style: { width: `${(pNum("value", .5)) * 100}%`, backgroundColor: pStr("color", "#FC6011") } })] }));
        // ── AppBar ────────────────────────────────────────────────
        case "appBar": {
            const bg = pStr("backgroundColor", "#FFFFFF");
            const isColored = bg !== "#FFFFFF" && bg !== "#fff" && bg !== "white";
            return (_jsxs("div", { onClick: clk, ...dnd, className: `${selClass} m3-app-bar${isColored ? " colored" : ""}`, style: { backgroundColor: bg, minHeight: pNum("toolbarHeight", 56) }, children: [isSel && _jsx(WL, { t: "appBar" }), _jsx("div", { className: "m3-app-bar-leading", children: _jsx(MatIcon, { n: "arrow_back", sz: 24, cl: isColored ? "#fff" : "#49454F" }) }), _jsx("span", { className: `m3-app-bar-title${pBool("centerTitle") ? " center" : ""}`, children: (p["title"]?.data) || "AppBar" })] }));
        }
        case "sliverAppBar": {
            const bg = pStr("backgroundColor", "#FFFFFF");
            const isColored = bg !== "#FFFFFF" && bg !== "#fff" && bg !== "white";
            return (_jsxs("div", { onClick: clk, ...dnd, className: `${selClass} m3-app-bar${isColored ? " colored" : ""}`, style: { backgroundColor: bg, minHeight: pNum("expandedHeight", 56) }, children: [isSel && _jsx(WL, { t: "sliverAppBar" }), _jsx("div", { className: "m3-app-bar-leading", children: _jsx(MatIcon, { n: "arrow_back", sz: 24, cl: isColored ? "#fff" : "#49454F" }) }), _jsx("span", { className: `m3-app-bar-title${pBool("centerTitle") ? " center" : ""}`, children: (p["title"]?.data) || "SliverAppBar" }), _jsx("span", { style: { fontSize: 10, color: isColored ? "rgba(255,255,255,.7)" : "#9CA3AF", background: isColored ? "rgba(0,0,0,.15)" : "#F3F4F6", padding: "2px 8px", borderRadius: 20, fontFamily: "var(--md-font)" }, children: "sliver" })] }));
        }
        // ── Buttons ───────────────────────────────────────────────
        case "elevatedButton": return (_jsxs("div", { onClick: clk, ...dnd, className: selClass, style: { display: "inline-flex" }, children: [isSel && _jsx(WL, { t: "elevatedButton" }), _jsx("div", { className: "m3-btn m3-btn-elevated", style: {
                        backgroundColor: p["style"]?.["backgroundColor"] || "#FFFFFF",
                        borderRadius: p["style"]?.["borderRadius"] || 20,
                    }, children: kids.length === 0
                        ? _jsx("span", { children: "Button" })
                        : renderChildren() })] }));
        case "filledButton": return (_jsxs("div", { onClick: clk, ...dnd, className: selClass, style: { display: "inline-flex" }, children: [isSel && _jsx(WL, { t: "filledButton" }), _jsx("div", { className: "m3-btn m3-btn-filled", style: {
                        backgroundColor: p["style"]?.["backgroundColor"] || "#FC6011",
                        borderRadius: p["style"]?.["borderRadius"] || 20,
                    }, children: kids.length === 0
                        ? _jsx("span", { children: "Filled Button" })
                        : renderChildren() })] }));
        case "outlinedButton": return (_jsxs("div", { onClick: clk, ...dnd, className: selClass, style: { display: "inline-flex" }, children: [isSel && _jsx(WL, { t: "outlinedButton" }), _jsx("div", { className: "m3-btn m3-btn-outlined", style: {
                        borderColor: p["style"]?.["foregroundColor"] || "#FC6011",
                        color: p["style"]?.["foregroundColor"] || "#FC6011",
                        borderRadius: p["style"]?.["borderRadius"] || 20,
                    }, children: kids.length === 0
                        ? _jsx("span", { children: "Outlined" })
                        : renderChildren() })] }));
        case "textButton": return (_jsxs("div", { onClick: clk, ...dnd, className: selClass, style: { display: "inline-flex" }, children: [isSel && _jsx(WL, { t: "textButton" }), _jsx("div", { className: "m3-btn m3-btn-text", style: { color: p["style"]?.["foregroundColor"] || "#FC6011" }, children: kids.length === 0
                        ? _jsx("span", { children: "Text Button" })
                        : renderChildren() })] }));
        case "floatingActionButton": {
            const isMini = pBool("mini");
            return (_jsxs("div", { onClick: clk, ...dnd, className: selClass, style: { display: "inline-flex" }, children: [isSel && _jsx(WL, { t: "FAB" }), _jsx("div", { className: `m3-fab primary${isMini ? " mini" : ""}`, style: { backgroundColor: pStr("backgroundColor", "#FC6011") }, children: _jsx(MatIcon, { n: p["child"]?.["icon"] || "add", sz: isMini ? 18 : 22, cl: pStr("foregroundColor", "#fff") }) })] }));
        }
        case "iconButton": return (_jsxs("div", { onClick: clk, ...dnd, className: selClass, style: { display: "inline-flex" }, children: [isSel && _jsx(WL, { t: "iconButton" }), _jsx("div", { className: "m3-icon-btn", children: _jsx(MatIcon, { n: p["icon"]?.["icon"] || "home", sz: pNum("iconSize", 22), cl: pStr("color", "#49454F") }) })] }));
        case "gestureDetector":
        case "inkWell": return (_jsxs("div", { onClick: clk, ...dnd, className: selClass, style: {
                border: isSel ? undefined : "1px dashed rgba(245,158,11,.4)",
                cursor: "pointer",
            }, children: [isSel && _jsx(WL, { t: node.type, c: "#f59e0b" }), _jsx(DropZone, {})] }));
        // ── Inputs ────────────────────────────────────────────────
        case "textField":
        case "textFormField": {
            const d = p["decoration"] || {};
            const borderType = d["border"] || "outline";
            return (_jsxs("div", { onClick: clk, ...dnd, className: `${selClass} m3-text-field`, children: [isSel && _jsx(WL, { t: node.type }), d["labelText"] && (_jsx("div", { className: "m3-text-field-label", children: d["labelText"] })), _jsx("div", { className: `m3-text-field-box${borderType === "underline" ? " filled" : ""}`, style: {
                            borderColor: d["enabledBorderColor"] || undefined,
                            backgroundColor: d["fillColor"] || undefined,
                            borderRadius: d["borderRadius"] ?? undefined,
                        }, children: _jsx("span", { className: "m3-text-hint", children: d["hintText"] || p["initialValue"] || "Enter text…" }) }), d["helperText"] && _jsx("div", { className: "m3-text-field-helper", children: d["helperText"] }), d["errorText"] && _jsx("div", { className: "m3-text-field-error", children: d["errorText"] })] }));
        }
        case "autoComplete": return (_jsxs("div", { onClick: clk, ...dnd, className: `${selClass} m3-text-field`, children: [isSel && _jsx(WL, { t: "autoComplete" }), _jsxs("div", { className: "m3-dropdown", children: [_jsx("span", { className: "m3-text-hint", children: pStr("initialValue", "Search…") }), _jsx("span", { className: "m3-dropdown-arrow", children: "\u25BE" })] })] }));
        case "dropdownMenu": return (_jsxs("div", { onClick: clk, ...dnd, className: selClass, style: { width: p["width"] ? `${p["width"]}px` : "100%" }, children: [isSel && _jsx(WL, { t: "dropdownMenu" }), _jsxs("div", { className: "m3-dropdown", children: [_jsx("span", { className: "m3-text-hint", children: pStr("hintText", "Select…") }), _jsx(MatIcon, { n: "keyboard_arrow_down", sz: 18, cl: "var(--md-on-surface-variant)" })] })] }));
        // ── Controls ──────────────────────────────────────────────
        case "chip": {
            const isSelected = pBool("selected");
            return (_jsxs("div", { onClick: clk, ...dnd, className: selClass, style: { display: "inline-flex" }, children: [isSel && _jsx(WL, { t: "chip", c: "#f59e0b" }), _jsxs("div", { className: `m3-chip${isSelected ? " selected" : " outlined"}`, children: [isSelected && _jsx("span", { className: "m3-chip-check", children: "\u2713" }), (p["label"]?.data) || "Chip"] })] }));
        }
        case "switch": {
            const on = pBool("value");
            return (_jsxs("div", { onClick: clk, ...dnd, className: `${selClass} m3-switch`, children: [isSel && _jsx(WL, { t: "switch", c: "#f59e0b" }), _jsx("div", { className: `m3-switch-track ${on ? "on" : "off"}`, style: { backgroundColor: on ? pStr("activeTrackColor") || "var(--md-primary)" : undefined }, children: _jsx("div", { className: `m3-switch-thumb ${on ? "on" : "off"}` }) })] }));
        }
        case "slider": {
            const min = pNum("min", 0);
            const max = pNum("max", 1);
            const val = pNum("value", 0.5);
            const pct = ((val - min) / (max - min)) * 100;
            return (_jsxs("div", { onClick: clk, ...dnd, className: `${selClass} m3-slider`, children: [isSel && _jsx(WL, { t: "slider", c: "#f59e0b" }), _jsx("span", { className: "m3-slider-label", children: min }), _jsxs("div", { className: "m3-slider-track", style: { backgroundColor: pStr("inactiveColor", "var(--md-primary-container)") }, children: [_jsx("div", { className: "m3-slider-active", style: { width: `${pct}%`, backgroundColor: pStr("activeColor", "var(--md-primary)") } }), _jsx("div", { className: "m3-slider-thumb", style: { left: `${pct}%`, backgroundColor: pStr("thumbColor", "var(--md-primary)") } })] }), _jsx("span", { className: "m3-slider-label", children: max })] }));
        }
        case "checkBox": {
            const checked = pBool("value");
            return (_jsxs("div", { onClick: clk, ...dnd, className: selClass, style: { display: "inline-flex" }, children: [isSel && _jsx(WL, { t: "checkBox", c: "#f59e0b" }), _jsx("div", { className: `m3-checkbox${checked ? " checked" : ""}`, style: {
                            backgroundColor: checked ? pStr("activeColor", "var(--md-primary)") : undefined,
                            borderColor: checked ? pStr("activeColor", "var(--md-primary)") : undefined
                        }, children: checked && _jsx("span", { className: "m3-checkbox-check", children: "\u2713" }) })] }));
        }
        case "radioGroup": return (_jsxs("div", { onClick: clk, ...dnd, className: `${selClass} m3-radio-group`, children: [isSel && _jsx(WL, { t: "radioGroup", c: "#f59e0b" }), ["Option 1", "Option 2", "Option 3"].map((o, i) => (_jsxs("div", { className: "m3-radio-row", children: [_jsx("div", { className: `m3-radio${i === 0 ? " selected" : ""}`, style: { borderColor: i === 0 ? pStr("activeColor", "var(--md-primary)") : undefined }, children: i === 0 && _jsx("div", { className: "m3-radio-dot", style: { backgroundColor: pStr("activeColor", "var(--md-primary)") } }) }), o] }, i)))] }));
        // ── Navigation ────────────────────────────────────────────
        case "bottomNavigationBar": {
            const items = p["items"] || [
                { icon: { icon: "home" }, label: "Home" },
                { icon: { icon: "search" }, label: "Search" },
                { icon: { icon: "person" }, label: "Profile" },
            ];
            const ci = pNum("currentIndex", 0);
            return (_jsxs("div", { onClick: clk, ...dnd, className: `${selClass} m3-bottom-nav`, style: { backgroundColor: pStr("backgroundColor", "#FFFFFF") }, children: [isSel && _jsx(WL, { t: "bottomNav" }), items.map((item, i) => (_jsxs("div", { className: "m3-bottom-nav-item", children: [i === ci && _jsx("div", { className: "m3-bottom-nav-indicator", style: { backgroundColor: `${pStr("selectedItemColor", "#FC6011")}22` } }), _jsx(MatIcon, { n: (item["icon"]?.["icon"]) || "home", sz: pNum("iconSize", 24), cl: i === ci ? pStr("selectedItemColor", "#FC6011") : pStr("unselectedItemColor", "#79747E") }), _jsx("span", { className: `m3-bottom-nav-label${i === ci ? " active" : ""}`, style: { color: i === ci ? pStr("selectedItemColor", "#FC6011") : pStr("unselectedItemColor", "#79747E") }, children: item["label"] || `Tab ${i + 1}` })] }, i)))] }));
        }
        case "tabBar": return (_jsxs("div", { onClick: clk, ...dnd, className: `${selClass} m3-tab-bar`, children: [isSel && _jsx(WL, { t: "tabBar" }), (p["tabs"] || [{ text: "Tab 1" }, { text: "Tab 2" }]).map((t, i) => (_jsxs("div", { className: `m3-tab-item${i === 0 ? " active" : ""}`, style: { color: i === 0 ? pStr("labelColor", "#FC6011") : pStr("unselectedLabelColor", "#79747E") }, children: [t.text || `Tab ${i + 1}`, i === 0 && _jsx("div", { className: "m3-tab-indicator", style: { backgroundColor: pStr("indicatorColor", "#FC6011"), height: pNum("indicatorWeight", 2) } })] }, i)))] }));
        // ── Lists & Grids ─────────────────────────────────────────
        case "listTile": return (_jsxs("div", { onClick: clk, ...dnd, className: `${selClass} m3-list-tile`, style: {
                padding: `${(p["contentPadding"]?.top) || 8}px ${(p["contentPadding"]?.right) || 16}px ${(p["contentPadding"]?.bottom) || 8}px ${(p["contentPadding"]?.left) || 16}px`,
                backgroundColor: pStr("tileColor", "transparent"),
                gap: pNum("horizontalTitleGap", 16),
            }, children: [isSel && _jsx(WL, { t: "listTile", c: "#f59e0b" }), _jsx("div", { className: "m3-list-tile-leading" }), _jsxs("div", { className: "m3-list-tile-content", children: [_jsx("div", { className: "m3-list-tile-title", style: { color: pStr("textColor", "var(--md-on-surface)") }, children: (p["title"]?.data) || "List Item" }), p["subtitle"]?.data && (_jsx("div", { className: "m3-list-tile-subtitle", children: p["subtitle"].data }))] }), _jsx("span", { className: "m3-list-tile-trailing", children: "\u203A" })] }));
        case "listView": return (_jsxs("div", { onClick: clk, ...dnd, className: selClass, style: {
                display: "flex",
                flexDirection: pStr("scrollDirection") === "horizontal" ? "row" : "column",
                gap: 1, overflow: "auto", flex: 1,
            }, children: [isSel && _jsx(WL, { t: "listView", c: "#f59e0b" }), _jsx(DropZone, {})] }));
        case "gridView": return (_jsxs("div", { onClick: clk, ...dnd, className: selClass, style: {
                display: "grid",
                gridTemplateColumns: `repeat(${pNum("crossAxisCount", 2)},1fr)`,
                gap: pNum("crossAxisSpacing", 8),
            }, children: [isSel && _jsx(WL, { t: "gridView", c: "#10b981" }), _jsx(DropZone, {})] }));
        case "pageView": return (_jsxs("div", { onClick: clk, ...dnd, className: selClass, style: {
                display: "flex", flexDirection: "row", overflow: "hidden", flex: 1,
                backgroundColor: "#FAFAFA",
            }, children: [isSel && _jsx(WL, { t: "pageView", c: "#f59e0b" }), _jsx(DropZone, {})] }));
        // ── Sliver widgets ────────────────────────────────────────
        case "sliverGrid": return (_jsxs("div", { onClick: clk, ...dnd, className: selClass, style: {
                display: "grid",
                gridTemplateColumns: `repeat(${pNum("crossAxisCount", 2)},1fr)`,
                gap: pNum("crossAxisSpacing", 8), padding: 4,
            }, children: [isSel && _jsx(WL, { t: "sliverGrid", c: "#f59e0b" }), _jsx(DropZone, {})] }));
        case "sliverFillRemaining": return (_jsxs("div", { onClick: clk, ...dnd, className: selClass, style: { flex: 1, display: "flex", flexDirection: "column", border: "1px dashed rgba(245,158,11,.4)" }, children: [isSel && _jsx(WL, { t: "sliverFillRemaining", c: "#f59e0b" }), _jsx(DropZone, {})] }));
        case "customScrollView": return (_jsxs("div", { onClick: clk, ...dnd, className: selClass, style: { flex: 1, overflow: "auto", display: "flex", flexDirection: "column" }, children: [isSel && _jsx(WL, { t: "customScrollView", c: "#10b981" }), _jsx(DropZone, {})] }));
        // ── Special / Data widgets ─────────────────────────────────
        case "dynamicView": return (_jsxs("div", { onClick: clk, ...dnd, className: selClass, style: {
                padding: 12, border: "1px solid rgba(99,102,241,.3)", borderRadius: 8,
                backgroundColor: "rgba(99,102,241,.03)", display: "flex", flexDirection: "column", gap: 6,
            }, children: [isSel && _jsx(WL, { t: "dynamicView", c: "#6366f1" }), _jsxs("div", { style: { display: "flex", alignItems: "center", gap: 6 }, children: [_jsx("span", { children: "\uD83C\uDF10" }), _jsx("span", { style: { fontSize: 11, color: "#6366f1", fontWeight: 600, fontFamily: "var(--md-font)" }, children: "DynamicView" })] }), _jsxs("div", { style: { fontSize: 10, color: "#818CF8", fontFamily: "monospace", backgroundColor: "#1E1B4B", padding: "4px 8px", borderRadius: 4 }, children: ["GET ", p["request"]?.url || "https://api.example.com"] }), pStr("targetPath") && _jsxs("div", { style: { fontSize: 10, color: "#6B7280" }, children: ["\u2192 ", pStr("targetPath")] })] }));
        case "networkWidget": return (_jsxs("div", { onClick: clk, ...dnd, className: selClass, style: {
                padding: 12, border: "1px solid rgba(245,158,11,.35)", borderRadius: 8,
                backgroundColor: "#FFFBEB", display: "flex", flexDirection: "column", gap: 4,
            }, children: [isSel && _jsx(WL, { t: "networkWidget", c: "#f59e0b" }), _jsxs("div", { style: { display: "flex", alignItems: "center", gap: 6 }, children: [_jsx("span", { children: "\uD83D\uDCE1" }), _jsx("span", { style: { fontSize: 11, color: "#d97706", fontWeight: 600, fontFamily: "var(--md-font)" }, children: "NetworkWidget" })] }), _jsxs("div", { style: { fontSize: 10, color: "#9CA3AF", fontFamily: "monospace" }, children: ["GET ", p["request"]?.url || "https://api…"] })] }));
        case "webView": return (_jsxs("div", { onClick: clk, ...dnd, className: selClass, style: {
                width: "100%", height: 200, border: "1px solid var(--md-outline-variant)",
                borderRadius: 8, overflow: "hidden", backgroundColor: pStr("backgroundColor", "#fff"),
            }, children: [isSel && _jsx(WL, { t: "webView", c: "#f59e0b" }), _jsxs("div", { style: { padding: "8px 12px", backgroundColor: "#F3F4F6", borderBottom: "1px solid var(--md-outline-variant)", display: "flex", alignItems: "center", gap: 8 }, children: [_jsx("div", { style: { display: "flex", gap: 4 }, children: ["#EF4444", "#F59E0B", "#10B981"].map(c => (_jsx("div", { style: { width: 10, height: 10, borderRadius: "50%", backgroundColor: c } }, c))) }), _jsx("div", { style: { flex: 1, backgroundColor: "#fff", borderRadius: 4, padding: "3px 8px", fontSize: 11, color: "#6B7280", border: "1px solid var(--md-outline-variant)", fontFamily: "var(--md-font)" }, children: pStr("url", "https://example.com") })] }), _jsx("div", { style: { display: "flex", alignItems: "center", justifyContent: "center", height: 150, color: "#9CA3AF", fontSize: 12, fontFamily: "var(--md-font)" }, children: "\uD83C\uDF10 WebView" })] }));
        // ── Table ─────────────────────────────────────────────────
        case "table": return (_jsxs("div", { onClick: clk, ...dnd, className: selClass, style: { width: "100%" }, children: [isSel && _jsx(WL, { t: "table", c: "#10b981" }), _jsx(DropZone, {})] }));
        case "tableRow": return (_jsxs("div", { onClick: clk, ...dnd, className: selClass, style: {
                display: "flex", backgroundColor: pStr("color", "transparent"),
                borderBottom: "1px solid var(--md-outline-variant)",
            }, children: [isSel && _jsx(WL, { t: "tableRow", c: "#10b981" }), kids.length === 0
                    ? _jsx("div", { style: { padding: 8, fontSize: 11, color: "var(--md-on-surface-variant)", fontFamily: "var(--md-font)" }, children: "\u2192 Drop TableCell here" })
                    : renderChildren()] }));
        case "tableCell": return (_jsxs("div", { onClick: clk, ...dnd, className: selClass, style: {
                flex: 1, padding: 8, borderRight: "1px solid var(--md-outline-variant)", display: "flex",
                alignItems: { top: "flex-start", middle: "center", bottom: "flex-end", fill: "stretch" }[pStr("verticalAlignment")] || "center",
            }, children: [isSel && _jsx(WL, { t: "tableCell", c: "#10b981" }), _jsx(DropZone, {})] }));
        // ── Default fallback ──────────────────────────────────────
        default: return (_jsxs("div", { onClick: clk, ...dnd, className: `${selClass} m3-widget-fallback`, children: [isSel && _jsx(WL, { t: node.type }), _jsx("span", { style: { opacity: .6 }, children: node.type }), def?.kids && _jsx("div", { style: { marginTop: 4, width: "100%" }, children: _jsx(DropZone, {}) })] }));
    }
};
