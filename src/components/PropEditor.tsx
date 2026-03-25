// ============================================================
// STAC BUILDER — PropEditor Component
// Right-panel property editor for the selected widget
// ============================================================

import React from "react";
import type { SchemaField, WidgetNode } from "../types";
import { getDef, getCatColor, CATEGORIES } from "../registry/widgets";
import { getNestedValue } from "../core/tree";
import { compileNode } from "../core/compiler";

// ─── Input style ─────────────────────────────────────────────
const IS: React.CSSProperties = {
  width:"100%", padding:"5px 8px", borderRadius:5,
  border:"1px solid #2D2D3F", backgroundColor:"#0A0A12",
  color:"#E5E7EB", fontSize:11, fontFamily:"monospace", outline:"none",
};

// ─── Single field renderer ────────────────────────────────────

interface PFProps {
  field:    SchemaField;
  value:    unknown;
  onChange: (path: string, value: unknown) => void;
}

const PF: React.FC<PFProps> = ({ field, value, onChange }) => {
  if (field.type === "group") {
    return (
      <details style={{ marginBottom:8 }}>
        <summary style={{
          fontSize:9, fontWeight:700, color:"#6B7280",
          textTransform:"uppercase", letterSpacing:.8,
          cursor:"pointer", padding:"4px 0",
          borderBottom:"1px solid #1F1F2E", marginBottom:4,
          listStyle:"none", display:"flex", alignItems:"center", gap:4,
          userSelect:"none",
        }}>
          <span style={{ fontSize:8 }}>▸</span>{field.l}
        </summary>
        <div style={{ paddingLeft:8, paddingTop:4 }}>
          {field.f.map((sf, i) => (
            <PF
              key={"k" in sf ? sf.k + i : field.l + i}
              field={sf}
              value={"k" in sf ? value : undefined}
              onChange={onChange}
            />
          ))}
        </div>
      </details>
    );
  }

  const L = (
    <label style={{
      display:"block", fontSize:10, color:"#6B7280",
      marginBottom:2, textTransform:"uppercase", letterSpacing:.5,
    }}>
      {field.l}
    </label>
  );

  const val = value ?? "";

  return (
    <div style={{ marginBottom:8 }}>
      {L}

      {field.type === "text" && (
        <input
          style={IS}
          value={val as string}
          onChange={e => onChange(field.k, e.target.value === "" ? null : e.target.value)}
          placeholder={field.p || ""}
        />
      )}

      {field.type === "num" && (
        <input
          style={IS}
          type="number"
          value={val === "" ? "" : (val as number)}
          onChange={e => onChange(field.k, e.target.value === "" ? null : parseFloat(e.target.value))}
          placeholder={field.p || ""}
        />
      )}

      {field.type === "color" && (
        <div style={{ display:"flex", gap:6, alignItems:"center" }}>
          <input
            type="color"
            value={(val as string) || "#000000"}
            onChange={e => onChange(field.k, e.target.value)}
            style={{
              width:28, height:24, borderRadius:4, border:"1px solid #2D2D3F",
              cursor:"pointer", padding:2, backgroundColor:"#0A0A12", flexShrink:0,
            }}
          />
          <input
            style={{ ...IS, flex:1 }}
            value={(val as string) || ""}
            onChange={e => onChange(field.k, e.target.value === "" ? null : e.target.value)}
            placeholder="#RRGGBB or #AARRGGBB"
          />
        </div>
      )}

      {field.type === "sel" && (
        <select
          style={{ ...IS, cursor:"pointer" }}
          value={(val as string) || ""}
          onChange={e => onChange(field.k, e.target.value === "" ? null : e.target.value)}
        >
          <option value="">— none —</option>
          {field.o.map(o => <option key={o} value={o}>{o}</option>)}
        </select>
      )}

      {field.type === "bool" && (
        <div style={{ display:"flex", alignItems:"center", gap:8 }}>
          <div
            onClick={() => onChange(field.k, !(val as boolean))}
            style={{
              width:36, height:20, borderRadius:10,
              backgroundColor: (val as boolean) ? "#6366f1" : "#2D2D3F",
              cursor:"pointer", position:"relative", transition:"background .2s",
            }}
          >
            <div style={{
              position:"absolute", top:2,
              left:(val as boolean) ? 18 : 2,
              width:16, height:16, borderRadius:"50%",
              backgroundColor:"#fff", transition:"left .2s",
            }} />
          </div>
          <span style={{ fontSize:12, color:"#9CA3AF" }}>
            {String(!!val)}
          </span>
        </div>
      )}
    </div>
  );
};

