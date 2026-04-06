// ============================================================
// STAC BUILDER — useBuilder Hook
// Central state management for the builder application
// ============================================================
import { useState, useCallback, useRef } from "react";
import { genId, findNode, addChild, deleteNode, updateNode, moveNode, setNestedValue, } from "../core/tree";
import { getDef, canHaveChildren } from "../registry/widgets";
import { getDraggedNodeId, resetDrag, } from "../dnd/engine";
// ─── Default screen factory ───────────────────────────────────
export const createScreen = (name = "Screen 1") => ({
    id: genId(),
    name,
    route: "/" + name.toLowerCase().replace(/\s+/g, "-"),
    root: {
        id: genId(),
        type: "scaffold",
        props: { backgroundColor: "#FFFFFF" },
        children: [
            {
                id: genId(),
                type: "appBar",
                props: { backgroundColor: "#FC6011", title: { type: "text", data: name } },
                children: [],
            },
            {
                id: genId(),
                type: "center",
                props: {},
                children: [{
                        id: genId(),
                        type: "text",
                        props: { data: `Build ${name}`, style: { fontSize: 16, color: "#6B7280" } },
                        children: [],
                    }],
            },
        ],
    },
});
// ─── New node factory ─────────────────────────────────────────
export const makeNode = (type) => {
    const def = getDef(type);
    return {
        id: genId(),
        type,
        props: JSON.parse(JSON.stringify(def?.dp ?? {})),
        children: [],
    };
};
// ─── Hook ────────────────────────────────────────────────────
export const useBuilder = () => {
    const [screens, setScreens] = useState([createScreen("Home")]);
    const [activeIndex, setActiveIndexS] = useState(0);
    const [selId, setSelIdS] = useState(null);
    const [dropTargetId, setDropTargetId] = useState(null);
    const [isPalDragging, setIsPalDragging] = useState(false);
    const [leftTab, setLeftTabS] = useState("widgets");
    const [rightTab, setRightTabS] = useState("props");
    const [catOpen, setCatOpen] = useState({
        layout: true, display: true, interactive: false, data: false,
    });
    const [widgetSearch, setWidgetSearchS] = useState("");
    const [zoom, setZoomS] = useState(0.85);
    const [showJson, setShowJsonS] = useState(false);
    const [showExport, setShowExportS] = useState(false);
    const [showImport, setShowImportS] = useState(false);
    const [importMsg, setImportMsg] = useState(null);
    const [copied, setCopied] = useState(false);
    const dropTimer = useRef(null);
    // ── Derived ───────────────────────────────────────────────
    const activeScreen = screens[activeIndex];
    const selNode = selId ? findNode(activeScreen.root, selId) : null;
    // ── Screen updater ────────────────────────────────────────
    const updScreen = useCallback((fn) => setScreens(prev => prev.map((s, i) => i === activeIndex ? fn(s) : s)), [activeIndex]);
    const updRoot = useCallback((fn) => updScreen(s => ({ ...s, root: fn(s.root) })), [updScreen]);
    // ── Screen actions ────────────────────────────────────────
    const addScreen = useCallback(() => {
        const n = createScreen(`Screen ${screens.length + 1}`);
        setScreens(prev => [...prev, n]);
        setActiveIndexS(screens.length);
        setSelIdS(null);
    }, [screens.length]);
    const deleteScreen = useCallback((i) => {
        if (screens.length <= 1)
            return;
        setScreens(prev => prev.filter((_, j) => j !== i));
        setActiveIndexS(prev => Math.max(0, prev > i ? prev - 1 : prev));
        setSelIdS(null);
    }, [screens.length]);
    const setActiveIndex = useCallback((i) => {
        setActiveIndexS(i);
        setSelIdS(null);
    }, []);
    const updateScreenName = useCallback((name) => {
        updScreen(s => ({ ...s, name: name || s.name }));
    }, [updScreen]);
    const updateScreenRoute = useCallback((route) => {
        updScreen(s => ({ ...s, route: route || s.route }));
    }, [updScreen]);
    const importScreens = useCallback((imported, replace = false) => {
        if (replace) {
            setScreens(imported);
            setActiveIndexS(0);
        }
        else {
            setScreens(prev => [...prev, ...imported]);
            setActiveIndexS(screens.length);
        }
        setSelIdS(null);
        setShowImportS(false);
        setImportMsg(`✓ Imported ${imported.length} screen${imported.length > 1 ? "s" : ""}`);
        setTimeout(() => setImportMsg(null), 3000);
    }, [screens.length]);
    // ── Widget actions ────────────────────────────────────────
    const addWidget = useCallback((type, parentId) => {
        const targetId = parentId ?? selId ?? activeScreen.root.id;
        const targetNode = findNode(activeScreen.root, targetId);
        if (!targetNode)
            return;
        if (!canHaveChildren(targetNode.type)) {
            alert(`"${targetNode.type}" cannot have children. Select a container widget first.`);
            return;
        }
        const n = makeNode(type);
        updRoot(root => addChild(root, targetId, n));
        setSelIdS(n.id);
    }, [selId, activeScreen.root, updRoot]);
    const deleteWidget = useCallback((id) => {
        if (id === activeScreen.root.id)
            return; // can't delete root
        updRoot(root => deleteNode(root, id));
        setSelIdS(null);
    }, [activeScreen.root, updRoot]);
    const setPropValue = useCallback((path, value) => {
        if (!selId)
            return;
        updRoot(root => updateNode(root, selId, n => ({
            ...n,
            props: setNestedValue(n.props, path, value),
        })));
    }, [selId, updRoot]);
    // ── Drag & Drop ───────────────────────────────────────────
    const onDropTarget = useCallback((nodeId) => {
        if (dropTimer.current)
            clearTimeout(dropTimer.current);
        setDropTargetId(nodeId);
        dropTimer.current = setTimeout(() => setDropTargetId(null), 1500);
    }, []);
    const onDropPalette = useCallback((parentId, widgetType) => {
        const parentNode = findNode(activeScreen.root, parentId);
        if (!parentNode)
            return;
        const target = canHaveChildren(parentNode.type) ? parentId : activeScreen.root.id;
        const n = makeNode(widgetType);
        updRoot(root => addChild(root, target, n));
        setSelIdS(n.id);
        setDropTargetId(null);
    }, [activeScreen.root, updRoot]);
    const onDragEnd = useCallback(() => {
        const nodeId = getDraggedNodeId();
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
    const copy = useCallback((data) => {
        navigator.clipboard.writeText(JSON.stringify(data, null, 2));
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    }, []);
    // ── State object ─────────────────────────────────────────
    const state = {
        screens, activeIndex, activeScreen,
        selId, selNode, dropTargetId, isPalDragging,
        leftTab, rightTab, catOpen, widgetSearch, zoom,
        showJson, showExport, showImport, importMsg, copied,
    };
    // ── Actions object ────────────────────────────────────────
    const actions = {
        addScreen, deleteScreen, setActiveIndex,
        updateScreenName, updateScreenRoute, importScreens,
        addWidget, deleteWidget, setPropValue,
        onDropTarget, onDropPalette, onDragEnd,
        setIsPalDragging,
        setSelId: setSelIdS,
        setLeftTab: setLeftTabS,
        setRightTab: setRightTabS,
        toggleCat: (cat) => setCatOpen(prev => ({ ...prev, [cat]: !prev[cat] })),
        setWidgetSearch: setWidgetSearchS,
        setZoom: setZoomS,
        setShowJson: setShowJsonS,
        setShowExport: setShowExportS,
        setShowImport: setShowImportS,
        copy,
    };
    return [state, actions];
};
