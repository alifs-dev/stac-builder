// ============================================================
// STAC BUILDER — CanvasNode Component
// Renders widgets on the phone canvas with full drag & drop
// Material 3 themed rendering using CSS class modules
// ============================================================

import React from "react";
import type { WidgetNode } from "../types";
import { getDef } from "../registry/widgets";
import {
  startNodeDrag, handleDragOver, handleDragLeave,
  getDraggedWidgetType, isPaletteDragActive,
} from "../dnd/engine";

// ─── Sub-components ───────────────────────────────────────────

interface WLProps { t: string; c?: string }
const WL: React.FC<WLProps> = ({ t, c = "#FC6011" }) => (
  <div className="m3-widget-label" style={{ backgroundColor: c }}>{t}</div>
);

interface DHProps { l?: string; highlight?: boolean; palette?: boolean }
const DH: React.FC<DHProps> = ({ l = "Drop here", highlight = false, palette = false }) => (
  <div className={`m3-drop-zone${highlight ? " highlighted" : palette ? " palette" : ""}`}>
    {highlight ? "⬇ Drop here" : palette ? "+ drop here" : l}
  </div>
);

// Material icon map (emoji fallbacks)
const MI: Record<string, string> = {
  home: "⌂", search: "🔍", person: "👤", settings: "⚙", notifications: "🔔",
  favorite: "♥", star: "★", add: "+", remove: "−", close: "✕", check: "✓",
  menu: "☰", delete: "🗑", arrow_back: "←", arrow_forward: "→",
  shopping_cart: "🛒", location_on: "📍", email: "✉", phone: "📞",
  lock: "🔒", camera_alt: "📷", edit: "✎", share: "↗", check_circle: "✓",
  keyboard_arrow_down: "⌄", access_time: "⏱", delivery_dining: "🚚",
  credit_card: "💳", fastfood: "🍔", restaurant: "🍽", favorite_border: "♡",
};

interface MIProps { n?: string; sz?: number; cl?: string }
const MatIcon: React.FC<MIProps> = ({ n = "", sz = 24, cl = "#49454F" }) => (
  <span style={{
    fontSize: sz * 0.75, color: cl,
    display: "inline-flex", width: sz, height: sz,
    alignItems: "center", justifyContent: "center", flexShrink: 0,
    userSelect: "none",
  }}>
    {MI[n] ?? n.charAt(0) ?? "◆"}
  </span>
);

// ─── Main CanvasNode props ────────────────────────────────────

export interface CanvasNodeProps {
  node: WidgetNode;
  selId: string | null;
  dropTargetId: string | null;
  paletteDrag: boolean;
  onSel: (id: string) => void;
  onDropTarget: (id: string) => void;
  onDropPalette: (parentId: string, widgetType: string) => void;
  onDragEndNode: () => void;
}

