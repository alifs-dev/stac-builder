// ============================================================
// STAC BUILDER — Drag & Drop Engine
// Manages palette drag, node-move drag, drop targeting and
// visual feedback. Fully isolated from React component state.
// ============================================================
// ─── Module-level drag state (shared across all components) ──
// Using module-level vars instead of React state avoids
// re-render storms during dragover events.
let _dragSource = null;
let _dropTargetId = null;
// ─── Getters ──────────────────────────────────────────────────
export const getDragSource = () => _dragSource;
export const getDropTargetId = () => _dropTargetId;
// ─── Setters ──────────────────────────────────────────────────
export const setDragSource = (source) => { _dragSource = source; };
export const setDropTargetId = (id) => { _dropTargetId = id; };
// ─── Reset ────────────────────────────────────────────────────
export const resetDrag = () => {
    _dragSource = null;
    _dropTargetId = null;
};
// ─── Ghost image factory ──────────────────────────────────────
/**
 * Creates a custom drag ghost element and attaches it to body.
 * The caller must call setDragImage on the DataTransfer object,
 * then schedule removal via requestAnimationFrame.
 */
export const createGhostImage = (icon, label, kind = "palette") => {
    const el = document.createElement("div");
    el.textContent = `${icon} ${label}`;
    const bg = kind === "palette" ? "#2E1065" : "#1E1B4B";
    const fg = kind === "palette" ? "#C4B5FD" : "#A5B4FC";
    const bdr = kind === "palette" ? "#7C3AED" : "#4338CA";
    el.style.cssText = [
        "position:fixed",
        "top:-99px",
        "left:-99px",
        `background:${bg}`,
        `color:${fg}`,
        `border:1px solid ${bdr}`,
        "border-radius:6px",
        "padding:4px 10px",
        "font-size:11px",
        "font-family:DM Sans,sans-serif",
        "white-space:nowrap",
        "pointer-events:none",
        "z-index:9999",
    ].join(";");
    document.body.appendChild(el);
    return el;
};
// ─── Drag event helpers ───────────────────────────────────────
/** Start a palette drag (new widget from sidebar) */
export const startPaletteDrag = (e, widgetType, icon, label) => {
    _dragSource = { kind: "palette", widgetType };
    _dropTargetId = null;
    e.dataTransfer.effectAllowed = "copy";
    e.dataTransfer.setData("text/plain", widgetType); // fallback
    const ghost = createGhostImage(icon, label, "palette");
    e.dataTransfer.setDragImage(ghost, 0, 0);
    requestAnimationFrame(() => {
        if (document.body.contains(ghost))
            document.body.removeChild(ghost);
    });
};
/** Start a node-move drag (existing widget on canvas/tree) */
export const startNodeDrag = (e, nodeId, icon, label) => {
    _dragSource = { kind: "node", nodeId };
    _dropTargetId = null;
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", nodeId);
    const ghost = createGhostImage(icon, label, "node");
    e.dataTransfer.setDragImage(ghost, 0, 0);
    requestAnimationFrame(() => {
        if (document.body.contains(ghost))
            document.body.removeChild(ghost);
    });
};
/** Handle dragover on a potential drop target */
export const handleDragOver = (e, nodeId) => {
    e.preventDefault();
    e.stopPropagation();
    _dropTargetId = nodeId;
    e.dataTransfer.dropEffect = _dragSource?.kind === "palette" ? "copy" : "move";
};
/** Clear drop target on drag leave (only when leaving to outside the element) */
export const handleDragLeave = (e, nodeId) => {
    e.stopPropagation();
    // Only clear if leaving to a non-child element
    if (_dropTargetId === nodeId) {
        _dropTargetId = null;
    }
};
/** True if a palette drag is currently in progress */
export const isPaletteDragActive = () => _dragSource?.kind === "palette";
/** True if a node drag is currently in progress */
export const isNodeDragActive = () => _dragSource?.kind === "node";
/** Get the dragged widget type (palette drag only) */
export const getDraggedWidgetType = () => _dragSource?.kind === "palette" ? _dragSource.widgetType : null;
/** Get the dragged node ID (node drag only) */
export const getDraggedNodeId = () => _dragSource?.kind === "node" ? _dragSource.nodeId : null;
