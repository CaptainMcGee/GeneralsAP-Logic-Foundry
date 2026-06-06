# Logic Foundry Implementation Note

## Repo Audit

`tools/cluster-editor` is a plain TypeScript, Vite, and Three.js app. It uses hand-authored DOM UI rather than React or a router. The current map editor flow lives mainly in:

- `src/main.ts`: challenge-map loading, Three.js scene setup, camera controls, and editor bootstrapping.
- `src/ui/Sidebar.ts`: placement-editor controls, import/export, localStorage persistence, and cluster properties.
- `src/editor/*`: placement state, cluster geometry, interaction, and validation around map safety.

Archipelago data currently lives outside the web tools. `Data/Archipelago/groups.json` and `presets.json` describe grouped unlocks and presets. `Data/Archipelago/Slot-Data-Format.md` defines the future immutable seed payload. The planning docs now treat capability/weakness authoring as the missing source-of-truth layer.

## Chosen Approach

The first pass is a sibling app at `tools/logic-foundry`. This keeps the existing cluster placement editor focused on map geometry and makes the RTS progression logic workspace a separate web app tool.

The workspace opens directly as its own Vite app. It uses generated Archipelago catalog data plus localStorage for draft edits. The Save Logic page downloads the current logic as JSON. The committed source file lives at `Data/Archipelago/logic_foundry_ap_world_import.json`, and `npm run save:source -- <downloaded-json>` validates and writes that file with a timestamped backup.

The April 24 reorientation moved the app away from a generic weakness dictionary and toward the intended production flow:

1. define enemy cluster spawnable families and assign unit-driven cluster weaknesses
2. define player unit groups that answer those weaknesses
3. assign individual faction/general player units, with normal names and game-code labels, into those groups
4. review clusters as suggested counters versus final cluster rules
5. test one army/general in Route Check with owned unit and building items

Important label decision: Foundry spawn IDs such as `spawn_GLAInfantryRebel` are internal authoring keys. The actual game engine spawn labels are the `engineTemplateIds` on each spawnable, for example `GLAInfantryRebel`, `Demo_GLAInfantryRebel`, or `Tank_ChinaTankBattleMaster`. This is based on `Data/INI/Archipelago.ini`, the INI template-name pipeline docs, and the unlock-group fallback comments in the generated INI.

The April 25 AP Skeleton recheck added the current downstream world-goal contract to Foundry as read-only compatibility metadata. The sibling branch now treats the seven main challenge medals as shuffled progression items, gates Boss access on all seven medals, and keeps Boss victory as the final `Victory` event. Foundry mirrors that contract without adopting the AP Skeleton's temporary `testing_catalog.py` weakness names.

## Added Files

