import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { missionDefinitions, routeModeDefinitions, worldGoalDefinition } from '../src/logic/apContract';
import { refreshDerivedWeaknesses } from '../src/logic/derivation';
import { buildApWorldImport } from '../src/logic/exportContract';
import { cloneFoundryFixtureData } from '../src/logic/fixtures';
import {
  clusterRouteCheck,
  routeOwnedItemsForEverything,
  routeScopes,
  unitRouteCheck,
} from '../src/logic/routeCheck';
import { validateLogicData, coverageStateForTag } from '../src/logic/validation';
import type {
  ClusterDefinition,
  ClusterWeaknessTag,
  EnemySpawnableUnit,
  IndividualPlayerUnit,
  LogicDataSet,
  PlayerUnitGroup,
  ProductionFacility,
} from '../src/logic/types';

const antiTank: ClusterWeaknessTag = {
  id: 'anti_tank',
  label: 'Anti-Tank',
  shortLabel: 'Tank',
  description: 'Answers tanks.',
  icon: 'AT',
  color: '#d6b04d',
  examples: [],
  antiExamples: [],
  designNotes: 'Test fixture.',
  schemaVersion: 2,
};

const antiAir: ClusterWeaknessTag = {
  id: 'anti_air',
  label: 'Anti-Air',
  shortLabel: 'AA',
  description: 'Answers aircraft.',
  icon: 'AA',
  color: '#5f9bd3',
  examples: [],
  antiExamples: [],
  designNotes: 'Test fixture.',
  schemaVersion: 2,
};

function facility(id: string, faction: ProductionFacility['faction'], parentFacilityIds: string[] = []): ProductionFacility {
  return {
    id,
    label: id,
    faction,
    parentFacilityIds,
    requiredItemIds: [`item_${id}`],
    designNotes: 'Test fixture.',
    sourceRefs: [],
    schemaVersion: 2,
  };
}

function unit(id: string, faction: IndividualPlayerUnit['faction'], productionFacilityIds: string[]): IndividualPlayerUnit {
  return {
    id,
    displayName: id,
    faction,
    kind: 'vehicle',
    category: 'tank',
    gameCodeLabels: [id],
    sourceUnlockGroupIds: [`unlock_${id}`],
    productionFacilityIds,
    requiredItemIds: [`unlock_${id}`],
    unitGroupIds: ['tank_group'],
    designNotes: 'Test fixture.',
    sourceRefs: [],
    schemaVersion: 2,
  };
}

function enemy(id: string, clusterWeaknessTagIds: string[], spawnPools: EnemySpawnableUnit['spawnPools'] = ['easy']): EnemySpawnableUnit {
  return {
    id,
    label: id,
    faction: 'China',
    sourceMetadata: 'test',
    engineTemplateIds: [id],
    variantPolicy: 'base_only',
    variantNotes: 'Test fixture.',
    spawnPools,
    defaultRole: 'core',
    clusterWeaknessTagIds,
    traits: [],
    designNotes: 'Test fixture.',
    sourceRefs: [],
    schemaVersion: 2,
  };
}

function group(id: string, coveredWeaknessTagIds: string[], unitIds: string[]): PlayerUnitGroup {
  return {
    id,
    label: id,
    description: 'Test fixture.',
    coveredWeaknessTagIds,
    unitIds,
    designNotes: 'Test fixture.',
    sourceRefs: [],
    schemaVersion: 2,
  };
}

function cluster(partial: Partial<ClusterDefinition>): ClusterDefinition {
  return {
    id: 'cluster_test',
    label: 'Cluster Test',
    missionId: 'toxin',
    mapId: 'GC_ToxinGeneral',
    tier: 'easy',
    gate: 'none',
    enemyUnits: [{ enemyUnitId: 'enemy_tank', count: 1, role: 'core', notes: 'test' }],
    derivedWeaknesses: [],
    authoredRequirements: {
      requiredWeaknessTagIds: ['anti_tank'],
      sourceOfTruth: 'authored',
      overrideHistory: [],
      rationale: 'Test authored rule.',
    },
    missionConditionIds: [],
    reviewState: 'reviewed',
    designNotes: 'Test fixture.',
    schemaVersion: 2,
    ...partial,
  };
}

