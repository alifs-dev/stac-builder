// ============================================================
// STAC BUILDER — CanvasNode Component
// Renders widgets on the phone canvas with full drag & drop
// ============================================================

import React from "react";
import type { WidgetNode } from "../types";
import { getDef, getCatColor }          from "../registry/widgets";
import {
  startNodeDrag, handleDragOver, handleDragLeave,
  getDraggedWidgetType, getDraggedNodeId, isPaletteDragActive,
} from "../dnd/engine";

// ─── Sub-components ───────────────────────────────────────────

interface WLProps { t: string; c?: string }
const WL: React.FC<WLProps> = ({ t, c = "#6366f1" }) => (
  <div style={{
    position:"absolute", top:-14, left:0, zIndex:99,
    pointerEvents:"none", background:c, color:"#fff",
    fontSize:8, padding:"1px 5px",
    borderRadius:"2px 2px 0 0", whiteSpace:"nowrap",
  }}>{t}</div>
);

interface DHProps { l?: string; highlight?: boolean; palette?: boolean }
const DH: React.FC<DHProps> = ({ l = "Drop here", highlight = false, palette = false }) => (
  <div style={{
    border: `1.5px dashed ${highlight ? "#6366f1" : palette ? "#a855f744" : "#D1D5DB"}`,
    borderRadius:6, padding: highlight ? "10px 12px" : "6px 8px",
    color: highlight ? "#6366f1" : palette ? "#a855f7" : "#9CA3AF",
    fontSize: highlight ? 11 : 10, textAlign:"center", width:"100%",
    pointerEvents:"none",
    backgroundColor: highlight ? "rgba(99,102,241,.08)" : palette ? "rgba(168,85,247,.04)" : "transparent",
    transition:"all .15s",
  }}>{highlight ? "⬇ Drop here" : palette ? "+ drop here" : l}</div>
);

// Material icon map
const MI: Record<string, string> = {
  home:"⌂", search:"🔍", person:"👤", settings:"⚙", notifications:"🔔",
  favorite:"♥", star:"★", add:"+", remove:"−", close:"✕", check:"✓",
  menu:"☰", delete:"🗑", arrow_back:"←", arrow_forward:"→",
  shopping_cart:"🛒", location_on:"📍", email:"✉", phone:"📞",
  lock:"🔒", camera_alt:"📷", edit:"✎", share:"↗", check_circle:"✓",
  keyboard_arrow_down:"⌄", access_time:"⏱", delivery_dining:"🚚",
  credit_card:"💳", fastfood:"🍔", restaurant:"🍽", favorite_border:"♡",
};

interface MIProps { n?: string; sz?: number; cl?: string }
const MatIcon: React.FC<MIProps> = ({ n = "", sz = 18, cl = "#121212" }) => (
  <span style={{
    fontSize: sz * 0.7, color: cl,
    display:"inline-flex", width:sz, height:sz,
    alignItems:"center", justifyContent:"center", flexShrink:0,
  }}>
    {MI[n] ?? n.charAt(0) ?? "◆"}
  </span>
);

// ─── Main CanvasNode props ────────────────────────────────────

export interface CanvasNodeProps {
  node:           WidgetNode;
  selId:          string | null;
  dropTargetId:   string | null;
  paletteDrag:    boolean;
  onSel:          (id: string) => void;
  onDropTarget:   (id: string) => void;
  onDropPalette:  (parentId: string, widgetType: string) => void;
  onDragEndNode:  () => void;
}