- `src/logic/types.ts`: versioned TypeScript model for cluster weaknesses, mission-only conditions, enemy spawnables, player unit groups, individual player units, clusters, and validation warnings.
- `src/logic/apContract.ts`: AP Skeleton compatibility constants for canonical map keys, mission runtime keys, AP location IDs, General Medal item names, Boss gating, and final victory metadata.
- `src/logic/exportContract.ts`: AP-world import JSON builder. It flattens final cluster rules, item mode policy, unit item IDs, production building item IDs, production chains, and problem state into one import shape.
- `src/logic/routeCheck.ts`: shared route helpers for active army/general checks, owned item checks, player group checks, and cluster counter checks.
- `scripts/generate-catalog.mjs`: generates the Foundry unit catalog from `Data/INI/Archipelago.ini`, `groups.json`, `template_ingame_names.json`, and `unit_matchup_archetypes.json`.
- `scripts/validate-authored-source.mjs` and `scripts/save-authored-source.mjs`: validate the committed AP import source and safely update it from a downloaded Save Logic file with backup.
- `Data/Archipelago/logic_foundry_ap_world_import.json`: committed durable source file for future AP-world import.
- `src/logic/generatedArchipelagoCatalog.ts`: generated catalog with 282 normal player unit templates and 43 approved cluster-spawnable families. It excludes helper/remnant unit groups such as drone actors, auto-upgrade variants, Angry Mob member actors, and misc. scripted units.
- `src/logic/fixtures.ts`: fixture clusters, coverage groups, facilities, and weakness tags layered on top of the generated catalog.
- `src/logic/derivation.ts`: mechanical cluster weakness derivation from enemy unit weakness assignments, with support units producing review context.
- `src/logic/validation.ts`: tier rules, forbidden mission-only weakness checks, map/reward mismatch checks, route player group checks, production building checks, final-vs-suggested rule checks, and anti-elite combo support.
- `src/main.ts`: standalone app entry point.
- `src/ui/LogicFoundry.ts`: visual workspace for dashboard, Logic Map, enemy cluster spawns, player unit groups, individual player units, Route Check, cluster workshop, mission conditions, Save Logic, and Fix List sidebar.
- `AP_WORLD_IMPORT_CONTRACT.md`: implementation contract and vibe-code prompt guardrails for future `worlds/generalszh` import work.
- `vendor/archipelago/overlay/worlds/generalszh`: first AP overlay scaffold that consumes the committed Logic Foundry source for item tables, mission victory locations, per-cluster-unit locations, authored cluster weakness rules, Boss medal access, and final Victory.
- `scripts/tests/test_generalszh_world_import.py`: pure Python importer tests that run without a full Archipelago install.
- `playwright.config.ts`, `tests/logic-foundry.spec.ts`, and `tests/logic-validation.spec.ts`: non-human signoff suites covering navigation, tab switching, button actions, editable controls, enemy direct/batch edits, potential enemy approval, individual unit group edits, Save Logic download, committed source validation, problem focus, reset wiring, route checks, owned unit/building item checks, support-vs-core suggestions, tier rules, combo coverage, AP-world import shape, medal gate contract, and AP import contract-doc alignment.
- `TESTING.md`: Logic Foundry-specific testing strategy, research notes, signoff command, and future AP-file write safety rule.
- `index.html`, `package.json`, and `tsconfig.json`: minimal Vite/TypeScript app shell.

## UX Model

The Foundry uses a three-column work layout:

- Left navigation for authoring views.
- Center workspace for the selected domain.
- Persistent right Fix List for must-fix problems, checks, and notes.

The core workflow is:

1. Assign enemy unit families to difficulty pools and one or more unit-driven cluster weaknesses.
2. Map player unit groups to the six cluster weaknesses.
3. Assign individual faction/general units to those groups, preserving game-code metadata. Individual unit names use the base unit first and the general as a suffix, for example `Ranger (Air Force)`, so variants sort together.
4. Build/review clusters from enemy lanes, with suggested counters separate from final counters.
5. Keep Siege, Area Control, economy floors, production floors, detection, and general powers outside cluster weaknesses.
6. Use Route Check to test one army/general with owned unit and building items.
7. Use the Logic Map view to verify the high-level game flow: player route -> cluster counters -> mission Hold/Win gates -> seven shuffled General Medals -> China Boss -> final Victory.

The Enemy Cluster Spawns view has two internal tabs: Approved Units and Other Game Units. Other Game Units is derived from the normal player-unit catalog, grouped into one row per unit family with every general-specific engine label listed in that row. Authors can add selected families into the enemy unit list for a specific difficulty, and can remove approved enemy units. Removing an enemy unit does not silently rewrite clusters; the Problems view blocks clusters that still reference removed enemy units.

## Current Limits