function dataSet(partial: Partial<LogicDataSet> = {}): LogicDataSet {
  const facilities = [
    facility('usa_command', 'USA'),
    facility('usa_war_factory', 'USA', ['usa_command']),
    facility('gla_command', 'GLA'),
    facility('gla_arms_dealer', 'GLA', ['gla_command']),
  ];
  const playerUnits = [
    unit('usa_crusader', 'USA', ['usa_war_factory']),
    { ...unit('gla_scorpion', 'GLA', ['gla_arms_dealer']), unitGroupIds: [] },
  ];
  const base: LogicDataSet = {
    schemaVersion: 2,
    routeModes: routeModeDefinitions(),
    clusterWeaknessTags: [antiTank],
    missionConditionTags: [],
    productionFacilities: facilities,
    enemySpawnableUnits: [enemy('enemy_tank', ['anti_tank'])],
    playerUnitGroups: [group('tank_group', ['anti_tank'], ['usa_crusader'])],
    playerUnits,
    clusters: [cluster({})],
    missions: missionDefinitions(),
    missionLogicStubs: [],
    worldGoal: worldGoalDefinition(),
  };
  return { ...base, ...partial };
}

function ruleIds(data: LogicDataSet): string[] {
  return validateLogicData(data).map(issue => issue.ruleId);
}

function syncFixtureMembership(data: LogicDataSet): LogicDataSet {
  const copy = structuredClone(data);
  for (const groupEntry of copy.playerUnitGroups) {
    groupEntry.unitIds = [...new Set(groupEntry.unitIds)];
  }
  for (const unitEntry of copy.playerUnits) {
    unitEntry.unitGroupIds = [...new Set(unitEntry.unitGroupIds)];
    for (const groupId of unitEntry.unitGroupIds) {
      const groupEntry = copy.playerUnitGroups.find(candidate => candidate.id === groupId);
      if (groupEntry && !groupEntry.unitIds.includes(unitEntry.id)) {
        groupEntry.unitIds.push(unitEntry.id);
      }
    }
  }
  for (const groupEntry of copy.playerUnitGroups) {
    for (const unitId of groupEntry.unitIds) {
      const unitEntry = copy.playerUnits.find(candidate => candidate.id === unitId);
      if (unitEntry && !unitEntry.unitGroupIds.includes(groupEntry.id)) {
        unitEntry.unitGroupIds.push(groupEntry.id);
      }
    }
  }
  return copy;
}

test('committed fixture data remains validation-clean after membership normalization', () => {
  expect(validateLogicData(syncFixtureMembership(cloneFoundryFixtureData()))).toEqual([]);
});

test('coverage remains route-aware and does not borrow another faction unit', () => {
  const ids = ruleIds(dataSet());
  expect(ids).toContain('coverage.partial_route_coverage');
  expect(ids).not.toContain('coverage.no_route_usable_primary_group');
});

test('faction-shared item mode still respects the active general variant', () => {
  const airForceCrusader = {
    ...unit('usa_crusader_air_force', 'USA', ['usa_war_factory']),
    displayName: 'Crusader (Air Force)',
    general: 'Air Force',
  };
  const laserCrusader = {
    ...unit('usa_crusader_laser', 'USA', ['usa_war_factory']),
    displayName: 'Crusader (Laser)',
    general: 'Laser',
    unitGroupIds: [],
  };
  const data = dataSet({
    routeModes: routeModeDefinitions().filter(mode => mode.id === 'faction_shared'),
    playerUnits: [airForceCrusader, laserCrusader],
    playerUnitGroups: [group('tank_group', ['anti_tank'], [airForceCrusader.id])],
  });

  const issues = validateLogicData(data);
  const partialCoverage = issues.find(issue => issue.ruleId === 'coverage.partial_route_coverage');
  expect(partialCoverage?.explanation).toContain('USA Laser (faction items)');
  expect(issues.map(issue => issue.ruleId)).not.toContain('coverage.no_route_usable_primary_group');
});

test('broken production parent blocks unit usability and cluster coverage', () => {
  const data = dataSet({
    productionFacilities: [
      facility('usa_command', 'USA'),
      facility('usa_war_factory', 'USA', ['missing_parent']),
      facility('gla_command', 'GLA'),
      facility('gla_arms_dealer', 'GLA', ['gla_command']),
    ],
  });
  const ids = ruleIds(data);
  expect(ids).toContain('production_facility.unknown_parent');
  expect(ids).toContain('player_unit.no_valid_route_scope');
  expect(ids).toContain('coverage.no_route_usable_primary_group');
});

