// ============================================================
// STAC BUILDER — useBuilder Hook
// Central state management for the builder application
// ============================================================

import { useState, useCallback, useRef } from "react";
import type { Screen, WidgetNode } from "../types";
import {
  genId, findNode, addChild, deleteNode, updateNode, moveNode, setNestedValue,
} from "../core/tree";
import { getDef, canHaveChildren, MULTI_CHILD_TYPES } from "../registry/widgets";
import {
  getDraggedWidgetType, getDraggedNodeId, resetDrag,
  isPaletteDragActive,
} from "../dnd/engine";

// ─── Default screen factory ───────────────────────────────────
export const createScreen = (name = "Screen 1"): Screen => ({
  id:   genId(),
  name,
  route: "/" + name.toLowerCase().replace(/\s+/g, "-"),
  root: {
    id:       genId(),
    type:     "scaffold",
    props:    { backgroundColor: "#FFFFFF" },
    children: [
      {
        id:       genId(),
        type:     "appBar",
        props:    { backgroundColor: "#FC6011", title: { type: "text", data: name } },
        children: [],
      },
      {
        id:       genId(),
        type:     "center",
        props:    {},
        children: [{
          id:       genId(),
          type:     "text",
          props:    { data: `Build ${name}`, style: { fontSize: 16, color: "#6B7280" } },
          children: [],
        }],
      },
    ],
  },
});

// ─── New node factory ─────────────────────────────────────────
export const makeNode = (type: string): WidgetNode => {
  const def = getDef(type);
  return {
    id:       genId(),
    type,
    props:    JSON.parse(JSON.stringify(def?.dp ?? {})),
    children: [],
  };
};

// ─── Builder state shape ─────────────────────────────────────
export interface BuilderState {
  // Screens
  screens:        Screen[];
  activeIndex:    number;
  activeScreen:   Screen;

  // Selection
  selId:          string | null;
  selNode:        WidgetNode | null;

  // Drop highlight
  dropTargetId:   string | null;

  // Palette drag visual state
  isPalDragging:  boolean;

  // UI panels
  leftTab:        "widgets" | "tree";
  rightTab:       "props" | "json";
  catOpen:        Record<string, boolean>;
  widgetSearch:   string;
  zoom:           number;

  // Modals
  showJson:       boolean;
  showExport:     boolean;
  showImport:     boolean;
  importMsg:      string | null;
  copied:         boolean;
}

export interface BuilderActions {
  // Screen management
  addScreen:      ()     => void;
  deleteScreen:   (i: number) => void;
  setActiveIndex: (i: number) => void;
  updateScreenName:  (name: string) => void;
  updateScreenRoute: (route: string) => void;
  importScreens:  (screens: Screen[], replace?: boolean) => void;

  // Widget management
  addWidget:      (type: string, parentId?: string) => void;
  deleteWidget:   (id: string) => void;
  setPropValue:   (path: string, value: unknown) => void;

  // Drag & Drop
  onDropTarget:   (nodeId: string) => void;
  onDropPalette:  (parentId: string, widgetType: string) => void;
  onDragEnd:      () => void;
  setIsPalDragging: (v: boolean) => void;

  // Selection
  setSelId:       (id: string | null) => void;

  // UI
  setLeftTab:     (t: "widgets" | "tree")   => void;
  setRightTab:    (t: "props" | "json")     => void;
  toggleCat:      (cat: string)             => void;
  setWidgetSearch:(q: string)               => void;
  setZoom:        (z: number | ((prev: number) => number)) => void;
  setShowJson:    (v: boolean)              => void;
  setShowExport:  (v: boolean)              => void;
  setShowImport:  (v: boolean)              => void;
  copy:           (data: unknown)           => void;
}

