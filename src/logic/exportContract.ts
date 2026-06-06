import {
  AP_CLUSTER_UNIT_BASE,
  AP_ITEM_ID_BASE,
  AP_LOCATION_NAMESPACE_BASE,
  AP_LOGIC_MODEL,
  AP_MAP_SLOTS,
  AP_MISSION_VICTORY_BASE,
  AP_SLOT_DATA_VERSION,
  AP_VICTORY_MEDAL_ITEM_NAMES,
  clusterRuntimeKey,
  clusterUnitLocationId,
  routeModeDefinitions,
} from './apContract';
import { countIssuesBySeverity } from './validation';
import type {
  ClusterDefinition,
  IndividualPlayerUnit,
  LogicDataSet,
  ProductionFacility,
  ValidationWarning,
} from './types';

type ItemRequirementSource = 'unit_item' | 'production_facility_item';

interface ApItemRequirement {
  itemId: string;
  source: ItemRequirementSource;
  sourceId: string;
}

interface UnitBuildRule {
  unitId: string;
  displayName: string;
  faction: IndividualPlayerUnit['faction'];
  general?: string;
  category: IndividualPlayerUnit['category'];
  gameCodeLabels: string[];
  sourceUnlockGroupIds: string[];
  productionFacilityIds: string[];
  productionFacilityChainIds: string[];
  requiredItemIds: string[];
  productionFacilityItemIds: string[];
  allRequiredItemIds: string[];
  itemRequirementBreakdown: ApItemRequirement[];
}

interface ClusterAccessRule {
  clusterId: string;
  label: string;
  missionId: string;
  mapId: string;
  tier: ClusterDefinition['tier'];
  gate: ClusterDefinition['gate'];
  sourceOfTruth: 'authored';
  authoredWeaknessTagIds: string[];
  missionConditionIds: string[];
  enemyUnits: Array<{
    enemyUnitId: string;
    count: number;
    role: string;
    engineTemplateIds: string[];
  }>;
  apRule: {
    clusterLocalRule: string;
    missionGateRule: string;
    derivedWeaknessesAreMetadataOnly: boolean;
  };
}

function unique<T>(values: T[]): T[] {
  return [...new Set(values)];
}

function facilityById(data: LogicDataSet): Map<string, ProductionFacility> {
  return new Map(data.productionFacilities.map(facility => [facility.id, facility]));
}

function collectFacilityChain(
  facilities: Map<string, ProductionFacility>,
  facilityIds: string[],
  seen = new Set<string>(),
): ProductionFacility[] {
  const result: ProductionFacility[] = [];
  for (const facilityId of facilityIds) {
    if (seen.has(facilityId)) continue;
    seen.add(facilityId);
    const facility = facilities.get(facilityId);
    if (!facility) continue;
    result.push(facility);
    result.push(...collectFacilityChain(facilities, facility.parentFacilityIds, seen));
  }
  return result;
}

function unitBuildRule(data: LogicDataSet, unit: IndividualPlayerUnit): UnitBuildRule {
  const facilities = collectFacilityChain(facilityById(data), unit.productionFacilityIds);
  const productionFacilityItemIds = unique(facilities.flatMap(facility => facility.requiredItemIds));
  const unitItemRequirements = unit.requiredItemIds.map<ApItemRequirement>(itemId => ({
    itemId,
    source: 'unit_item',
    sourceId: unit.id,
  }));
  const facilityItemRequirements = facilities.flatMap(facility => (
    facility.requiredItemIds.map<ApItemRequirement>(itemId => ({
      itemId,
      source: 'production_facility_item',
      sourceId: facility.id,
    }))
  ));

  return {
    unitId: unit.id,
    displayName: unit.displayName,
    faction: unit.faction,
    ...(unit.general ? { general: unit.general } : {}),
    category: unit.category,
    gameCodeLabels: unit.gameCodeLabels,
    sourceUnlockGroupIds: unit.sourceUnlockGroupIds,
    productionFacilityIds: unit.productionFacilityIds,
    productionFacilityChainIds: unique(facilities.map(facility => facility.id)),
    requiredItemIds: unit.requiredItemIds,
    productionFacilityItemIds,
    allRequiredItemIds: unique([...unit.requiredItemIds, ...productionFacilityItemIds]),
    itemRequirementBreakdown: [...unitItemRequirements, ...facilityItemRequirements],
  };
}

function missionGateRuleFor(cluster: ClusterDefinition): string {
  if (cluster.gate === 'none') return 'No mission gate.';
  if (cluster.gate === 'mission_hold') return 'Require mission Hold for this map.';
  if (cluster.gate === 'mission_win') return 'Require mission Win for this map.';
  if (cluster.gate === 'mission_defeat') return 'Require mission Defeat/Victory for this map.';
  return 'Require a separately authored special mission rule.';
}

