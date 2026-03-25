# StacBuilder v4

A WYSIWYG builder for [Stac](https://docs.stac.dev) server-driven Flutter apps.
Build Flutter screens visually and export valid Stac JSON.

## Project Structure

```
stac-builder/
├── src/
│   ├── types/
│   │   └── index.ts              ← All TypeScript interfaces (WidgetNode, Screen, SchemaField…)
│   │
│   ├── registry/
│   │   ├── field-factory.ts      ← F.* helpers + S_TEXTSTYLE, S_PAD, S_BTN_STYLE, S_DECORATION
│   │   ├── styles/
│   │   │   └── enums.ts          ← All StacAlignment, StacBoxFit, NavStyle, etc. enums
│   │   ├── actions/
│   │   │   └── index.ts          ← All action schemas (navigate, snackBar, setValue, dialog…)
│   │   └── widgets/
│   │       ├── layout.ts         ← align, column, container, row, stack, wrap… (20 widgets)
│   │       ├── display.ts        ← card, icon, image, opacity, visibility… (17 widgets)
│   │       ├── interactive.ts    ← appBar, button, textField, slider, switch… (35 widgets)
│   │       ├── data.ts           ← text, gridView, table, selectableText… (8 widgets)
│   │       └── index.ts          ← WIDGET_REGISTRY, getDef, canHaveChildren, searchWidgets
│   │
│   ├── core/
│   │   ├── tree.ts               ← Pure tree utils: findNode, addChild, moveNode, setNestedValue…
│   │   ├── compiler.ts           ← WidgetNode tree → Stac JSON (compileNode, compileAllScreens)
│   │   ├── parser.ts             ← Stac JSON → WidgetNode tree (parseJsonNode, parseImportedJson)
│   │   └── index.ts              ← Re-exports all core modules
│   │
│   ├── dnd/
│   │   └── engine.ts             ← Drag & drop state machine (module-level, no React)
│   │                               startPaletteDrag, startNodeDrag, getDraggedWidgetType…
│   │
│   ├── components/
│   │   ├── useBuilder.ts         ← Central React state hook (screens, sel, drag, modals…)
│   │   ├── CanvasNode.tsx        ← Renders every widget type on the phone canvas
│   │   ├── Palette.tsx           ← Widget sidebar with search, categories, drag-to-canvas
│   │   ├── PropEditor.tsx        ← Right-panel property editor + JSON view
│   │   ├── WidgetTree.tsx        ← Collapsible hierarchy tree with drag-to-reparent
│   │   └── ImportModal.tsx       ← JSON import modal (paste / file, preview, route map)
│   │
│   ├── App.tsx                   ← Layout: TopBar · Palette/Tree · Canvas · PropEditor
│   └── main.tsx                  ← React entry point
│
├── index.html
├── package.json
├── tsconfig.json
├── tsconfig.node.json
└── vite.config.ts
```

## Setup

```bash
npm install
npm run dev
```

## Features

### WYSIWYG Canvas
- Phone frame (390×740) with pixel-accurate widget rendering
- Click to select, edit props in right panel
- Zoom 40%–150%

### Drag & Drop (full)
| Action | How |
|--------|-----|
| Add widget | Drag from palette → drop on any container |
| Move widget | Drag from canvas node → drop on new parent |
| Reparent | Drag in widget tree → drop on new parent |
| Drop feedback | Blue outline = target, purple glow = palette drag active |

### Widget Registry (80+ widgets)
All widgets from docs.stac.dev with complete property schemas:
- **Layout**: align, aspectRatio, center, column, container, expanded, flexible, fittedBox, fractionallySizedBox, limitedBox, padding, positioned, row, safeArea, sizedBox, spacer, stack, tooltip, wrap, sliverPadding, sliverToBoxAdapter
- **Display**: backdropFilter, badge, card, carouselView, circleAvatar, clipOval, clipRRect, coloredBox, conditional, divider, hero, icon, image, opacity, placeholder, setValue, visibility
- **Interactive**: alertDialog, appBar, autoComplete, bottomNavigationBar, checkBox, chip, circularProgressIndicator, drawer, dropdownMenu, dynamicView, elevatedButton, filledButton, floatingActionButton, form, gestureDetector, iconButton, inkWell, linearProgressIndicator, listTile, listView, networkWidget, outlinedButton, pageView, radioGroup, refreshIndicator, scaffold, singleChildScrollView, slider, sliverAppBar, sliverGrid, sliverFillRemaining, sliverList, sliverVisibility, sliverOpacity, sliverSafeArea, switch, tabBar, textButton, textField, textFormField, webView
- **Data**: customScrollView, gridView, selectableText, table, tableRow, tableCell, text, verticalDivider

### JSON Compiler
Compiles internal tree → valid Stac JSON with correct structure:
- scaffold → `{ appBar, body, bottomNavigationBar, floatingActionButton, drawer }`
- customScrollView → `{ slivers: [] }`
- multi-child → `{ children: [] }`
- single-child → `{ child: {} }`

### JSON Import
Accepts:
- Single screen: `{ "type": "scaffold", ... }`
- Route map: `{ "/home": {...}, "/login": {...} }`
- Array: `[{ "type": "scaffold",...}, ...]`

## Design Patterns Used

- **Registry**: `WIDGET_REGISTRY` central array, `getDef(type)` lookup
- **Factory**: `F.*` field helpers, `makeNode()`, `createScreen()`
- **Strategy**: Compiler uses per-type compilation strategy (scaffold, multi-child, single-child…)
- **Custom Hook**: `useBuilder()` encapsulates all builder state
- **Module State**: DnD engine uses module-level vars (not React state) to avoid render storms during dragover

## Extending

### Add a new widget
In the appropriate file in `src/registry/widgets/`:
```typescript
{
  type: "myWidget",
  label: "My Widget",
  icon: "🎯",
  cat: "display",        // layout | display | interactive | data
  kids: true,            // can have children?
  dp: { color: "#fff" }, // default props
  schema: [
    F.c("color", "Color"),
    F.n("size",  "Size"),
    F.s("align", "Alignment", [...ALIGNMENTS]),
  ],
},
```

Then add a `case "myWidget":` in `CanvasNode.tsx` for the canvas preview.

### Add a new action schema
In `src/registry/actions/index.ts`:
```typescript
export const myActionSchema = (prefix: string, label: string): SchemaField =>
  F.g(label, [
    F.s(`${prefix}.actionType`, "Action Type", [...ACTION_TYPES]),
    F.t(`${prefix}.myParam`,    "My Param"),
  ]);
```
