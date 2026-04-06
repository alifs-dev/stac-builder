import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useBuilder } from "./components/useBuilder";
import { CanvasNode } from "./components/CanvasNode";
import { Palette } from "./components/Palette";
import { WidgetTree } from "./components/WidgetTree";
import { PropEditor, ScreenSettings } from "./components/PropEditor";
import { ImportModal } from "./components/ImportModal";
import { compileNode, compileAllScreens } from "./core/compiler";
import { getDraggedWidgetType, } from "./dnd/engine";
// ─── Input style ─────────────────────────────────────────────
const IS = {
    width: "100%", padding: "5px 8px", borderRadius: 5,
    border: "1px solid #2D2D3F", backgroundColor: "#0A0A12",
    color: "#E5E7EB", fontSize: 11, fontFamily: "monospace", outline: "none",
};
// ─── App ─────────────────────────────────────────────────────
const App = () => {
    const [state, actions] = useBuilder();
    const { screens, activeIndex, activeScreen, selId, selNode, dropTargetId, isPalDragging, leftTab, rightTab, catOpen, widgetSearch, zoom, showJson, showExport, showImport, importMsg, copied, } = state;
    const { addScreen, deleteScreen, setActiveIndex, updateScreenName, updateScreenRoute, importScreens, addWidget, deleteWidget, setPropValue, onDropTarget, onDropPalette, onDragEnd, setIsPalDragging, setSelId, setLeftTab, setRightTab, toggleCat, setWidgetSearch, setZoom, setShowJson, setShowExport, setShowImport, copy, } = actions;
    const compiledScreen = compileNode(activeScreen.root);
    const allScreensJson = compileAllScreens(screens.map(s => ({ route: s.route, root: s.root })));
    return (_jsxs("div", { onDragEnd: onDragEnd, style: {
            display: "flex", flexDirection: "column", height: "100vh",
            fontFamily: "'DM Sans', sans-serif",
            backgroundColor: "#0A0A0F", color: "#E5E7EB", overflow: "hidden",
        }, children: [_jsxs("div", { style: {
                    height: 48, backgroundColor: "#06060A",
                    borderBottom: "1px solid #1A1A28",
                    display: "flex", alignItems: "center",
                    padding: "0 14px", gap: 10, flexShrink: 0,
                }, children: [_jsxs("div", { style: { display: "flex", alignItems: "center", gap: 8, marginRight: 12 }, children: [_jsx("div", { style: {
                                    width: 28, height: 28,
                                    background: "linear-gradient(135deg,#6366f1,#a855f7)",
                                    borderRadius: 7, display: "flex", alignItems: "center",
                                    justifyContent: "center", fontSize: 14,
                                }, children: "\u26A1" }), _jsx("span", { style: { fontSize: 13, fontWeight: 700, color: "#fff" }, children: "StacBuilder" }), _jsx("span", { style: { fontSize: 9, background: "#1E1B4B", color: "#818CF8", padding: "2px 6px", borderRadius: 8 }, children: "v4 TS" })] }), _jsxs("div", { style: { display: "flex", gap: 3, flex: 1, overflowX: "auto", alignItems: "center" }, children: [screens.map((s, i) => (_jsxs("div", { onClick: () => setActiveIndex(i), style: {
                                    display: "flex", alignItems: "center", gap: 5,
                                    padding: "5px 10px", borderRadius: 5, cursor: "pointer",
                                    backgroundColor: i === activeIndex ? "#1E1B4B" : "transparent",
                                    border: i === activeIndex ? "1px solid #4338CA" : "1px solid transparent",
                                    fontSize: 11,
                                    color: i === activeIndex ? "#818CF8" : "#6B7280",
                                    whiteSpace: "nowrap",
                                }, children: [_jsx("span", { children: "\uD83D\uDCF1" }), _jsx("span", { children: s.name }), _jsx("span", { style: { fontFamily: "monospace", fontSize: 9, color: i === activeIndex ? "#6366f1" : "#374151" }, children: s.route }), screens.length > 1 && (_jsx("span", { onClick: e => { e.stopPropagation(); deleteScreen(i); }, style: { fontSize: 9, color: "#4B5563", marginLeft: 1 }, children: "\u2715" }))] }, s.id))), _jsx("button", { onClick: addScreen, style: { padding: "4px 8px", borderRadius: 5, border: "1px dashed #374151", background: "transparent", color: "#6B7280", cursor: "pointer", fontSize: 11, flexShrink: 0 }, children: "+ Screen" })] }), _jsxs("div", { style: { display: "flex", gap: 6, alignItems: "center", flexShrink: 0 }, children: [importMsg && (_jsx("span", { style: { fontSize: 10, color: "#86EFAC", background: "#14532D", padding: "3px 10px", borderRadius: 10, animation: "fadeUp .3s" }, children: importMsg })), _jsxs("div", { style: { display: "flex", alignItems: "center", gap: 3, background: "#111118", borderRadius: 5, padding: "0 6px", border: "1px solid #2D2D3F" }, children: [_jsx("button", { onClick: () => setZoom(z => Math.max(.4, z - .1)), style: { background: "none", border: "none", color: "#9CA3AF", cursor: "pointer", fontSize: 14, padding: "3px" }, children: "\u2212" }), _jsxs("span", { style: { fontSize: 10, color: "#6B7280", minWidth: 30, textAlign: "center", fontFamily: "monospace" }, children: [Math.round(zoom * 100), "%"] }), _jsx("button", { onClick: () => setZoom(z => Math.min(1.5, z + .1)), style: { background: "none", border: "none", color: "#9CA3AF", cursor: "pointer", fontSize: 14, padding: "3px" }, children: "+" })] }), _jsx("button", { onClick: () => setShowImport(true), style: { padding: "5px 12px", borderRadius: 5, border: "1px solid #166534", background: "#14532D", color: "#86EFAC", cursor: "pointer", fontSize: 11, fontWeight: 600 }, children: "\u2B06 Import" }), _jsx("button", { onClick: () => setShowJson(!showJson), style: {
                                    padding: "5px 10px", borderRadius: 5,
                                    border: `1px solid ${showJson ? "#4338CA" : "#374151"}`,
                                    background: showJson ? "#1E1B4B" : "transparent",
                                    color: showJson ? "#818CF8" : "#9CA3AF",
                                    cursor: "pointer", fontSize: 11, fontFamily: "monospace",
                                }, children: `{ }` }), _jsx("button", { onClick: () => setShowExport(true), style: { padding: "5px 12px", borderRadius: 5, border: "none", background: "linear-gradient(135deg,#6366f1,#a855f7)", color: "#fff", cursor: "pointer", fontSize: 11, fontWeight: 700 }, children: "\u2193 Export" })] })] }), _jsxs("div", { style: { display: "flex", flex: 1, overflow: "hidden" }, children: [_jsxs("div", { style: { width: 210, backgroundColor: "#08080D", borderRight: "1px solid #1A1A28", display: "flex", flexDirection: "column", flexShrink: 0 }, children: [_jsx("div", { style: { display: "flex", borderBottom: "1px solid #1A1A28", flexShrink: 0 }, children: ["widgets", "tree"].map(id => (_jsx("button", { onClick: () => setLeftTab(id), style: {
                                        flex: 1, padding: "7px 0", border: "none", background: "transparent",
                                        color: leftTab === id ? "#818CF8" : "#6B7280",
                                        fontSize: 11, cursor: "pointer",
                                        fontWeight: leftTab === id ? 600 : 400,
                                        borderBottom: leftTab === id ? "2px solid #6366f1" : "2px solid transparent",
                                    }, children: id === "widgets" ? "🧩 Widgets" : "🌳 Tree" }, id))) }), leftTab === "widgets" && (_jsx(Palette, { selNodeType: selNode?.type ?? null, catOpen: catOpen, widgetSearch: widgetSearch, isPalDragging: isPalDragging, onAdd: type => addWidget(type), onToggleCat: toggleCat, onSearch: setWidgetSearch, onPalDrag: setIsPalDragging })), leftTab === "tree" && (_jsx(WidgetTree, { root: activeScreen.root, selId: selId, dropId: dropTargetId, onSel: setSelId, onDel: deleteWidget, onDropTree: onDropTarget, onDragEnd: onDragEnd }))] }), _jsx("div", { style: {
                            flex: 1, display: "flex", alignItems: "flex-start",
                            justifyContent: "center", background: "#0F0F15",
                            overflow: "auto", padding: "32px 24px",
                            boxShadow: isPalDragging ? "inset 0 0 0 2px #a855f744" : undefined,
                            transition: "box-shadow .2s",
                        }, onClick: e => { if (e.target === e.currentTarget)
                            setSelId(null); }, onDragEnter: () => { if (getDraggedWidgetType())
                            setIsPalDragging(true); }, onDragLeave: e => {
                            if (!e.currentTarget.contains(e.relatedTarget)) {
                                setIsPalDragging(false);
                            }
                        }, onDragOver: e => {
                            if (getDraggedWidgetType()) {
                                e.preventDefault();
                                e.dataTransfer.dropEffect = "copy";
                                setIsPalDragging(true);
                            }
                        }, onDrop: e => {
                            e.preventDefault();
                            setIsPalDragging(false);
                            const wt = getDraggedWidgetType();
                            if (wt)
                                onDropPalette(activeScreen.root.id, wt);
                        }, children: _jsxs("div", { style: { transform: `scale(${zoom})`, transformOrigin: "center top", flexShrink: 0 }, children: [_jsxs("div", { className: "m3-phone-frame", children: [_jsxs("div", { className: "m3-status-bar dark", children: [_jsx("span", { className: "m3-status-bar-time", children: "9:41" }), _jsx("div", { className: "m3-status-bar-notch" }), _jsxs("div", { className: "m3-status-icons", children: [_jsx("span", { children: "\u25B2" }), _jsx("span", { children: "WiFi" }), _jsx("span", { children: "\u25CF" })] })] }), _jsx("div", { style: { height: 716, overflow: "hidden", display: "flex", flexDirection: "column", position: "relative", backgroundColor: "#fff" }, children: _jsx(CanvasNode, { node: activeScreen.root, selId: selId, dropTargetId: dropTargetId, paletteDrag: isPalDragging, onSel: setSelId, onDropTarget: onDropTarget, onDropPalette: onDropPalette, onDragEndNode: onDragEnd }) })] }), _jsx("div", { style: { textAlign: "center", marginTop: 14 }, children: _jsxs("span", { style: { fontSize: 11, color: "#4B5563", background: "#111118", padding: "3px 12px", borderRadius: 20, border: "1px solid #2D2D3F", fontFamily: "monospace" }, children: [activeScreen.name, " \u00B7 ", _jsx("span", { style: { color: "#6366f1" }, children: activeScreen.route }), dropTargetId && _jsx("span", { style: { color: "#10b981", marginLeft: 8 }, children: "\u2B07 drop ready" }), isPalDragging && _jsx("span", { style: { color: "#a855f7", marginLeft: 8 }, children: "\uD83D\uDDB1 drag active" })] }) })] }) }), _jsx("div", { style: { width: 268, backgroundColor: "#08080D", borderLeft: "1px solid #1A1A28", display: "flex", flexDirection: "column", flexShrink: 0 }, children: selNode ? (_jsx(PropEditor, { node: selNode, rootId: activeScreen.root.id, rightTab: rightTab, copied: copied, onPropChange: setPropValue, onDelete: deleteWidget, onTabChange: setRightTab, onCopy: copy })) : (_jsx(ScreenSettings, { name: activeScreen.name, route: activeScreen.route, onName: updateScreenName, onRoute: updateScreenRoute })) })] }), showJson && (_jsxs("div", { style: {
                    position: "fixed", bottom: 0, left: 210, right: 268, height: 260,
                    backgroundColor: "#06060A", borderTop: "1px solid #1A1A28",
                    display: "flex", flexDirection: "column", zIndex: 50,
                    animation: "fadeUp .2s ease",
                }, children: [_jsxs("div", { style: { display: "flex", alignItems: "center", padding: "7px 12px", borderBottom: "1px solid #1A1A28", gap: 8 }, children: [_jsxs("span", { style: { fontSize: 11, color: "#818CF8", fontFamily: "monospace", fontWeight: 600 }, children: ["\uD83D\uDCC4 ", activeScreen.name, ".json"] }), _jsx("div", { style: { flex: 1 } }), _jsx("button", { onClick: () => copy(compiledScreen), style: {
                                    padding: "3px 8px", borderRadius: 4, border: "1px solid #2D2D3F",
                                    background: copied ? "#14532D" : "#111118",
                                    color: copied ? "#86EFAC" : "#9CA3AF",
                                    cursor: "pointer", fontSize: 10, fontFamily: "monospace",
                                }, children: copied ? "✓ Copied" : "⎘ Copy" }), _jsx("button", { onClick: () => setShowJson(false), style: { padding: "3px 7px", border: "none", background: "transparent", color: "#6B7280", cursor: "pointer", fontSize: 13 }, children: "\u2715" })] }), _jsx("pre", { style: {
                            flex: 1, overflow: "auto", padding: 12, fontSize: 10, color: "#A5B4FC",
                            fontFamily: "monospace", lineHeight: 1.6, margin: 0,
                        }, children: JSON.stringify(compiledScreen, null, 2) })] })), showExport && (_jsx("div", { style: { position: "fixed", inset: 0, background: "rgba(0,0,0,.85)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100 }, children: _jsxs("div", { style: { width: 680, maxHeight: "85vh", background: "#0D0D18", border: "1px solid #2D2D3F", borderRadius: 12, display: "flex", flexDirection: "column" }, children: [_jsxs("div", { style: { display: "flex", alignItems: "center", padding: "13px 16px", borderBottom: "1px solid #1A1A28", gap: 8 }, children: [_jsx("span", { style: { fontSize: 15, fontWeight: 700, color: "#E5E7EB" }, children: "\u26A1 Export Stac JSON" }), _jsxs("span", { style: { fontSize: 10, color: "#4B5563" }, children: [screens.length, " screen", screens.length > 1 ? "s" : ""] }), _jsx("div", { style: { flex: 1 } }), _jsx("button", { onClick: () => copy(allScreensJson), style: { padding: "5px 12px", borderRadius: 5, border: "none", background: "linear-gradient(135deg,#6366f1,#a855f7)", color: "#fff", cursor: "pointer", fontSize: 11, fontWeight: 700, marginRight: 8 }, children: copied ? "✓ Copied" : "⎘ Copy All" }), _jsx("button", { onClick: () => setShowExport(false), style: { padding: "5px 9px", borderRadius: 5, border: "1px solid #374151", background: "transparent", color: "#9CA3AF", cursor: "pointer", fontSize: 11 }, children: "\u2715" })] }), _jsx("div", { style: { display: "flex", borderBottom: "1px solid #1A1A28", padding: "0 12px" }, children: screens.map((s, i) => (_jsx("button", { onClick: () => setActiveIndex(i), style: {
                                    padding: "7px 12px", border: "none", background: "transparent",
                                    color: i === activeIndex ? "#818CF8" : "#6B7280",
                                    fontSize: 10, cursor: "pointer",
                                    borderBottom: i === activeIndex ? "2px solid #6366f1" : "2px solid transparent",
                                    fontFamily: "monospace",
                                }, children: s.name }, s.id))) }), _jsx("pre", { style: { flex: 1, overflow: "auto", padding: 14, fontSize: 10, color: "#A5B4FC", fontFamily: "monospace", lineHeight: 1.7, margin: 0 }, children: JSON.stringify(compiledScreen, null, 2) })] }) })), showImport && (_jsx(ImportModal, { onImport: (screens, replace) => importScreens(screens, replace), onClose: () => setShowImport(false) }))] }));
};
export default App;
