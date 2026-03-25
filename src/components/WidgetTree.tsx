// ============================================================
// STAC BUILDER — WidgetTree Component
// Collapsible widget hierarchy panel with drag-to-reparent
// ============================================================

import React, { useState } from "react";
import type { WidgetNode } from "../types";
import { getDef, CATEGORIES } from "../registry/widgets";
import { startNodeDrag, handleDragOver } from "../dnd/engine";

// ─── Tree node ────────────────────────────────────────────────

interface TNProps {
  node:        WidgetNode;
  depth:       number;
  selId:       string | null;
  dropId:      string | null;
  onSel:       (id: string) => void;
  onDel:       (id: string) => void;
  onDropTree:  (targetId: string) => void;
  onDragEnd:   () => void;
}

const TN: React.FC<TNProps> = ({
  node, depth, selId, dropId, onSel, onDel, onDropTree, onDragEnd,
}) => {
  const [open, setOpen] = useState(true);
  const hasCh  = node.children.length > 0;
  const isSel  = node.id === selId;
  const isDrop = node.id === dropId;
  const def    = getDef(node.type);
  const cc     = CATEGORIES[def?.cat ?? "layout"]?.c ?? "#6B7280";

  const onDragStart = (e: React.DragEvent) => {
    e.stopPropagation();
    startNodeDrag(e, node.id, def?.icon ?? "◆", def?.label ?? node.type);
  };

  const onDragOverEvt = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    handleDragOver(e, node.id);
    onDropTree(node.id);
  };

  const onDropEvt = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    // Commit handled in parent onDragEnd
  };

  const dataText = (node.props["data"] as string) ?? "";

  return (
    <div>
      <div
        draggable
        onDragStart={onDragStart}
        onDragOver={onDragOverEvt}
        onDrop={onDropEvt}
        onDragEnd={onDragEnd}
        onClick={() => onSel(node.id)}
        style={{
          display:"flex", alignItems:"center",
          padding:"3px 6px",
          paddingLeft: 6 + depth * 14,
          cursor:"pointer",
          backgroundColor: isDrop ? "#1E3A5F" : isSel ? "#1E1B4B" : "transparent",
          borderRadius:3, gap:3,
          transition:"background .1s",
          border: isDrop ? "1px solid #6366f133" : "1px solid transparent",
        }}
      >
        {/* Expand toggle */}
        <span
          onClick={e => { e.stopPropagation(); setOpen(o => !o); }}
          style={{ width:12, fontSize:9, color:"#6B7280", flexShrink:0 }}
        >
          {hasCh ? (open ? "▾" : "▸") : " "}
        </span>

        {/* Icon */}
        <span style={{ fontSize:11, color:cc, width:14, textAlign:"center", flexShrink:0 }}>
          {def?.icon ?? "◆"}
        </span>

        {/* Type label */}
        <span style={{
          fontSize:11,
          color: isSel ? "#A5B4FC" : "#D1D5DB",
          fontWeight: isSel ? 600 : 400,
          flex:1,
        }}>
          {node.type}
        </span>

        {/* Preview text */}
        {dataText && (
          <span style={{
            fontSize:9, color:"#4B5563",
            maxWidth:60, overflow:"hidden",
            textOverflow:"ellipsis", whiteSpace:"nowrap",
          }}>
            "{dataText}"
          </span>
        )}

        {/* Delete button (only when selected) */}
        {isSel && (
          <span
            onClick={e => { e.stopPropagation(); onDel(node.id); }}
            style={{ fontSize:10, color:"#EF4444", padding:"0 3px", cursor:"pointer" }}
          >
            ✕
          </span>
        )}
      </div>

      {/* Children */}
      {open && hasCh && node.children.map(child => (
        <TN
          key={child.id}
          node={child}
          depth={depth + 1}
          selId={selId}
          dropId={dropId}
          onSel={onSel}
          onDel={onDel}
          onDropTree={onDropTree}
          onDragEnd={onDragEnd}
        />
      ))}
    </div>
  );
};

// ─── WidgetTree ───────────────────────────────────────────────

interface WidgetTreeProps {
  root:       WidgetNode;
  selId:      string | null;
  dropId:     string | null;
  onSel:      (id: string) => void;
  onDel:      (id: string) => void;
  onDropTree: (targetId: string) => void;
  onDragEnd:  () => void;
}

export const WidgetTree: React.FC<WidgetTreeProps> = ({
  root, selId, dropId, onSel, onDel, onDropTree, onDragEnd,
}) => (
  <div style={{ flex:1, overflow:"auto", padding:"6px 2px" }}>
    <TN
      node={root}
      depth={0}
      selId={selId}
      dropId={dropId}
      onSel={onSel}
      onDel={onDel}
      onDropTree={onDropTree}
      onDragEnd={onDragEnd}
    />
  </div>
);
