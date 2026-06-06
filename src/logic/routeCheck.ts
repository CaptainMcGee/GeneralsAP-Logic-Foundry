import { routeModeDefinitions } from './apContract';
import type {
  ClusterDefinition,
  ClusterWeaknessTag,
  Faction,
  IndividualPlayerUnit,
  LogicDataSet,
  PlayerUnitGroup,
  ProductionFacility,
  RouteScope,
} from './types';

export interface UnitRouteCheck {
  unit: IndividualPlayerUnit;
  routeLegal: boolean;
  buildable: boolean;
  productionFacilityIds: string[];
  productionFacilityItemIds: string[];
  requiredItemIds: string[];
  allRequiredItemIds: string[];
  missingItemIds: string[];
  missingFacilityIds: string[];
}

export interface GroupRouteCheck {
  group: PlayerUnitGroup;
  routeLegalUnits: UnitRouteCheck[];
  buildableUnits: UnitRouteCheck[];
  missingItemIds: string[];
  covers: boolean;
}

export interface WeaknessRouteCheck {
  tag: ClusterWeaknessTag;
  directGroups: GroupRouteCheck[];
  comboRequiredTagIds: string[];
  comboChecks: WeaknessRouteCheck[];
  covered: boolean;
  missingItemIds: string[];
}

export interface ClusterRouteCheck {
  cluster: ClusterDefinition;
  weaknessChecks: WeaknessRouteCheck[];
  missingWeaknessTagIds: string[];
  missingItemIds: string[];
  countersReady: boolean;
}

function unique<T>(values: T[]): T[] {
  return [...new Set(values)];
}

function routeSafeId(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '_');
}

export function routeScopes(data: LogicDataSet): RouteScope[] {
  const staticModes = new Set((data.routeModes ?? routeModeDefinitions())
    .filter(mode => mode.validationMode === 'static_authoring_check')
    .map(mode => mode.id));
  const factions = unique(data.playerUnits.map(unit => unit.faction)).sort();
  const factionGeneralPairs = unique(data.playerUnits
    .filter(unit => unit.general)
    .map(unit => `${unit.faction}:${unit.general}`))
    .sort();
  const generalScopes = factionGeneralPairs.map(scope => {
    const [faction, general] = scope.split(':');
    return {
      id: `${routeSafeId(faction)}_${routeSafeId(general)}_general_specific`,
      label: `${faction} ${general}`,
      faction: faction as Faction,
      general,
      yamlMode: 'general_specific' as const,
    };
  });
  const factionSharedScopes = factions.flatMap(faction => {
    const generals = factionGeneralPairs
      .filter(scope => scope.startsWith(`${faction}:`))
      .map(scope => scope.split(':')[1]);
    if (generals.length === 0) {
      return [{
        id: `${routeSafeId(faction)}_faction_shared`,
        label: `${faction} shared`,
        faction,
        yamlMode: 'faction_shared' as const,
      }];
    }
    return generals.map(general => ({
      id: `${routeSafeId(faction)}_${routeSafeId(general)}_faction_shared`,
      label: `${faction} ${general} (faction items)`,
      faction,
      general,
      yamlMode: 'faction_shared' as const,
    }));
  });

  return [
    ...(staticModes.has('faction_shared') ? factionSharedScopes : []),
    ...(staticModes.has('general_specific') ? generalScopes : []),
  ];
}

export function scopeMatchesFactionGeneral(
  entity: { faction?: Faction; general?: string },
  route: RouteScope,
): boolean {
  if (entity.faction && route.faction && entity.faction !== route.faction) return false;
  if (entity.general && entity.general !== route.general) return false;
  return true;
}

function facilityById(data: LogicDataSet): Map<string, ProductionFacility> {
  return new Map(data.productionFacilities.map(facility => [facility.id, facility]));
}

function collectFacilityChain(
  facilities: Map<string, ProductionFacility>,
  facilityId: string,
  route: RouteScope,
  seen = new Set<string>(),
): { facilities: ProductionFacility[]; missingFacilityIds: string[] } {
  if (seen.has(facilityId)) return { facilities: [], missingFacilityIds: [facilityId] };
  seen.add(facilityId);
  const facility = facilities.get(facilityId);
  if (!facility || !scopeMatchesFactionGeneral(facility, route)) {
    return { facilities: [], missingFacilityIds: [facilityId] };
  }

  const parentResults = facility.parentFacilityIds.map(parentId => collectFacilityChain(facilities, parentId, route, seen));
  return {
    facilities: unique([facility, ...parentResults.flatMap(result => result.facilities)]),
    missingFacilityIds: unique(parentResults.flatMap(result => result.missingFacilityIds)),
  };
}

