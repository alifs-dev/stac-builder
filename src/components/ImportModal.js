import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
// ============================================================
// STAC BUILDER — ImportModal Component
// ============================================================
import { useState, useRef } from "react";
import { parseImportedJson, ParseError } from "../core/parser";
import { countNodes } from "../core/tree";
export const ImportModal = ({ onImport, onClose }) => {
    const [text, setText] = useState("");
    const [err, setErr] = useState(null);
    const [preview, setPreview] = useState(null);
    const [filename, setFilename] = useState("");
    const [mode, setMode] = useState("paste");
    const [replace, setReplace] = useState(false);
    const fileRef = useRef(null);
    const IS = {
        width: "100%", padding: "5px 8px", borderRadius: 5,
        border: "1px solid #2D2D3F", backgroundColor: "#0A0A12",
        color: "#E5E7EB", fontSize: 11, fontFamily: "monospace", outline: "none",
    };
    const validate = (raw, fname) => {
        setErr(null);
        setPreview(null);
        try {
            const screens = parseImportedJson(raw, fname);
            setPreview(screens);
            setFilename(fname);
            return screens;
        }
        catch (e) {
            setErr(e instanceof ParseError ? e.message : String(e));
            return null;
        }
    };
    const handleText = (v) => {
        setText(v);
        if (!v.trim()) {
            setErr(null);
            setPreview(null);
            return;
        }
        try {
            validate(JSON.parse(v), filename || "pasted");
        }
        catch {
            setErr("JSON parse error: invalid syntax");
            setPreview(null);
        }
    };
    const handleFile = (e) => {
        const file = e.target.files?.[0];
        if (!file)
            return;
        setFilename(file.name);
        const reader = new FileReader();
        reader.onload = ev => {
            const content = ev.target?.result;
            setText(content);
            try {
                validate(JSON.parse(content), file.name);
            }
            catch {
                setErr("JSON parse error: invalid syntax");
                setPreview(null);
            }
        };
        reader.readAsText(file);
    };
    return (_jsx("div", { style: {
            position: "fixed", inset: 0, background: "rgba(0,0,0,.88)",
            display: "flex", alignItems: "center", justifyContent: "center", zIndex: 200,
        }, children: _jsxs("div", { style: {
                width: 700, maxHeight: "88vh", background: "#0D0D18",
                border: "1px solid #2D2D3F", borderRadius: 14,
                display: "flex", flexDirection: "column",
            }, children: [_jsxs("div", { style: { display: "flex", alignItems: "center", padding: "14px 18px", borderBottom: "1px solid #1A1A28", gap: 10 }, children: [_jsx("div", { style: { width: 32, height: 32, background: "linear-gradient(135deg,#10b981,#059669)", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0 }, children: "\u2B06" }), _jsxs("div", { children: [_jsx("div", { style: { fontSize: 14, fontWeight: 700, color: "#E5E7EB" }, children: "Import Stac JSON" }), _jsx("div", { style: { fontSize: 11, color: "#6B7280" }, children: "Single screen \u00B7 route map \u00B7 array of screens" })] }), _jsx("div", { style: { flex: 1 } }), _jsx("button", { onClick: onClose, style: { padding: "5px 9px", borderRadius: 5, border: "1px solid #374151", background: "transparent", color: "#9CA3AF", cursor: "pointer", fontSize: 12 }, children: "\u2715" })] }), _jsx("div", { style: { display: "flex", borderBottom: "1px solid #1A1A28", padding: "0 18px", flexShrink: 0 }, children: ["paste", "file"].map(id => (_jsx("button", { onClick: () => setMode(id), style: {
                            padding: "8px 14px", border: "none", background: "transparent",
                            color: mode === id ? "#818CF8" : "#6B7280", fontSize: 11,
                            cursor: "pointer", fontWeight: mode === id ? 600 : 400,
                            borderBottom: mode === id ? "2px solid #6366f1" : "2px solid transparent",
                        }, children: id === "paste" ? "✏ Paste JSON" : "📁 Open File" }, id))) }), _jsxs("div", { style: { flex: 1, overflow: "auto", padding: 18, display: "flex", gap: 14, minHeight: 0 }, children: [_jsx("div", { style: { flex: 1, display: "flex", flexDirection: "column", gap: 10 }, children: mode === "paste" ? (_jsxs(_Fragment, { children: [_jsx("div", { style: { fontSize: 10, color: "#6B7280", textTransform: "uppercase", letterSpacing: .8 }, children: "JSON Content" }), _jsx("textarea", { value: text, onChange: e => handleText(e.target.value), placeholder: 'Paste Stac JSON here…\n\n• Single screen: { "type": "scaffold", ... }\n• Route map: { "/home": {...}, "/login": {...} }\n• Array: [ { "type": "scaffold",...}, ... ]', style: {
                                            flex: 1, minHeight: 280, padding: 12, borderRadius: 8,
                                            border: `1px solid ${err ? "#7F1D1D" : preview ? "#14532D" : "#2D2D3F"}`,
                                            backgroundColor: "#06060A",
                                            color: err ? "#FCA5A5" : preview ? "#86EFAC" : "#A5B4FC",
                                            fontSize: 11, fontFamily: "monospace", lineHeight: 1.6,
                                            resize: "vertical", outline: "none",
                                        } })] })) : (_jsxs(_Fragment, { children: [_jsx("div", { style: { fontSize: 10, color: "#6B7280", textTransform: "uppercase", letterSpacing: .8 }, children: "Select File" }), _jsxs("div", { onClick: () => fileRef.current?.click(), onDragOver: e => e.preventDefault(), onDrop: e => {
                                            e.preventDefault();
                                            const f = e.dataTransfer.files[0];
                                            if (f && fileRef.current) {
                                                const dt = new DataTransfer();
                                                dt.items.add(f);
                                                fileRef.current.files = dt.files;
                                                handleFile({ target: { files: dt.files } });
                                            }
                                        }, style: {
                                            flex: 1, minHeight: 180, border: "2px dashed #2D2D3F", borderRadius: 10,
                                            display: "flex", flexDirection: "column", alignItems: "center",
                                            justifyContent: "center", cursor: "pointer", gap: 10, backgroundColor: "#08080D",
                                        }, children: [_jsx("div", { style: { fontSize: 32 }, children: "\uD83D\uDCC2" }), _jsxs("div", { style: { fontSize: 13, color: "#6B7280", textAlign: "center" }, children: ["Click to browse or drag & drop", _jsx("br", {}), _jsx("span", { style: { fontSize: 11, color: "#4B5563" }, children: ".json files" })] }), filename && (_jsxs("div", { style: { fontSize: 11, color: "#818CF8", background: "#1E1B4B", padding: "3px 10px", borderRadius: 10 }, children: ["\uD83D\uDCC4 ", filename] }))] }), _jsx("input", { ref: fileRef, type: "file", accept: ".json,.txt", onChange: handleFile, style: { display: "none" } })] })) }), _jsxs("div", { style: { width: 220, display: "flex", flexDirection: "column", gap: 10, flexShrink: 0 }, children: [_jsx("div", { style: { fontSize: 10, color: "#6B7280", textTransform: "uppercase", letterSpacing: .8 }, children: "Preview" }), err && (_jsxs("div", { style: { padding: 12, background: "#450A0A", border: "1px solid #7F1D1D", borderRadius: 8 }, children: [_jsx("div", { style: { fontSize: 11, color: "#FCA5A5", fontWeight: 600, marginBottom: 4 }, children: "\u26A0 Error" }), _jsx("div", { style: { fontSize: 10, color: "#F87171", fontFamily: "monospace", lineHeight: 1.5, whiteSpace: "pre-wrap" }, children: err })] })), !err && !preview && (_jsxs("div", { style: { flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8, color: "#4B5563" }, children: [_jsx("div", { style: { fontSize: 28 }, children: "\uD83D\uDC40" }), _jsx("div", { style: { fontSize: 11, textAlign: "center" }, children: "Paste or load a JSON file" })] })), preview && (_jsxs("div", { style: { display: "flex", flexDirection: "column", gap: 8 }, children: [_jsxs("div", { style: { padding: "6px 10px", background: "#14532D", border: "1px solid #166534", borderRadius: 6, fontSize: 11, color: "#86EFAC", fontWeight: 600 }, children: ["\u2713 Valid \u2014 ", preview.length, " screen", preview.length > 1 ? "s" : ""] }), preview.map((s, i) => (_jsxs("div", { style: { padding: 10, background: "#111118", border: "1px solid #2D2D3F", borderRadius: 8 }, children: [_jsxs("div", { style: { display: "flex", alignItems: "center", gap: 6 }, children: [_jsx("span", { children: "\uD83D\uDCF1" }), _jsxs("div", { children: [_jsx("div", { style: { fontSize: 12, fontWeight: 600, color: "#E5E7EB" }, children: s.name }), _jsx("div", { style: { fontSize: 10, color: "#6366f1", fontFamily: "monospace" }, children: s.route })] })] }), _jsxs("div", { style: { display: "flex", gap: 6, marginTop: 4 }, children: [_jsx("span", { style: { fontSize: 9, background: "#1E1B4B", color: "#818CF8", padding: "2px 6px", borderRadius: 8 }, children: s.root.type }), _jsxs("span", { style: { fontSize: 9, background: "#1A2E1A", color: "#86EFAC", padding: "2px 6px", borderRadius: 8 }, children: [countNodes(s.root), " nodes"] })] })] }, i))), _jsxs("div", { style: { padding: 10, background: "#0A0A12", border: "1px solid #1A1A28", borderRadius: 8 }, children: [_jsx("div", { style: { fontSize: 9, color: "#6B7280", textTransform: "uppercase", letterSpacing: .8, marginBottom: 8 }, children: "Import mode" }), _jsxs("div", { style: { display: "flex", flexDirection: "column", gap: 6 }, children: [_jsxs("label", { style: { display: "flex", alignItems: "center", gap: 6, cursor: "pointer", fontSize: 11, color: "#9CA3AF" }, children: [_jsx("input", { type: "radio", name: "importMode", checked: !replace, onChange: () => setReplace(false), style: { accentColor: "#6366f1" } }), "Add to project"] }), _jsxs("label", { style: { display: "flex", alignItems: "center", gap: 6, cursor: "pointer", fontSize: 11, color: "#9CA3AF" }, children: [_jsx("input", { type: "radio", name: "importMode", checked: replace, onChange: () => setReplace(true), style: { accentColor: "#6366f1" } }), "Replace project"] })] })] })] }))] })] }), _jsxs("div", { style: { display: "flex", alignItems: "center", justifyContent: "flex-end", padding: "12px 18px", borderTop: "1px solid #1A1A28", gap: 8, flexShrink: 0 }, children: [_jsx("div", { style: { flex: 1, fontSize: 10, color: "#4B5563" }, children: preview ? `Ready to import ${preview.length} screen${preview.length > 1 ? "s" : ""}` : "" }), _jsx("button", { onClick: onClose, style: { padding: "7px 14px", borderRadius: 6, border: "1px solid #374151", background: "transparent", color: "#9CA3AF", cursor: "pointer", fontSize: 12 }, children: "Cancel" }), _jsxs("button", { onClick: () => preview && onImport(preview, replace), disabled: !preview, style: {
                                padding: "7px 18px", borderRadius: 6, border: "none",
                                background: preview ? "linear-gradient(135deg,#10b981,#059669)" : "#1A2E1A",
                                color: preview ? "#fff" : "#4B5563",
                                cursor: preview ? "pointer" : "not-allowed",
                                fontSize: 12, fontWeight: 700,
                            }, children: ["\u2B06 Import ", preview ? `${preview.length} screen${preview.length > 1 ? "s" : ""}` : ""] })] })] }) }));
};
