# Logic Foundry Testing

## Current Signoff Command

Run:

```powershell
npm run signoff
```

Repo-side AP importer checks:

```powershell
python scripts\tests\test_generalszh_world_import.py
python scripts\tests\test_archipelago_data_pipeline.py
python -m compileall vendor\archipelago\overlay\worlds\generalszh scripts\tests\test_generalszh_world_import.py
```

Full Archipelago smoke setup:

```powershell
python -m venv .venv-ap
.\.venv-ap\Scripts\python.exe -m pip install --upgrade pip wheel
.\.venv-ap\Scripts\python.exe -m pip install -r scripts\requirements-archipelago-smoke.txt
.\.venv-ap\Scripts\python.exe scripts\archipelago_vendor_materialize.py
```

One-player GeneralsZH generation smoke:

```powershell
.\.venv-ap\Scripts\python.exe scripts\tests\test_generalszh_ap_generation_smoke.py
```

This performs:

1. `npm run validate:source`
2. `npm run build`
3. `npm run test:ui`

`validate:source` checks the committed source file at:

```text
Data/Archipelago/logic_foundry_ap_world_import.json
```

`test:ui` starts a temporary Vite server on `127.0.0.1:5176` and runs Playwright against installed Edge on Windows by default. Override browser channel if needed:

```powershell
$env:PLAYWRIGHT_CHANNEL="chrome"
npm run test:ui
```

## What Is Covered Now

`tests/logic-foundry.spec.ts` is a browser-level smoke/signoff suite. It verifies:

- top-level navigation opens every page
- Logic Map internal tabs switch between Enemy Clusters and Missions And Victory
- Enemy Cluster Spawns supports approved/potential tabs, direct counter/difficulty toggles, filtered selection, batch weakness assignment, batch difficulty pool assignment, selected removal, potential approval, and removal
- Player Unit Groups supports group selection and counter toggling
- Individual Player Units supports filtering, filtered selection, direct group toggles, batch group assignment, and clearing selection
- Route Check supports army/general/item-name mode controls, building-only preset, all-items preset, clearing items, owned-item chip toggles, and showing ready counters/clusters
- Cluster Workshop supports selected enemy assignment, tier/gate select controls, final counter toggles, rule-note editing, and removing cluster units
- Save Logic renders parseable JSON with problem summary, item mode policy, cluster access rules, and concrete unit/building item requirements; download produces the same import file kind
- Problems view and reset stay wired
- rendered `data-action` handlers stay represented across reachable UI states
- browser page errors and non-favicon console errors fail the suite
- enemy unit approval/removal/direct edits change the saved JSON or saved draft data, not just the table row

`tests/logic-validation.spec.ts` is a logic-level suite. It verifies:

- committed fixture data is validation-clean after the same group membership normalization used by the app
- route checks do not borrow unrelated faction/general units
- faction item mode still respects active general units
- broken production parent chains block player unit usability and cluster coverage
- unit checks require both the unit item and every production building item
- cluster route checks stay blocked until owned items cover every final counter
- production buildings without item IDs are warnings because saved rules would miss building unlocks
- route mode data must include a static item mode for Foundry checks
- committed fixture export gives every combat unit concrete item requirements
- cross-faction production parents are blockers
- combat units without item IDs are blockers because saved rules would be incomplete
- core enemies suggest cluster requirements while support enemies stay review-only context
- Easy/Medium/Hard tier rules reject invalid gates and weakness counts
- Anti-Elite combo coverage stays separate from direct unit group coverage
- AP-world import JSON carries final cluster rules and recursive production item requirements
- AP-world import JSON carries the seven-medal Boss gate and final Victory event contract
- AP import contract docs stay aligned with tested export fields, source-of-truth rules, `CollectionState`, and blocker handling
- committed source JSON is importable, validation-clean, authored, route/production-aware, and has the Boss/Victory contract
- planning docs stay aligned with the six current cluster counters and mission-only Siege/Area Control split

This is intentionally a non-human signoff step. It is not a replacement for deeper logic-unit tests or visual review, but it catches broken buttons, disconnected handlers, render crashes, and major page wiring regressions.

`scripts/tests/test_generalszh_world_import.py` checks the new AP overlay importer without requiring a full Archipelago install. It verifies committed source loading, item/location table creation, unit + building item requirements, route/general separation, abstract-shared callback handling, cluster weakness rules, separate mission gates, Boss medal access, and final Victory.