// ─── Hook ────────────────────────────────────────────────────
export const useBuilder = (): [BuilderState, BuilderActions] => {
  const [screens,      setScreens]      = useState<Screen[]>([createScreen("Home")]);
  const [activeIndex,  setActiveIndexS] = useState(0);
  const [selId,        setSelIdS]       = useState<string | null>(null);
  const [dropTargetId, setDropTargetId] = useState<string | null>(null);
  const [isPalDragging,setIsPalDragging]= useState(false);
  const [leftTab,      setLeftTabS]     = useState<"widgets"|"tree">("widgets");
  const [rightTab,     setRightTabS]    = useState<"props"|"json">("props");
  const [catOpen,      setCatOpen]      = useState<Record<string,boolean>>({
    layout: true, display: true, interactive: false, data: false,
  });
  const [widgetSearch, setWidgetSearchS]= useState("");
  const [zoom,         setZoomS]        = useState(0.85);
  const [showJson,     setShowJsonS]    = useState(false);
  const [showExport,   setShowExportS]  = useState(false);
  const [showImport,   setShowImportS]  = useState(false);
  const [importMsg,    setImportMsg]    = useState<string | null>(null);
  const [copied,       setCopied]       = useState(false);
  const dropTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ── Derived ───────────────────────────────────────────────
  const activeScreen = screens[activeIndex];
  const selNode      = selId ? findNode(activeScreen.root, selId) : null;

  // ── Screen updater ────────────────────────────────────────
  const updScreen = useCallback(
    (fn: (s: Screen) => Screen) =>
      setScreens(prev => prev.map((s, i) => i === activeIndex ? fn(s) : s)),
    [activeIndex]
  );
  const updRoot = useCallback(
    (fn: (r: WidgetNode) => WidgetNode) =>
      updScreen(s => ({ ...s, root: fn(s.root) })),
    [updScreen]
  );

  // ── Screen actions ────────────────────────────────────────
  const addScreen = useCallback(() => {
    const n = createScreen(`Screen ${screens.length + 1}`);
    setScreens(prev => [...prev, n]);
    setActiveIndexS(screens.length);
    setSelIdS(null);
  }, [screens.length]);

  const deleteScreen = useCallback((i: number) => {
    if (screens.length <= 1) return;
    setScreens(prev => prev.filter((_, j) => j !== i));
    setActiveIndexS(prev => Math.max(0, prev > i ? prev - 1 : prev));
    setSelIdS(null);
  }, [screens.length]);

  const setActiveIndex = useCallback((i: number) => {
    setActiveIndexS(i);
    setSelIdS(null);
  }, []);

  const updateScreenName = useCallback((name: string) => {
    updScreen(s => ({ ...s, name: name || s.name }));
  }, [updScreen]);

  const updateScreenRoute = useCallback((route: string) => {
    updScreen(s => ({ ...s, route: route || s.route }));
  }, [updScreen]);

  const importScreens = useCallback((imported: Screen[], replace = false) => {
    if (replace) {
      setScreens(imported);
      setActiveIndexS(0);
    } else {
      setScreens(prev => [...prev, ...imported]);
      setActiveIndexS(screens.length);
    }
    setSelIdS(null);
    setShowImportS(false);
    setImportMsg(`✓ Imported ${imported.length} screen${imported.length > 1 ? "s" : ""}`);
    setTimeout(() => setImportMsg(null), 3000);
  }, [screens.length]);

  // ── Widget actions ────────────────────────────────────────
  const addWidget = useCallback((type: string, parentId?: string) => {
    const targetId   = parentId ?? selId ?? activeScreen.root.id;
    const targetNode = findNode(activeScreen.root, targetId);
    if (!targetNode) return;
    if (!canHaveChildren(targetNode.type)) {
      alert(`"${targetNode.type}" cannot have children. Select a container widget first.`);
      return;
    }
    const n = makeNode(type);
    updRoot(root => addChild(root, targetId, n));
    setSelIdS(n.id);
  }, [selId, activeScreen.root, updRoot]);

  const deleteWidget = useCallback((id: string) => {
    if (id === activeScreen.root.id) return; // can't delete root
    updRoot(root => deleteNode(root, id));
    setSelIdS(null);
  }, [activeScreen.root, updRoot]);

  const setPropValue = useCallback((path: string, value: unknown) => {
    if (!selId) return;
    updRoot(root => updateNode(root, selId, n => ({
      ...n,
      props: setNestedValue(n.props, path, value),
    })));
  }, [selId, updRoot]);

  // ── Drag & Drop ───────────────────────────────────────────
  const onDropTarget = useCallback((nodeId: string) => {
    if (dropTimer.current) clearTimeout(dropTimer.current);
    setDropTargetId(nodeId);
    dropTimer.current = setTimeout(() => setDropTargetId(null), 1500);
  }, []);

  const onDropPalette = useCallback((parentId: string, widgetType: string) => {
    const parentNode = findNode(activeScreen.root, parentId);
    if (!parentNode) return;
    const target = canHaveChildren(parentNode.type) ? parentId : activeScreen.root.id;
    const n = makeNode(widgetType);
    updRoot(root => addChild(root, target, n));
    setSelIdS(n.id);
    setDropTargetId(null);
  }, [activeScreen.root, updRoot]);

  const onDragEnd = useCallback(() => {
    const nodeId   = getDraggedNodeId();
    const targetId = dropTargetId;
    if (nodeId && targetId && nodeId !== targetId) {
      updRoot(root => moveNode(root, nodeId, targetId));
      setSelIdS(nodeId);
    }
    resetDrag();
    setDropTargetId(null);
    setIsPalDragging(false);
  }, [dropTargetId, updRoot]);

  // ── Copy helper ───────────────────────────────────────────
  const copy = useCallback((data: unknown) => {
    navigator.clipboard.writeText(JSON.stringify(data, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, []);

  // ── State object ─────────────────────────────────────────
  const state: BuilderState = {
    screens, activeIndex, activeScreen,
    selId, selNode, dropTargetId, isPalDragging,
    leftTab, rightTab, catOpen, widgetSearch, zoom,
    showJson, showExport, showImport, importMsg, copied,
  };

  // ── Actions object ────────────────────────────────────────
  const actions: BuilderActions = {
    addScreen, deleteScreen, setActiveIndex,
    updateScreenName, updateScreenRoute, importScreens,
    addWidget, deleteWidget, setPropValue,
    onDropTarget, onDropPalette, onDragEnd,
    setIsPalDragging,
    setSelId:        setSelIdS,
    setLeftTab:      setLeftTabS,
    setRightTab:     setRightTabS,
    toggleCat:       (cat) => setCatOpen(prev => ({ ...prev, [cat]: !prev[cat] })),
    setWidgetSearch: setWidgetSearchS,
    setZoom:         setZoomS,
    setShowJson:     setShowJsonS,
    setShowExport:   setShowExportS,
    setShowImport:   setShowImportS,
    copy,
  };

  return [state, actions];
};