test('route check requires unit item and every production building item', () => {
  const data = dataSet();
  const route = routeScopes(data).find(scope => scope.faction === 'USA')!;
  const crusader = data.playerUnits.find(candidate => candidate.id === 'usa_crusader')!;

  const noItems = unitRouteCheck(data, crusader, route, new Set());
  expect(noItems.routeLegal).toBe(true);
  expect(noItems.buildable).toBe(false);
  expect(noItems.missingItemIds).toEqual(expect.arrayContaining([
    'unlock_usa_crusader',
    'item_usa_war_factory',
    'item_usa_command',
  ]));

  const buildingsOnly = unitRouteCheck(data, crusader, route, new Set([
    'item_usa_war_factory',
    'item_usa_command',
  ]));
  expect(buildingsOnly.buildable).toBe(false);
  expect(buildingsOnly.missingItemIds).toEqual(['unlock_usa_crusader']);

  const allItems = unitRouteCheck(data, crusader, route, new Set([
    'unlock_usa_crusader',
    'item_usa_war_factory',
    'item_usa_command',
  ]));
  expect(allItems.buildable).toBe(true);
});

test('cluster route check stays blocked until owned items cover every final counter', () => {
  const data = dataSet();
  const route = routeScopes(data).find(scope => scope.faction === 'USA')!;
  const targetCluster = data.clusters[0];
  const emptyCheck = clusterRouteCheck(data, targetCluster, route, new Set());
  expect(emptyCheck.countersReady).toBe(false);
  expect(emptyCheck.missingWeaknessTagIds).toEqual(['anti_tank']);

  const readyCheck = clusterRouteCheck(data, targetCluster, route, new Set(routeOwnedItemsForEverything(data, route)));
  expect(readyCheck.countersReady).toBe(true);
  expect(readyCheck.missingWeaknessTagIds).toEqual([]);
});

test('combat units need AP item metadata for importable rules', () => {
  const data = dataSet({
    playerUnits: [
      { ...unit('usa_crusader', 'USA', ['usa_war_factory']), requiredItemIds: [] },
      { ...unit('gla_scorpion', 'GLA', ['gla_arms_dealer']), unitGroupIds: [] },
    ],
  });
  expect(ruleIds(data)).toContain('player_unit.no_required_item');
});

test('production buildings need item metadata for complete saved rules', () => {
  const data = dataSet({
    productionFacilities: [
      { ...facility('usa_command', 'USA'), requiredItemIds: [] },
      facility('usa_war_factory', 'USA', ['usa_command']),
      facility('gla_command', 'GLA'),
      facility('gla_arms_dealer', 'GLA', ['gla_command']),
    ],
  });
  expect(ruleIds(data)).toContain('production_facility.no_required_item');
});

test('route modes must include a static item mode for Foundry checks', () => {
  const data = dataSet({
    routeModes: routeModeDefinitions().filter(mode => mode.id === 'abstract_shared'),
  });
  expect(ruleIds(data)).toContain('route_modes.no_static_validation_mode');
  expect(routeScopes(data)).toEqual([]);
});

test('committed fixture export gives every combat unit concrete item requirements', () => {
  const data = syncFixtureMembership(cloneFoundryFixtureData());
  const apImport = buildApWorldImport(data, validateLogicData(data));
  const combatRules = apImport.unitBuildRules.filter(rule => (
    rule.category !== 'misc_vehicle' || rule.productionFacilityIds.length > 0
  ));
  expect(combatRules.length).toBeGreaterThan(0);
  expect(combatRules.every(rule => rule.requiredItemIds.length > 0)).toBe(true);
  expect(combatRules.every(rule => rule.allRequiredItemIds.length >= rule.requiredItemIds.length)).toBe(true);
});

test('cross-faction production parent is a blocker', () => {
  const data = dataSet({
    productionFacilities: [
      facility('usa_command', 'USA'),
      facility('usa_war_factory', 'USA', ['gla_command']),
      facility('gla_command', 'GLA'),
      facility('gla_arms_dealer', 'GLA', ['gla_command']),
    ],
  });
  expect(ruleIds(data)).toContain('production_facility.cross_faction_parent');
});

