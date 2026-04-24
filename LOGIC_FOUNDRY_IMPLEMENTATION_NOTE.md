# Logic Foundry Implementation Note

## Repo Audit

`tools/cluster-editor` is a plain TypeScript, Vite, and Three.js app. It uses hand-authored DOM UI rather than React or a router. The current map editor flow lives mainly in:

- `src/main.ts`: challenge-map loading, Three.js scene setup, camera controls, and editor bootstrapping.
- `src/ui/Sidebar.ts`: placement-editor controls, import/export, localStorage persistence, and cluster properties.
- `src/editor/*`: placement state, cluster geometry, interaction, and validation around map safety.

Archipelago data currently lives outside the web tools. `Data/Archipelago/groups.json` and `presets.json` describe grouped unlocks and presets. `Data/Archipelago/Slot-Data-Format.md` defines the future immutable seed payload. The planning docs now treat capability/weakness authoring as the missing source-of-truth layer.

## Chosen Approach

The first pass is a sibling app at `tools/logic-foundry`. This keeps the existing cluster placement editor focused on map geometry and makes the RTS progression logic workspace a separate web app tool.

The new workspace opens directly as its own Vite app. It uses fixture data and localStorage persistence for this first slice. Real repo JSON import/export is intentionally deferred until the authored schema has settled.

## Added Files

- `src/logic/types.ts`: versioned TypeScript model for weakness tags, production facilities, player items, enemy spawnables, clusters, mission special requirements, and validation warnings.
- `src/logic/fixtures.ts`: clearly marked fixture data based on current alpha design decisions.
- `src/logic/derivation.ts`: mechanical cluster weakness derivation from enemy unit profiles, with support units producing review context.
- `src/logic/validation.ts`: basic tier, production prerequisite, support-warning, authored-vs-derived, and economy/buff guardrail validation.
- `src/main.ts`: standalone app entry point.
- `src/ui/LogicFoundry.ts`: visual workspace for dashboard, lexicon, player arsenal, enemy spawnables, cluster workshop, and reviewer sidebar.
- `index.html`, `package.json`, and `tsconfig.json`: minimal Vite/TypeScript app shell.

## UX Model

The Foundry uses a reviewer-console layout:

- Left navigation for authoring views.
- Center workspace for the selected domain.
- Persistent right reviewer panel for blockers, warnings, and info.

The core workflow is:

1. Map enemy spawnables to default weakness profiles.
2. Derive cluster suggestions from core and support lanes.
3. Author explicit cluster requirements as source of truth.
4. Validate tier gates, production prerequisites, support implications, route-scope placeholders, and override rationale.

## Current Limits

- Fixtures are not yet loaded from committed source JSON.
- Editing is in-memory plus browser localStorage, not destructive repo writes.
- Route/YAML-mode simulation is represented in the schema but not fully evaluated.
- Mission Hold/Win requirements are represented as reserved objects and dashboard context, not solved.
- Export is not implemented yet; blocker handling is only visible validation.

## Run

```powershell
cd tools/logic-foundry
npm run dev
```

Then open the Vite URL.

For production verification:

```powershell
npm run build
```