// ─── Raw JSON editor (fallback) ───────────────────────────────

interface RawEditorProps {
  props:    Record<string, unknown>;
  onChange: (newProps: Record<string, unknown>) => void;
}

const RawEditor: React.FC<RawEditorProps> = ({ props, onChange }) => {
  const [text, setText] = React.useState(() => JSON.stringify(props, null, 2));
  const [err,  setErr]  = React.useState<string | null>(null);

  React.useEffect(() => {
    setText(JSON.stringify(props, null, 2));
  }, []); // Only sync on mount

  return (
    <div>
      <div style={{ fontSize:10, color:"#6B7280", marginBottom:6, textTransform:"uppercase", letterSpacing:.5 }}>
        Raw Properties JSON
      </div>
      <textarea
        value={text}
        onChange={e => {
          setText(e.target.value);
          try {
            const parsed = JSON.parse(e.target.value) as Record<string, unknown>;
            onChange(parsed);
            setErr(null);
          } catch {
            setErr("Invalid JSON");
          }
        }}
        style={{
          width:"100%", height:180, padding:8, borderRadius:5,
          border:`1px solid ${err ? "#7F1D1D" : "#2D2D3F"}`,
          backgroundColor:"#0A0A12",
          color: err ? "#FCA5A5" : "#A5B4FC",
          fontSize:11, fontFamily:"monospace", lineHeight:1.6,
          resize:"vertical", outline:"none",
        }}
      />
      {err && <div style={{ fontSize:10, color:"#F87171", marginTop:4 }}>⚠ {err}</div>}
    </div>
  );
};

// ─── PropEditor ───────────────────────────────────────────────

interface PropEditorProps {
  node:         WidgetNode;
  rootId:       string;
  rightTab:     "props" | "json";
  copied:       boolean;
  onPropChange: (path: string, value: unknown) => void;
  onDelete:     (id: string) => void;
  onTabChange:  (t: "props" | "json") => void;
  onCopy:       (data: unknown) => void;
}

export const PropEditor: React.FC<PropEditorProps> = ({
  node, rootId, rightTab, copied,
  onPropChange, onDelete, onTabChange, onCopy,
}) => {
  const def = getDef(node.type);
  const cat = def ? CATEGORIES[def.cat] : null;

  // Recursively render schema with node props
  const renderSchema = (schema: SchemaField[]): React.ReactNode =>
    schema.map((f, i) => {
      if (f.type === "group") {
        return (
          <details key={f.l + i} style={{ marginBottom:8 }}>
            <summary style={{
              fontSize:9, fontWeight:700, color:"#6B7280",
              textTransform:"uppercase", letterSpacing:.8,
              cursor:"pointer", padding:"4px 0",
              borderBottom:"1px solid #1F1F2E", marginBottom:4,
              listStyle:"none", display:"flex", alignItems:"center",
              gap:4, userSelect:"none",
            }}>
              <span style={{ fontSize:8 }}>▸</span>{f.l}
            </summary>
            <div style={{ paddingLeft:8, paddingTop:4 }}>
              {f.f.map((sf, j) =>
                sf.type === "group"
                  ? renderSchema([sf])
                  : (
                    <PF
                      key={sf.k + j}
                      field={sf}
                      value={getNestedValue(node.props, sf.k)}
                      onChange={onPropChange}
                    />
                  )
              )}
            </div>
          </details>
        );
      }
      return (
        <PF
          key={f.k + i}
          field={f}
          value={getNestedValue(node.props, f.k)}
          onChange={onPropChange}
        />
      );
    });

  return (
    <>
      {/* Header */}
      <div style={{ borderBottom:"1px solid #1A1A28", flexShrink:0, padding:"8px 10px 0" }}>
        <div style={{ display:"flex", alignItems:"center", gap:6, marginBottom:8 }}>
          <div style={{
            width:6, height:6, borderRadius:"50%",
            backgroundColor: cat?.c ?? "#6B7280", flexShrink:0,
          }} />
          <span style={{ fontSize:13, fontWeight:700, color:"#E5E7EB", flex:1 }}>
            {node.type}
          </span>
          <span style={{ fontSize:9, color:"#374151", fontFamily:"monospace" }}>{node.id}</span>
        </div>

        {/* Tabs */}
        <div style={{ display:"flex", marginBottom:-1 }}>
          {(["props", "json"] as const).map(t => (
            <button
              key={t}
              onClick={() => onTabChange(t)}
              style={{
                flex:1, padding:"5px", border:"none", background:"transparent",
                color: rightTab === t ? "#818CF8" : "#6B7280",
                fontSize:11, cursor:"pointer",
                fontWeight: rightTab === t ? 600 : 400,
                borderBottom: rightTab === t ? "2px solid #6366f1" : "2px solid transparent",
              }}
            >
              {t === "props" ? "⚙ Props" : "{ } JSON"}
            </button>
          ))}
        </div>
      </div>

      {/* Body */}
      <div style={{ flex:1, overflow:"auto", padding:10 }}>

        {/* Props tab */}
        {rightTab === "props" && (
          <div>
            {def?.schema && def.schema.length > 0
              ? renderSchema(def.schema)
              : (
                <RawEditor
                  props={node.props}
                  onChange={newProps => {
                    // Replace whole props via each key
                    Object.entries(newProps).forEach(([k, v]) => onPropChange(k, v));
                  }}
                />
              )
            }

            {/* Delete button */}
            {node.id !== rootId && (
              <button
                onClick={() => onDelete(node.id)}
                style={{
                  marginTop:12, width:"100%", padding:"7px", borderRadius:5,
                  border:"1px solid #7F1D1D", background:"#450A0A",
                  color:"#FCA5A5", cursor:"pointer", fontSize:11,
                }}
              >
                🗑 Delete {node.type}
              </button>
            )}
          </div>
        )}

        {/* JSON tab */}
        {rightTab === "json" && (
          <div>
            <div style={{ display:"flex", justifyContent:"flex-end", marginBottom:6 }}>
              <button
                onClick={() => onCopy(compileNode(node))}
                style={{
                  padding:"3px 8px", borderRadius:4,
                  border:"1px solid #2D2D3F",
                  background: copied ? "#14532D" : "#111118",
                  color: copied ? "#86EFAC" : "#9CA3AF",
                  cursor:"pointer", fontSize:10, fontFamily:"monospace",
                }}
              >
                {copied ? "✓ Copied" : "⎘ Copy"}
              </button>
            </div>
            <pre style={{
              fontSize:10, color:"#A5B4FC", background:"#06060A",
              padding:10, borderRadius:6, overflow:"auto",
              border:"1px solid #1A1A28", fontFamily:"monospace",
              lineHeight:1.6, margin:0,
            }}>
              {JSON.stringify(compileNode(node), null, 2)}
            </pre>
          </div>
        )}
      </div>
    </>
  );
};