test('core enemies derive requirements; support enemies only create context', () => {
  const data = dataSet({
    clusterWeaknessTags: [antiTank, antiAir],
    enemySpawnableUnits: [
      enemy('enemy_tank', ['anti_tank']),
      enemy('enemy_helo', ['anti_air']),
    ],
    clusters: [cluster({
      enemyUnits: [
        { enemyUnitId: 'enemy_tank', count: 1, role: 'core', notes: 'core tank' },
        { enemyUnitId: 'enemy_helo', count: 1, role: 'support', notes: 'support aircraft' },
      ],
    })],
  });
  const [refreshed] = refreshDerivedWeaknesses(data.clusters, data.enemySpawnableUnits);
  const tank = refreshed.derivedWeaknesses.find(derived => derived.tagId === 'anti_tank');
  const air = refreshed.derivedWeaknesses.find(derived => derived.tagId === 'anti_air');
  expect(tank?.recommendation).toBe('suggest_require');
  expect(air?.recommendation).toBe('suggest_warn_only');

  const ids = ruleIds({ ...data, clusters: [refreshed] });
  expect(ids).toContain('cluster.support.warn_only');
});

test('cluster tier rules reject invalid gates and weakness counts', () => {
  expect(ruleIds(dataSet({
    clusters: [cluster({ tier: 'easy', gate: 'mission_hold' })],
  }))).toContain('cluster.easy.no_gate');

  expect(ruleIds(dataSet({
    clusters: [cluster({ tier: 'medium', gate: 'none' })],
  }))).toContain('cluster.medium.requires_hold');

  expect(ruleIds(dataSet({
    clusters: [cluster({ tier: 'hard', gate: 'mission_hold', authoredRequirements: {
      requiredWeaknessTagIds: ['anti_tank'],
      sourceOfTruth: 'authored',
      overrideHistory: [],
      rationale: 'Invalid hard fixture.',
    } })],
  }))).toEqual(expect.arrayContaining([
    'cluster.hard.requires_win_or_defeat',
    'cluster.hard.exactly_two_weaknesses',
  ]));
});

test('coverageState reports combo coverage separately from direct coverage', () => {
  const elite: ClusterWeaknessTag = {
    id: 'anti_elite',
    label: 'Anti-Elite',
    shortLabel: 'Elite',
    description: 'Direct elite answer or explicit combo.',
    icon: 'EL',
    color: '#d2624a',
    examples: [],
    antiExamples: [],
    designNotes: 'Test fixture.',
    comboRule: {
      mode: 'direct_or_all',
      requiredWeaknessTagIds: ['anti_tank', 'anti_air'],
      notes: 'Test combo.',
    },
    schemaVersion: 2,
  };
  const data = dataSet({
    clusterWeaknessTags: [antiTank, antiAir, elite],
    playerUnitGroups: [
      group('tank_group', ['anti_tank'], ['usa_crusader']),
      group('air_group', ['anti_air'], ['usa_crusader']),
    ],
  });
  const state = coverageStateForTag(data, 'anti_elite');
  expect(state.directGroups).toHaveLength(0);
  expect(state.comboGroups.map(candidate => candidate.id).sort()).toEqual(['air_group', 'tank_group']);
  expect(state.covered).toBe(true);
});

test('AP world import carries authored cluster rules and recursive item requirements', () => {
  const data = dataSet();
  const issues = validateLogicData(data);
  const apImport = buildApWorldImport(data, issues);
  const crusaderRule = apImport.unitBuildRules.find(rule => rule.unitId === 'usa_crusader');

  expect(apImport.kind).toBe('generalsap_logic_foundry_ap_world_import');
  expect(apImport.routeModes.map(mode => mode.id)).toEqual(expect.arrayContaining([
    'faction_shared',
    'general_specific',
    'abstract_shared',
  ]));
  expect(crusaderRule?.allRequiredItemIds).toEqual(expect.arrayContaining([
    'unlock_usa_crusader',
    'item_usa_war_factory',
    'item_usa_command',
  ]));
  expect(apImport.clusterAccessRules[0].sourceOfTruth).toBe('authored');
  expect(apImport.clusterAccessRules[0].authoredWeaknessTagIds).toEqual(['anti_tank']);
  expect(apImport.importSemantics.productionPolicy).toContain('allRequiredItemIds');
});