export const CanvasNode: React.FC<CanvasNodeProps> = ({
  node, selId, dropTargetId, paletteDrag,
  onSel, onDropTarget, onDropPalette, onDragEndNode,
}) => {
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
  const clk = (e: React.MouseEvent) => { e.stopPropagation(); onSel(node.id); };

  const onDragStart = (e: React.DragEvent) => {
    e.stopPropagation();
    if (!isPaletteDragActive()) {
      const label = def?.label ?? node.type;
      const icon = def?.icon ?? "◆";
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
    if (widgetType) onDropPalette(node.id, widgetType);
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
        {isDrop && <DH highlight l="⬇ Add here" />}
        {paletteDrag && !isDrop && <DH palette l="+ drop here" />}
      </>;

  // ─── Helpers ─────────────────────────────────────
  const pStr = (key: string, def = "") => (p[key] as string) || def;
  const pNum = (key: string, def = 0) => (p[key] as number) ?? def;
  const pBool = (key: string, def = false) => (p[key] as boolean) ?? def;

  // ─── Switch on widget type ─────────────────────────────────
  switch (node.type) {

    // ── Layout ─────────────────────────────────────────────────

    case "scaffold": return (
      <div onClick={clk} {...dnd} className={selClass} style={{
        display: "flex", flexDirection: "column", flex: 1,
        backgroundColor: pStr("backgroundColor", "#FAFAFA"), minHeight: "100%",
      }}>
        {isSel && <WL t="scaffold" />}
        {renderChildren()}
      </div>
    );

    case "column": return (
      <div onClick={clk} {...dnd} className={selClass} style={{
        display: "flex", flexDirection: "column",
        gap: pNum("spacing", 0),
        alignItems: ({ start: "flex-start", end: "flex-end", center: "center", stretch: "stretch", baseline: "baseline" } as Record<string, string>)[pStr("crossAxisAlignment")] || "stretch",
        justifyContent: ({ start: "flex-start", end: "flex-end", center: "center", spaceBetween: "space-between", spaceAround: "space-around", spaceEvenly: "space-evenly" } as Record<string, string>)[pStr("mainAxisAlignment")] || "flex-start",
        flex: pStr("mainAxisSize") === "max" ? 1 : undefined,
      }}>
        {isSel && <WL t="column" c="#10b981" />}
        <DropZone />
      </div>
    );

    case "row": return (
      <div onClick={clk} {...dnd} className={selClass} style={{
        display: "flex", flexDirection: "row", flexWrap: "wrap",
        gap: pNum("spacing", 4),
        alignItems: ({ start: "flex-start", end: "flex-end", center: "center", stretch: "stretch" } as Record<string, string>)[pStr("crossAxisAlignment")] || "center",
        justifyContent: ({ start: "flex-start", end: "flex-end", center: "center", spaceBetween: "space-between", spaceAround: "space-around", spaceEvenly: "space-evenly" } as Record<string, string>)[pStr("mainAxisAlignment")] || "flex-start",
      }}>
        {isSel && <WL t="row" c="#10b981" />}
        <DropZone />
      </div>
    );

    case "container": {
      const d = (p["decoration"] as Record<string, unknown>) || {};
      const br = (d["borderRadius"] as Record<string, number>) || {};
      const border = d["border"] as Record<string, unknown> | undefined;
      const shadow = d["boxShadow"] as Record<string, unknown> | undefined;
      return (
        <div onClick={clk} {...dnd} className={selClass} style={{
          backgroundColor: (d["color"] as string) || (p["color"] as string) || "transparent",
          width: p["width"] ? `${p["width"]}px` : undefined,
          height: p["height"] ? `${p["height"]}px` : undefined,
          padding: p["padding"] ? `${(p["padding"] as Record<string, number>).top || 0}px ${(p["padding"] as Record<string, number>).right || 0}px ${(p["padding"] as Record<string, number>).bottom || 0}px ${(p["padding"] as Record<string, number>).left || 0}px` : undefined,
          margin: p["margin"] ? `${(p["margin"] as Record<string, number>).top || 0}px ${(p["margin"] as Record<string, number>).right || 0}px ${(p["margin"] as Record<string, number>).bottom || 0}px ${(p["margin"] as Record<string, number>).left || 0}px` : undefined,
          borderRadius: `${br.topLeft || 0}px ${br.topRight || 0}px ${br.bottomRight || 0}px ${br.bottomLeft || 0}px`,
          border: border ? `${(border["width"] as number) || 1}px ${(border["style"] as string) || "solid"} ${(border["color"] as string) || "#E0E0E0"}` : undefined,
          boxShadow: shadow ? `${(shadow["offsetX"] as number) || 0}px ${(shadow["offsetY"] as number) || 2}px ${(shadow["blurRadius"] as number) || 8}px ${(shadow["spreadRadius"] as number) || 0}px ${(shadow["color"] as string) || "rgba(0,0,0,.1)"}` : undefined,
          display: "flex", flexDirection: "column",
          alignItems: ({ topLeft: "flex-start", topCenter: "center", topRight: "flex-end", centerLeft: "flex-start", center: "center", centerRight: "flex-end", bottomLeft: "flex-start", bottomCenter: "center", bottomRight: "flex-end" } as Record<string, string>)[pStr("alignment")] || "stretch",
        }}>
          {isSel && <WL t="container" c="#10b981" />}
          <DropZone />
        </div>
      );
    }

    case "center": return (
      <div onClick={clk} {...dnd} className={selClass} style={{ display: "flex", alignItems: "center", justifyContent: "center", flex: 1 }}>
        {isSel && <WL t="center" c="#10b981" />}
        <DropZone />
      </div>
    );

    case "padding": {
      const pad = (p["padding"] as Record<string, number>) || { top: 16, bottom: 16, left: 16, right: 16 };
      return (
        <div onClick={clk} {...dnd} className={selClass} style={{ padding: `${pad.top || 0}px ${pad.right || 0}px ${pad.bottom || 0}px ${pad.left || 0}px`, display: "flex", flexDirection: "column" }}>
          {isSel && <WL t="padding" c="#10b981" />}
          <DropZone />
        </div>
      );
    }

    case "stack": return (
      <div onClick={clk} {...dnd} className={selClass} style={{ position: "relative", minHeight: 80 }}>
        {isSel && <WL t="stack" c="#10b981" />}
        <DropZone />
      </div>
    );

    case "expanded": return (
      <div onClick={clk} {...dnd} className={selClass} style={{ flex: pNum("flex", 1), display: "flex", flexDirection: "column" }}>
        {isSel && <WL t={`expanded(${pNum("flex", 1)})`} c="#10b981" />}
        <DropZone />
      </div>
    );

    case "flexible": return (
      <div onClick={clk} {...dnd} className={selClass} style={{ flex: pNum("flex", 1), display: "flex", flexDirection: "column" }}>
        {isSel && <WL t={`flexible(${pNum("flex", 1)})`} c="#10b981" />}
        <DropZone />
      </div>
    );

    case "sizedBox": return (
      <div onClick={clk} {...dnd} className={selClass} style={{
        width: p["width"] ? `${p["width"]}px` : undefined,
        height: pNum("height", 8),
        background: isSel ? "rgba(252,96,17,.06)" : "transparent",
        display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
      }}>
        {isSel && <span style={{ fontSize: 9, color: "#FC6011", fontFamily: "monospace" }}>SizedBox h:{pNum("height", 8)}</span>}
      </div>
    );

    case "spacer": return (
      <div onClick={clk} {...dnd} className={selClass} style={{
        flex: pNum("flex", 1), minHeight: 4,
        background: isSel ? "rgba(252,96,17,.04)" : "transparent",
      }}>
        {isSel && <span style={{ fontSize: 9, color: "#FC6011", padding: "0 4px", fontFamily: "monospace" }}>spacer</span>}
      </div>
    );

    case "wrap": return (
      <div onClick={clk} {...dnd} className={selClass} style={{
        display: "flex", flexWrap: "wrap",
        gap: `${pNum("runSpacing", 8)}px ${pNum("spacing", 8)}px`,
      }}>
        {isSel && <WL t="wrap" c="#10b981" />}
        <DropZone />
      </div>
    );

    case "safeArea":
    case "sliverSafeArea": return (
      <div onClick={clk} {...dnd} className={selClass} style={{ padding: 16, display: "flex", flexDirection: "column", flex: 1 }}>
        {isSel && <WL t={node.type} c="#10b981" />}
        <DropZone />
      </div>
    );

    case "singleChildScrollView": return (
      <div onClick={clk} {...dnd} className={selClass} style={{
        flex: 1, overflow: "auto", display: "flex",
        flexDirection: pStr("scrollDirection") === "horizontal" ? "row" : "column",
      }}>
        {isSel && <WL t="scrollView" c="#10b981" />}
        <DropZone />
      </div>
    );

    case "align": return (
      <div onClick={clk} {...dnd} className={selClass} style={{
        display: "flex", flex: 1,
        alignItems: ({ topLeft: "flex-start", topCenter: "flex-start", topRight: "flex-start", centerLeft: "center", center: "center", centerRight: "center", bottomLeft: "flex-end", bottomCenter: "flex-end", bottomRight: "flex-end" } as Record<string, string>)[pStr("alignment", "center")] || "center",
        justifyContent: ({ topLeft: "flex-start", topCenter: "center", topRight: "flex-end", centerLeft: "flex-start", center: "center", centerRight: "flex-end", bottomLeft: "flex-start", bottomCenter: "center", bottomRight: "flex-end" } as Record<string, string>)[pStr("alignment", "center")] || "center",
      }}>
        {isSel && <WL t="align" c="#10b981" />}
        {renderChildren()}
      </div>
    );

    // ── Display ──────────────────────────────────────────────

    case "text": {
      const s = (p["style"] as Record<string, unknown>) || {};
      const fw: Record<string, number> = { w700: 700, w800: 800, w900: 900, w600: 600, w500: 500, bold: 700, w400: 400, w300: 300 };
      return (
        <div onClick={clk} {...dnd} className={selClass} style={{ display: "inline-block" }}>
          {isSel && <WL t="text" c="#ec4899" />}
          <span style={{
            fontSize: (s["fontSize"] as number) || 14,
            fontWeight: fw[(s["fontWeight"] as string)] || 400,
            color: (s["color"] as string) || "#1C1B1F",
            fontStyle: (s["fontStyle"] as string) === "italic" ? "italic" : "normal",
            textDecoration: ({ underline: "underline", lineThrough: "line-through", overline: "overline", none: "none" } as Record<string, string>)[(s["decoration"] as string)] || "none",
            letterSpacing: (s["letterSpacing"] as number) ? `${s["letterSpacing"]}px` : undefined,
            fontFamily: "var(--md-font)",
          }}>
            {pStr("data", "Text")}
          </span>
        </div>
      );
    }

    case "selectableText": return (
      <div onClick={clk} {...dnd} className={selClass} style={{ display: "inline-block", userSelect: "text" }}>
        {isSel && <WL t="selectableText" c="#10b981" />}
        <span style={{ fontSize: ((p["style"] as Record<string, unknown>)?.["fontSize"] as number) || 14, color: ((p["style"] as Record<string, unknown>)?.["color"] as string) || "#1C1B1F", fontFamily: "var(--md-font)" }}>
          {pStr("data", "Selectable text")}
        </span>
      </div>
    );

    case "icon": return (
      <div onClick={clk} {...dnd} className={selClass} style={{
        display: "inline-flex", alignItems: "center", justifyContent: "center",
        width: pNum("size", 24), height: pNum("size", 24),
      }}>
        {isSel && <WL t="icon" c="#ec4899" />}
        <MatIcon n={p["icon"] as string} sz={pNum("size", 24)} cl={pStr("color", "#49454F")} />
      </div>
    );

    case "image": return (
      <div onClick={clk} {...dnd} className={selClass} style={{
        width: pNum("width", 200), height: pNum("height", 120),
        backgroundColor: "#E8ECF0", borderRadius: 4,
        display: "flex", alignItems: "center", justifyContent: "center",
        overflow: "hidden", flexShrink: 0,
      }}>
        {isSel && <WL t="image" c="#ec4899" />}
        <span style={{ fontSize: 11, color: "#9CA3AF", fontFamily: "var(--md-font)" }}>
          🖼 {(p["src"] as string)?.split("/").pop() || "img"}
        </span>
      </div>
    );

    case "circleAvatar": return (
      <div onClick={clk} {...dnd} className={selClass} style={{
        width: (pNum("radius", 24)) * 2,
        height: (pNum("radius", 24)) * 2,
        borderRadius: "50%",
        backgroundColor: pStr("backgroundColor", "#E8ECF0"),
        display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
      }}>
        {isSel && <WL t="avatar" c="#ec4899" />}
        <span style={{ fontSize: pNum("radius", 24) * 0.8 }}>👤</span>
      </div>
    );

    case "card": {
      const br = ((p["shape"] as Record<string, unknown>)?.["borderRadius"] as Record<string, number>) || {};
      const elevation = pNum("elevation", 1);
      const shadowMap: Record<number, string> = {
        0: "none", 1: "0 1px 2px rgba(0,0,0,.12), 0 1px 3px 1px rgba(0,0,0,.08)",
        2: "0 1px 2px rgba(0,0,0,.20), 0 2px 6px 2px rgba(0,0,0,.10)",
        3: "0 4px 8px 3px rgba(0,0,0,.12), 0 1px 3px rgba(0,0,0,.20)",
      };
      return (
        <div onClick={clk} {...dnd} className={`m3-sel-box m3-card${isSel ? " selected" : ""}${isDrop ? " drop-target" : ""}`} style={{
          backgroundColor: pStr("color", "#FFFFFF"),
          borderRadius: `${br.topLeft || 12}px ${br.topRight || 12}px ${br.bottomRight || 12}px ${br.bottomLeft || 12}px`,
          boxShadow: shadowMap[Math.min(elevation, 3)] ?? shadowMap[1],
        }}>
          {isSel && <WL t="card" c="#ec4899" />}
          <DropZone />
        </div>
      );
    }

    case "clipRRect": {
      const br = (p["borderRadius"] as Record<string, number>) || {};
      return (
        <div onClick={clk} {...dnd} className={selClass} style={{ borderRadius: `${br.topLeft || 12}px ${br.topRight || 12}px ${br.bottomRight || 12}px ${br.bottomLeft || 12}px`, overflow: "hidden" }}>
          {isSel && <WL t="clipRRect" c="#ec4899" />}
          {renderChildren()}
        </div>
      );
    }

    case "clipOval": return (
      <div onClick={clk} {...dnd} className={selClass} style={{ borderRadius: "50%", overflow: "hidden" }}>
        {isSel && <WL t="clipOval" c="#ec4899" />}
        {renderChildren()}
      </div>
    );

    case "coloredBox": return (
      <div onClick={clk} {...dnd} className={selClass} style={{ backgroundColor: pStr("color", "#F3F4F6") }}>
        {isSel && <WL t="coloredBox" c="#ec4899" />}
        <DropZone />
      </div>
    );

    case "opacity":
    case "sliverOpacity": return (
      <div onClick={clk} {...dnd} className={selClass} style={{ opacity: (p["opacity"] as number) ?? 0.5 }}>
        {isSel && <WL t={node.type} c="#ec4899" />}
        <DropZone />
      </div>
    );

    case "visibility":
    case "sliverVisibility": return (
      <div onClick={clk} {...dnd} className={selClass} style={{ opacity: pBool("visible", true) ? 1 : 0.2 }}>
        {isSel && <WL t={node.type} c="#ec4899" />}
        <DropZone />
      </div>
    );

    case "hero": return (
      <div onClick={clk} {...dnd} className={selClass}>
        {isSel && <WL t={`hero(${pStr("tag", "?")})`} c="#ec4899" />}
        {renderChildren()}
      </div>
    );

    case "divider": return (
      <div onClick={clk} {...dnd} className={`m3-sel-box m3-divider${isSel ? " selected" : ""}`}
        style={{ height: pNum("height", 1), backgroundColor: pStr("color", "#E0E0E0") }}>
        {isSel && <WL t="divider" c="#ec4899" />}
      </div>
    );

    case "verticalDivider": return (
      <div onClick={clk} {...dnd} className={`m3-sel-box m3-divider-vertical${isSel ? " selected" : ""}`}
        style={{ width: pNum("width", 1), backgroundColor: pStr("color", "#E0E0E0") }}>
        {isSel && <WL t="vDivider" c="#10b981" />}
      </div>
    );

    case "conditional": return (
      <div onClick={clk} {...dnd} className={`${selClass} m3-logic-box`}>
        {isSel && <WL t="conditional" c="#6366f1" />}
        <span className="m3-logic-badge">if {pStr("conditionKey", "condition")}</span>
      </div>
    );

    case "setValue": return (
      <div onClick={clk} {...dnd} className={`${selClass} m3-logic-box`} style={{ backgroundColor: "#F0FDF4", borderColor: "rgba(16,185,129,.4)" }}>
        {isSel && <WL t="setValue" c="#10b981" />}
        <span className="m3-logic-badge" style={{ color: "#10b981", backgroundColor: "#DCFCE7" }}>📦 Set State Values</span>
        <div style={{ marginTop: 4 }}><DropZone /></div>
      </div>
    );

    // ── Interactive ────────────────────────────────────────────

    case "circularProgressIndicator": return (
      <div onClick={clk} {...dnd} className={`${selClass} m3-progress-circular`} style={{ width: 36, height: 36 }}>
        {isSel && <WL t="spinner" />}
        <div className="m3-progress-spinner" style={{
          width: 28, height: 28,
          border: `${pNum("strokeWidth", 4)}px solid ${pStr("backgroundColor", "#FFE0CC")}`,
          borderTopColor: pStr("color", "#FC6011"),
        }} />
      </div>
    );

    case "linearProgressIndicator": return (
      <div onClick={clk} {...dnd} className={`${selClass} m3-progress-linear`}
        style={{ backgroundColor: pStr("backgroundColor", "#FFE0CC"), height: pNum("minHeight", 4) }}>
        {isSel && <WL t="linearProgress" />}
        <div className="m3-progress-linear-fill"
          style={{ width: `${(pNum("value", .5)) * 100}%`, backgroundColor: pStr("color", "#FC6011") }} />
      </div>
    );

    // ── AppBar ────────────────────────────────────────────────
    case "appBar": {
      const bg = pStr("backgroundColor", "#FFFFFF");
      const isColored = bg !== "#FFFFFF" && bg !== "#fff" && bg !== "white";
      return (
        <div onClick={clk} {...dnd}
          className={`${selClass} m3-app-bar${isColored ? " colored" : ""}`}
          style={{ backgroundColor: bg, minHeight: pNum("toolbarHeight", 56) }}>
          {isSel && <WL t="appBar" />}
          <div className="m3-app-bar-leading">
            <MatIcon n="arrow_back" sz={24} cl={isColored ? "#fff" : "#49454F"} />
          </div>
          <span className={`m3-app-bar-title${pBool("centerTitle") ? " center" : ""}`}>
            {((p["title"] as Record<string, string>)?.data) || "AppBar"}
          </span>
        </div>
      );
    }

    case "sliverAppBar": {
      const bg = pStr("backgroundColor", "#FFFFFF");
      const isColored = bg !== "#FFFFFF" && bg !== "#fff" && bg !== "white";
      return (
        <div onClick={clk} {...dnd}
          className={`${selClass} m3-app-bar${isColored ? " colored" : ""}`}
          style={{ backgroundColor: bg, minHeight: pNum("expandedHeight", 56) }}>
          {isSel && <WL t="sliverAppBar" />}
          <div className="m3-app-bar-leading">
            <MatIcon n="arrow_back" sz={24} cl={isColored ? "#fff" : "#49454F"} />
          </div>
          <span className={`m3-app-bar-title${pBool("centerTitle") ? " center" : ""}`}>
            {((p["title"] as Record<string, string>)?.data) || "SliverAppBar"}
          </span>
          <span style={{ fontSize: 10, color: isColored ? "rgba(255,255,255,.7)" : "#9CA3AF", background: isColored ? "rgba(0,0,0,.15)" : "#F3F4F6", padding: "2px 8px", borderRadius: 20, fontFamily: "var(--md-font)" }}>
            sliver
          </span>
        </div>
      );
    }

    // ── Buttons ───────────────────────────────────────────────

    case "elevatedButton": return (
      <div onClick={clk} {...dnd} className={selClass} style={{ display: "inline-flex" }}>
        {isSel && <WL t="elevatedButton" />}
        <div className="m3-btn m3-btn-elevated"
          style={{
            backgroundColor: ((p["style"] as Record<string, unknown>)?.["backgroundColor"] as string) || "#FFFFFF",
            borderRadius: ((p["style"] as Record<string, unknown>)?.["borderRadius"] as number) || 20,
          }}>
          {kids.length === 0
            ? <span>Button</span>
            : renderChildren()
          }
        </div>
      </div>
    );

    case "filledButton": return (
      <div onClick={clk} {...dnd} className={selClass} style={{ display: "inline-flex" }}>
        {isSel && <WL t="filledButton" />}
        <div className="m3-btn m3-btn-filled"
          style={{
            backgroundColor: ((p["style"] as Record<string, unknown>)?.["backgroundColor"] as string) || "#FC6011",
            borderRadius: ((p["style"] as Record<string, unknown>)?.["borderRadius"] as number) || 20,
          }}>
          {kids.length === 0
            ? <span>Filled Button</span>
            : renderChildren()
          }
        </div>
      </div>
    );

    case "outlinedButton": return (
      <div onClick={clk} {...dnd} className={selClass} style={{ display: "inline-flex" }}>
        {isSel && <WL t="outlinedButton" />}
        <div className="m3-btn m3-btn-outlined"
          style={{
            borderColor: ((p["style"] as Record<string, unknown>)?.["foregroundColor"] as string) || "#FC6011",
            color: ((p["style"] as Record<string, unknown>)?.["foregroundColor"] as string) || "#FC6011",
            borderRadius: ((p["style"] as Record<string, unknown>)?.["borderRadius"] as number) || 20,
          }}>
          {kids.length === 0
            ? <span>Outlined</span>
            : renderChildren()
          }
        </div>
      </div>
    );

    case "textButton": return (
      <div onClick={clk} {...dnd} className={selClass} style={{ display: "inline-flex" }}>
        {isSel && <WL t="textButton" />}
        <div className="m3-btn m3-btn-text"
          style={{ color: ((p["style"] as Record<string, unknown>)?.["foregroundColor"] as string) || "#FC6011" }}>
          {kids.length === 0
            ? <span>Text Button</span>
            : renderChildren()
          }
        </div>
      </div>
    );

    case "floatingActionButton": {
      const isMini = pBool("mini");
      return (
        <div onClick={clk} {...dnd} className={selClass} style={{ display: "inline-flex" }}>
          {isSel && <WL t="FAB" />}
          <div className={`m3-fab primary${isMini ? " mini" : ""}`}
            style={{ backgroundColor: pStr("backgroundColor", "#FC6011") }}>
            <MatIcon
              n={((p["child"] as Record<string, unknown>)?.["icon"] as string) || "add"}
              sz={isMini ? 18 : 22}
              cl={pStr("foregroundColor", "#fff")}
            />
          </div>
        </div>
      );
    }

    case "iconButton": return (
      <div onClick={clk} {...dnd} className={selClass} style={{ display: "inline-flex" }}>
        {isSel && <WL t="iconButton" />}
        <div className="m3-icon-btn">
          <MatIcon
            n={((p["icon"] as Record<string, unknown>)?.["icon"] as string) || "home"}
            sz={pNum("iconSize", 22)}
            cl={pStr("color", "#49454F")}
          />
        </div>
      </div>
    );

    case "gestureDetector":
    case "inkWell": return (
      <div onClick={clk} {...dnd} className={selClass} style={{
        border: isSel ? undefined : "1px dashed rgba(245,158,11,.4)",
        cursor: "pointer",
      }}>
        {isSel && <WL t={node.type} c="#f59e0b" />}
        <DropZone />
      </div>
    );

    // ── Inputs ────────────────────────────────────────────────

    case "textField":
    case "textFormField": {
      const d = (p["decoration"] as Record<string, unknown>) || {};
      const borderType = (d["border"] as string) || "outline";
      return (
        <div onClick={clk} {...dnd} className={`${selClass} m3-text-field`}>
          {isSel && <WL t={node.type} />}
          {(d["labelText"] as string) && (
            <div className="m3-text-field-label">{d["labelText"] as string}</div>
          )}
          <div className={`m3-text-field-box${borderType === "underline" ? " filled" : ""}`}
            style={{
              borderColor: (d["enabledBorderColor"] as string) || undefined,
              backgroundColor: (d["fillColor"] as string) || undefined,
              borderRadius: (d["borderRadius"] as number) ?? undefined,
            }}>
            <span className="m3-text-hint">
              {(d["hintText"] as string) || (p["initialValue"] as string) || "Enter text…"}
            </span>
          </div>
          {(d["helperText"] as string) && <div className="m3-text-field-helper">{d["helperText"] as string}</div>}
          {(d["errorText"] as string) && <div className="m3-text-field-error">{d["errorText"] as string}</div>}
        </div>
      );
    }

    case "autoComplete": return (
      <div onClick={clk} {...dnd} className={`${selClass} m3-text-field`}>
        {isSel && <WL t="autoComplete" />}
        <div className="m3-dropdown">
          <span className="m3-text-hint">{pStr("initialValue", "Search…")}</span>
          <span className="m3-dropdown-arrow">▾</span>
        </div>
      </div>
    );

    case "dropdownMenu": return (
      <div onClick={clk} {...dnd} className={selClass}
        style={{ width: p["width"] ? `${p["width"]}px` : "100%" }}>
        {isSel && <WL t="dropdownMenu" />}
        <div className="m3-dropdown">
          <span className="m3-text-hint">{pStr("hintText", "Select…")}</span>
          <MatIcon n="keyboard_arrow_down" sz={18} cl="var(--md-on-surface-variant)" />
        </div>
      </div>
    );

    // ── Controls ──────────────────────────────────────────────

    case "chip": {
      const isSelected = pBool("selected");
      return (
        <div onClick={clk} {...dnd} className={selClass} style={{ display: "inline-flex" }}>
          {isSel && <WL t="chip" c="#f59e0b" />}
          <div className={`m3-chip${isSelected ? " selected" : " outlined"}`}>
            {isSelected && <span className="m3-chip-check">✓</span>}
            {((p["label"] as Record<string, string>)?.data) || "Chip"}
          </div>
        </div>
      );
    }

    case "switch": {
      const on = pBool("value");
      return (
        <div onClick={clk} {...dnd} className={`${selClass} m3-switch`}>
          {isSel && <WL t="switch" c="#f59e0b" />}
          <div className={`m3-switch-track ${on ? "on" : "off"}`}
            style={{ backgroundColor: on ? pStr("activeTrackColor") || "var(--md-primary)" : undefined }}>
            <div className={`m3-switch-thumb ${on ? "on" : "off"}`} />
          </div>
        </div>
      );
    }

    case "slider": {
      const min = pNum("min", 0);
      const max = pNum("max", 1);
      const val = pNum("value", 0.5);
      const pct = ((val - min) / (max - min)) * 100;
      return (
        <div onClick={clk} {...dnd} className={`${selClass} m3-slider`}>
          {isSel && <WL t="slider" c="#f59e0b" />}
          <span className="m3-slider-label">{min}</span>
          <div className="m3-slider-track" style={{ backgroundColor: pStr("inactiveColor", "var(--md-primary-container)") }}>
            <div className="m3-slider-active"
              style={{ width: `${pct}%`, backgroundColor: pStr("activeColor", "var(--md-primary)") }} />
            <div className="m3-slider-thumb"
              style={{ left: `${pct}%`, backgroundColor: pStr("thumbColor", "var(--md-primary)") }} />
          </div>
          <span className="m3-slider-label">{max}</span>
        </div>
      );
    }

    case "checkBox": {
      const checked = pBool("value");
      return (
        <div onClick={clk} {...dnd} className={selClass} style={{ display: "inline-flex" }}>
          {isSel && <WL t="checkBox" c="#f59e0b" />}
          <div className={`m3-checkbox${checked ? " checked" : ""}`}
            style={{
              backgroundColor: checked ? pStr("activeColor", "var(--md-primary)") : undefined,
              borderColor: checked ? pStr("activeColor", "var(--md-primary)") : undefined
            }}>
            {checked && <span className="m3-checkbox-check">✓</span>}
          </div>
        </div>
      );
    }

    case "radioGroup": return (
      <div onClick={clk} {...dnd} className={`${selClass} m3-radio-group`}>
        {isSel && <WL t="radioGroup" c="#f59e0b" />}
        {["Option 1", "Option 2", "Option 3"].map((o, i) => (
          <div key={i} className="m3-radio-row">
            <div className={`m3-radio${i === 0 ? " selected" : ""}`}
              style={{ borderColor: i === 0 ? pStr("activeColor", "var(--md-primary)") : undefined }}>
              {i === 0 && <div className="m3-radio-dot" style={{ backgroundColor: pStr("activeColor", "var(--md-primary)") }} />}
            </div>
            {o}
          </div>
        ))}
      </div>
    );

    // ── Navigation ────────────────────────────────────────────

    case "bottomNavigationBar": {
      const items = (p["items"] as Array<Record<string, unknown>>) || [
        { icon: { icon: "home" }, label: "Home" },
        { icon: { icon: "search" }, label: "Search" },
        { icon: { icon: "person" }, label: "Profile" },
      ];
      const ci = pNum("currentIndex", 0);
      return (
        <div onClick={clk} {...dnd} className={`${selClass} m3-bottom-nav`}
          style={{ backgroundColor: pStr("backgroundColor", "#FFFFFF") }}>
          {isSel && <WL t="bottomNav" />}
          {items.map((item, i) => (
            <div key={i} className="m3-bottom-nav-item">
              {i === ci && <div className="m3-bottom-nav-indicator"
                style={{ backgroundColor: `${pStr("selectedItemColor", "#FC6011")}22` }} />}
              <MatIcon
                n={((item["icon"] as Record<string, string>)?.["icon"]) || "home"}
                sz={pNum("iconSize", 24)}
                cl={i === ci ? pStr("selectedItemColor", "#FC6011") : pStr("unselectedItemColor", "#79747E")}
              />
              <span className={`m3-bottom-nav-label${i === ci ? " active" : ""}`}
                style={{ color: i === ci ? pStr("selectedItemColor", "#FC6011") : pStr("unselectedItemColor", "#79747E") }}>
                {(item["label"] as string) || `Tab ${i + 1}`}
              </span>
            </div>
          ))}
        </div>
      );
    }

    case "tabBar": return (
      <div onClick={clk} {...dnd} className={`${selClass} m3-tab-bar`}>
        {isSel && <WL t="tabBar" />}
        {((p["tabs"] as Array<Record<string, string>>) || [{ text: "Tab 1" }, { text: "Tab 2" }]).map((t, i) => (
          <div key={i} className={`m3-tab-item${i === 0 ? " active" : ""}`}
            style={{ color: i === 0 ? pStr("labelColor", "#FC6011") : pStr("unselectedLabelColor", "#79747E") }}>
            {t.text || `Tab ${i + 1}`}
            {i === 0 && <div className="m3-tab-indicator"
              style={{ backgroundColor: pStr("indicatorColor", "#FC6011"), height: pNum("indicatorWeight", 2) }} />}
          </div>
        ))}
      </div>
    );

    // ── Lists & Grids ─────────────────────────────────────────

    case "listTile": return (
      <div onClick={clk} {...dnd} className={`${selClass} m3-list-tile`}
        style={{
          padding: `${((p["contentPadding"] as Record<string, number>)?.top) || 8}px ${((p["contentPadding"] as Record<string, number>)?.right) || 16}px ${((p["contentPadding"] as Record<string, number>)?.bottom) || 8}px ${((p["contentPadding"] as Record<string, number>)?.left) || 16}px`,
          backgroundColor: pStr("tileColor", "transparent"),
          gap: pNum("horizontalTitleGap", 16),
        }}>
        {isSel && <WL t="listTile" c="#f59e0b" />}
        <div className="m3-list-tile-leading" />
        <div className="m3-list-tile-content">
          <div className="m3-list-tile-title" style={{ color: pStr("textColor", "var(--md-on-surface)") }}>
            {((p["title"] as Record<string, string>)?.data) || "List Item"}
          </div>
          {(p["subtitle"] as Record<string, string>)?.data && (
            <div className="m3-list-tile-subtitle">{(p["subtitle"] as Record<string, string>).data}</div>
          )}
        </div>
        <span className="m3-list-tile-trailing">›</span>
      </div>
    );

    case "listView": return (
      <div onClick={clk} {...dnd} className={selClass} style={{
        display: "flex",
        flexDirection: pStr("scrollDirection") === "horizontal" ? "row" : "column",
        gap: 1, overflow: "auto", flex: 1,
      }}>
        {isSel && <WL t="listView" c="#f59e0b" />}
        <DropZone />
      </div>
    );

    case "gridView": return (
      <div onClick={clk} {...dnd} className={selClass} style={{
        display: "grid",
        gridTemplateColumns: `repeat(${pNum("crossAxisCount", 2)},1fr)`,
        gap: pNum("crossAxisSpacing", 8),
      }}>
        {isSel && <WL t="gridView" c="#10b981" />}
        <DropZone />
      </div>
    );

    case "pageView": return (
      <div onClick={clk} {...dnd} className={selClass} style={{
        display: "flex", flexDirection: "row", overflow: "hidden", flex: 1,
        backgroundColor: "#FAFAFA",
      }}>
        {isSel && <WL t="pageView" c="#f59e0b" />}
        <DropZone />
      </div>
    );

    // ── Sliver widgets ────────────────────────────────────────

    case "sliverGrid": return (
      <div onClick={clk} {...dnd} className={selClass} style={{
        display: "grid",
        gridTemplateColumns: `repeat(${pNum("crossAxisCount", 2)},1fr)`,
        gap: pNum("crossAxisSpacing", 8), padding: 4,
      }}>
        {isSel && <WL t="sliverGrid" c="#f59e0b" />}
        <DropZone />
      </div>
    );

    case "sliverFillRemaining": return (
      <div onClick={clk} {...dnd} className={selClass} style={{ flex: 1, display: "flex", flexDirection: "column", border: "1px dashed rgba(245,158,11,.4)" }}>
        {isSel && <WL t="sliverFillRemaining" c="#f59e0b" />}
        <DropZone />
      </div>
    );

    case "customScrollView": return (
      <div onClick={clk} {...dnd} className={selClass} style={{ flex: 1, overflow: "auto", display: "flex", flexDirection: "column" }}>
        {isSel && <WL t="customScrollView" c="#10b981" />}
        <DropZone />
      </div>
    );

    // ── Special / Data widgets ─────────────────────────────────

    case "dynamicView": return (
      <div onClick={clk} {...dnd} className={selClass} style={{
        padding: 12, border: "1px solid rgba(99,102,241,.3)", borderRadius: 8,
        backgroundColor: "rgba(99,102,241,.03)", display: "flex", flexDirection: "column", gap: 6,
      }}>
        {isSel && <WL t="dynamicView" c="#6366f1" />}
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span>🌐</span>
          <span style={{ fontSize: 11, color: "#6366f1", fontWeight: 600, fontFamily: "var(--md-font)" }}>DynamicView</span>
        </div>
        <div style={{ fontSize: 10, color: "#818CF8", fontFamily: "monospace", backgroundColor: "#1E1B4B", padding: "4px 8px", borderRadius: 4 }}>
          GET {(p["request"] as Record<string, string>)?.url || "https://api.example.com"}
        </div>
        {pStr("targetPath") && <div style={{ fontSize: 10, color: "#6B7280" }}>→ {pStr("targetPath")}</div>}
      </div>
    );

    case "networkWidget": return (
      <div onClick={clk} {...dnd} className={selClass} style={{
        padding: 12, border: "1px solid rgba(245,158,11,.35)", borderRadius: 8,
        backgroundColor: "#FFFBEB", display: "flex", flexDirection: "column", gap: 4,
      }}>
        {isSel && <WL t="networkWidget" c="#f59e0b" />}
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span>📡</span>
          <span style={{ fontSize: 11, color: "#d97706", fontWeight: 600, fontFamily: "var(--md-font)" }}>NetworkWidget</span>
        </div>
        <div style={{ fontSize: 10, color: "#9CA3AF", fontFamily: "monospace" }}>
          GET {(p["request"] as Record<string, string>)?.url || "https://api…"}
        </div>
      </div>
    );

    case "webView": return (
      <div onClick={clk} {...dnd} className={selClass} style={{
        width: "100%", height: 200, border: "1px solid var(--md-outline-variant)",
        borderRadius: 8, overflow: "hidden", backgroundColor: pStr("backgroundColor", "#fff"),
      }}>
        {isSel && <WL t="webView" c="#f59e0b" />}
        <div style={{ padding: "8px 12px", backgroundColor: "#F3F4F6", borderBottom: "1px solid var(--md-outline-variant)", display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ display: "flex", gap: 4 }}>
            {["#EF4444", "#F59E0B", "#10B981"].map(c => (
              <div key={c} style={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: c }} />
            ))}
          </div>
          <div style={{ flex: 1, backgroundColor: "#fff", borderRadius: 4, padding: "3px 8px", fontSize: 11, color: "#6B7280", border: "1px solid var(--md-outline-variant)", fontFamily: "var(--md-font)" }}>
            {pStr("url", "https://example.com")}
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: 150, color: "#9CA3AF", fontSize: 12, fontFamily: "var(--md-font)" }}>
          🌐 WebView
        </div>
      </div>
    );

    // ── Table ─────────────────────────────────────────────────

    case "table": return (
      <div onClick={clk} {...dnd} className={selClass} style={{ width: "100%" }}>
        {isSel && <WL t="table" c="#10b981" />}
        <DropZone />
      </div>
    );

    case "tableRow": return (
      <div onClick={clk} {...dnd} className={selClass} style={{
        display: "flex", backgroundColor: pStr("color", "transparent"),
        borderBottom: "1px solid var(--md-outline-variant)",
      }}>
        {isSel && <WL t="tableRow" c="#10b981" />}
        {kids.length === 0
          ? <div style={{ padding: 8, fontSize: 11, color: "var(--md-on-surface-variant)", fontFamily: "var(--md-font)" }}>→ Drop TableCell here</div>
          : renderChildren()
        }
      </div>
    );

    case "tableCell": return (
      <div onClick={clk} {...dnd} className={selClass} style={{
        flex: 1, padding: 8, borderRight: "1px solid var(--md-outline-variant)", display: "flex",
        alignItems: ({ top: "flex-start", middle: "center", bottom: "flex-end", fill: "stretch" } as Record<string, string>)[pStr("verticalAlignment")] || "center",
      }}>
        {isSel && <WL t="tableCell" c="#10b981" />}
        <DropZone />
      </div>
    );

    // ── Default fallback ──────────────────────────────────────
    default: return (
      <div onClick={clk} {...dnd} className={`${selClass} m3-widget-fallback`}>
        {isSel && <WL t={node.type} />}
        <span style={{ opacity: .6 }}>{node.type}</span>
        {def?.kids && <div style={{ marginTop: 4, width: "100%" }}><DropZone /></div>}
      </div>
    );
  }
};
