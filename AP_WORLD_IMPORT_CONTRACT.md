# Logic Foundry AP World Import Contract

## Purpose

Logic Foundry export is an authoring contract for a future `worlds/generalszh` implementation.

Committed source file:

```text
Data/Archipelago/logic_foundry_ap_world_import.json
```

First AP overlay consumer:

```text
vendor/archipelago/overlay/worlds/generalszh/logic_foundry_import.py
```

Update command:

```powershell
npm run save:source -- C:\path\to\generalsap-logic-foundry-ap-world-import.json
```

The export must be consumed as data, not as prose:

- cluster access uses `clusterAccessRules[].authoredWeaknessTagIds`
- `clusterAccessRules[].authoredWeaknessTagIds` is copied from `clusters[].authoredRequirements.requiredWeaknessTagIds`
- `derivedWeaknesses` are review metadata only
- player coverage uses concrete `unitBuildRules`
- a unit counts only when the AP world's `CollectionState` owns every item in `unitBuildRules[].allRequiredItemIds`
- mission Hold/Win gates stay outside cluster-local weakness checks
- economy and production floors never replace missing cluster weaknesses

## Import Algorithm

Pseudo-code for AP world rule generation:

```python
def unit_matches_route(unit_rule, route):
    if route.yaml_mode == "general_specific":
        return unit_rule["faction"] == route.faction and unit_rule.get("general") in (None, route.general)
    if route.yaml_mode == "faction_shared":
        return unit_rule["faction"] == route.faction and unit_rule.get("general") in (None, route.general)
    if route.yaml_mode == "abstract_shared":
        return route.abstract_group_can_field(unit_rule["sourceUnlockGroupIds"])
    return False

def unit_buildable(state, unit_rule, route):
    return unit_matches_route(unit_rule, route) and all(
        state.has(item_id) for item_id in unit_rule["allRequiredItemIds"]
    )

def weakness_covered(state, ap_import, weakness_id, route):
    for group in ap_import["playerUnitGroups"]:
        if weakness_id not in group["coveredWeaknessTagIds"]:
            continue
        for unit_id in group["unitIds"]:
            unit_rule = unit_rules_by_id[unit_id]
            if unit_buildable(state, unit_rule, route):
                return True
    return False

def cluster_local_access(state, ap_import, cluster_rule, route):
    return all(
        weakness_covered(state, ap_import, weakness_id, route)
        for weakness_id in cluster_rule["authoredWeaknessTagIds"]
    )

def cluster_access(state, ap_import, cluster_rule, route):
    if not cluster_local_access(state, ap_import, cluster_rule, route):
        return False
    if cluster_rule["gate"] == "none":
        return True
    if cluster_rule["gate"] == "mission_hold":
        return mission_hold(state, cluster_rule["missionId"], route)
    if cluster_rule["gate"] in ("mission_win", "mission_defeat"):
        return mission_win(state, cluster_rule["missionId"], route)
    return special_mission_rule(state, cluster_rule, route)
```

## Prompt For AP Import Work

Use this text when asking an AI agent to implement AP world import:

```text
Consume tools/logic-foundry exported JSON with kind "generalsap_logic_foundry_ap_world_import".
Do not infer logic from labels, colors, examples, or derived weaknesses.
Use clusterAccessRules[].authoredWeaknessTagIds as source of truth.
Build AP rules from playerUnitGroups plus unitBuildRules.
For a unit to count, CollectionState must have every unitBuildRules[].allRequiredItemIds item and the active route/YAML mode must be able to field that unit.
Even in faction-shared mode, a general-specific unit only counts for that active general; faction-shared controls item granularity, not cross-general fielding.
Apply mission Hold/Win gates separately from cluster-local weakness coverage.
Do not let economy, production speed, buffs, yellow routes, derived metadata, or support-only context replace missing cluster weaknesses.
Require seven shuffled General Medal items before China Boss access; Boss mission victory sends the final Victory event.
Reject or warn on validationSummary.blocker > 0.
```

## Current Limits

- Logic Foundry does not run AP `CollectionState`; it exports the item requirements needed by the AP world.
- The AP overlay currently has a first scaffold, not a finished world. It builds item/location/rule tables from the committed source and keeps mission Hold/Win as explicit callbacks.
- YAML route options now exist for army, general, and item mode. `route_for_world` consumes those options, but final option set, labels, presets, and balance still need a dedicated pass.
- AP item classifications are conservative placeholders. Final `progression` / `useful` / `filler` / `trap` classification still needs a dedicated pass.
- Current AP generation smoke precollects non-medal grouped unlock placeholders, adds a temporary `Supply Drop` filler item, and gives `Victory` a scaffold item code because the Boss victory is a real AP check location. This keeps AP 0.6.5 generation runnable while final item/location balance is unresolved.
- `abstract_shared` route mode is exported for AP-world handling but is not statically simulated in Foundry. The pure importer test now pins the rule that abstract shared mode must provide an explicit group-fielding callback; without that callback, units do not count.
- Browser-side direct repo writes are not implemented. Use Save Logic / Download Logic File, then `npm run save:source -- <downloaded-json>` to validate and update the committed source with backup.
