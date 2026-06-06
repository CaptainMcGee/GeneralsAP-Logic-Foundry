import type { MissionDefinition, RouteModeDefinition, WorldGoalDefinition } from './types';

export const AP_LOGIC_MODEL = 'generalszh-alpha-grouped-v1';
export const AP_SLOT_DATA_VERSION = 2;
export const AP_LOCATION_NAMESPACE_BASE = 270000000;
export const AP_MISSION_VICTORY_BASE = 270000000;
export const AP_CLUSTER_UNIT_BASE = 270010000;
export const AP_ITEM_ID_BASE = 270100000;
export const AP_VICTORY_MEDAL_ITEM_ID_OFFSET = 100;

export const AP_MAP_SLOTS = {
  air_force: 0,
  laser: 1,
  superweapon: 2,
  tank: 3,
  nuke: 4,
  stealth: 5,
  toxin: 6,
  boss: 7,
} as const;

export type ApMapKey = keyof typeof AP_MAP_SLOTS;

export const AP_MAIN_MAP_KEYS = Object.keys(AP_MAP_SLOTS).filter(key => key !== 'boss') as Exclude<ApMapKey, 'boss'>[];

export const AP_MAP_DISPLAY_NAMES: Record<ApMapKey, string> = {
  air_force: 'Air Force General',
  laser: 'Laser General',
  superweapon: 'Superweapons General',
  tank: 'Tank General',
  nuke: 'Nuke General',
  stealth: 'Stealth General',
  toxin: 'Toxin General',
  boss: 'China Boss General',
};

export const AP_ENGINE_MAP_NAMES: Record<ApMapKey, string> = {
  air_force: 'GC_AirForceGeneral',
  laser: 'GC_LaserGeneral',
  superweapon: 'GC_SuperweaponGeneral',
  tank: 'GC_TankGeneral',
  nuke: 'GC_NukeGeneral',
  stealth: 'GC_StealthGeneral',
  toxin: 'GC_ToxinGeneral',
  boss: 'Challenge_Gold',
};

export const AP_VICTORY_MEDAL_ITEM_NAMES = Object.fromEntries(
  AP_MAIN_MAP_KEYS.map(mapKey => [mapKey, `${AP_MAP_DISPLAY_NAMES[mapKey]} Medal`]),
) as Record<Exclude<ApMapKey, 'boss'>, string>;

export function missionVictoryLocationId(mapKey: ApMapKey): number {
  return AP_MISSION_VICTORY_BASE + AP_MAP_SLOTS[mapKey];
}

export function victoryMedalItemId(mapKey: Exclude<ApMapKey, 'boss'>): number {
  return AP_ITEM_ID_BASE + AP_VICTORY_MEDAL_ITEM_ID_OFFSET + AP_MAP_SLOTS[mapKey];
}

export function missionRuntimeKey(mapKey: ApMapKey): string {
  return `mission.${mapKey}.victory`;
}

export function clusterRuntimeKey(mapKey: ApMapKey, clusterIndex: number, unitIndex: number): string {
  return `cluster.${mapKey}.c${clusterIndex.toString().padStart(2, '0')}.u${unitIndex.toString().padStart(2, '0')}`;
}

export function clusterUnitLocationId(mapKey: ApMapKey, clusterIndex: number, unitIndex: number): number {
  return AP_CLUSTER_UNIT_BASE + (AP_MAP_SLOTS[mapKey] * 10000) + (clusterIndex * 100) + unitIndex;
}

export function missionDefinitions(): MissionDefinition[] {
  return (Object.keys(AP_MAP_SLOTS) as ApMapKey[]).map(mapKey => ({
    id: mapKey,
    mapKey,
    displayName: AP_MAP_DISPLAY_NAMES[mapKey],
    engineMapName: AP_ENGINE_MAP_NAMES[mapKey],
    mapSlot: AP_MAP_SLOTS[mapKey],
    missionVictoryRuntimeKey: missionRuntimeKey(mapKey),
    missionVictoryLocationId: missionVictoryLocationId(mapKey),
    victoryMedalItemName: mapKey === 'boss' ? undefined : AP_VICTORY_MEDAL_ITEM_NAMES[mapKey],
    victoryMedalItemId: mapKey === 'boss' ? undefined : victoryMedalItemId(mapKey),
    isBoss: mapKey === 'boss',
    holdConditionIds: [],
    winConditionIds: [],
    designNotes: mapKey === 'boss'
      ? 'Final China Boss mission. No shuffled medal item; boss victory grants total victory.'
      : 'Main challenge mission. Victory is an AP location; corresponding medal is a shuffled AP progression item.',
    schemaVersion: 2,
  }));
}

export function worldGoalDefinition(): WorldGoalDefinition {
  return {
    id: 'generalszh_alpha_goal',
    label: 'GeneralsAP Alpha Goal',
    requiredMedalItemNames: AP_MAIN_MAP_KEYS.map(mapKey => AP_VICTORY_MEDAL_ITEM_NAMES[mapKey]),
    bossMissionId: 'boss',
    finalVictoryEventName: 'Victory',
    designNotes: 'Collect all seven shuffled main challenge medals, then beat China Boss. Medals unlock access; boss victory is total victory.',
    schemaVersion: 2,
  };
}

export function routeModeDefinitions(): RouteModeDefinition[] {
  return [
    {
      id: 'faction_shared',
      label: 'Faction Shared',
      description: 'AP items unlock faction-level groups. Validation checks each active general route separately so faction-shared items do not imply cross-general fielding.',
      apWorldOptionNames: ['unlock_preset', 'starting_generals_usa', 'starting_generals_china', 'starting_generals_gla'],
      validationMode: 'static_authoring_check',
      designNotes: 'Static authoring validation can prove that each faction/general route has at least one legal producer for each covered weakness while still treating item names as faction-shared.',
      schemaVersion: 2,
    },
    {
      id: 'general_specific',
      label: 'General Specific',
      description: 'AP items may be scoped to a specific general. Validation checks concrete faction/general routes.',
      apWorldOptionNames: ['unlock_preset', 'starting_generals_usa', 'starting_generals_china', 'starting_generals_gla'],
      validationMode: 'static_authoring_check',
      designNotes: 'The AP world must still evaluate actual owned item state; Foundry only checks the authored route metadata is internally possible.',
      schemaVersion: 2,
    },
    {
      id: 'abstract_shared',
      label: 'Abstract Shared',
      description: 'AP items may represent abstract shared answers such as Shared_RocketInfantry.',
      apWorldOptionNames: ['unlock_preset'],
      validationMode: 'export_only',
      designNotes: 'Foundry exports the mode for AP-world import, but does not pre-simulate abstract shared item resolution.',
      schemaVersion: 2,
    },
  ];
}
