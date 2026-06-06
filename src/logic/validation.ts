import type {
  ClusterDefinition,
  ClusterWeaknessTag,
  IndividualPlayerUnit,
  LogicDataSet,
  MissionDefinition,
  PlayerUnitGroup,
  ProductionFacility,
  RouteModeDefinition,
  RouteScope,
  RouteYamlMode,
  ValidationSeverity,
  ValidationWarning,
} from './types';
import {
  routeScopes,
  scopeMatchesFactionGeneral,
  unitFitsRoute,
} from './routeCheck';
import {
  AP_ENGINE_MAP_NAMES,
  AP_MAIN_MAP_KEYS,
  AP_MAP_SLOTS,
  AP_VICTORY_MEDAL_ITEM_NAMES,
  missionRuntimeKey,
  missionVictoryLocationId,
  routeModeDefinitions,
  victoryMedalItemId,
} from './apContract';

const FORBIDDEN_CLUSTER_WEAKNESS_IDS = new Set([
  'detection',
  'general_power',
  'siege',
  'area_control',
]);

function warning(
  severity: ValidationSeverity,
  entityType: ValidationWarning['entityType'],
  entityId: string,
  ruleId: string,
  message: string,
  explanation: string,
  suggestedFixes: string[],
  relatedEntityIds: string[] = [],
): ValidationWarning {
  return {
    id: `${ruleId}:${entityId}:${message.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
    severity,
    entityType,
    entityId,
    ruleId,
    message,
    explanation,
    suggestedFixes,
    relatedEntityIds,
    reviewed: false,
  };
}

function unique<T>(values: T[]): T[] {
  return [...new Set(values)];
}

function validateRouteModes(data: LogicDataSet): ValidationWarning[] {
  const issues: ValidationWarning[] = [];
  const knownModes = new Set<RouteYamlMode>(['faction_shared', 'general_specific', 'abstract_shared']);
  const modes = data.routeModes ?? [];
  const seen = new Set<string>();

  if (modes.length === 0) {
    issues.push(warning(
      'blocker',
      'route_scope',
      'route_modes',
      'route_modes.missing',
      'Route/YAML modes are not explicitly modeled.',
      'Foundry export must tell the AP world which item-scope modes it was authored against.',
      ['Add routeModes with faction_shared, general_specific, and abstract_shared policy metadata.'],
    ));
    return issues;
  }

  for (const mode of modes as RouteModeDefinition[]) {
    if (!knownModes.has(mode.id)) {
      issues.push(warning(
        'blocker',
        'route_scope',
        mode.id,
        'route_modes.unknown_mode',
        'Route mode is unknown to the AP import contract.',
        `${mode.id} is not one of faction_shared, general_specific, or abstract_shared.`,
        ['Use a known route YAML mode or extend the AP import contract first.'],
      ));
    }
    if (seen.has(mode.id)) {
      issues.push(warning(
        'blocker',
        'route_scope',
        mode.id,
        'route_modes.duplicate',
        'Route mode is defined more than once.',
        `${mode.id} appears multiple times in routeModes.`,
        ['Keep one definition per route YAML mode.'],
      ));
    }
    seen.add(mode.id);
  }

  if (!modes.some(mode => mode.validationMode === 'static_authoring_check')) {
    issues.push(warning(
      'blocker',
      'route_scope',
      'route_modes',
      'route_modes.no_static_validation_mode',
      'No route mode is enabled for static authoring validation.',
      'At least one route mode must be statically checked so Foundry can catch impossible faction/general metadata before export.',
      ['Mark faction_shared or general_specific as static_authoring_check.'],
    ));
  }

  return issues;
}

function groupsWithUsableMembers(data: LogicDataSet, tagId: string, route?: RouteScope): PlayerUnitGroup[] {
  const unitById = new Map(data.playerUnits.map(unit => [unit.id, unit]));
  return data.playerUnitGroups.filter(group => (
    group.coveredWeaknessTagIds.includes(tagId)
    && group.unitIds.some(unitId => {
      const unit = unitById.get(unitId);
      if (!unit) return false;
      return route ? unitFitsRoute(data, unit, route) : routeScopes(data).some(candidate => unitFitsRoute(data, unit, candidate));
    })
  ));
}

function weaknessCovered(data: LogicDataSet, tag: ClusterWeaknessTag): boolean {
  if (groupsWithUsableMembers(data, tag.id).length > 0) return true;
  if (!tag.comboRule) return false;

  return tag.comboRule.requiredWeaknessTagIds.every(requiredTagId => (
    groupsWithUsableMembers(data, requiredTagId).length > 0
  ));
}

function knownWeaknessTagIds(data: LogicDataSet): Set<string> {
  return new Set(data.clusterWeaknessTags.map(tag => tag.id));
}

function validateApContract(data: LogicDataSet): ValidationWarning[] {
  const issues: ValidationWarning[] = [];
  const missions = data.missions ?? [];
  const missionById = new Map(missions.map(mission => [mission.id, mission]));
  const canonicalKeys = new Set(Object.keys(AP_MAP_SLOTS));

  for (const mapKey of Object.keys(AP_MAP_SLOTS)) {
    const mission = missionById.get(mapKey);
    if (!mission) {
      issues.push(warning(
        'blocker',
        'ap_contract',
        mapKey,
        'ap_contract.missing_mission',
        'Canonical AP mission is missing from Foundry data.',
        `${mapKey} exists in the AP Skeleton map contract but has no Logic Foundry mission definition.`,
        ['Add the mission definition from the AP compatibility contract.'],
      ));
    }
  }

  for (const mission of missions) {
    if (!canonicalKeys.has(mission.mapKey)) {
      issues.push(warning(
        'blocker',
        'mission',
        mission.id,
        'mission.unknown_map_key',
        'Mission uses a noncanonical AP map key.',
        `${mission.mapKey} is not in the AP Skeleton map contract.`,
        ['Use air_force, laser, superweapon, tank, nuke, stealth, toxin, or boss.'],
      ));
      continue;
    }

    const mapKey = mission.mapKey as keyof typeof AP_MAP_SLOTS;
    if (mission.engineMapName !== AP_ENGINE_MAP_NAMES[mapKey]) {
      issues.push(warning(
        'warning',
        'mission',
        mission.id,
        'mission.engine_map_drift',
        'Mission engine map name differs from AP compatibility contract.',
        `${mission.engineMapName} differs from ${AP_ENGINE_MAP_NAMES[mapKey]}.`,
        ['Confirm whether this is intentional, then update Foundry or the AP contract.'],
      ));
    }
    if (mission.missionVictoryRuntimeKey !== missionRuntimeKey(mapKey)) {
      issues.push(warning(
        'blocker',
        'mission',
        mission.id,
        'mission.runtime_key_drift',
        'Mission runtime key differs from AP compatibility contract.',
        `${mission.missionVictoryRuntimeKey} should be ${missionRuntimeKey(mapKey)}.`,
        ['Use the canonical mission runtime key.'],
      ));
    }
    if (mission.missionVictoryLocationId !== missionVictoryLocationId(mapKey)) {
      issues.push(warning(
        'blocker',
        'mission',
        mission.id,
        'mission.location_id_drift',
        'Mission AP location ID differs from AP compatibility contract.',
        `${mission.missionVictoryLocationId} should be ${missionVictoryLocationId(mapKey)}.`,
        ['Use the canonical mission victory AP ID.'],
      ));
    }

    if (mission.isBoss) {
      if (mission.victoryMedalItemName || mission.victoryMedalItemId) {
        issues.push(warning(
          'blocker',
          'mission',
          mission.id,
          'mission.boss_has_medal',
          'Boss mission must not have a shuffled medal item.',
          'China Boss victory is the final goal event, not an eighth medal item.',
          ['Remove medal metadata from boss mission.'],
        ));
      }
    } else {
      const mainKey = mapKey as keyof typeof AP_VICTORY_MEDAL_ITEM_NAMES;
      if (mission.victoryMedalItemName !== AP_VICTORY_MEDAL_ITEM_NAMES[mainKey]) {
        issues.push(warning(
          'blocker',
          'mission',
          mission.id,
          'mission.medal_name_drift',
          'Mission medal item name differs from AP compatibility contract.',
          `${mission.victoryMedalItemName ?? 'missing'} should be ${AP_VICTORY_MEDAL_ITEM_NAMES[mainKey]}.`,
          ['Use the canonical General Medal item name.'],
        ));
      }
      if (mission.victoryMedalItemId !== victoryMedalItemId(mainKey)) {
        issues.push(warning(
          'blocker',
          'mission',
          mission.id,
          'mission.medal_id_drift',
          'Mission medal item ID differs from AP compatibility contract.',
          `${mission.victoryMedalItemId ?? 'missing'} should be ${victoryMedalItemId(mainKey)}.`,
          ['Use the canonical medal item ID.'],
        ));
      }
    }
  }

  const worldGoal = data.worldGoal;
  const expectedMedals = AP_MAIN_MAP_KEYS.map(mapKey => AP_VICTORY_MEDAL_ITEM_NAMES[mapKey]);
  const missingMedals = expectedMedals.filter(name => !worldGoal.requiredMedalItemNames.includes(name));
  const extraMedals = worldGoal.requiredMedalItemNames.filter(name => !expectedMedals.includes(name));
  if (missingMedals.length > 0 || extraMedals.length > 0) {
    issues.push(warning(
      'blocker',
      'world_goal',
      worldGoal.id,
      'world_goal.medal_gate_drift',
      'World goal medal gate differs from AP compatibility contract.',
      `Missing: ${missingMedals.join(', ') || 'none'}. Extra: ${extraMedals.join(', ') || 'none'}.`,
      ['Require exactly the seven main challenge General Medal items.'],
      [...missingMedals, ...extraMedals],
    ));
  }
  if (worldGoal.bossMissionId !== 'boss') {
    issues.push(warning(
      'blocker',
      'world_goal',
      worldGoal.id,
      'world_goal.boss_id_drift',
      'World goal points at a noncanonical boss mission.',
      `${worldGoal.bossMissionId} should be boss.`,
      ['Set bossMissionId to boss.'],
    ));
  }
  if (worldGoal.finalVictoryEventName !== 'Victory') {
    issues.push(warning(
      'blocker',
      'world_goal',
      worldGoal.id,
      'world_goal.victory_event_drift',
      'World goal final event differs from AP Skeleton.',
      `${worldGoal.finalVictoryEventName} should be Victory.`,
      ['Set finalVictoryEventName to Victory.'],
    ));
  }

  return issues;
}

function validateWeaknessLexicon(data: LogicDataSet): ValidationWarning[] {
  const issues: ValidationWarning[] = [];
  const tagIds = knownWeaknessTagIds(data);

  for (const tag of data.clusterWeaknessTags) {
    if (FORBIDDEN_CLUSTER_WEAKNESS_IDS.has(tag.id)) {
      issues.push(warning(
        'blocker',
        'cluster_weakness',
        tag.id,
        'weakness.forbidden_cluster_tag',
        'Mission-only concept is present as a cluster weakness.',
        `${tag.label} must not be authored as a cluster unit weakness in the current model.`,
        ['Move this concept to mission conditions or remove it from the weakness list.'],
      ));
    }

    if (tag.comboRule) {
      for (const requiredId of tag.comboRule.requiredWeaknessTagIds) {
        if (!tagIds.has(requiredId)) {
          issues.push(warning(
            'blocker',
            'cluster_weakness',
            tag.id,
            'weakness.combo_unknown_tag',
            'Combo rule references an unknown weakness.',
            `${tag.label} depends on ${requiredId}, but that weakness is not defined.`,
            ['Define the required weakness or update the combo rule.'],
            [requiredId],
          ));
        }
      }
    }
  }

  for (const condition of data.missionConditionTags) {
    if (tagIds.has(condition.id)) {
      issues.push(warning(
        'blocker',
        'mission_condition',
        condition.id,
        'mission_condition.duplicates_cluster_weakness',
        'Mission condition is also defined as a cluster weakness.',
        `${condition.label} must live in one lane. Siege and Area Control are mission conditions only.`,
        ['Remove the duplicate cluster weakness or rename the mission condition.'],
      ));
    }
  }

  return issues;
}

function validateEnemySpawnables(data: LogicDataSet): ValidationWarning[] {
  const issues: ValidationWarning[] = [];
  const tagIds = knownWeaknessTagIds(data);

  for (const enemy of data.enemySpawnableUnits) {
    if (enemy.spawnPools.length === 0) {
      issues.push(warning(
        'blocker',
        'enemy_spawnable',
        enemy.id,
        'enemy.no_spawn_pool',
        'Enemy spawnable is not assigned to any cluster difficulty pool.',
        `${enemy.label} cannot be batch-selected by difficulty until it has at least one spawn pool.`,
        ['Add easy, medium, or hard to the unit spawn pools.'],
      ));
    }

    if (enemy.engineTemplateIds.length === 0) {
      issues.push(warning(
        'blocker',
        'enemy_spawnable',
        enemy.id,
        'enemy.no_engine_template',
        'Enemy spawnable has no engine template IDs.',
        `${enemy.label} is a Foundry authoring row, but it does not reference any actual game engine templates.`,
        ['Add one or more ThingTemplate names to engineTemplateIds.'],
      ));
    }

    if (enemy.clusterWeaknessTagIds.length === 0) {
      issues.push(warning(
        'blocker',
        'enemy_spawnable',
        enemy.id,
        'enemy.no_cluster_weakness',
        'Enemy spawnable has no cluster weakness.',
        `${enemy.label} cannot derive cluster requirements until it has at least one weakness.`,
        ['Assign the unit to one of the six cluster weaknesses.'],
      ));
    }

    if (enemy.traits.some(trait => trait.toLowerCase().includes('stealth'))) {
      issues.push(warning(
        'blocker',
        'enemy_spawnable',
        enemy.id,
        'enemy.stealth_not_cluster_primary',
        'Stealth spawnable should not drive cluster weakness logic.',
        `${enemy.label} is marked stealth. Mission-specific stealth criteria should be handled outside cluster weaknesses.`,
        ['Remove this from cluster spawn pools or move the stealth requirement into mission logic.'],
      ));
    }

    for (const tagId of enemy.clusterWeaknessTagIds) {
      if (!tagIds.has(tagId)) {
        issues.push(warning(
          'blocker',
          'enemy_spawnable',
          enemy.id,
          'enemy.unknown_cluster_weakness',
          'Enemy spawnable references an unknown weakness.',
          `${enemy.label} is assigned to ${tagId}, but no cluster weakness defines it.`,
          ['Define the weakness or remove it from this spawnable.'],
          [tagId],
        ));
      }
      if (FORBIDDEN_CLUSTER_WEAKNESS_IDS.has(tagId)) {
        issues.push(warning(
          'blocker',
          'enemy_spawnable',
          enemy.id,
          'enemy.mission_condition_as_weakness',
          'Enemy spawnable uses a mission-only concept as a cluster weakness.',
          `${enemy.label} references ${tagId}, which belongs in mission Hold/Win logic.`,
          ['Use one of the six unit-driven cluster weaknesses instead.'],
          [tagId],
        ));
      }
    }
  }

  return issues;
}

function validateProductionFacilities(data: LogicDataSet): ValidationWarning[] {
  const issues: ValidationWarning[] = [];
  const facilityById = new Map(data.productionFacilities.map(facility => [facility.id, facility]));

  for (const facility of data.productionFacilities) {
    if (facility.requiredItemIds.length === 0) {
      issues.push(warning(
        'warning',
        'production_facility',
        facility.id,
        'production_facility.no_required_item',
        'Production facility has no AP item requirement metadata.',
        `${facility.label} can be used for static route validation, but export cannot explain which AP item unlocks it.`,
        ['Add the AP item ID that unlocks this facility.'],
      ));
    }

    for (const parentId of facility.parentFacilityIds) {
      const parent = facilityById.get(parentId);
      if (!parent) {
        issues.push(warning(
          'blocker',
          'production_facility',
          facility.id,
          'production_facility.unknown_parent',
          'Production facility references an unknown parent facility.',
          `${facility.label} requires ${parentId}, but no production facility defines it.`,
          ['Define the parent facility or remove the dependency.'],
          [parentId],
        ));
        continue;
      }
      if (facility.faction && parent.faction && facility.faction !== parent.faction) {
        issues.push(warning(
          'blocker',
          'production_facility',
          facility.id,
          'production_facility.cross_faction_parent',
          'Production facility depends on another faction facility.',
          `${facility.label} is scoped to ${facility.faction}, but parent ${parent.label} is scoped to ${parent.faction}.`,
          ['Use a same-faction parent facility or split the route metadata.'],
          [parentId],
        ));
      }
      if (facility.general && parent.general && facility.general !== parent.general) {
        issues.push(warning(
          'blocker',
          'production_facility',
          facility.id,
          'production_facility.cross_general_parent',
          'Production facility depends on another general facility.',
          `${facility.label} is scoped to ${facility.general}, but parent ${parent.label} is scoped to ${parent.general}.`,
          ['Use a same-general parent facility or move the shared dependency to faction scope.'],
          [parentId],
        ));
      }
    }
  }

  return issues;
}

function validatePlayerGroups(data: LogicDataSet): ValidationWarning[] {
  const issues: ValidationWarning[] = [];
  const tagIds = knownWeaknessTagIds(data);
  const unitIds = new Set(data.playerUnits.map(unit => unit.id));
  const groupIds = new Set(data.playerUnitGroups.map(group => group.id));
  const facilityIds = new Set(data.productionFacilities.map(facility => facility.id));
  const routes = routeScopes(data);

  for (const group of data.playerUnitGroups) {
    if (group.coveredWeaknessTagIds.length === 0) {
      issues.push(warning(
        'warning',
        'player_unit_group',
        group.id,
        'player_group.no_coverage',
        'Player unit group does not cover any weakness.',
        `${group.label} contains units but does not currently help any cluster weakness.`,
        ['Assign one or more cluster weaknesses or keep the group out of cluster logic.'],
      ));
    }

    if (group.unitIds.length === 0) {
      issues.push(warning(
        'blocker',
        'player_unit_group',
        group.id,
        'player_group.no_units',
        'Player unit group has no individual units.',
        `${group.label} covers weaknesses but has no actual faction/general units assigned.`,
        ['Add individual player units to the group.'],
      ));
    }

    for (const tagId of group.coveredWeaknessTagIds) {
      if (!tagIds.has(tagId)) {
        issues.push(warning(
          'blocker',
          'player_unit_group',
          group.id,
          'player_group.unknown_weakness',
          'Player unit group covers an unknown weakness.',
          `${group.label} references ${tagId}, but the weakness does not exist.`,
          ['Define the weakness or remove the mapping.'],
          [tagId],
        ));
      }
      if (FORBIDDEN_CLUSTER_WEAKNESS_IDS.has(tagId)) {
        issues.push(warning(
          'blocker',
          'player_unit_group',
          group.id,
          'player_group.mission_condition_as_weakness',
          'Player unit group uses a mission-only concept as a cluster weakness.',
          `${group.label} references ${tagId}. Siege and Area Control are mission conditions, not cluster unit weaknesses.`,
          ['Move this mapping to the mission workspace.'],
          [tagId],
        ));
      }
    }

    for (const unitId of group.unitIds) {
      if (!unitIds.has(unitId)) {
        issues.push(warning(
          'blocker',
          'player_unit_group',
          group.id,
          'player_group.unknown_unit',
          'Player unit group references an unknown unit.',
          `${group.label} contains ${unitId}, but no individual player unit defines it.`,
          ['Create the unit or remove it from the group.'],
          [unitId],
        ));
        continue;
      }

      const unit = data.playerUnits.find(candidate => candidate.id === unitId);
      if (unit && !unit.unitGroupIds.includes(group.id)) {
        issues.push(warning(
          'warning',
          'player_unit_group',
          group.id,
          'player_group.membership_not_bidirectional',
          'Player unit group membership is not bidirectional.',
          `${unit.displayName} is listed in ${group.label}, but the unit does not list this group.`,
          ['Sync the group and unit membership arrays.'],
          [unit.id],
        ));
      }
    }
  }

  for (const unit of data.playerUnits) {
    if (unit.gameCodeLabels.length === 0) {
      issues.push(warning(
        'blocker',
        'player_unit',
        unit.id,
        'player_unit.no_game_code_label',
        'Player unit is missing game-code metadata.',
        `${unit.displayName} needs the labels used by game code before it can be exported safely.`,
        ['Add one or more game code labels.'],
      ));
    }

    if ((unit.kind === 'infantry' || unit.kind === 'vehicle' || unit.kind === 'aircraft')
      && unit.productionFacilityIds.length === 0) {
      issues.push(warning(
        'blocker',
        'player_unit',
        unit.id,
        'player_unit.no_production_facility',
        'Player unit has no production facility.',
        `${unit.displayName} cannot count for weakness coverage without production prerequisites.`,
        ['Assign the facility needed to build this unit.'],
      ));
    }

    if ((unit.kind === 'infantry' || unit.kind === 'vehicle' || unit.kind === 'aircraft')
      && unit.requiredItemIds.length === 0) {
      issues.push(warning(
        'blocker',
        'player_unit',
        unit.id,
        'player_unit.no_required_item',
        'Player unit has no AP item requirement metadata.',
        `${unit.displayName} cannot produce importable AP rules unless the unit/group item IDs needed to unlock it are listed.`,
        ['Add the AP item ID or grouped unlock ID that makes this unit available.'],
      ));
    }

    for (const facilityId of unit.productionFacilityIds) {
      if (!facilityIds.has(facilityId)) {
        issues.push(warning(
          'blocker',
          'player_unit',
          unit.id,
          'player_unit.unknown_facility',
          'Player unit references an unknown production facility.',
          `${unit.displayName} requires ${facilityId}, but that facility is not defined.`,
          ['Define the facility or update the unit metadata.'],
          [facilityId],
        ));
      }
    }

    const validRouteCount = routes.filter(route => unitFitsRoute(data, unit, route)).length;
    if ((unit.kind === 'infantry' || unit.kind === 'vehicle' || unit.kind === 'aircraft')
      && unit.productionFacilityIds.length > 0
      && validRouteCount === 0) {
      issues.push(warning(
        'blocker',
        'player_unit',
        unit.id,
        'player_unit.no_valid_route_scope',
        'Player unit cannot be produced in any route scope.',
        `${unit.displayName} has production requirements, but no faction/general route can satisfy them.`,
        ['Fix faction/general scope or production facility prerequisites.'],
        unit.productionFacilityIds,
      ));
    }

    for (const groupId of unit.unitGroupIds) {
      if (!groupIds.has(groupId)) {
        issues.push(warning(
          'blocker',
          'player_unit',
          unit.id,
          'player_unit.unknown_group',
          'Player unit references an unknown group.',
          `${unit.displayName} is assigned to ${groupId}, but no player unit group defines it.`,
          ['Create the group or remove this membership.'],
          [groupId],
        ));
        continue;
      }
      const group = data.playerUnitGroups.find(candidate => candidate.id === groupId);
      if (group && !group.unitIds.includes(unit.id)) {
        issues.push(warning(
          'warning',
          'player_unit',
          unit.id,
          'player_unit.membership_not_bidirectional',
          'Player unit membership is not bidirectional.',
          `${unit.displayName} lists ${group.label}, but the group does not list this unit.`,
          ['Sync the group and unit membership arrays.'],
          [groupId],
        ));
      }
    }
  }

  for (const tag of data.clusterWeaknessTags) {
    const routesWithPrimaryCoverage = routes.filter(route => groupsWithUsableMembers(data, tag.id, route).length > 0);
    if (!weaknessCovered(data, tag)) {
      issues.push(warning(
        'blocker',
        'cluster_weakness',
        tag.id,
        'coverage.no_player_group',
        'Cluster weakness has no usable player unit group coverage.',
        `${tag.label} is not covered by any player unit group with individual unit members.`,
        ['Map at least one player unit group to this weakness and assign concrete units to that group.'],
      ));
    }
    if (routesWithPrimaryCoverage.length === 0) {
      issues.push(warning(
        'blocker',
        'cluster_weakness',
        tag.id,
        'coverage.no_route_usable_primary_group',
        'Cluster weakness has no route-usable primary coverage.',
        `${tag.label} is mapped globally, but no concrete faction/general route has both units and producible facilities for it.`,
        ['Assign route-legal units and production prerequisites to a player coverage group.'],
      ));
    } else if (routesWithPrimaryCoverage.length < routes.length) {
      const missingRoutes = routes
        .filter(route => !routesWithPrimaryCoverage.includes(route))
        .map(route => route.label);
      issues.push(warning(
        'warning',
        'cluster_weakness',
        tag.id,
        'coverage.partial_route_coverage',
        'Cluster weakness is not covered in every route scope.',
        `${tag.label} is missing route-usable coverage for: ${missingRoutes.join(', ')}.`,
        ['Confirm this is allowed by YAML mode or add route-legal coverage.'],
        missingRoutes,
      ));
    }
  }

  return issues;
}

function validateClusterTier(data: LogicDataSet, cluster: ClusterDefinition): ValidationWarning[] {
  const issues: ValidationWarning[] = [];
  const tagIds = knownWeaknessTagIds(data);
  const missionConditionIds = new Set(data.missionConditionTags.map(condition => condition.id));
  const missionIds = new Set((data.missions ?? []).map(mission => mission.id));
  const enemyById = new Map(data.enemySpawnableUnits.map(enemy => [enemy.id, enemy]));
  const authored = cluster.authoredRequirements.requiredWeaknessTagIds;
  const derivedRequired = cluster.derivedWeaknesses.filter(derived => derived.recommendation === 'suggest_require');
  const supportDerived = cluster.derivedWeaknesses.filter(derived => derived.recommendation === 'suggest_warn_only');

  if (!missionIds.has(cluster.missionId)) {
    issues.push(warning(
      'blocker',
      'cluster',
      cluster.id,
      'cluster.unknown_mission',
      'Cluster references a noncanonical or missing mission.',
      `${cluster.label} uses missionId ${cluster.missionId}, but no mission definition exists for it.`,
      ['Use a canonical AP map key mission such as toxin, tank, laser, or boss.'],
      [cluster.missionId],
    ));
  } else {
    const mission = data.missions.find(candidate => candidate.id === cluster.missionId) as MissionDefinition;
    if (cluster.mapId !== mission.engineMapName) {
      issues.push(warning(
        'warning',
        'cluster',
        cluster.id,
        'cluster.map_id_drift',
        'Cluster map ID differs from its mission engine map.',
        `${cluster.mapId} differs from ${mission.engineMapName}.`,
        ['Use the mission engine map name or confirm the map alias.'],
        [mission.id],
      ));
    }
  }

  for (const enemyRef of cluster.enemyUnits) {
    if (!enemyById.has(enemyRef.enemyUnitId)) {
      issues.push(warning(
        'blocker',
        'cluster',
        cluster.id,
        'cluster.unknown_enemy_spawnable',
        'Cluster references a removed or unknown enemy spawnable.',
        `${cluster.label} still contains ${enemyRef.enemyUnitId}, but that unit is no longer approved in the enemy spawnable list.`,
        ['Re-add the spawnable from the player-unit pool or remove it from this cluster.'],
        [enemyRef.enemyUnitId],
      ));
    }
  }

  for (const tagId of authored) {
    if (!tagIds.has(tagId)) {
      issues.push(warning(
        'blocker',
        'cluster',
        cluster.id,
        'cluster.unknown_authored_weakness',
        'Cluster requires an unknown weakness.',
        `${cluster.label} authors ${tagId}, but the cluster weakness does not exist.`,
        ['Choose one of the six current cluster weaknesses.'],
        [tagId],
      ));
    }
  }

  for (const conditionId of cluster.missionConditionIds) {
    if (!missionConditionIds.has(conditionId)) {
      issues.push(warning(
        'blocker',
        'cluster',
        cluster.id,
        'cluster.unknown_mission_condition',
        'Cluster references an unknown mission condition.',
        `${cluster.label} links to ${conditionId}, but no mission condition defines it.`,
        ['Define the mission condition or remove this reference.'],
        [conditionId],
      ));
    }
  }

  if (cluster.tier === 'easy') {
    if (authored.length !== 1) {
      issues.push(warning(
        'blocker',
        'cluster',
        cluster.id,
        'cluster.easy.exactly_one_authored_weakness',
        'Easy cluster must have exactly one authored weakness.',
        `This easy cluster has ${authored.length} authored weaknesses.`,
        ['Remove extra authored weaknesses or change the tier.'],
        authored,
      ));
    }
    if (cluster.gate !== 'none') {
      issues.push(warning(
        'blocker',
        'cluster',
        cluster.id,
        'cluster.easy.no_gate',
        'Easy cluster cannot require a mission gate.',
        `Easy clusters must not require Hold, Win, Defeat, or special gates. Current gate is ${cluster.gate}.`,
        ['Set the gate to none or raise the cluster tier.'],
      ));
    }

    const [onlyAuthored] = authored;
    if (onlyAuthored) {
      const missingCore = cluster.enemyUnits
        .filter(unit => unit.role === 'core' || unit.role === 'boss')
        .filter(unit => !enemyById.get(unit.enemyUnitId)?.clusterWeaknessTagIds.includes(onlyAuthored))
        .map(unit => unit.enemyUnitId);
      if (missingCore.length > 0) {
        issues.push(warning(
          'warning',
          'cluster',
          cluster.id,
          'cluster.easy.core_consistency',
          'Easy weakness is not consistent across all core units.',
          'At least one core enemy does not carry the authored easy weakness.',
          ['Change the authored weakness, split the cluster, or change the cluster tier.'],
          missingCore,
        ));
      }
    }
  }

  if (cluster.tier === 'medium') {
    if (cluster.gate !== 'mission_hold') {
      issues.push(warning(
        'blocker',
        'cluster',
        cluster.id,
        'cluster.medium.requires_hold',
        'Medium cluster must require mission Hold.',
        `Medium clusters must be gated by Hold. Current gate is ${cluster.gate}.`,
        ['Set the gate to mission_hold.'],
      ));
    }
    if (authored.length < 1 || authored.length > 2) {
      issues.push(warning(
        'blocker',
        'cluster',
        cluster.id,
        'cluster.medium.one_or_two_weaknesses',
        'Medium cluster must have one or two authored weaknesses.',
        `This medium cluster has ${authored.length} authored weaknesses.`,
        ['Author one or two required weaknesses.'],
        authored,
      ));
    }
  }

  if (cluster.tier === 'hard') {
    if (cluster.gate !== 'mission_win' && cluster.gate !== 'mission_defeat') {
      issues.push(warning(
        'blocker',
        'cluster',
        cluster.id,
        'cluster.hard.requires_win_or_defeat',
        'Hard cluster must require mission Win or Defeat.',
        `Hard clusters require a full-clear gate. Current gate is ${cluster.gate}.`,
        ['Set the gate to mission_win or mission_defeat.'],
      ));
    }
    if (authored.length !== 2) {
      issues.push(warning(
        'blocker',
        'cluster',
        cluster.id,
        'cluster.hard.exactly_two_weaknesses',
        'Hard cluster must have exactly two authored weaknesses.',
        `This hard cluster has ${authored.length} authored weaknesses.`,
        ['Author exactly two required weaknesses.'],
        authored,
      ));
    }
  }

  for (const support of supportDerived) {
    if (!authored.includes(support.tagId)) {
      issues.push(warning(
        'info',
        'cluster',
        cluster.id,
        'cluster.support.warn_only',
        'Support unit generated a review-only weakness.',
        `${support.tagId} came from support or utility units. It is visible as context and is not a hidden requirement.`,
        ['Accept it manually if it should become source of truth, or leave it as reviewer context.'],
        support.derivedFromEnemyUnitIds,
      ));
    }
  }

  const removedMajor = derivedRequired.filter(derived => !authored.includes(derived.tagId));
  if (removedMajor.length > 0 && cluster.authoredRequirements.rationale.trim().length === 0) {
    issues.push(warning(
      'warning',
      'cluster',
      cluster.id,
      'cluster.derived_removed_without_rationale',
      'Major derived weakness was removed without rationale.',
      `Authored requirements omit ${removedMajor.map(d => d.tagId).join(', ')} from core-derived suggestions.`,
      ['Add rationale explaining the override, or accept the derived weakness.'],
      removedMajor.flatMap(d => d.derivedFromEnemyUnitIds),
    ));
  }

  return issues;
}

export function validateLogicData(data: LogicDataSet): ValidationWarning[] {
  const issues: ValidationWarning[] = [];

  issues.push(...validateApContract(data));
  issues.push(...validateRouteModes(data));
  issues.push(...validateWeaknessLexicon(data));
  issues.push(...validateEnemySpawnables(data));
  issues.push(...validateProductionFacilities(data));
  issues.push(...validatePlayerGroups(data));

  for (const cluster of data.clusters) {
    issues.push(...validateClusterTier(data, cluster));
  }

  return issues;
}

export function countIssuesBySeverity(issues: ValidationWarning[]): Record<ValidationSeverity, number> {
  return issues.reduce<Record<ValidationSeverity, number>>((acc, issue) => {
    acc[issue.severity]++;
    return acc;
  }, { blocker: 0, warning: 0, info: 0 });
}

export function coverageStateForTag(data: LogicDataSet, tagId: string): {
  directGroups: PlayerUnitGroup[];
  comboGroups: PlayerUnitGroup[];
  comboRequiredTagIds: string[];
  covered: boolean;
} {
  const tag = data.clusterWeaknessTags.find(candidate => candidate.id === tagId);
  const directGroups = groupsWithUsableMembers(data, tagId);
  const comboRequiredTagIds = tag?.comboRule?.requiredWeaknessTagIds ?? [];
  const comboGroups = unique(comboRequiredTagIds.flatMap(requiredTagId => groupsWithUsableMembers(data, requiredTagId)));
  return {
    directGroups,
    comboGroups,
    comboRequiredTagIds,
    covered: tag ? weaknessCovered(data, tag) : false,
  };
}

export function unitsForGroup(data: LogicDataSet, group: PlayerUnitGroup): IndividualPlayerUnit[] {
  const unitById = new Map(data.playerUnits.map(unit => [unit.id, unit]));
  return group.unitIds
    .map(unitId => unitById.get(unitId))
    .filter((unit): unit is IndividualPlayerUnit => Boolean(unit));
}