- The generated catalog is committed as a static TypeScript module for this first pass; rerun `npm run generate:catalog` after Archipelago INI unit groups or AP group metadata change.
- Editing is in-memory plus browser localStorage. Save Logic provides AP-world import JSON and a browser download. The browser still does not write repo files directly; use `npm run save:source -- <downloaded-json>` to update the committed source with backup.
- Save Logic now includes map/reward constants, final cluster rules, item mode policy, unit item IDs, production building item IDs, mission stubs, and problem state.
- Route checks now use explicit item mode data and check active army/general, owned unit items, owned building items, production chains, missing production parent links, cross-faction/cross-general building parents, and missing unit/building item IDs. Faction item mode still validates active general fielding, so a Laser-only unit does not satisfy Air Force or Toxin routes just because item names are shared. The real AP world still must run these checks against `CollectionState`.
- The AP overlay importer now performs the same core source-of-truth check against AP item ownership: authored cluster weaknesses -> player unit groups -> concrete unit build rules -> active route -> every required unit/building item.
- `abstract_shared` is guarded as incomplete, not treated as solved. Importer tests now prove units do not count in abstract shared mode unless an explicit group-fielding callback is supplied.
- The AP overlay is still a scaffold. YAML route options now select army, general, and item mode; `route_for_world` consumes them. Mission Hold/Win callbacks are placeholders, and AP item classifications are not final. AP 0.6.5 generation now runs locally for all twelve current start-general routes, but only by precollecting non-medal grouped unlock placeholders and using a temporary `Supply Drop` filler item until final item/location balance exists.
- Mission Hold/Win requirements are represented as reserved mission conditions and stubs, not solved.
- Enemy and player unit creation forms are not implemented yet; current editing focuses on scalable assignment, filtering, and batch operations.
- No `Emperor` Overlord template currently appears in the repo data. Toxin Rebel is the only special enemy-spawnable variant family; both `Chem_GLAInfantryRebel` and `Toxin_GLAInfantryRebel` are grouped into that single unique row. Other general-prefixed templates are grouped with their base unit because the challenge mission can choose the variant matching the enemy general.

## Run

```powershell
cd tools/logic-foundry
npm run generate:catalog
npm run dev
```

Then open the Vite URL.

For production verification:

```powershell
npm run validate:source
npm run build
```

For non-human UI signoff:

```powershell
npm run signoff
```

This runs source-file validation, TypeScript/Vite build, Playwright browser tests on a temporary Vite server, and pure logic tests. The April 28 signoff covered every current top-level page, representative controls for every current `data-action` handler class, enemy direct toggles, enemy select-all removal, potential enemy select/clear/approval, individual unit group toggles, route army/mode controls, route building preset, owned-item chip toggles, route/faction/general separation, Route Check owned-unit buttons, unit item requirements, production building item requirements, missing production building item metadata, production parent failure paths, support-only suggestion context, cluster tier rules, Anti-Elite combo handling, Save Logic JSON shape, downloaded Save Logic JSON, committed source JSON, seven-medal Boss gate contract, AP import contract-doc alignment, and planning-doc weakness vocabulary drift. The suite is intentionally focused on existing agreed workflow, not new feature surface.

For full AP smoke setup and generation:

```powershell
python -m venv .venv-ap
.\.venv-ap\Scripts\python.exe -m pip install --upgrade pip wheel
.\.venv-ap\Scripts\python.exe -m pip install -r scripts\requirements-archipelago-smoke.txt
.\.venv-ap\Scripts\python.exe scripts\tests\test_generalszh_ap_generation_smoke.py
```

The AP smoke checks all AP worlds load, GeneralsZH registers, scaffold item/location basics hold, route options map correctly for every current start-general value, AP fill/output succeeds for all twelve routes, and `build\archipelago\generalszh-test-output\*\AP_*.zip` contains multidata plus spoiler output. It also decodes the generated `.archipelago` payload and checks the slot-data route, mission list, cluster rule list, seven-medal Boss gate, exported item/location tables, exact AP location ID coverage, `Supply Drop`, `Victory`, Boss victory placement, all seven medals placed in checks, and no medal/Victory precollected.

## Testing Research And Decision

Repo docs already separate routine gameplay validation from strict native debugging: root `TESTING.md` says use the playtest path for normal demo validation and reserve strict debug for targeted stepping/call stacks. Logic Foundry needs the same pattern: durable automated signoff first, manual/browser inspection only when the automated suite points at a failure.

Online research reinforced this:

- Playwright best practices prioritize user-visible behavior, isolated tests, resilient locators, and web-first assertions.
- Playwright codegen is useful to capture new workflows, but generated tests still need review and trimming.
- Playwright traces are the right failure artifact because they include action snapshots, DOM snapshots, console/network data, and source locations.
- Playwright MCP and Chrome DevTools MCP are useful live agent tools, but they are not a substitute for repo-owned tests that run the same way every time.
- Testing Library's guiding principle matches the chosen direction: tests should resemble how the app is used.

Decision: keep Playwright as the committed signoff gate, use MCP/browser tools only for investigation or visual review, and do not add more Logic Foundry features until existing workflows stay green under `npm run signoff`.