// ─── Screen settings (no node selected) ──────────────────────

interface ScreenSettingsProps {
  name:       string;
  route:      string;
  onName:     (v: string) => void;
  onRoute:    (v: string) => void;
}

const IS2: React.CSSProperties = {
  width:"100%", padding:"5px 8px", borderRadius:5,
  border:"1px solid #2D2D3F", backgroundColor:"#0A0A12",
  color:"#E5E7EB", fontSize:11, fontFamily:"monospace", outline:"none",
};

export const ScreenSettings: React.FC<ScreenSettingsProps> = ({
  name, route, onName, onRoute,
}) => (
  <div style={{ padding:10 }}>
    <div style={{ borderBottom:"1px solid #1A1A28", padding:"8px 0 12px" }}>
      <div style={{ fontSize:12, fontWeight:600, color:"#4B5563" }}>Screen Settings</div>
    </div>
    <div style={{ paddingTop:10 }}>
      <div style={{ marginBottom:8 }}>
        <label style={{ display:"block", fontSize:10, color:"#6B7280", marginBottom:2, textTransform:"uppercase", letterSpacing:.5 }}>
          Screen Name
        </label>
        <input style={IS2} value={name} onChange={e => onName(e.target.value)} />
      </div>
      <div style={{ marginBottom:8 }}>
        <label style={{ display:"block", fontSize:10, color:"#6B7280", marginBottom:2, textTransform:"uppercase", letterSpacing:.5 }}>
          Route
        </label>
        <input style={IS2} value={route} onChange={e => onRoute(e.target.value)} />
      </div>

      <div style={{ marginTop:16, padding:"8px", background:"#0A0A12", borderRadius:6, border:"1px solid #1A1A28" }}>
        <div style={{ fontSize:9, color:"#6B7280", marginBottom:6, textTransform:"uppercase", letterSpacing:.8 }}>
          🖱 Drag & Drop Guide
        </div>
        <div style={{ fontSize:10, color:"#6B7280", lineHeight:1.8 }}>
          • Drag widgets from palette → canvas<br/>
          • Drop onto any container (column, row, card…)<br/>
          • Purple glow = palette drag active<br/>
          • Blue outline = drop target<br/>
          • Tree: drag rows to reparent nodes<br/>
          • Canvas: drag nodes to move them
        </div>
      </div>
    </div>
  </div>
);