`scripts/tests/test_generalszh_ap_generation_smoke.py` materializes the AP worktree, writes disposable one-player GeneralsZH YAML files, verifies all AP worlds load with no failures, checks GeneralsZH scaffold item/location basics, verifies route option mapping for every current start-general value, runs AP generation for all twelve routes, and verifies each final `AP_*.zip` contains multidata and spoiler files. It also decodes the `.archipelago` payload and checks slot-data route values, mission count, cluster rule count, seven-medal Boss gate data, exported item/location tables, `Supply Drop`, `Victory`, Boss victory placement, exact AP location ID coverage, all seven medals placed in checks, and no medal/Victory precollected. It is heavier than normal signoff because it installs AP GUI/runtime dependencies.

## Review Finding Map

Current automated checks cover the older review findings this way:

| Finding | Current guard |
|---------|---------------|
| route/YAML scope ignored | `coverage remains route-aware`, `faction-shared item mode still respects the active general variant` |
| production prerequisites not checked | `route check requires unit item and every production building item`, `broken production parent blocks unit usability` |
| broad production data can hide missing unlocks | `production buildings need item metadata for complete saved rules`, `committed fixture export gives every combat unit concrete item requirements` |
| weak/secondary coverage counted as formal answer | current model has no secondary/support strength on player groups; `Anti-Elite combo coverage stays separate from direct unit group coverage` guards the only combo path |
| localStorage-only final data | `Save Logic renders parseable JSON`, `committed authored source file is importable and validation-clean`, and `npm run save:source -- <downloaded-json>` writes the committed source with backup |
| AP import prompt can drift from export fields | `AP import contract doc matches tested export semantics` |
| enemy profile edits collapse role metadata | enemy cluster suggestions still separate core/support roles; `core enemies suggest cluster requirements while support enemies stay review-only context` |
| canonical docs conflict with current weakness model | `planning doc stays aligned with current cluster counter model` |
| missing vision screens | navigation test covers Logic Map, Route Check, Mission Conditions, Save Logic, Problems, and core authoring pages |
| under-asserted UI mutations | tests now assert saved JSON or saved draft data changes after enemy edit, enemy select-all removal, potential approval, player group edit, individual unit group edit, route item toggles, cluster gate/rationale edit, Save Logic export, and downloaded JSON |

## Research Summary

Project docs:

- Root `TESTING.md` says normal gameplay/demo validation uses the playtest build, not strict debug.
- Logic Foundry remains a separate sibling web app tool under `tools/logic-foundry`.
- `LOGIC_FOUNDRY_IMPLEMENTATION_NOTE.md` says current work state is localStorage draft data, Save Logic downloads JSON, and direct repo writes are future work.

External testing resources checked:

- Playwright best practices recommend testing user-visible behavior, isolating tests, using resilient locators, and using web-first assertions.
- Playwright test generator/codegen can record real user actions and suggest locators, useful when adding new workflow tests.
- Playwright trace viewer gives action snapshots, DOM snapshots, console/network logs, and retained failure traces.
- Playwright MCP is useful for agent-driven inspection because it uses the accessibility tree and structured data instead of pixel-only automation.
- Chrome DevTools MCP is useful for live debugging, console/network inspection, screenshots, and performance traces, but it is an agent tool rather than a repo-owned test suite.
- Testing Library's principle aligns with this approach: tests should resemble how pages are used.

Decision:

- Use Playwright tests in-repo as the durable signoff gate.
- Use MCP/browser tools as ad-hoc investigation helpers when a failure needs live inspection.
- Avoid adding more UI features until test coverage protects existing agreed workflow.

## Authored Source File Rule

Current durable source file:

```text
Data/Archipelago/logic_foundry_ap_world_import.json
```

Update it from a downloaded Save Logic file with:

```powershell
npm run save:source -- C:\path\to\generalsap-logic-foundry-ap-world-import.json
```

The script:

1. Read current source file.
2. Write timestamped backup next to it or in a dedicated backup folder.
3. Write candidate output to a temporary file first.
4. Validate JSON/INI/schema from the temp file.
5. Replace original only after validation passes.
6. Re-run `npm run signoff` plus relevant repo Archipelago validation scripts.
7. Never silently overwrite hand-picked cluster rules with regenerated suggestions.

This keeps suggestions separate from hand-picked rules.