function clusterAccessRule(data: LogicDataSet, cluster: ClusterDefinition): ClusterAccessRule {
  const enemyById = new Map(data.enemySpawnableUnits.map(enemy => [enemy.id, enemy]));
  return {
    clusterId: cluster.id,
    label: cluster.label,
    missionId: cluster.missionId,
    mapId: cluster.mapId,
    tier: cluster.tier,
    gate: cluster.gate,
    sourceOfTruth: cluster.authoredRequirements.sourceOfTruth,
    authoredWeaknessTagIds: cluster.authoredRequirements.requiredWeaknessTagIds,
    missionConditionIds: cluster.missionConditionIds,
    enemyUnits: cluster.enemyUnits.map(enemyRef => ({
      enemyUnitId: enemyRef.enemyUnitId,
      count: enemyRef.count,
      role: enemyRef.role,
      engineTemplateIds: enemyById.get(enemyRef.enemyUnitId)?.engineTemplateIds ?? [],
    })),
    apRule: {
      clusterLocalRule: 'For the active route/YAML mode, every authoredWeaknessTagId must be covered by at least one playerUnitGroup whose member unit has allRequiredItemIds satisfied.',
      missionGateRule: missionGateRuleFor(cluster),
      derivedWeaknessesAreMetadataOnly: true,
    },
  };
}

export function buildApWorldImport(data: LogicDataSet, issues: ValidationWarning[]) {
  const unitBuildRules = data.playerUnits.map(unit => unitBuildRule(data, unit));
  return {
    kind: 'generalsap_logic_foundry_ap_world_import',
    schemaVersion: data.schemaVersion,
    generatedBy: 'tools/logic-foundry',
    apCompatibility: {
      logicModel: AP_LOGIC_MODEL,
      slotDataVersion: AP_SLOT_DATA_VERSION,
      locationNamespaceBase: AP_LOCATION_NAMESPACE_BASE,
      missionVictoryBase: AP_MISSION_VICTORY_BASE,
      clusterUnitBase: AP_CLUSTER_UNIT_BASE,
      itemIdBase: AP_ITEM_ID_BASE,
      mapSlots: AP_MAP_SLOTS,
      victoryMedalItemNames: AP_VICTORY_MEDAL_ITEM_NAMES,
      clusterRuntimeKeyPattern: 'cluster.<map_key>.cXX.uYY',
      missionRuntimeKeyPattern: 'mission.<map_key>.victory',
    },
    importSemantics: {
      sourceOfTruth: 'clusters[].authoredRequirements.requiredWeaknessTagIds',
      generatedDataPolicy: 'derivedWeaknesses are review metadata only and must not overwrite authoredRequirements.',
      routePolicy: 'AP world must resolve active YAML mode, active faction, and active general, then apply unit/facility item requirements with CollectionState.',
      productionPolicy: 'A unit counts only when its unit item/group and every production facility item in allRequiredItemIds are owned.',
      economyBuffPolicy: 'Mission conditions such as economy_floor and production_floor are separate from cluster weaknesses.',
      yellowPolicy: 'Yellow/helper routes are tracker-only and must not grant AP logical access.',
    },
    routeModes: data.routeModes ?? routeModeDefinitions(),
    clusterWeaknessTags: data.clusterWeaknessTags,
    missionConditionTags: data.missionConditionTags,
    productionFacilities: data.productionFacilities,
    enemySpawnableUnits: data.enemySpawnableUnits,
    playerUnitGroups: data.playerUnitGroups.map(group => ({
      id: group.id,
      label: group.label,
      coveredWeaknessTagIds: group.coveredWeaknessTagIds,
      unitIds: group.unitIds,
      apRule: 'This group covers its weakness tags only through concrete unitBuildRules for the active route.',
    })),
    unitBuildRules,
    clusters: data.clusters.map(cluster => ({
      ...cluster,
      sourceOfTruthWeaknessTagIds: cluster.authoredRequirements.requiredWeaknessTagIds,
    })),
    clusterAccessRules: data.clusters.map(cluster => clusterAccessRule(data, cluster)),
    missions: data.missions,
    missionLogicStubs: data.missionLogicStubs,
    worldGoal: data.worldGoal,
    apWorldImplementationChecklist: [
      'Do not infer AP rules from labels or colors.',
      'Use clusterAccessRules[].authoredWeaknessTagIds for cluster access.',
      'For each weakness, find player groups that cover it, then evaluate concrete unitBuildRules for the active route.',
      'Require every allRequiredItemIds entry with state.has(item).',
      'Apply mission Hold/Win gates outside cluster-local weakness checks.',
      'Use seven shuffled General Medal items to unlock China Boss; Boss victory sends Victory.',
    ],
    validationSummary: countIssuesBySeverity(issues),
    validationIssues: issues,
  };
}
