// ============================================================
// STAC BUILDER — Palette Component
// Widget sidebar with search, categories, and drag-to-canvas
// ============================================================

import React from "react";
import type { WidgetDef, CategoryId } from "../types";
import { WIDGET_REGISTRY, CATEGORIES, searchWidgets, getByCategory } from "../registry/widgets";
import { startPaletteDrag } from "../dnd/engine";

// ─── Widget Button ────────────────────────────────────────────

interface WidgetBtnProps {
  def:         WidgetDef;
  onAdd:       (type: string) => void;
  onPalDrag:   (active: boolean) => void;
}

const WidgetBtn: React.FC<WidgetBtnProps> = ({ def, onAdd, onPalDrag }) => {
  const cc = CATEGORIES[def.cat]?.c ?? "#6B7280";

  const onDragStart = (e: React.DragEvent) => {
    startPaletteDrag(e, def.type, def.icon, def.label);
    onPalDrag(true);
  };

  const onDragEnd = () => { onPalDrag(false); };

  return (
    <button
      className="wbtn"
      draggable
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onClick={() => onAdd(def.type)}
      title={`${def.label} · drag to canvas`}
      style={{
        display:"flex", alignItems:"center", gap:6, width:"100%",
        padding:"4px 6px", border:"none", background:"transparent",
        color:"#9CA3AF", cursor:"grab", borderRadius:3,
        textAlign:"left", fontFamily:"inherit", transition:"background .1s",
      }}
    >
      <span style={{ fontSize:12, width:16, textAlign:"center", flexShrink:0, color:cc }}>
        {def.icon}
      </span>
      <span style={{ fontSize:11, flex:1, color:"#C4C9D4" }}>{def.label}</span>
      <span style={{ fontSize:8, color:"#374151", fontFamily:"monospace" }}>{def.type}</span>
    </button>
  );
};

// ─── Palette props ────────────────────────────────────────────

interface PaletteProps {
  selNodeType:  string | null;     // for the "adding child to…" hint
  catOpen:      Record<string, boolean>;
  widgetSearch: string;
  isPalDragging: boolean;
  onAdd:        (type: string) => void;
  onToggleCat:  (cat: string) => void;
  onSearch:     (q: string) => void;
  onPalDrag:    (active: boolean) => void;
}

// Input style shared
const IS: React.CSSProperties = {
  width:"100%", padding:"5px 8px 5px 24px",
  borderRadius:5, border:"1px solid #2D2D3F",
  backgroundColor:"#111118", color:"#E5E7EB",
  fontSize:11, fontFamily:"monospace", outline:"none",
};

// ─── Palette ─────────────────────────────────────────────────

export const Palette: React.FC<PaletteProps> = ({
  selNodeType, catOpen, widgetSearch, isPalDragging,
  onAdd, onToggleCat, onSearch, onPalDrag,
}) => {
  const filtered = widgetSearch
    ? searchWidgets(widgetSearch)
    : null;

  const cats = Object.entries(CATEGORIES) as [CategoryId, typeof CATEGORIES[CategoryId]][];

  return (
    <div style={{ flex:1, overflow:"auto", padding:6 }}>

      {/* Search */}
      <div style={{ position:"relative", marginBottom:6 }}>
        <input
          value={widgetSearch}
          onChange={e => onSearch(e.target.value)}
          placeholder="Search or drag to canvas…"
          style={IS}
        />
        <span style={{
          position:"absolute", left:7, top:"50%",
          transform:"translateY(-50%)", fontSize:11,
          color:"#4B5563", pointerEvents:"none",
        }}>🔍</span>
      </div>

      {/* Hints */}
      {selNodeType && !isPalDragging && (
        <div style={{
          fontSize:9, color:"#818CF8", background:"#1E1B4B",
          borderRadius:4, padding:"3px 6px", marginBottom:6,
          borderLeft:"2px solid #6366f1",
        }}>
          Click or drag to add to: <b>{selNodeType}</b>
        </div>
      )}

      {isPalDragging && (
        <div style={{
          fontSize:9, color:"#a855f7", background:"#2E1065",
          borderRadius:4, padding:"3px 6px", marginBottom:6,
          borderLeft:"2px solid #a855f7",
        }}>
          🖱 Drag to a container on the canvas
        </div>
      )}

      {/* Widget list */}
      {filtered ? (
        filtered.length === 0
          ? <div style={{ fontSize:11, color:"#4B5563", textAlign:"center", padding:12 }}>No widgets found</div>
          : filtered.map(w => (
              <WidgetBtn key={w.type} def={w} onAdd={onAdd} onPalDrag={onPalDrag} />
            ))
      ) : (
        cats.map(([catId, cat]) => {
          const ws = getByCategory(catId);
          return (
            <div key={catId} style={{ marginBottom:2 }}>
              {/* Category header */}
              <div
                onClick={() => onToggleCat(catId)}
                style={{
                  display:"flex", alignItems:"center", padding:"4px",
                  cursor:"pointer", borderRadius:3, gap:4, userSelect:"none",
                }}
              >
                <span style={{ fontSize:9, color:"#4B5563" }}>
                  {catOpen[catId] ? "▾" : "▸"}
                </span>
                <span style={{ fontSize:9, fontWeight:700, color:cat.c, textTransform:"uppercase", letterSpacing:.8 }}>
                  {cat.i} {cat.l}
                </span>
                <span style={{ fontSize:9, color:"#4B5563", marginLeft:"auto" }}>{ws.length}</span>
              </div>

              {/* Widget buttons */}
              {catOpen[catId] && ws.map(w => (
                <WidgetBtn key={w.type} def={w} onAdd={onAdd} onPalDrag={onPalDrag} />
              ))}
            </div>
          );
        })
      )}
    </div>
  );
};
