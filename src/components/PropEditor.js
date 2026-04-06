import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
// ============================================================
// STAC BUILDER — PropEditor Component
// Right-panel property editor for the selected widget
// ============================================================
import React from "react";
import { getDef, CATEGORIES } from "../registry/widgets";
import { getNestedValue } from "../core/tree";
import { compileNode } from "../core/compiler";
// ─── Input style ─────────────────────────────────────────────
const IS = {
    width: "100%", padding: "5px 8px", borderRadius: 5,
    border: "1px solid #2D2D3F", backgroundColor: "#0A0A12",
    color: "#E5E7EB", fontSize: 11, fontFamily: "monospace", outline: "none",
};
const PF = ({ field, value, onChange }) => {
    if (field.type === "group") {
        return (_jsxs("details", { style: { marginBottom: 8 }, children: [_jsxs("summary", { style: {
                        fontSize: 9, fontWeight: 700, color: "#6B7280",
                        textTransform: "uppercase", letterSpacing: .8,
                        cursor: "pointer", padding: "4px 0",
                        borderBottom: "1px solid #1F1F2E", marginBottom: 4,
                        listStyle: "none", display: "flex", alignItems: "center", gap: 4,
                        userSelect: "none",
                    }, children: [_jsx("span", { style: { fontSize: 8 }, children: "\u25B8" }), field.l] }), _jsx("div", { style: { paddingLeft: 8, paddingTop: 4 }, children: field.f.map((sf, i) => (_jsx(PF, { field: sf, value: "k" in sf ? value : undefined, onChange: onChange }, "k" in sf ? sf.k + i : field.l + i))) })] }));
    }
    const L = (_jsx("label", { style: {
            display: "block", fontSize: 10, color: "#6B7280",
            marginBottom: 2, textTransform: "uppercase", letterSpacing: .5,
        }, children: field.l }));
    const val = value ?? "";
    return (_jsxs("div", { style: { marginBottom: 8 }, children: [L, field.type === "text" && (_jsx("input", { style: IS, value: val, onChange: e => onChange(field.k, e.target.value === "" ? null : e.target.value), placeholder: field.p || "" })), field.type === "num" && (_jsx("input", { style: IS, type: "number", value: val === "" ? "" : val, onChange: e => onChange(field.k, e.target.value === "" ? null : parseFloat(e.target.value)), placeholder: field.p || "" })), field.type === "color" && (_jsxs("div", { style: { display: "flex", gap: 6, alignItems: "center" }, children: [_jsx("input", { type: "color", value: val || "#000000", onChange: e => onChange(field.k, e.target.value), style: {
                            width: 28, height: 24, borderRadius: 4, border: "1px solid #2D2D3F",
                            cursor: "pointer", padding: 2, backgroundColor: "#0A0A12", flexShrink: 0,
                        } }), _jsx("input", { style: { ...IS, flex: 1 }, value: val || "", onChange: e => onChange(field.k, e.target.value === "" ? null : e.target.value), placeholder: "#RRGGBB or #AARRGGBB" })] })), field.type === "sel" && (_jsxs("select", { style: { ...IS, cursor: "pointer" }, value: val || "", onChange: e => onChange(field.k, e.target.value === "" ? null : e.target.value), children: [_jsx("option", { value: "", children: "\u2014 none \u2014" }), field.o.map(o => _jsx("option", { value: o, children: o }, o))] })), field.type === "bool" && (_jsxs("div", { style: { display: "flex", alignItems: "center", gap: 8 }, children: [_jsx("div", { onClick: () => onChange(field.k, !val), style: {
                            width: 36, height: 20, borderRadius: 10,
                            backgroundColor: val ? "#6366f1" : "#2D2D3F",
                            cursor: "pointer", position: "relative", transition: "background .2s",
                        }, children: _jsx("div", { style: {
                                position: "absolute", top: 2,
                                left: val ? 18 : 2,
                                width: 16, height: 16, borderRadius: "50%",
                                backgroundColor: "#fff", transition: "left .2s",
                            } }) }), _jsx("span", { style: { fontSize: 12, color: "#9CA3AF" }, children: String(!!val) })] }))] }));
};
const RawEditor = ({ props, onChange }) => {
    const [text, setText] = React.useState(() => JSON.stringify(props, null, 2));
    const [err, setErr] = React.useState(null);
    React.useEffect(() => {
        setText(JSON.stringify(props, null, 2));
    }, []); // Only sync on mount
    return (_jsxs("div", { children: [_jsx("div", { style: { fontSize: 10, color: "#6B7280", marginBottom: 6, textTransform: "uppercase", letterSpacing: .5 }, children: "Raw Properties JSON" }), _jsx("textarea", { value: text, onChange: e => {
                    setText(e.target.value);
                    try {
                        const parsed = JSON.parse(e.target.value);
                        onChange(parsed);
                        setErr(null);
                    }
                    catch {
                        setErr("Invalid JSON");
                    }
                }, style: {
                    width: "100%", height: 180, padding: 8, borderRadius: 5,
                    border: `1px solid ${err ? "#7F1D1D" : "#2D2D3F"}`,
                    backgroundColor: "#0A0A12",
                    color: err ? "#FCA5A5" : "#A5B4FC",
                    fontSize: 11, fontFamily: "monospace", lineHeight: 1.6,
                    resize: "vertical", outline: "none",
                } }), err && _jsxs("div", { style: { fontSize: 10, color: "#F87171", marginTop: 4 }, children: ["\u26A0 ", err] })] }));
};
export const PropEditor = ({ node, rootId, rightTab, copied, onPropChange, onDelete, onTabChange, onCopy, }) => {
    const def = getDef(node.type);
    const cat = def ? CATEGORIES[def.cat] : null;
    // Recursively render schema with node props
    const renderSchema = (schema) => schema.map((f, i) => {
        if (f.type === "group") {
            return (_jsxs("details", { style: { marginBottom: 8 }, children: [_jsxs("summary", { style: {
                            fontSize: 9, fontWeight: 700, color: "#6B7280",
                            textTransform: "uppercase", letterSpacing: .8,
                            cursor: "pointer", padding: "4px 0",
                            borderBottom: "1px solid #1F1F2E", marginBottom: 4,
                            listStyle: "none", display: "flex", alignItems: "center",
                            gap: 4, userSelect: "none",
                        }, children: [_jsx("span", { style: { fontSize: 8 }, children: "\u25B8" }), f.l] }), _jsx("div", { style: { paddingLeft: 8, paddingTop: 4 }, children: f.f.map((sf, j) => sf.type === "group"
                            ? renderSchema([sf])
                            : (_jsx(PF, { field: sf, value: getNestedValue(node.props, sf.k), onChange: onPropChange }, sf.k + j))) })] }, f.l + i));
        }
        return (_jsx(PF, { field: f, value: getNestedValue(node.props, f.k), onChange: onPropChange }, f.k + i));
    });
    return (_jsxs(_Fragment, { children: [_jsxs("div", { style: { borderBottom: "1px solid #1A1A28", flexShrink: 0, padding: "8px 10px 0" }, children: [_jsxs("div", { style: { display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }, children: [_jsx("div", { style: {
                                    width: 6, height: 6, borderRadius: "50%",
                                    backgroundColor: cat?.c ?? "#6B7280", flexShrink: 0,
                                } }), _jsx("span", { style: { fontSize: 13, fontWeight: 700, color: "#E5E7EB", flex: 1 }, children: node.type }), _jsx("span", { style: { fontSize: 9, color: "#374151", fontFamily: "monospace" }, children: node.id })] }), _jsx("div", { style: { display: "flex", marginBottom: -1 }, children: ["props", "json"].map(t => (_jsx("button", { onClick: () => onTabChange(t), style: {
                                flex: 1, padding: "5px", border: "none", background: "transparent",
                                color: rightTab === t ? "#818CF8" : "#6B7280",
                                fontSize: 11, cursor: "pointer",
                                fontWeight: rightTab === t ? 600 : 400,
                                borderBottom: rightTab === t ? "2px solid #6366f1" : "2px solid transparent",
                            }, children: t === "props" ? "⚙ Props" : "{ } JSON" }, t))) })] }), _jsxs("div", { style: { flex: 1, overflow: "auto", padding: 10 }, children: [rightTab === "props" && (_jsxs("div", { children: [def?.schema && def.schema.length > 0
                                ? renderSchema(def.schema)
                                : (_jsx(RawEditor, { props: node.props, onChange: newProps => {
                                        // Replace whole props via each key
                                        Object.entries(newProps).forEach(([k, v]) => onPropChange(k, v));
                                    } })), node.id !== rootId && (_jsxs("button", { onClick: () => onDelete(node.id), style: {
                                    marginTop: 12, width: "100%", padding: "7px", borderRadius: 5,
                                    border: "1px solid #7F1D1D", background: "#450A0A",
                                    color: "#FCA5A5", cursor: "pointer", fontSize: 11,
                                }, children: ["\uD83D\uDDD1 Delete ", node.type] }))] })), rightTab === "json" && (_jsxs("div", { children: [_jsx("div", { style: { display: "flex", justifyContent: "flex-end", marginBottom: 6 }, children: _jsx("button", { onClick: () => onCopy(compileNode(node)), style: {
                                        padding: "3px 8px", borderRadius: 4,
                                        border: "1px solid #2D2D3F",
                                        background: copied ? "#14532D" : "#111118",
                                        color: copied ? "#86EFAC" : "#9CA3AF",
                                        cursor: "pointer", fontSize: 10, fontFamily: "monospace",
                                    }, children: copied ? "✓ Copied" : "⎘ Copy" }) }), _jsx("pre", { style: {
                                    fontSize: 10, color: "#A5B4FC", background: "#06060A",
                                    padding: 10, borderRadius: 6, overflow: "auto",
                                    border: "1px solid #1A1A28", fontFamily: "monospace",
                                    lineHeight: 1.6, margin: 0,
                                }, children: JSON.stringify(compileNode(node), null, 2) })] }))] })] }));
};
const IS2 = {
    width: "100%", padding: "5px 8px", borderRadius: 5,
    border: "1px solid #2D2D3F", backgroundColor: "#0A0A12",
    color: "#E5E7EB", fontSize: 11, fontFamily: "monospace", outline: "none",
};
export const ScreenSettings = ({ name, route, onName, onRoute, }) => (_jsxs("div", { style: { padding: 10 }, children: [_jsx("div", { style: { borderBottom: "1px solid #1A1A28", padding: "8px 0 12px" }, children: _jsx("div", { style: { fontSize: 12, fontWeight: 600, color: "#4B5563" }, children: "Screen Settings" }) }), _jsxs("div", { style: { paddingTop: 10 }, children: [_jsxs("div", { style: { marginBottom: 8 }, children: [_jsx("label", { style: { display: "block", fontSize: 10, color: "#6B7280", marginBottom: 2, textTransform: "uppercase", letterSpacing: .5 }, children: "Screen Name" }), _jsx("input", { style: IS2, value: name, onChange: e => onName(e.target.value) })] }), _jsxs("div", { style: { marginBottom: 8 }, children: [_jsx("label", { style: { display: "block", fontSize: 10, color: "#6B7280", marginBottom: 2, textTransform: "uppercase", letterSpacing: .5 }, children: "Route" }), _jsx("input", { style: IS2, value: route, onChange: e => onRoute(e.target.value) })] }), _jsxs("div", { style: { marginTop: 16, padding: "8px", background: "#0A0A12", borderRadius: 6, border: "1px solid #1A1A28" }, children: [_jsx("div", { style: { fontSize: 9, color: "#6B7280", marginBottom: 6, textTransform: "uppercase", letterSpacing: .8 }, children: "\uD83D\uDDB1 Drag & Drop Guide" }), _jsxs("div", { style: { fontSize: 10, color: "#6B7280", lineHeight: 1.8 }, children: ["\u2022 Drag widgets from palette \u2192 canvas", _jsx("br", {}), "\u2022 Drop onto any container (column, row, card\u2026)", _jsx("br", {}), "\u2022 Purple glow = palette drag active", _jsx("br", {}), "\u2022 Blue outline = drop target", _jsx("br", {}), "\u2022 Tree: drag rows to reparent nodes", _jsx("br", {}), "\u2022 Canvas: drag nodes to move them"] })] })] })] }));