export const CanvasNode: React.FC<CanvasNodeProps> = ({
  node, selId, dropTargetId, paletteDrag,
  onSel, onDropTarget, onDropPalette, onDragEndNode,
}) => {
  const isSel  = node.id === selId;
  const isDrop = node.id === dropTargetId;
  const p      = node.props;
  const kids   = node.children;
  const def    = getDef(node.type);

  // ── Box style ─────────────────────────────────────────────
  const box: React.CSSProperties = {
    position: "relative",
    cursor: "pointer",
    outline: isDrop
      ? "2px solid #6366f1"
      : isSel
        ? "2px solid #818CF8"
        : paletteDrag && def?.kids
          ? "1px dashed #a855f744"
          : "1px dashed transparent",
    outlineOffset: 1,
    borderRadius: 2,
    transition: "outline .1s",
    backgroundColor: isDrop ? "rgba(99,102,241,.06)" : undefined,
  };

  // ── Event handlers ────────────────────────────────────────
  const clk = (e: React.MouseEvent) => { e.stopPropagation(); onSel(node.id); };

  const onDragStart = (e: React.DragEvent) => {
    e.stopPropagation();
    // Only start node drag if not a palette drag already in progress
    if (!isPaletteDragActive()) {
      const label = def?.label ?? node.type;
      const icon  = def?.icon  ?? "◆";
      startNodeDrag(e, node.id, icon, label);
    }
  };

  const onDragOver = (e: React.DragEvent) => {
    handleDragOver(e, node.id);
    onDropTarget(node.id);
  };

  const onDragLeaveEvt = (e: React.DragEvent) => {
    handleDragLeave(e, node.id);
  };

  const onDropEvt = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const widgetType = getDraggedWidgetType();
    if (widgetType) {
      onDropPalette(node.id, widgetType);
    }
    // node-to-node move is committed on onDragEnd at root level
  };

  const dnd = {
    draggable: true,
    onDragStart,
    onDragOver,
    onDragLeave: onDragLeaveEvt,
    onDrop: onDropEvt,
  };

  // ── Recursive render helpers ──────────────────────────────
  const renderChildren = (ch = kids): React.ReactNode =>
    ch.map(c => (
      <CanvasNode
        key={c.id}
        node={c}
        selId={selId}
        dropTargetId={dropTargetId}
        paletteDrag={paletteDrag}
        onSel={onSel}
        onDropTarget={onDropTarget}
        onDropPalette={onDropPalette}
        onDragEndNode={onDragEndNode}
      />
    ));

  const DropZone: React.FC = () =>
    kids.length === 0
      ? <DH highlight={isDrop} palette={paletteDrag && !isDrop} />
      : <>
          {renderChildren()}
          {isDrop   && <DH highlight l="⬇ Add here" />}
          {paletteDrag && !isDrop && <DH palette l="+ drop here" />}
        </>;

  // ─── Switch on widget type ─────────────────────────────────
  switch (node.type) {

    case "scaffold": return (
      <div onClick={clk} {...dnd} style={{
        ...box, display:"flex", flexDirection:"column", flex:1,
        backgroundColor: (p["backgroundColor"] as string) || "#fff", minHeight:"100%",
      }}>
        {isSel && <WL t="scaffold" />}
        {renderChildren()}
      </div>
    );

    case "appBar": return (
      <div onClick={clk} {...dnd} style={{
        ...box,
        background: (p["backgroundColor"] as string) || "#FC6011",
        padding: "12px 16px", display:"flex", alignItems:"center",
        gap:8, minHeight: (p["toolbarHeight"] as number) || 48, flexShrink:0,
      }}>
        {isSel && <WL t="appBar" />}
        <span style={{
          color: (p["foregroundColor"] as string) || "#fff",
          fontSize:16, fontWeight:600, flex:1,
          textAlign: (p["centerTitle"] as boolean) ? "center" : "left",
        }}>
          {(p["title"] as Record<string,string>)?.data || "AppBar"}
        </span>
      </div>
    );

    case "column": return (
      <div onClick={clk} {...dnd} style={{
        ...box, display:"flex", flexDirection:"column",
        gap: (p["spacing"] as number) || 2,
        alignItems: ({ start:"flex-start", end:"flex-end", center:"center", stretch:"stretch", baseline:"baseline" } as Record<string,string>)[(p["crossAxisAlignment"] as string) || ""] || "stretch",
        justifyContent: ({ start:"flex-start", end:"flex-end", center:"center", spaceBetween:"space-between", spaceAround:"space-around", spaceEvenly:"space-evenly" } as Record<string,string>)[(p["mainAxisAlignment"] as string) || ""] || "flex-start",
        flex: (p["mainAxisSize"] as string) === "max" ? 1 : undefined,
      }}>
        {isSel && <WL t="column" />}
        <DropZone />
      </div>
    );

    case "row": return (
      <div onClick={clk} {...dnd} style={{
        ...box, display:"flex", flexDirection:"row", flexWrap:"wrap",
        gap: (p["spacing"] as number) || 4,
        alignItems: ({ start:"flex-start", end:"flex-end", center:"center", stretch:"stretch" } as Record<string,string>)[(p["crossAxisAlignment"] as string) || ""] || "center",
        justifyContent: ({ start:"flex-start", end:"flex-end", center:"center", spaceBetween:"space-between", spaceAround:"space-around", spaceEvenly:"space-evenly" } as Record<string,string>)[(p["mainAxisAlignment"] as string) || ""] || "flex-start",
      }}>
        {isSel && <WL t="row" />}
        <DropZone />
      </div>
    );

    case "container": {
      const d  = (p["decoration"] as Record<string,unknown>) || {};
      const br = (d["borderRadius"] as Record<string,number>) || {};
      const border = d["border"] as Record<string,unknown> | undefined;
      const shadow = d["boxShadow"] as Record<string,unknown> | undefined;
      return (
        <div onClick={clk} {...dnd} style={{
          ...box,
          backgroundColor: (d["color"] as string) || (p["color"] as string) || "transparent",
          width:  p["width"]  ? `${p["width"]}px`  : undefined,
          height: p["height"] ? `${p["height"]}px` : undefined,
          padding:  p["padding"]  ? `${(p["padding"] as Record<string,number>).top||0}px ${(p["padding"] as Record<string,number>).right||0}px ${(p["padding"] as Record<string,number>).bottom||0}px ${(p["padding"] as Record<string,number>).left||0}px` : undefined,
          margin:   p["margin"]   ? `${(p["margin"]  as Record<string,number>).top||0}px ${(p["margin"]  as Record<string,number>).right||0}px ${(p["margin"]  as Record<string,number>).bottom||0}px ${(p["margin"]  as Record<string,number>).left||0}px` : undefined,
          borderRadius: `${br.topLeft||0}px ${br.topRight||0}px ${br.bottomRight||0}px ${br.bottomLeft||0}px`,
          border: border ? `${(border["width"] as number)||1}px ${(border["style"] as string)||"solid"} ${(border["color"] as string)||"#E0E0E0"}` : undefined,
          boxShadow: shadow ? `${(shadow["offsetX"] as number)||0}px ${(shadow["offsetY"] as number)||2}px ${(shadow["blurRadius"] as number)||8}px ${(shadow["spreadRadius"] as number)||0}px ${(shadow["color"] as string)||"rgba(0,0,0,.1)"}` : undefined,
          display:"flex", flexDirection:"column",
          alignItems: ({ topLeft:"flex-start", topCenter:"center", topRight:"flex-end", centerLeft:"flex-start", center:"center", centerRight:"flex-end", bottomLeft:"flex-start", bottomCenter:"center", bottomRight:"flex-end" } as Record<string,string>)[(p["alignment"] as string) || ""] || "stretch",
        }}>
          {isSel && <WL t="container" />}
          <DropZone />
        </div>
      );
    }

    case "center": return (
      <div onClick={clk} {...dnd} style={{ ...box, display:"flex", alignItems:"center", justifyContent:"center", flex:1 }}>
        {isSel && <WL t="center" />}
        <DropZone />
      </div>
    );

    case "padding": {
      const pad = (p["padding"] as Record<string,number>) || { top:16, bottom:16, left:16, right:16 };
      return (
        <div onClick={clk} {...dnd} style={{ ...box, padding:`${pad.top||0}px ${pad.right||0}px ${pad.bottom||0}px ${pad.left||0}px`, display:"flex", flexDirection:"column" }}>
          {isSel && <WL t="padding" />}
          <DropZone />
        </div>
      );
    }

    case "stack": return (
      <div onClick={clk} {...dnd} style={{ ...box, position:"relative", minHeight:80 }}>
        {isSel && <WL t="stack" />}
        <DropZone />
      </div>
    );

    case "expanded": return (
      <div onClick={clk} {...dnd} style={{ ...box, flex:(p["flex"] as number)||1, display:"flex", flexDirection:"column" }}>
        {isSel && <WL t={`expanded(${(p["flex"] as number)||1})`} />}
        <DropZone />
      </div>
    );

    case "flexible": return (
      <div onClick={clk} {...dnd} style={{ ...box, flex:(p["flex"] as number)||1, display:"flex", flexDirection:"column" }}>
        {isSel && <WL t={`flexible(${(p["flex"] as number)||1})`} />}
        <DropZone />
      </div>
    );

    case "sizedBox": return (
      <div onClick={clk} {...dnd} style={{
        ...box,
        width:  p["width"]  ? `${p["width"]}px`  : undefined,
        height: (p["height"] as number) || 8,
        background: isSel ? "rgba(99,102,241,.08)" : "transparent",
        display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0,
      }}>
        {isSel && <span style={{ fontSize:9, color:"#6366f1" }}>SizedBox h:{(p["height"] as number)||8}</span>}
      </div>
    );

    case "spacer": return (
      <div onClick={clk} {...dnd} style={{
        ...box, flex:(p["flex"] as number)||1, minHeight:4,
        background: isSel ? "rgba(99,102,241,.05)" : "transparent",
      }}>
        {isSel && <span style={{ fontSize:9, color:"#6366f1", padding:"0 4px" }}>spacer</span>}
      </div>
    );

    case "wrap": return (
      <div onClick={clk} {...dnd} style={{
        ...box, display:"flex", flexWrap:"wrap",
        gap: `${(p["runSpacing"] as number)||8}px ${(p["spacing"] as number)||8}px`,
      }}>
        {isSel && <WL t="wrap" />}
        <DropZone />
      </div>
    );

    case "safeArea":
    case "sliverSafeArea": return (
      <div onClick={clk} {...dnd} style={{ ...box, padding:16, display:"flex", flexDirection:"column", flex:1 }}>
        {isSel && <WL t={node.type} />}
        <DropZone />
      </div>
    );

    case "singleChildScrollView": return (
      <div onClick={clk} {...dnd} style={{
        ...box, flex:1, overflow:"auto",
        display:"flex",
        flexDirection: (p["scrollDirection"] as string) === "horizontal" ? "row" : "column",
      }}>
        {isSel && <WL t="scrollView" />}
        <DropZone />
      </div>
    );

    case "align": return (
      <div onClick={clk} {...dnd} style={{
        ...box, display:"flex", flex:1,
        alignItems:    ({ topLeft:"flex-start", topCenter:"flex-start", topRight:"flex-start", centerLeft:"center", center:"center", centerRight:"center", bottomLeft:"flex-end", bottomCenter:"flex-end", bottomRight:"flex-end" } as Record<string,string>)[(p["alignment"] as string)||"center"] || "center",
        justifyContent:({ topLeft:"flex-start", topCenter:"center", topRight:"flex-end", centerLeft:"flex-start", center:"center", centerRight:"flex-end", bottomLeft:"flex-start", bottomCenter:"center", bottomRight:"flex-end" } as Record<string,string>)[(p["alignment"] as string)||"center"] || "center",
      }}>
        {isSel && <WL t="align" />}
        {renderChildren()}
      </div>
    );

    // ── Display ──────────────────────────────────────────────

    case "text": {
      const s = (p["style"] as Record<string,unknown>) || {};
      const fw: Record<string,number> = { w700:700, w800:800, w900:900, w600:600, w500:500, bold:700, w400:400, w300:300 };
      return (
        <div onClick={clk} {...dnd} style={{ ...box, display:"inline-block" }}>
          {isSel && <WL t="text" c="#ec4899" />}
          <span style={{
            fontSize:   (s["fontSize"]  as number) || 14,
            fontWeight: fw[(s["fontWeight"] as string)] || 400,
            color:      (s["color"]     as string) || "#121212",
            fontStyle:  (s["fontStyle"] as string) === "italic" ? "italic" : "normal",
            textDecoration: ({ underline:"underline", lineThrough:"line-through", overline:"overline", none:"none" } as Record<string,string>)[(s["decoration"] as string)] || "none",
            letterSpacing: (s["letterSpacing"] as number) ? `${s["letterSpacing"]}px` : undefined,
          }}>
            {(p["data"] as string) || "Text"}
          </span>
        </div>
      );
    }

    case "selectableText": return (
      <div onClick={clk} {...dnd} style={{ ...box, display:"inline-block", userSelect:"text" }}>
        {isSel && <WL t="selectableText" c="#10b981" />}
        <span style={{ fontSize:((p["style"] as Record<string,unknown>)?.["fontSize"] as number)||14, color:((p["style"] as Record<string,unknown>)?.["color"] as string)||"#121212" }}>
          {(p["data"] as string) || "Selectable text"}
        </span>
      </div>
    );

    case "icon": return (
      <div onClick={clk} {...dnd} style={{
        ...box, display:"inline-flex", alignItems:"center", justifyContent:"center",
        width:(p["size"] as number)||24, height:(p["size"] as number)||24,
      }}>
        {isSel && <WL t="icon" c="#ec4899" />}
        <MatIcon n={p["icon"] as string} sz={(p["size"] as number)||24} cl={(p["color"] as string)||"#121212"} />
      </div>
    );

    case "image": return (
      <div onClick={clk} {...dnd} style={{
        ...box, width:(p["width"] as number)||200, height:(p["height"] as number)||120,
        backgroundColor:"#E8E8E8", borderRadius:4,
        display:"flex", alignItems:"center", justifyContent:"center",
        overflow:"hidden", flexShrink:0,
      }}>
        {isSel && <WL t="image" c="#ec4899" />}
        <span style={{ fontSize:11, color:"#999" }}>
          🖼 {(p["src"] as string)?.split("/").pop() || "img"}
        </span>
      </div>
    );

    case "circleAvatar": return (
      <div onClick={clk} {...dnd} style={{
        ...box,
        width:  ((p["radius"] as number)||24) * 2,
        height: ((p["radius"] as number)||24) * 2,
        borderRadius:"50%",
        backgroundColor: (p["backgroundColor"] as string) || "#E0E0E0",
        display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0,
      }}>
        {isSel && <WL t="avatar" c="#ec4899" />}
        <span style={{ fontSize:16 }}>👤</span>
      </div>
    );

    case "card": {
      const br = ((p["shape"] as Record<string,unknown>)?.["borderRadius"] as Record<string,number>) || {};
      return (
        <div onClick={clk} {...dnd} style={{
          ...box,
          background: (p["color"] as string) || "#fff",
          borderRadius: `${br.topLeft||8}px ${br.topRight||8}px ${br.bottomRight||8}px ${br.bottomLeft||8}px`,
          boxShadow: `0 ${(p["elevation"] as number)||4}px ${((p["elevation"] as number)||4)*2}px rgba(0,0,0,.1)`,
          overflow:"hidden",
        }}>
          {isSel && <WL t="card" c="#ec4899" />}
          <DropZone />
        </div>
      );
    }

    case "clipRRect": {
      const br = (p["borderRadius"] as Record<string,number>) || {};
      return (
        <div onClick={clk} {...dnd} style={{ ...box, borderRadius:`${br.topLeft||12}px ${br.topRight||12}px ${br.bottomRight||12}px ${br.bottomLeft||12}px`, overflow:"hidden" }}>
          {isSel && <WL t="clipRRect" c="#ec4899" />}
          {renderChildren()}
        </div>
      );
    }

    case "clipOval": return (
      <div onClick={clk} {...dnd} style={{ ...box, borderRadius:"50%", overflow:"hidden" }}>
        {isSel && <WL t="clipOval" c="#ec4899" />}
        {renderChildren()}
      </div>
    );

    case "coloredBox": return (
      <div onClick={clk} {...dnd} style={{ ...box, backgroundColor:(p["color"] as string)||"#F0F0F0" }}>
        {isSel && <WL t="coloredBox" c="#ec4899" />}
        <DropZone />
      </div>
    );

    case "opacity":
    case "sliverOpacity": return (
      <div onClick={clk} {...dnd} style={{ ...box, opacity: (p["opacity"] as number) ?? 0.5 }}>
        {isSel && <WL t={node.type} c="#ec4899" />}
        <DropZone />
      </div>
    );

    case "visibility":
    case "sliverVisibility": return (
      <div onClick={clk} {...dnd} style={{ ...box, opacity: (p["visible"] as boolean) === false ? 0.2 : 1 }}>
        {isSel && <WL t={node.type} c="#ec4899" />}
        <DropZone />
      </div>
    );

    case "hero": return (
      <div onClick={clk} {...dnd} style={{ ...box }}>
        {isSel && <WL t={`hero(${(p["tag"] as string)||"?"})`} c="#ec4899" />}
        {renderChildren()}
      </div>
    );

    case "divider": return (
      <div onClick={clk} {...dnd} style={{
        ...box, width:"100%", height:(p["height"] as number)||1,
        backgroundColor:(p["color"] as string)||"#E0E0E0",
      }}>
        {isSel && <WL t="divider" c="#ec4899" />}
      </div>
    );

    case "verticalDivider": return (
      <div onClick={clk} {...dnd} style={{
        ...box, width:(p["width"] as number)||1, height:"100%",
        backgroundColor:(p["color"] as string)||"#E0E0E0",
      }}>
        {isSel && <WL t="vDivider" c="#10b981" />}
      </div>
    );

    case "conditional": return (
      <div onClick={clk} {...dnd} style={{ ...box, padding:8, border:"1px dashed #6366f188", borderRadius:6 }}>
        {isSel && <WL t="conditional" c="#ec4899" />}
        <span style={{ fontSize:10, color:"#6366f1", padding:"2px 6px", background:"#EEF2FF", borderRadius:4 }}>
          if {(p["conditionKey"] as string) || "condition"}
        </span>
      </div>
    );

    case "setValue": return (
      <div onClick={clk} {...dnd} style={{ ...box, padding:8, border:"1px dashed #10b98188", borderRadius:6, backgroundColor:"#F0FDF4" }}>
        {isSel && <WL t="setValue" c="#10b981" />}
        <span style={{ fontSize:10, color:"#10b981", padding:"2px 6px" }}>📦 Set State Values</span>
        <div style={{ marginTop:4 }}><DropZone /></div>
      </div>
    );

    // ── Interactive ───────────────────────────────────────────

    case "circularProgressIndicator": return (
      <div onClick={clk} {...dnd} style={{ ...box, display:"flex", alignItems:"center", justifyContent:"center", width:36, height:36 }}>
        {isSel && <WL t="spinner" />}
        <div style={{
          width:28, height:28,
          border:`${(p["strokeWidth"] as number)||4}px solid ${(p["backgroundColor"] as string)||"#F0F0F0"}`,
          borderTopColor:(p["color"] as string)||"#FC6011",
          borderRadius:"50%", animation:"spin 1s linear infinite",
        }} />
      </div>
    );

    case "linearProgressIndicator": return (
      <div onClick={clk} {...dnd} style={{
        ...box, width:"100%", height:(p["minHeight"] as number)||4,
        backgroundColor:(p["backgroundColor"] as string)||"#E0E0E0", borderRadius:2,
      }}>
        {isSel && <WL t="linearProgress" />}
        <div style={{
          width:`${((p["value"] as number)||0.5)*100}%`,
          height:"100%", backgroundColor:(p["color"] as string)||"#FC6011", borderRadius:2,
        }} />
      </div>
    );

    case "elevatedButton":
    case "filledButton": return (
      <div onClick={clk} {...dnd} style={{
        ...box,
        backgroundColor: ((p["style"] as Record<string,unknown>)?.["backgroundColor"] as string) || "#FC6011",
        padding:"10px 20px",
        borderRadius: ((p["style"] as Record<string,unknown>)?.["borderRadius"] as number) || 8,
        display:"flex", alignItems:"center", justifyContent:"center",
      }}>
        {isSel && <WL t={node.type} />}
        {kids.length === 0
          ? <span style={{ color:"#fff", fontSize:14, fontWeight:600 }}>Button</span>
          : renderChildren()
        }
      </div>
    );

    case "outlinedButton": return (
      <div onClick={clk} {...dnd} style={{
        ...box,
        border: `${((p["style"] as Record<string,unknown>)?.["side"] as Record<string,unknown>)?.["width"] as number || 2}px solid ${((p["style"] as Record<string,unknown>)?.["side"] as Record<string,unknown>)?.["color"] as string || ((p["style"] as Record<string,unknown>)?.["foregroundColor"] as string) || "#FC6011"}`,
        backgroundColor:"transparent", padding:"10px 20px",
        borderRadius: ((p["style"] as Record<string,unknown>)?.["borderRadius"] as number) || 8,
        display:"flex", alignItems:"center", justifyContent:"center",
      }}>
        {isSel && <WL t="outlinedButton" />}
        {kids.length === 0
          ? <span style={{ color:((p["style"] as Record<string,unknown>)?.["foregroundColor"] as string)||"#FC6011", fontSize:14 }}>Outlined</span>
          : renderChildren()
        }
      </div>
    );

    case "textButton": return (
      <div onClick={clk} {...dnd} style={{ ...box, padding:"8px", display:"inline-flex", alignItems:"center", justifyContent:"center" }}>
        {isSel && <WL t="textButton" />}
        {kids.length === 0
          ? <span style={{ color:((p["style"] as Record<string,unknown>)?.["foregroundColor"] as string)||"#FC6011", fontSize:14 }}>Text Button</span>
          : renderChildren()
        }
      </div>
    );

    case "floatingActionButton": return (
      <div onClick={clk} {...dnd} style={{
        ...box,
        width: (p["mini"] as boolean) ? 40 : 56,
        height:(p["mini"] as boolean) ? 40 : 56,
        borderRadius: (p["mini"] as boolean) ? 14 : 16,
        backgroundColor:(p["backgroundColor"] as string)||"#FC6011",
        display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0,
      }}>
        {isSel && <WL t="FAB" />}
        <MatIcon
          n={((p["child"] as Record<string,unknown>)?.["icon"] as string) || "add"}
          sz={22}
          cl={(p["foregroundColor"] as string) || "#fff"}
        />
      </div>
    );

    case "iconButton": return (
      <div onClick={clk} {...dnd} style={{ ...box, padding:8, display:"inline-flex", alignItems:"center", justifyContent:"center" }}>
        {isSel && <WL t="iconButton" />}
        <MatIcon
          n={((p["icon"] as Record<string,unknown>)?.["icon"] as string) || "home"}
          sz={(p["iconSize"] as number)||24}
          cl={(p["color"] as string)||"#121212"}
        />
      </div>
    );

    case "gestureDetector":
    case "inkWell": return (
      <div onClick={clk} {...dnd} style={{
        ...box,
        border: isSel ? undefined : "1px dashed #f59e0b44",
        cursor:"pointer",
      }}>
        {isSel && <WL t={node.type} c="#f59e0b" />}
        <DropZone />
      </div>
    );

    case "textField": {
      const d = (p["decoration"] as Record<string,unknown>) || {};
      return (
        <div onClick={clk} {...dnd} style={{ ...box, width:"100%" }}>
          {isSel && <WL t="textField" />}
          {(d["labelText"] as string) && (
            <div style={{ fontSize:11, color:"#FC6011", marginBottom:2 }}>{d["labelText"] as string}</div>
          )}
          <div style={{
            border: (d["border"] as string) === "outline" ? `1.5px solid ${(d["enabledBorderColor"] as string)||"#E0E0E0"}` : "none",
            borderBottom: (d["border"] as string) === "underline" ? `1.5px solid ${(d["enabledBorderColor"] as string)||"#E0E0E0"}` : undefined,
            borderRadius: (d["borderRadius"] as number) || 8,
            padding: `${((d["contentPadding"] as Record<string,number>)?.top)||10}px ${((d["contentPadding"] as Record<string,number>)?.right)||14}px ${((d["contentPadding"] as Record<string,number>)?.bottom)||10}px ${((d["contentPadding"] as Record<string,number>)?.left)||14}px`,
            backgroundColor:(d["fillColor"] as string) || "#F9F9F9",
            fontSize:14, color:"#BDBDBD",
          }}>
            {(d["hintText"] as string) || (p["initialValue"] as string) || "TextField"}
          </div>
          {(d["helperText"] as string) && <div style={{ fontSize:11, color:"#9CA3AF", marginTop:2 }}>{d["helperText"] as string}</div>}
          {(d["errorText"]  as string) && <div style={{ fontSize:11, color:"#EF4444",  marginTop:2 }}>{d["errorText"]  as string}</div>}
        </div>
      );
    }

    case "autoComplete": return (
      <div onClick={clk} {...dnd} style={{ ...box, width:"100%" }}>
        {isSel && <WL t="autoComplete" />}
        <div style={{ border:"1.5px solid #E0E0E0", borderRadius:8, padding:"10px 14px", backgroundColor:"#F9F9F9", fontSize:14, color:"#BDBDBD", display:"flex", justifyContent:"space-between" }}>
          <span>{(p["initialValue"] as string)||"Search..."}</span>
          <span>▾</span>
        </div>
      </div>
    );

    case "dropdownMenu": return (
      <div onClick={clk} {...dnd} style={{ ...box, width:(p["width"] as number)||"100%" as unknown as number }}>
        {isSel && <WL t="dropdownMenu" />}
        <div style={{ border:"1.5px solid #E0E0E0", borderRadius:8, padding:"10px 14px", backgroundColor:"#F9F9F9", fontSize:14, color:"#BDBDBD", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <span>{(p["hintText"] as string)||"Select..."}</span>
          <MatIcon n="keyboard_arrow_down" sz={18} cl="#9CA3AF" />
        </div>
      </div>
    );

    case "chip": return (
      <div onClick={clk} {...dnd} style={{
        ...box, display:"inline-flex", alignItems:"center",
        backgroundColor:(p["backgroundColor"] as string)||"#F0F0F0",
        borderRadius:20,
        padding:`${((p["padding"] as Record<string,number>)?.top)||4}px ${((p["padding"] as Record<string,number>)?.right)||12}px ${((p["padding"] as Record<string,number>)?.bottom)||4}px ${((p["padding"] as Record<string,number>)?.left)||12}px`,
        fontSize:13, gap:4,
        border:(p["selected"] as boolean) ? "1.5px solid #FC6011" : undefined,
      }}>
        {isSel && <WL t="chip" c="#f59e0b" />}
        {(p["selected"] as boolean) && <span style={{ color:"#FC6011", fontSize:12 }}>✓</span>}
        {((p["label"] as Record<string,string>)?.data) || "Chip"}
      </div>
    );

    case "listTile": return (
      <div onClick={clk} {...dnd} style={{
        ...box, display:"flex", alignItems:"center",
        padding:`${((p["contentPadding"] as Record<string,number>)?.top)||12}px ${((p["contentPadding"] as Record<string,number>)?.right)||16}px ${((p["contentPadding"] as Record<string,number>)?.bottom)||12}px ${((p["contentPadding"] as Record<string,number>)?.left)||16}px`,
        gap:(p["horizontalTitleGap"] as number)||16,
        backgroundColor:(p["tileColor"] as string)||"transparent", width:"100%",
      }}>
        {isSel && <WL t="listTile" c="#f59e0b" />}
        <div style={{ width:36, height:36, backgroundColor:"#F0F0F0", borderRadius:4, flexShrink:0 }} />
        <div style={{ flex:1 }}>
          <div style={{ fontSize:14, fontWeight:500, color:(p["textColor"] as string)||"#121212" }}>
            {((p["title"] as Record<string,string>)?.data) || "List Item"}
          </div>
          {(p["subtitle"] as Record<string,string>)?.data && (
            <div style={{ fontSize:12, color:"#6B7280" }}>{(p["subtitle"] as Record<string,string>).data}</div>
          )}
        </div>
        <span style={{ color:"#BDBDBD" }}>›</span>
      </div>
    );

    case "listView": return (
      <div onClick={clk} {...dnd} style={{
        ...box, display:"flex",
        flexDirection:(p["scrollDirection"] as string)==="horizontal" ? "row" : "column",
        gap:4, overflow:"auto", flex:1,
      }}>
        {isSel && <WL t="listView" c="#f59e0b" />}
        <DropZone />
      </div>
    );

    case "gridView": return (
      <div onClick={clk} {...dnd} style={{
        ...box, display:"grid",
        gridTemplateColumns:`repeat(${(p["crossAxisCount"] as number)||2},1fr)`,
        gap:(p["crossAxisSpacing"] as number)||8,
      }}>
        {isSel && <WL t="gridView" c="#10b981" />}
        <DropZone />
      </div>
    );

    case "pageView": return (
      <div onClick={clk} {...dnd} style={{
        ...box, display:"flex", flexDirection:"row", overflow:"hidden", flex:1, backgroundColor:"#F9F9F9",
      }}>
        {isSel && <WL t="pageView" c="#f59e0b" />}
        <DropZone />
      </div>
    );

    case "bottomNavigationBar": {
      const items = (p["items"] as Array<Record<string,unknown>>) || [
        { icon:{ icon:"home" }, label:"Home" },
        { icon:{ icon:"search" }, label:"Search" },
        { icon:{ icon:"person" }, label:"Profile" },
      ];
      const ci = (p["currentIndex"] as number)||0;
      return (
        <div onClick={clk} {...dnd} style={{
          ...box, display:"flex",
          backgroundColor:(p["backgroundColor"] as string)||"#fff",
          borderTop:"1px solid #E0E0E0", padding:"8px 0", flexShrink:0,
        }}>
          {isSel && <WL t="bottomNav" />}
          {items.map((item, i) => (
            <div key={i} style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:2 }}>
              <MatIcon
                n={((item["icon"] as Record<string,string>)?.["icon"]) || "home"}
                sz={(p["iconSize"] as number)||22}
                cl={i === ci ? (p["selectedItemColor"] as string)||"#FC6011" : (p["unselectedItemColor"] as string)||"#BDBDBD"}
              />
              <span style={{ fontSize:10, color: i === ci ? (p["selectedItemColor"] as string)||"#FC6011" : (p["unselectedItemColor"] as string)||"#BDBDBD" }}>
                {(item["label"] as string) || `Tab ${i+1}`}
              </span>
            </div>
          ))}
        </div>
      );
    }

    case "slider": return (
      <div onClick={clk} {...dnd} style={{ ...box, padding:"8px 0" }}>
        {isSel && <WL t="slider" c="#f59e0b" />}
        <div style={{ display:"flex", alignItems:"center", gap:8 }}>
          <span style={{ fontSize:11, color:"#9CA3AF" }}>{(p["min"] as number)||0}</span>
          <div style={{ flex:1, height:4, backgroundColor:(p["inactiveColor"] as string)||"#E0E0E0", borderRadius:2, position:"relative" }}>
            <div style={{
              width:`${(((p["value"] as number)||0.5) - ((p["min"] as number)||0)) / (((p["max"] as number)||1) - ((p["min"] as number)||0)) * 100}%`,
              height:"100%", backgroundColor:(p["activeColor"] as string)||"#FC6011", borderRadius:2,
            }} />
            <div style={{
              position:"absolute", top:"50%",
              left:`${(((p["value"] as number)||0.5) - ((p["min"] as number)||0)) / (((p["max"] as number)||1) - ((p["min"] as number)||0)) * 100}%`,
              transform:"translate(-50%,-50%)",
              width:16, height:16, borderRadius:"50%",
              backgroundColor:(p["thumbColor"] as string)||"#FC6011",
            }} />
          </div>
          <span style={{ fontSize:11, color:"#9CA3AF" }}>{(p["max"] as number)||1}</span>
        </div>
      </div>
    );

    case "switch": return (
      <div onClick={clk} {...dnd} style={{ ...box, display:"inline-flex", alignItems:"center" }}>
        {isSel && <WL t="switch" c="#f59e0b" />}
        <div style={{
          width:44, height:24, borderRadius:12,
          backgroundColor: (p["value"] as boolean) ? (p["activeTrackColor"] as string)||"#FC6011" : (p["inactiveTrackColor"] as string)||"#BDBDBD",
          position:"relative",
        }}>
          <div style={{
            position:"absolute", top:2, left:(p["value"] as boolean) ? 22 : 2,
            width:20, height:20, borderRadius:"50%",
            backgroundColor:"#fff", transition:"left .2s",
          }} />
        </div>
      </div>
    );

    case "checkBox": return (
      <div onClick={clk} {...dnd} style={{
        ...box, display:"inline-flex", alignItems:"center", justifyContent:"center",
        width:24, height:24,
        border:`2px solid ${(p["value"] as boolean) ? (p["activeColor"] as string)||"#FC6011" : "#E0E0E0"}`,
        borderRadius:4,
        backgroundColor: (p["value"] as boolean) ? (p["activeColor"] as string)||"#FC6011" : "transparent",
      }}>
        {isSel && <WL t="checkBox" c="#f59e0b" />}
        {(p["value"] as boolean) && <span style={{ color:(p["checkColor"] as string)||"#fff", fontSize:14 }}>✓</span>}
      </div>
    );

    case "radioGroup": return (
      <div onClick={clk} {...dnd} style={{ ...box, padding:8 }}>
        {isSel && <WL t="radioGroup" c="#f59e0b" />}
        <div style={{ display:"flex", gap:12, flexWrap:"wrap" }}>
          {["Option 1","Option 2","Option 3"].map((o, i) => (
            <div key={i} style={{ display:"flex", alignItems:"center", gap:4, fontSize:13 }}>
              <div style={{
                width:16, height:16, borderRadius:"50%",
                border:`2px solid ${i===0 ? (p["activeColor"] as string)||"#FC6011" : "#E0E0E0"}`,
                display:"flex", alignItems:"center", justifyContent:"center",
              }}>
                {i === 0 && <div style={{ width:8, height:8, borderRadius:"50%", backgroundColor:(p["activeColor"] as string)||"#FC6011" }} />}
              </div>
              {o}
            </div>
          ))}
        </div>
      </div>
    );

    case "tabBar": return (
      <div onClick={clk} {...dnd} style={{
        ...box, display:"flex",
        borderBottom:`${(p["indicatorWeight"] as number)||2}px solid ${(p["indicatorColor"] as string)||"#FC6011"}`,
        backgroundColor:"#fff",
      }}>
        {isSel && <WL t="tabBar" />}
        {((p["tabs"] as Array<Record<string,string>>) || [{ text:"Tab 1" }, { text:"Tab 2" }]).map((t, i) => (
          <div key={i} style={{
            padding:"8px 16px", fontSize:13, fontWeight:600,
            color: i===0 ? (p["labelColor"] as string)||"#FC6011" : (p["unselectedLabelColor"] as string)||"#9CA3AF",
          }}>
            {t.text || `Tab ${i+1}`}
          </div>
        ))}
      </div>
    );

    case "sliverAppBar": return (
      <div onClick={clk} {...dnd} style={{
        ...box,
        background:(p["backgroundColor"] as string)||"#FC6011",
        padding:"12px 16px", display:"flex", alignItems:"center", gap:8,
        minHeight: (p["expandedHeight"] as number) || 56,
      }}>
        {isSel && <WL t="sliverAppBar" />}
        <span style={{ color:(p["foregroundColor"] as string)||"#fff", fontSize:16, fontWeight:600, flex:1 }}>
          {((p["title"] as Record<string,string>)?.data) || "SliverAppBar"}
        </span>
        <span style={{ fontSize:10, color:"rgba(255,255,255,.7)", background:"rgba(0,0,0,.2)", padding:"2px 6px", borderRadius:8 }}>sliver</span>
      </div>
    );

    case "sliverGrid": return (
      <div onClick={clk} {...dnd} style={{
        ...box, display:"grid",
        gridTemplateColumns:`repeat(${(p["crossAxisCount"] as number)||2},1fr)`,
        gap:(p["crossAxisSpacing"] as number)||8, padding:4,
      }}>
        {isSel && <WL t="sliverGrid" c="#f59e0b" />}
        <DropZone />
      </div>
    );

    case "sliverFillRemaining": return (
      <div onClick={clk} {...dnd} style={{ ...box, flex:1, display:"flex", flexDirection:"column", border:"1px dashed #f59e0b44" }}>
        {isSel && <WL t="sliverFillRemaining" c="#f59e0b" />}
        <DropZone />
      </div>
    );

    case "customScrollView": return (
      <div onClick={clk} {...dnd} style={{ ...box, flex:1, overflow:"auto", display:"flex", flexDirection:"column" }}>
        {isSel && <WL t="customScrollView" c="#10b981" />}
        <DropZone />
      </div>
    );

    case "dynamicView": return (
      <div onClick={clk} {...dnd} style={{ ...box, padding:12, border:"1px solid #6366f144", borderRadius:8, backgroundColor:"#EEF2FF10" }}>
        {isSel && <WL t="dynamicView" c="#6366f1" />}
        <div style={{ display:"flex", alignItems:"center", gap:6, marginBottom:6 }}>
          <span>🌐</span>
          <span style={{ fontSize:11, color:"#6366f1", fontWeight:600 }}>DynamicView</span>
        </div>
        <div style={{ fontSize:10, color:"#818CF8", fontFamily:"monospace", backgroundColor:"#1E1B4B", padding:"4px 8px", borderRadius:4 }}>
          GET {(p["request"] as Record<string,string>)?.url || "https://api.example.com"}
        </div>
        {(p["targetPath"] as string) && <div style={{ fontSize:10, color:"#6B7280", marginTop:4 }}>→ {p["targetPath"] as string}</div>}
      </div>
    );

    case "networkWidget": return (
      <div onClick={clk} {...dnd} style={{ ...box, padding:12, border:"1px solid #f59e0b44", borderRadius:8, backgroundColor:"#FFFBEB" }}>
        {isSel && <WL t="networkWidget" c="#f59e0b" />}
        <div style={{ display:"flex", alignItems:"center", gap:6 }}>
          <span>📡</span>
          <span style={{ fontSize:11, color:"#f59e0b", fontWeight:600 }}>NetworkWidget</span>
        </div>
        <div style={{ fontSize:10, color:"#9CA3AF", fontFamily:"monospace", marginTop:4 }}>
          GET {(p["request"] as Record<string,string>)?.url || "https://api..."}
        </div>
      </div>
    );

    case "webView": return (
      <div onClick={clk} {...dnd} style={{ ...box, width:"100%", height:200, border:"1px solid #E0E0E0", borderRadius:8, overflow:"hidden", backgroundColor:(p["backgroundColor"] as string)||"#fff" }}>
        {isSel && <WL t="webView" c="#f59e0b" />}
        <div style={{ padding:"8px 12px", backgroundColor:"#F3F4F6", borderBottom:"1px solid #E0E0E0", display:"flex", alignItems:"center", gap:8 }}>
          <div style={{ display:"flex", gap:4 }}>
            {["#EF4444","#F59E0B","#10B981"].map(c => (
              <div key={c} style={{ width:10, height:10, borderRadius:"50%", backgroundColor:c }} />
            ))}
          </div>
          <div style={{ flex:1, backgroundColor:"#fff", borderRadius:4, padding:"3px 8px", fontSize:11, color:"#6B7280", border:"1px solid #E0E0E0" }}>
            {(p["url"] as string) || "https://example.com"}
          </div>
        </div>
        <div style={{ display:"flex", alignItems:"center", justifyContent:"center", height:150, color:"#9CA3AF", fontSize:12 }}>
          🌐 WebView
        </div>
      </div>
    );

    case "table": return (
      <div onClick={clk} {...dnd} style={{ ...box, width:"100%" }}>
        {isSel && <WL t="table" c="#10b981" />}
        <DropZone />
      </div>
    );

    case "tableRow": return (
      <div onClick={clk} {...dnd} style={{ ...box, display:"flex", backgroundColor:(p["color"] as string)||"transparent", borderBottom:"1px solid #E0E0E0" }}>
        {isSel && <WL t="tableRow" c="#10b981" />}
        {kids.length === 0
          ? <div style={{ padding:8, fontSize:11, color:"#9CA3AF" }}>→ Drop TableCell here</div>
          : renderChildren()
        }
      </div>
    );

    case "tableCell": return (
      <div onClick={clk} {...dnd} style={{
        ...box, flex:1, padding:8, borderRight:"1px solid #E0E0E0",
        display:"flex",
        alignItems:({ top:"flex-start", middle:"center", bottom:"flex-end", fill:"stretch" } as Record<string,string>)[(p["verticalAlignment"] as string)] || "center",
      }}>
        {isSel && <WL t="tableCell" c="#10b981" />}
        <DropZone />
      </div>
    );

    // ── Default fallback ──────────────────────────────────────
    default: return (
      <div onClick={clk} {...dnd} style={{ ...box, padding:"8px 12px", backgroundColor:"#F3F4F6", borderRadius:6, fontSize:12, color:"#6B7280" }}>
        {isSel && <WL t={node.type} />}
        <span style={{ opacity:.7 }}>{node.type}</span>
        {def?.kids && <div style={{ marginTop:4 }}><DropZone /></div>}
      </div>
    );
  }
};
