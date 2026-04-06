import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { CATEGORIES, searchWidgets, getByCategory } from "../registry/widgets";
import { startPaletteDrag } from "../dnd/engine";
const WidgetBtn = ({ def, onAdd, onPalDrag }) => {
    const cc = CATEGORIES[def.cat]?.c ?? "#6B7280";
    const onDragStart = (e) => {
        startPaletteDrag(e, def.type, def.icon, def.label);
        onPalDrag(true);
    };
    const onDragEnd = () => { onPalDrag(false); };
    return (_jsxs("button", { className: "wbtn", draggable: true, onDragStart: onDragStart, onDragEnd: onDragEnd, onClick: () => onAdd(def.type), title: `${def.label} · drag to canvas`, style: {
            display: "flex", alignItems: "center", gap: 6, width: "100%",
            padding: "4px 6px", border: "none", background: "transparent",
            color: "#9CA3AF", cursor: "grab", borderRadius: 3,
            textAlign: "left", fontFamily: "inherit", transition: "background .1s",
        }, children: [_jsx("span", { style: { fontSize: 12, width: 16, textAlign: "center", flexShrink: 0, color: cc }, children: def.icon }), _jsx("span", { style: { fontSize: 11, flex: 1, color: "#C4C9D4" }, children: def.label }), _jsx("span", { style: { fontSize: 8, color: "#374151", fontFamily: "monospace" }, children: def.type })] }));
};
// Input style shared
const IS = {
    width: "100%", padding: "5px 8px 5px 24px",
    borderRadius: 5, border: "1px solid #2D2D3F",
    backgroundColor: "#111118", color: "#E5E7EB",
    fontSize: 11, fontFamily: "monospace", outline: "none",
};
// ─── Palette ─────────────────────────────────────────────────
export const Palette = ({ selNodeType, catOpen, widgetSearch, isPalDragging, onAdd, onToggleCat, onSearch, onPalDrag, }) => {
    const filtered = widgetSearch
        ? searchWidgets(widgetSearch)
        : null;
    const cats = Object.entries(CATEGORIES);
    return (_jsxs("div", { style: { flex: 1, overflow: "auto", padding: 6 }, children: [_jsxs("div", { style: { position: "relative", marginBottom: 6 }, children: [_jsx("input", { value: widgetSearch, onChange: e => onSearch(e.target.value), placeholder: "Search or drag to canvas\u2026", style: IS }), _jsx("span", { style: {
                            position: "absolute", left: 7, top: "50%",
                            transform: "translateY(-50%)", fontSize: 11,
                            color: "#4B5563", pointerEvents: "none",
                        }, children: "\uD83D\uDD0D" })] }), selNodeType && !isPalDragging && (_jsxs("div", { style: {
                    fontSize: 9, color: "#818CF8", background: "#1E1B4B",
                    borderRadius: 4, padding: "3px 6px", marginBottom: 6,
                    borderLeft: "2px solid #6366f1",
                }, children: ["Click or drag to add to: ", _jsx("b", { children: selNodeType })] })), isPalDragging && (_jsx("div", { style: {
                    fontSize: 9, color: "#a855f7", background: "#2E1065",
                    borderRadius: 4, padding: "3px 6px", marginBottom: 6,
                    borderLeft: "2px solid #a855f7",
                }, children: "\uD83D\uDDB1 Drag to a container on the canvas" })), filtered ? (filtered.length === 0
                ? _jsx("div", { style: { fontSize: 11, color: "#4B5563", textAlign: "center", padding: 12 }, children: "No widgets found" })
                : filtered.map(w => (_jsx(WidgetBtn, { def: w, onAdd: onAdd, onPalDrag: onPalDrag }, w.type)))) : (cats.map(([catId, cat]) => {
                const ws = getByCategory(catId);
                return (_jsxs("div", { style: { marginBottom: 2 }, children: [_jsxs("div", { onClick: () => onToggleCat(catId), style: {
                                display: "flex", alignItems: "center", padding: "4px",
                                cursor: "pointer", borderRadius: 3, gap: 4, userSelect: "none",
                            }, children: [_jsx("span", { style: { fontSize: 9, color: "#4B5563" }, children: catOpen[catId] ? "▾" : "▸" }), _jsxs("span", { style: { fontSize: 9, fontWeight: 700, color: cat.c, textTransform: "uppercase", letterSpacing: .8 }, children: [cat.i, " ", cat.l] }), _jsx("span", { style: { fontSize: 9, color: "#4B5563", marginLeft: "auto" }, children: ws.length })] }), catOpen[catId] && ws.map(w => (_jsx(WidgetBtn, { def: w, onAdd: onAdd, onPalDrag: onPalDrag }, w.type)))] }, catId));
            }))] }));
};