test('AP world import carries medal gate and final Victory contract', () => {
  const data = dataSet();
  const apImport = buildApWorldImport(data, validateLogicData(data));
  const mainMissions = apImport.missions.filter(mission => !mission.isBoss);
  const bossMission = apImport.missions.find(mission => mission.isBoss);

  expect(mainMissions).toHaveLength(7);
  expect(mainMissions.every(mission => mission.victoryMedalItemName && mission.victoryMedalItemId)).toBe(true);
  expect(bossMission?.id).toBe('boss');
  expect(bossMission?.victoryMedalItemName).toBeUndefined();
  expect(apImport.worldGoal.requiredMedalItemNames).toHaveLength(7);
  expect(apImport.worldGoal.requiredMedalItemNames.sort()).toEqual(Object.values(apImport.apCompatibility.victoryMedalItemNames).sort());
  expect(apImport.worldGoal.bossMissionId).toBe('boss');
  expect(apImport.worldGoal.finalVictoryEventName).toBe('Victory');
  expect(apImport.apWorldImplementationChecklist).toEqual(expect.arrayContaining([
    expect.stringContaining('seven shuffled General Medal items'),
    expect.stringContaining('Boss victory sends Victory'),
  ]));
});

test('AP import contract doc matches tested export semantics', () => {
  const contract = readFileSync(resolve(process.cwd(), 'AP_WORLD_IMPORT_CONTRACT.md'), 'utf8');
  const apImport = buildApWorldImport(dataSet(), validateLogicData(dataSet()));

  expect(contract).toContain(apImport.kind);
  expect(contract).toContain('clusterAccessRules[].authoredWeaknessTagIds');
  expect(contract).toContain('clusters[].authoredRequirements.requiredWeaknessTagIds');
  expect(contract).toContain('unitBuildRules[].allRequiredItemIds');
  expect(contract).toContain('CollectionState');
  expect(contract).toContain('mission Hold/Win gates stay outside');
  expect(contract).toContain('seven shuffled General Medal items');
  expect(contract).toContain('Boss mission victory sends the final Victory event');
  expect(contract).toContain('validationSummary.blocker > 0');
  expect(contract).toContain('`derivedWeaknesses` are review metadata only');
  expect(apImport.importSemantics.generatedDataPolicy).toContain('derivedWeaknesses');
  expect(apImport.importSemantics.routePolicy).toContain('CollectionState');
});

test('committed authored source file is importable and validation-clean', () => {
  const sourcePath = resolve(process.cwd(), '..', '..', 'Data', 'Archipelago', 'logic_foundry_ap_world_import.json');
  const source = JSON.parse(readFileSync(sourcePath, 'utf8'));
  const mainMissions = source.missions.filter((mission: any) => !mission.isBoss);
  const bossMission = source.missions.find((mission: any) => mission.isBoss);

  expect(source.kind).toBe('generalsap_logic_foundry_ap_world_import');
  expect(source.generatedBy).toBe('tools/logic-foundry');
  expect(source.validationSummary.blocker).toBe(0);
  expect(source.importSemantics.sourceOfTruth).toBe('clusters[].authoredRequirements.requiredWeaknessTagIds');
  expect(source.importSemantics.routePolicy).toContain('CollectionState');
  expect(source.importSemantics.productionPolicy).toContain('allRequiredItemIds');
  expect(source.clusterAccessRules.length).toBeGreaterThan(0);
  expect(source.clusterAccessRules.every((rule: any) => (
    rule.sourceOfTruth === 'authored'
      && Array.isArray(rule.authoredWeaknessTagIds)
      && rule.apRule.derivedWeaknessesAreMetadataOnly === true
  ))).toBe(true);
  expect(source.unitBuildRules.length).toBeGreaterThan(0);
  expect(source.unitBuildRules.every((rule: any) => (
    rule.requiredItemIds.length > 0
      && rule.requiredItemIds.every((itemId: string) => rule.allRequiredItemIds.includes(itemId))
  ))).toBe(true);
  expect(mainMissions).toHaveLength(7);
  expect(bossMission?.id).toBe('boss');
  expect(source.worldGoal.requiredMedalItemNames).toHaveLength(7);
  expect(source.worldGoal.finalVictoryEventName).toBe('Victory');
});

test('planning doc stays aligned with current cluster counter model', () => {
  const doc = readFileSync(resolve(process.cwd(), '..', '..', 'Docs', 'Archipelago', 'Planning', 'Archipelago-Logic-Implementation-Guide.md'), 'utf8');
  for (const tagId of [
    'anti_air',
    'anti_rifle_infantry',
    'anti_rocket_infantry',
    'anti_tank',
    'anti_light_vehicle',
    'anti_elite',
  ]) {
    expect(doc).toContain(tagId);
  }
  expect(doc).toContain('Siege');
  expect(doc).toContain('missions only');
  expect(doc).toContain('Detection and general powers are not cluster weaknesses');
  expect(doc).toContain('These supersede the older broad');
});