export function unitRouteCheck(
  data: LogicDataSet,
  unit: IndividualPlayerUnit,
  route: RouteScope,
  ownedItemIds: Set<string>,
): UnitRouteCheck {
  const facilities = facilityById(data);
  const chainResults = unit.productionFacilityIds.map(facilityId => collectFacilityChain(facilities, facilityId, route));
  const productionFacilities = unique(chainResults.flatMap(result => result.facilities));
  const missingFacilityIds = unique(chainResults.flatMap(result => result.missingFacilityIds));
  const productionFacilityItemIds = unique(productionFacilities.flatMap(facility => facility.requiredItemIds));
  const allRequiredItemIds = unique([...unit.requiredItemIds, ...productionFacilityItemIds]);
  const routeLegal = scopeMatchesFactionGeneral(unit, route)
    && (unit.kind !== 'infantry' && unit.kind !== 'vehicle' && unit.kind !== 'aircraft'
      ? true
      : unit.productionFacilityIds.length > 0 && missingFacilityIds.length === 0);
  const missingItemIds = allRequiredItemIds.filter(itemId => !ownedItemIds.has(itemId));

  return {
    unit,
    routeLegal,
    buildable: routeLegal && missingItemIds.length === 0,
    productionFacilityIds: productionFacilities.map(facility => facility.id),
    productionFacilityItemIds,
    requiredItemIds: unit.requiredItemIds,
    allRequiredItemIds,
    missingItemIds,
    missingFacilityIds,
  };
}

export function unitFitsRoute(data: LogicDataSet, unit: IndividualPlayerUnit, route: RouteScope): boolean {
  return unitRouteCheck(data, unit, route, new Set()).routeLegal;
}

export function groupRouteCheck(
  data: LogicDataSet,
  group: PlayerUnitGroup,
  route: RouteScope,
  ownedItemIds: Set<string>,
): GroupRouteCheck {
  const unitById = new Map(data.playerUnits.map(unit => [unit.id, unit]));
  const routeLegalUnits = group.unitIds
    .map(unitId => unitById.get(unitId))
    .filter((unit): unit is IndividualPlayerUnit => Boolean(unit))
    .map(unit => unitRouteCheck(data, unit, route, ownedItemIds))
    .filter(check => check.routeLegal);
  const buildableUnits = routeLegalUnits.filter(check => check.buildable);
  return {
    group,
    routeLegalUnits,
    buildableUnits,
    missingItemIds: unique(routeLegalUnits.flatMap(check => check.missingItemIds)),
    covers: buildableUnits.length > 0,
  };
}

export function weaknessRouteCheck(
  data: LogicDataSet,
  tagId: string,
  route: RouteScope,
  ownedItemIds: Set<string>,
  seen = new Set<string>(),
): WeaknessRouteCheck {
  const tag = data.clusterWeaknessTags.find(candidate => candidate.id === tagId) ?? {
    id: tagId,
    label: tagId,
    shortLabel: tagId,
    description: '',
    icon: '',
    color: '#944',
    examples: [],
    antiExamples: [],
    designNotes: '',
    schemaVersion: 2 as const,
  };
  const directGroups = data.playerUnitGroups
    .filter(group => group.coveredWeaknessTagIds.includes(tagId))
    .map(group => groupRouteCheck(data, group, route, ownedItemIds));
  const directCovered = directGroups.some(group => group.covers);
  const comboRequiredTagIds = tag.comboRule?.requiredWeaknessTagIds ?? [];
  const comboChecks = seen.has(tagId)
    ? []
    : comboRequiredTagIds.map(requiredId => weaknessRouteCheck(data, requiredId, route, ownedItemIds, new Set([...seen, tagId])));
  const comboCovered = comboRequiredTagIds.length > 0 && comboChecks.every(check => check.covered);

  return {
    tag,
    directGroups,
    comboRequiredTagIds,
    comboChecks,
    covered: directCovered || comboCovered,
    missingItemIds: unique([
      ...directGroups.flatMap(group => group.missingItemIds),
      ...comboChecks.flatMap(check => check.missingItemIds),
    ]),
  };
}

export function clusterRouteCheck(
  data: LogicDataSet,
  cluster: ClusterDefinition,
  route: RouteScope,
  ownedItemIds: Set<string>,
): ClusterRouteCheck {
  const weaknessChecks = cluster.authoredRequirements.requiredWeaknessTagIds
    .map(tagId => weaknessRouteCheck(data, tagId, route, ownedItemIds));
  const missingWeaknessTagIds = weaknessChecks
    .filter(check => !check.covered)
    .map(check => check.tag.id);
  return {
    cluster,
    weaknessChecks,
    missingWeaknessTagIds,
    missingItemIds: unique(weaknessChecks.flatMap(check => check.missingItemIds)),
    countersReady: missingWeaknessTagIds.length === 0,
  };
}

export function routeOwnedItemsForFacilities(data: LogicDataSet, route: RouteScope): string[] {
  return unique(data.productionFacilities
    .filter(facility => scopeMatchesFactionGeneral(facility, route))
    .flatMap(facility => facility.requiredItemIds));
}

export function routeOwnedItemsForEverything(data: LogicDataSet, route: RouteScope): string[] {
  return unique(data.playerUnits
    .map(unit => unitRouteCheck(data, unit, route, new Set()))
    .filter(check => check.routeLegal)
    .flatMap(check => check.allRequiredItemIds));
}
