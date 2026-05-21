# Admin HTML Specialist

You are editing `public/admin/index.html` — a single-file admin CMS (~2,400 lines of HTML + CSS + JS, no build step). Read only the specific sections you need rather than the whole file. This document is your structural map.

---

## File layout (approximate line ranges)

| Range | Content |
|-------|---------|
| 1–176 | CSS (`<style>`) |
| 178–264 | Static HTML: login screen, CMS shell, sidebar, entity list view, asset library view |
| 266–499 | Modal HTML: entity edit modal + all entity-specific `#f-*-section` divs |
| 502–617 | Modal HTML: upload, edit-asset, asset picker, enemy/node/ability picker overlays |
| 619–740 | JS: `ENTITIES` config, state variables |
| 741–790 | JS: DOM element references |
| 791–945 | JS: auth, sidebar nav, `openCreate()`, `openEdit()` |
| 946–1200 | JS: `renderAssetFields()`, `modalSave` handler, `deleteRow()`, `toggleActive()` |
| 1200–1530 | JS: asset library, upload modal, asset picker system |
| 1530–1700 | JS: class editor, ability editor utilities |
| 1700–2000 | JS: ability/effect/modifier section renderers + event listeners |
| 2000–2200 | JS: enemy picker, ability picker, overworld map editor, node picker |
| 2200–2355 | JS: overworld node editor, dungeon editor, helpers (`esc`, `fmtDate`, `showAlert`) |

---

## ENTITIES config

Each key maps to `{ label, singular, assetFields, defaultData }`.

```
enemies          assetFields: [imageId → enemy]
abilities        assetFields: []
items            assetFields: [iconId → item_icon, imageId → item_image]
classes          assetFields: [spriteId → class_sprite, portraitId → class_portrait]
gems             assetFields: []
dungeons         assetFields: []
overworld-nodes  assetFields: []  ← imageId handled specially (see below)
overworld-maps   assetFields: [backgroundId → background]
```

`assetFields` entries drive `renderAssetFields()` and the generic asset extraction in `openEdit()`. Fields not in `assetFields` need manual handling (see overworld-nodes below).

---

## Modal section IDs → entity keys

```
#f-enemy-section          currentKey === 'enemies'
#f-class-section          currentKey === 'classes'
#f-ability-section        currentKey === 'abilities'
#f-dungeon-section        currentKey === 'dungeons'
#f-overworld-section      currentKey === 'overworld-nodes'
#f-overworld-map-section  currentKey === 'overworld-maps'
#f-data-field             shown for: items, classes, enemies, gems (hidden for abilities/dungeons/ow-nodes/ow-maps)
```

`showHideModalSections()` sets all of these, plus adds `.modal-wide` for dungeons, overworld-nodes, and overworld-maps.

---

## Key state variables

```js
currentKey            // active entity type key
editingId             // null = create mode
editingAssets         // { [fieldKey]: assetId | null }
editingEffects        // for abilities editor
editingModifiers      // for abilities editor
editingAbilities      // [{ abilityId, unlockLevel }] — classes
editingEnemyAbilityIds // string[] — enemies
editingDungeonNodes   // dungeon node array
editingOWUnlockConditions
editingOWEdges        // [{ from, to }]
owmStartNodeId        // overworld map start node
assetCache            // { [assetId]: assetRow } — populated across all asset fetches
allDungeonsCache / allOWNodesCache / allEnemiesCache / allAbilitiesCache
```

---

## Adding a new entity type — checklist

Every location must be updated; missing any one causes silent bugs or crashes.

1. **`ENTITIES` config** — add key with `{ label, singular, assetFields, defaultData }`
2. **Sidebar HTML** — add `<button class="sidebar-item" data-section="entity" data-entity="KEY">Label</button>`
3. **Section HTML** — add `<div id="f-KEY-section" hidden>…form fields…</div>` inside `#modal-overlay`
4. **`showHideModalSections()`** — add hidden toggle for new section; add to `f-data-field` hidden list if using custom renderer; add to `modal-wide` list if complex
5. **`openCreate()` branch** — initialise state + call render function
6. **`openEdit()` branch** — same as openCreate, but pass `record.data`; add `assetIds` push if any custom asset fields
7. **`modalSave` branch** — build `parsedData`; clear type cache after save
8. **`renderKEYSection(data)`** — new function that populates all form fields from data
9. **Cache clear** — add `if (currentKey === 'KEY') KEYCache = []` after successful save

---

## Adding a field to an existing entity

1. `ENTITIES[key].defaultData` — add default
2. `ENTITIES[key].assetFields` — add entry if it's an asset picker field
3. Section HTML — add input/select/textarea
4. `renderKEYSection(data)` — populate from data
5. `modalSave` branch — extract and include in `parsedData`
6. If asset field with custom handling (like overworld-nodes imageId): also update `openEdit()` extraction + `ensureAssetsInCache` push

---

## Asset picker system

A picker button must have two `data-*` attributes:
```html
<button data-asset-key="iconId" data-asset-type="item_icon" onclick="openPicker(this)">Assign</button>
```

`openPicker(btn)` reads both, stores `btn.dataset.assetKey` on `pickerOverlay._key`, loads assets of `btn.dataset.assetType`, and shows the modal.

On **Select**: `editingAssets[key] = pickerSelected` → `renderAssetFields()` → if overworld-nodes, also `renderOWImageField()`  
On **Clear**: `editingAssets[key] = null` → same refresh chain

---

## Overworld-nodes special cases

**imageId** is not in `assetFields` (because the asset type is dynamic — dungeon vs town). It is handled manually:
- `openEdit()` manually sets `editingAssets['imageId'] = record.data?.imageId ?? null` and pushes it into `ensureAssetsInCache`
- `renderOWImageField()` reads `f-ow-nodetype` to determine the correct `data-asset-type` and rebuilds `#f-ow-image-row`
- Called from: `renderOWSection()`, the nodeType `change` listener, and the picker select/clear callbacks
- Clear button uses `onclick="clearOWImageAsset()"` (global function) not the generic `clearAsset()`

---

## Overworld-maps special cases

**startNodeId** is not an asset field — it uses the node picker (`openNodePicker`) and stores to `owmStartNodeId` state.  
`renderOWStartNodeDisplay()` updates `#f-owm-startnode-btn`, `#f-owm-startnode-label`, `#f-owm-startnode-clear`.  
In `openEdit()`, `owmStartNodeId = record.data?.startNodeId ?? null` is set manually.

**backgroundId** is a normal `assetFields` entry — handled generically.

---

## Helper reference

```js
esc(str)                    // HTML-escape for safe innerHTML injection
fmtDate(iso)                // formats ISO date to short locale string
showAlert(el, msg, type)    // type: 'ok' | 'error'
hideAlert(el)
ensureAssetsInCache(ids)    // fetches any IDs not already in assetCache
```

---

## Coding conventions

- All dynamic HTML is built via `innerHTML` with every interpolated value wrapped in `esc()`
- Event delegation is used on list containers (e.g., `#f-dg-node-list`, `#f-ow-cond-list`) rather than per-row listeners
- The `onclick="fn(this)"` pattern is used only for picker/clear buttons rendered inside `innerHTML` strings; all other events use `addEventListener`
- State arrays are always replaced, never mutated in place (e.g., `editingDungeonNodes.splice(...)` is fine; prefer spread for reassignment)
- No module system, no bundler — everything is global within `<script>`
