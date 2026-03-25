// ============================================================
// STAC BUILDER — App.tsx
// Main layout: TopBar · Palette/Tree · Canvas · PropEditor
// ============================================================

import React from "react";
import { useBuilder }     from "./components/useBuilder";
import { CanvasNode }     from "./components/CanvasNode";
import { Palette }        from "./components/Palette";
import { WidgetTree }     from "./components/WidgetTree";
import { PropEditor, ScreenSettings } from "./components/PropEditor";
import { ImportModal }    from "./components/ImportModal";
import { compileNode, compileAllScreens } from "./core/compiler";
import {
  getDraggedWidgetType, getDraggedNodeId, isPaletteDragActive, setDropTargetId,
} from "./dnd/engine";

// ─── Input style ─────────────────────────────────────────────
const IS: React.CSSProperties = {
  width:"100%", padding:"5px 8px", borderRadius:5,
  border:"1px solid #2D2D3F", backgroundColor:"#0A0A12",
  color:"#E5E7EB", fontSize:11, fontFamily:"monospace", outline:"none",
};

// ─── App ─────────────────────────────────────────────────────

const App: React.FC = () => {
  const [state, actions] = useBuilder();

  const {
    screens, activeIndex, activeScreen,
    selId, selNode, dropTargetId, isPalDragging,
    leftTab, rightTab, catOpen, widgetSearch, zoom,
    showJson, showExport, showImport, importMsg, copied,
  } = state;

  const {
    addScreen, deleteScreen, setActiveIndex,
    updateScreenName, updateScreenRoute, importScreens,
    addWidget, deleteWidget, setPropValue,
    onDropTarget, onDropPalette, onDragEnd,
    setIsPalDragging, setSelId,
    setLeftTab, setRightTab, toggleCat,
    setWidgetSearch, setZoom,
    setShowJson, setShowExport, setShowImport,
    copy,
  } = actions;

  const compiledScreen = compileNode(activeScreen.root);
  const allScreensJson = compileAllScreens(screens.map(s => ({ route: s.route, root: s.root })));

  return (
    <div
      onDragEnd={onDragEnd}
      style={{
        display:"flex", flexDirection:"column", height:"100vh",
        fontFamily:"'DM Sans', sans-serif",
        backgroundColor:"#0A0A0F", color:"#E5E7EB", overflow:"hidden",
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=DM+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; scrollbar-width: thin; scrollbar-color: #374151 transparent; }
        ::-webkit-scrollbar { width: 4px; height: 4px; }
        ::-webkit-scrollbar-thumb { background: #374151; border-radius: 2px; }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes fadeUp { from { opacity:0; transform:translateY(6px); } to { opacity:1; transform:translateY(0); } }
        .wbtn:hover { background: #1A1A28 !important; }
        details summary::-webkit-details-marker { display: none; }
        select option { background: #0A0A12; }
      `}</style>

      {/* ── TOP BAR ─────────────────────────────────────────── */}
      <div style={{
        height:48, backgroundColor:"#06060A",
        borderBottom:"1px solid #1A1A28",
        display:"flex", alignItems:"center",
        padding:"0 14px", gap:10, flexShrink:0,
      }}>

        {/* Logo */}
        <div style={{ display:"flex", alignItems:"center", gap:8, marginRight:12 }}>
          <div style={{
            width:28, height:28,
            background:"linear-gradient(135deg,#6366f1,#a855f7)",
            borderRadius:7, display:"flex", alignItems:"center",
            justifyContent:"center", fontSize:14,
          }}>⚡</div>
          <span style={{ fontSize:13, fontWeight:700, color:"#fff" }}>StacBuilder</span>
          <span style={{ fontSize:9, background:"#1E1B4B", color:"#818CF8", padding:"2px 6px", borderRadius:8 }}>v4 TS</span>
        </div>

        {/* Screen tabs */}
        <div style={{ display:"flex", gap:3, flex:1, overflowX:"auto", alignItems:"center" }}>
          {screens.map((s, i) => (
            <div
              key={s.id}
              onClick={() => setActiveIndex(i)}
              style={{
                display:"flex", alignItems:"center", gap:5,
                padding:"5px 10px", borderRadius:5, cursor:"pointer",
                backgroundColor: i === activeIndex ? "#1E1B4B" : "transparent",
                border: i === activeIndex ? "1px solid #4338CA" : "1px solid transparent",
                fontSize:11,
                color: i === activeIndex ? "#818CF8" : "#6B7280",
                whiteSpace:"nowrap",
              }}
            >
              <span>📱</span>
              <span>{s.name}</span>
              <span style={{ fontFamily:"monospace", fontSize:9, color: i === activeIndex ? "#6366f1" : "#374151" }}>
                {s.route}
              </span>
              {screens.length > 1 && (
                <span
                  onClick={e => { e.stopPropagation(); deleteScreen(i); }}
                  style={{ fontSize:9, color:"#4B5563", marginLeft:1 }}
                >✕</span>
              )}
            </div>
          ))}
          <button
            onClick={addScreen}
            style={{ padding:"4px 8px", borderRadius:5, border:"1px dashed #374151", background:"transparent", color:"#6B7280", cursor:"pointer", fontSize:11, flexShrink:0 }}
          >
            + Screen
          </button>
        </div>

        {/* Actions */}
        <div style={{ display:"flex", gap:6, alignItems:"center", flexShrink:0 }}>

          {/* Import toast */}
          {importMsg && (
            <span style={{ fontSize:10, color:"#86EFAC", background:"#14532D", padding:"3px 10px", borderRadius:10, animation:"fadeUp .3s" }}>
              {importMsg}
            </span>
          )}

          {/* Zoom */}
          <div style={{ display:"flex", alignItems:"center", gap:3, background:"#111118", borderRadius:5, padding:"0 6px", border:"1px solid #2D2D3F" }}>
            <button onClick={() => setZoom(z => Math.max(.4, z - .1))} style={{ background:"none", border:"none", color:"#9CA3AF", cursor:"pointer", fontSize:14, padding:"3px" }}>−</button>
            <span style={{ fontSize:10, color:"#6B7280", minWidth:30, textAlign:"center", fontFamily:"monospace" }}>{Math.round(zoom * 100)}%</span>
            <button onClick={() => setZoom(z => Math.min(1.5, z + .1))} style={{ background:"none", border:"none", color:"#9CA3AF", cursor:"pointer", fontSize:14, padding:"3px" }}>+</button>
          </div>

          <button
            onClick={() => setShowImport(true)}
            style={{ padding:"5px 12px", borderRadius:5, border:"1px solid #166534", background:"#14532D", color:"#86EFAC", cursor:"pointer", fontSize:11, fontWeight:600 }}
          >
            ⬆ Import
          </button>

          <button
            onClick={() => setShowJson(!showJson)}
            style={{
              padding:"5px 10px", borderRadius:5,
              border: `1px solid ${showJson ? "#4338CA" : "#374151"}`,
              background: showJson ? "#1E1B4B" : "transparent",
              color: showJson ? "#818CF8" : "#9CA3AF",
              cursor:"pointer", fontSize:11, fontFamily:"monospace",
            }}
          >
            {`{ }`}
          </button>

          <button
            onClick={() => setShowExport(true)}
            style={{ padding:"5px 12px", borderRadius:5, border:"none", background:"linear-gradient(135deg,#6366f1,#a855f7)", color:"#fff", cursor:"pointer", fontSize:11, fontWeight:700 }}
          >
            ↓ Export
          </button>
        </div>
      </div>

      {/* ── MAIN 3-COLUMN ──────────────────────────────────── */}
      <div style={{ display:"flex", flex:1, overflow:"hidden" }}>

        {/* LEFT PANEL */}
        <div style={{ width:210, backgroundColor:"#08080D", borderRight:"1px solid #1A1A28", display:"flex", flexDirection:"column", flexShrink:0 }}>

          {/* Tab bar */}
          <div style={{ display:"flex", borderBottom:"1px solid #1A1A28", flexShrink:0 }}>
            {(["widgets","tree"] as const).map(id => (
              <button
                key={id}
                onClick={() => setLeftTab(id)}
                style={{
                  flex:1, padding:"7px 0", border:"none", background:"transparent",
                  color: leftTab === id ? "#818CF8" : "#6B7280",
                  fontSize:11, cursor:"pointer",
                  fontWeight: leftTab === id ? 600 : 400,
                  borderBottom: leftTab === id ? "2px solid #6366f1" : "2px solid transparent",
                }}
              >
                {id === "widgets" ? "🧩 Widgets" : "🌳 Tree"}
              </button>
            ))}
          </div>

          {leftTab === "widgets" && (
            <Palette
              selNodeType={selNode?.type ?? null}
              catOpen={catOpen}
              widgetSearch={widgetSearch}
              isPalDragging={isPalDragging}
              onAdd={type => addWidget(type)}
              onToggleCat={toggleCat}
              onSearch={setWidgetSearch}
              onPalDrag={setIsPalDragging}
            />
          )}

          {leftTab === "tree" && (
            <WidgetTree
              root={activeScreen.root}
              selId={selId}
              dropId={dropTargetId}
              onSel={setSelId}
              onDel={deleteWidget}
              onDropTree={onDropTarget}
              onDragEnd={onDragEnd}
            />
          )}
        </div>

        {/* CANVAS */}
        <div
          style={{
            flex:1, display:"flex", alignItems:"flex-start",
            justifyContent:"center", background:"#0F0F15",
            overflow:"auto", padding:"32px 24px",
            boxShadow: isPalDragging ? "inset 0 0 0 2px #a855f744" : undefined,
            transition:"box-shadow .2s",
          }}
          onClick={e => { if (e.target === e.currentTarget) setSelId(null); }}
          onDragEnter={() => { if (getDraggedWidgetType()) setIsPalDragging(true); }}
          onDragLeave={e => {
            if (!(e.currentTarget as HTMLElement).contains(e.relatedTarget as Node)) {
              setIsPalDragging(false);
            }
          }}
          onDragOver={e => {
            if (getDraggedWidgetType()) {
              e.preventDefault();
              e.dataTransfer.dropEffect = "copy";
              setIsPalDragging(true);
            }
          }}
          onDrop={e => {
            e.preventDefault();
            setIsPalDragging(false);
            const wt = getDraggedWidgetType();
            if (wt) onDropPalette(activeScreen.root.id, wt);
          }}
        >
          <div style={{ transform:`scale(${zoom})`, transformOrigin:"center top", flexShrink:0 }}>

            {/* Phone frame */}
            <div style={{
              width:390, borderRadius:44,
              border:"10px solid #1A1A28",
              boxShadow:"0 40px 100px rgba(0,0,0,.7), 0 0 0 1px #2D2D3F",
              overflow:"hidden", backgroundColor:"#fff",
            }}>
              {/* Status bar */}
              <div style={{ height:12, backgroundColor:"#06060A", display:"flex", alignItems:"center", justifyContent:"space-between", padding:"0 18px" }}>
                <span style={{ fontSize:7, color:"#fff", opacity:.5 }}>9:41</span>
                <div style={{ width:70, height:5, backgroundColor:"#1A1A24", borderRadius:3 }} />
                <span style={{ fontSize:7, color:"#fff", opacity:.5 }}>●●●</span>
              </div>

              {/* Screen content */}
              <div style={{ height:740, overflow:"hidden", display:"flex", flexDirection:"column", position:"relative", backgroundColor:"#fff" }}>
                <CanvasNode
                  node={activeScreen.root}
                  selId={selId}
                  dropTargetId={dropTargetId}
                  paletteDrag={isPalDragging}
                  onSel={setSelId}
                  onDropTarget={onDropTarget}
                  onDropPalette={onDropPalette}
                  onDragEndNode={onDragEnd}
                />
              </div>
            </div>

            {/* Screen label */}
            <div style={{ textAlign:"center", marginTop:14 }}>
              <span style={{ fontSize:11, color:"#4B5563", background:"#111118", padding:"3px 12px", borderRadius:20, border:"1px solid #2D2D3F", fontFamily:"monospace" }}>
                {activeScreen.name} · <span style={{ color:"#6366f1" }}>{activeScreen.route}</span>
                {dropTargetId && <span style={{ color:"#10b981", marginLeft:8 }}>⬇ drop ready</span>}
                {isPalDragging && <span style={{ color:"#a855f7", marginLeft:8 }}>🖱 drag active</span>}
              </span>
            </div>
          </div>
        </div>

        {/* RIGHT PANEL */}
        <div style={{ width:268, backgroundColor:"#08080D", borderLeft:"1px solid #1A1A28", display:"flex", flexDirection:"column", flexShrink:0 }}>
          {selNode ? (
            <PropEditor
              node={selNode}
              rootId={activeScreen.root.id}
              rightTab={rightTab}
              copied={copied}
              onPropChange={setPropValue}
              onDelete={deleteWidget}
              onTabChange={setRightTab}
              onCopy={copy}
            />
          ) : (
            <ScreenSettings
              name={activeScreen.name}
              route={activeScreen.route}
              onName={updateScreenName}
              onRoute={updateScreenRoute}
            />
          )}
        </div>
      </div>

      {/* ── JSON BOTTOM PANEL ──────────────────────────────── */}
      {showJson && (
        <div style={{
          position:"fixed", bottom:0, left:210, right:268, height:260,
          backgroundColor:"#06060A", borderTop:"1px solid #1A1A28",
          display:"flex", flexDirection:"column", zIndex:50,
          animation:"fadeUp .2s ease",
        }}>
          <div style={{ display:"flex", alignItems:"center", padding:"7px 12px", borderBottom:"1px solid #1A1A28", gap:8 }}>
            <span style={{ fontSize:11, color:"#818CF8", fontFamily:"monospace", fontWeight:600 }}>
              📄 {activeScreen.name}.json
            </span>
            <div style={{ flex:1 }} />
            <button
              onClick={() => copy(compiledScreen)}
              style={{
                padding:"3px 8px", borderRadius:4, border:"1px solid #2D2D3F",
                background: copied ? "#14532D" : "#111118",
                color: copied ? "#86EFAC" : "#9CA3AF",
                cursor:"pointer", fontSize:10, fontFamily:"monospace",
              }}
            >
              {copied ? "✓ Copied" : "⎘ Copy"}
            </button>
            <button
              onClick={() => setShowJson(false)}
              style={{ padding:"3px 7px", border:"none", background:"transparent", color:"#6B7280", cursor:"pointer", fontSize:13 }}
            >
              ✕
            </button>
          </div>
          <pre style={{
            flex:1, overflow:"auto", padding:12, fontSize:10, color:"#A5B4FC",
            fontFamily:"monospace", lineHeight:1.6, margin:0,
          }}>
            {JSON.stringify(compiledScreen, null, 2)}
          </pre>
        </div>
      )}

      {/* ── EXPORT MODAL ──────────────────────────────────── */}
      {showExport && (
        <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,.85)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:100 }}>
          <div style={{ width:680, maxHeight:"85vh", background:"#0D0D18", border:"1px solid #2D2D3F", borderRadius:12, display:"flex", flexDirection:"column" }}>
            <div style={{ display:"flex", alignItems:"center", padding:"13px 16px", borderBottom:"1px solid #1A1A28", gap:8 }}>
              <span style={{ fontSize:15, fontWeight:700, color:"#E5E7EB" }}>⚡ Export Stac JSON</span>
              <span style={{ fontSize:10, color:"#4B5563" }}>{screens.length} screen{screens.length > 1 ? "s" : ""}</span>
              <div style={{ flex:1 }} />
              <button
                onClick={() => copy(allScreensJson)}
                style={{ padding:"5px 12px", borderRadius:5, border:"none", background:"linear-gradient(135deg,#6366f1,#a855f7)", color:"#fff", cursor:"pointer", fontSize:11, fontWeight:700, marginRight:8 }}
              >
                {copied ? "✓ Copied" : "⎘ Copy All"}
              </button>
              <button onClick={() => setShowExport(false)} style={{ padding:"5px 9px", borderRadius:5, border:"1px solid #374151", background:"transparent", color:"#9CA3AF", cursor:"pointer", fontSize:11 }}>✕</button>
            </div>

            {/* Screen tabs */}
            <div style={{ display:"flex", borderBottom:"1px solid #1A1A28", padding:"0 12px" }}>
              {screens.map((s, i) => (
                <button
                  key={s.id}
                  onClick={() => setActiveIndex(i)}
                  style={{
                    padding:"7px 12px", border:"none", background:"transparent",
                    color: i === activeIndex ? "#818CF8" : "#6B7280",
                    fontSize:10, cursor:"pointer",
                    borderBottom: i === activeIndex ? "2px solid #6366f1" : "2px solid transparent",
                    fontFamily:"monospace",
                  }}
                >
                  {s.name}
                </button>
              ))}
            </div>

            <pre style={{ flex:1, overflow:"auto", padding:14, fontSize:10, color:"#A5B4FC", fontFamily:"monospace", lineHeight:1.7, margin:0 }}>
              {JSON.stringify(compiledScreen, null, 2)}
            </pre>
          </div>
        </div>
      )}

      {/* ── IMPORT MODAL ─────────────────────────────────── */}
      {showImport && (
        <ImportModal
          onImport={(screens, replace) => importScreens(screens, replace)}
          onClose={() => setShowImport(false)}
        />
      )}
    </div>
  );
};

export default App;
