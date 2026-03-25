// ============================================================
// STAC BUILDER — ImportModal Component
// ============================================================

import React, { useState, useRef } from "react";
import type { Screen } from "../types";
import { parseImportedJson, ParseError } from "../core/parser";
import { countNodes } from "../core/tree";

interface ImportModalProps {
  onImport: (screens: Screen[], replace: boolean) => void;
  onClose:  () => void;
}

export const ImportModal: React.FC<ImportModalProps> = ({ onImport, onClose }) => {
  const [text,     setText]     = useState("");
  const [err,      setErr]      = useState<string | null>(null);
  const [preview,  setPreview]  = useState<Screen[] | null>(null);
  const [filename, setFilename] = useState("");
  const [mode,     setMode]     = useState<"paste"|"file">("paste");
  const [replace,  setReplace]  = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const IS: React.CSSProperties = {
    width:"100%", padding:"5px 8px", borderRadius:5,
    border:"1px solid #2D2D3F", backgroundColor:"#0A0A12",
    color:"#E5E7EB", fontSize:11, fontFamily:"monospace", outline:"none",
  };

  const validate = (raw: unknown, fname: string): Screen[] | null => {
    setErr(null); setPreview(null);
    try {
      const screens = parseImportedJson(raw, fname);
      setPreview(screens);
      setFilename(fname);
      return screens;
    } catch (e) {
      setErr(e instanceof ParseError ? e.message : String(e));
      return null;
    }
  };

  const handleText = (v: string) => {
    setText(v);
    if (!v.trim()) { setErr(null); setPreview(null); return; }
    try {
      validate(JSON.parse(v) as unknown, filename || "pasted");
    } catch {
      setErr("JSON parse error: invalid syntax");
      setPreview(null);
    }
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFilename(file.name);
    const reader = new FileReader();
    reader.onload = ev => {
      const content = ev.target?.result as string;
      setText(content);
      try {
        validate(JSON.parse(content) as unknown, file.name);
      } catch {
        setErr("JSON parse error: invalid syntax");
        setPreview(null);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div style={{
      position:"fixed", inset:0, background:"rgba(0,0,0,.88)",
      display:"flex", alignItems:"center", justifyContent:"center", zIndex:200,
    }}>
      <div style={{
        width:700, maxHeight:"88vh", background:"#0D0D18",
        border:"1px solid #2D2D3F", borderRadius:14,
        display:"flex", flexDirection:"column",
      }}>

        {/* Header */}
        <div style={{ display:"flex", alignItems:"center", padding:"14px 18px", borderBottom:"1px solid #1A1A28", gap:10 }}>
          <div style={{ width:32, height:32, background:"linear-gradient(135deg,#10b981,#059669)", borderRadius:8, display:"flex", alignItems:"center", justifyContent:"center", fontSize:16, flexShrink:0 }}>⬆</div>
          <div>
            <div style={{ fontSize:14, fontWeight:700, color:"#E5E7EB" }}>Import Stac JSON</div>
            <div style={{ fontSize:11, color:"#6B7280" }}>Single screen · route map · array of screens</div>
          </div>
          <div style={{ flex:1 }} />
          <button onClick={onClose} style={{ padding:"5px 9px", borderRadius:5, border:"1px solid #374151", background:"transparent", color:"#9CA3AF", cursor:"pointer", fontSize:12 }}>✕</button>
        </div>

        {/* Tabs */}
        <div style={{ display:"flex", borderBottom:"1px solid #1A1A28", padding:"0 18px", flexShrink:0 }}>
          {(["paste","file"] as const).map(id => (
            <button key={id} onClick={() => setMode(id)} style={{
              padding:"8px 14px", border:"none", background:"transparent",
              color: mode===id ? "#818CF8" : "#6B7280", fontSize:11,
              cursor:"pointer", fontWeight: mode===id ? 600 : 400,
              borderBottom: mode===id ? "2px solid #6366f1" : "2px solid transparent",
            }}>
              {id === "paste" ? "✏ Paste JSON" : "📁 Open File"}
            </button>
          ))}
        </div>

        {/* Body */}
        <div style={{ flex:1, overflow:"auto", padding:18, display:"flex", gap:14, minHeight:0 }}>

          {/* Left: input */}
          <div style={{ flex:1, display:"flex", flexDirection:"column", gap:10 }}>
            {mode === "paste" ? (
              <>
                <div style={{ fontSize:10, color:"#6B7280", textTransform:"uppercase", letterSpacing:.8 }}>JSON Content</div>
                <textarea
                  value={text}
                  onChange={e => handleText(e.target.value)}
                  placeholder={'Paste Stac JSON here…\n\n• Single screen: { "type": "scaffold", ... }\n• Route map: { "/home": {...}, "/login": {...} }\n• Array: [ { "type": "scaffold",...}, ... ]'}
                  style={{
                    flex:1, minHeight:280, padding:12, borderRadius:8,
                    border: `1px solid ${err ? "#7F1D1D" : preview ? "#14532D" : "#2D2D3F"}`,
                    backgroundColor:"#06060A",
                    color: err ? "#FCA5A5" : preview ? "#86EFAC" : "#A5B4FC",
                    fontSize:11, fontFamily:"monospace", lineHeight:1.6,
                    resize:"vertical", outline:"none",
                  }}
                />
              </>
            ) : (
              <>
                <div style={{ fontSize:10, color:"#6B7280", textTransform:"uppercase", letterSpacing:.8 }}>Select File</div>
                <div
                  onClick={() => fileRef.current?.click()}
                  onDragOver={e => e.preventDefault()}
                  onDrop={e => {
                    e.preventDefault();
                    const f = e.dataTransfer.files[0];
                    if (f && fileRef.current) {
                      const dt = new DataTransfer();
                      dt.items.add(f);
                      fileRef.current.files = dt.files;
                      handleFile({ target: { files: dt.files } } as React.ChangeEvent<HTMLInputElement>);
                    }
                  }}
                  style={{
                    flex:1, minHeight:180, border:"2px dashed #2D2D3F", borderRadius:10,
                    display:"flex", flexDirection:"column", alignItems:"center",
                    justifyContent:"center", cursor:"pointer", gap:10, backgroundColor:"#08080D",
                  }}
                >
                  <div style={{ fontSize:32 }}>📂</div>
                  <div style={{ fontSize:13, color:"#6B7280", textAlign:"center" }}>
                    Click to browse or drag & drop<br/>
                    <span style={{ fontSize:11, color:"#4B5563" }}>.json files</span>
                  </div>
                  {filename && (
                    <div style={{ fontSize:11, color:"#818CF8", background:"#1E1B4B", padding:"3px 10px", borderRadius:10 }}>
                      📄 {filename}
                    </div>
                  )}
                </div>
                <input ref={fileRef} type="file" accept=".json,.txt" onChange={handleFile} style={{ display:"none" }} />
              </>
            )}
          </div>

          {/* Right: preview */}
          <div style={{ width:220, display:"flex", flexDirection:"column", gap:10, flexShrink:0 }}>
            <div style={{ fontSize:10, color:"#6B7280", textTransform:"uppercase", letterSpacing:.8 }}>Preview</div>

            {err && (
              <div style={{ padding:12, background:"#450A0A", border:"1px solid #7F1D1D", borderRadius:8 }}>
                <div style={{ fontSize:11, color:"#FCA5A5", fontWeight:600, marginBottom:4 }}>⚠ Error</div>
                <div style={{ fontSize:10, color:"#F87171", fontFamily:"monospace", lineHeight:1.5, whiteSpace:"pre-wrap" }}>{err}</div>
              </div>
            )}

            {!err && !preview && (
              <div style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:8, color:"#4B5563" }}>
                <div style={{ fontSize:28 }}>👀</div>
                <div style={{ fontSize:11, textAlign:"center" }}>Paste or load a JSON file</div>
              </div>
            )}

            {preview && (
              <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
                <div style={{ padding:"6px 10px", background:"#14532D", border:"1px solid #166534", borderRadius:6, fontSize:11, color:"#86EFAC", fontWeight:600 }}>
                  ✓ Valid — {preview.length} screen{preview.length > 1 ? "s" : ""}
                </div>

                {preview.map((s, i) => (
                  <div key={i} style={{ padding:10, background:"#111118", border:"1px solid #2D2D3F", borderRadius:8 }}>
                    <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                      <span>📱</span>
                      <div>
                        <div style={{ fontSize:12, fontWeight:600, color:"#E5E7EB" }}>{s.name}</div>
                        <div style={{ fontSize:10, color:"#6366f1", fontFamily:"monospace" }}>{s.route}</div>
                      </div>
                    </div>
                    <div style={{ display:"flex", gap:6, marginTop:4 }}>
                      <span style={{ fontSize:9, background:"#1E1B4B", color:"#818CF8", padding:"2px 6px", borderRadius:8 }}>{s.root.type}</span>
                      <span style={{ fontSize:9, background:"#1A2E1A", color:"#86EFAC", padding:"2px 6px", borderRadius:8 }}>{countNodes(s.root)} nodes</span>
                    </div>
                  </div>
                ))}

                {/* Import mode */}
                <div style={{ padding:10, background:"#0A0A12", border:"1px solid #1A1A28", borderRadius:8 }}>
                  <div style={{ fontSize:9, color:"#6B7280", textTransform:"uppercase", letterSpacing:.8, marginBottom:8 }}>Import mode</div>
                  <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
                    <label style={{ display:"flex", alignItems:"center", gap:6, cursor:"pointer", fontSize:11, color:"#9CA3AF" }}>
                      <input type="radio" name="importMode" checked={!replace} onChange={() => setReplace(false)} style={{ accentColor:"#6366f1" }} />
                      Add to project
                    </label>
                    <label style={{ display:"flex", alignItems:"center", gap:6, cursor:"pointer", fontSize:11, color:"#9CA3AF" }}>
                      <input type="radio" name="importMode" checked={replace}  onChange={() => setReplace(true)}  style={{ accentColor:"#6366f1" }} />
                      Replace project
                    </label>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div style={{ display:"flex", alignItems:"center", justifyContent:"flex-end", padding:"12px 18px", borderTop:"1px solid #1A1A28", gap:8, flexShrink:0 }}>
          <div style={{ flex:1, fontSize:10, color:"#4B5563" }}>
            {preview ? `Ready to import ${preview.length} screen${preview.length > 1 ? "s" : ""}` : ""}
          </div>
          <button onClick={onClose} style={{ padding:"7px 14px", borderRadius:6, border:"1px solid #374151", background:"transparent", color:"#9CA3AF", cursor:"pointer", fontSize:12 }}>
            Cancel
          </button>
          <button
            onClick={() => preview && onImport(preview, replace)}
            disabled={!preview}
            style={{
              padding:"7px 18px", borderRadius:6, border:"none",
              background: preview ? "linear-gradient(135deg,#10b981,#059669)" : "#1A2E1A",
              color: preview ? "#fff" : "#4B5563",
              cursor: preview ? "pointer" : "not-allowed",
              fontSize:12, fontWeight:700,
            }}
          >
            ⬆ Import {preview ? `${preview.length} screen${preview.length > 1 ? "s" : ""}` : ""}
          </button>
        </div>
      </div>
    </div>
  );
};
