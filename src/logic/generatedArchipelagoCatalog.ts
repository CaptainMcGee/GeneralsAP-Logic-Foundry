import type { EnemySpawnableUnit, IndividualPlayerUnit } from './types';

const TOXIN_REBEL_FAMILY_ID = 'Toxin_GLAInfantryRebel';
const TOXIN_REBEL_TEMPLATE_IDS = new Set([
  "Chem_GLAInfantryRebel",
  "Toxin_GLAInfantryRebel"
]);
const GENERAL_PREFIXES = [
  "AirF_",
  "Lazr_",
  "SupW_",
  "Tank_",
  "Infa_",
  "Nuke_",
  "Demo_",
  "Slth_",
  "Chem_",
  "Toxin_"
];

export const generatedArchipelagoCatalogMetadata = {
  generatorVersion: 'archipelago-catalog-v1',
  generatedFrom: [
    'Data/INI/Archipelago.ini',
    'Data/Archipelago/groups.json',
    'Data/Archipelago/template_ingame_names.json',
    'Data/Archipelago/unit_matchup_archetypes.json',
  ],
  playerUnitCount: 282,
  removedNonSpawnablePlayerUnitCount: 116,
  enemySpawnableCount: 43,
} as const;

function stripGeneralPrefix(templateId: string): string {
  const prefix = GENERAL_PREFIXES.find(candidate => templateId.startsWith(candidate));
  return prefix ? templateId.slice(prefix.length) : templateId;
}

function canonicalEnemyFamilyId(templateId: string): string {
  if (TOXIN_REBEL_TEMPLATE_IDS.has(templateId)) return TOXIN_REBEL_FAMILY_ID;
  return stripGeneralPrefix(templateId);
}

export function unitIdForTemplate(templateId: string): string {
  return `unit_${templateId}`;
}

export function enemySpawnableIdForTemplate(templateId: string): string {
  return `spawn_${canonicalEnemyFamilyId(templateId)}`;
}

export function unitIdsForTemplates(templateIds: string[]): string[] {
  const wanted = new Set(templateIds.map(unitIdForTemplate));
  return generatedPlayerUnits.filter(unit => wanted.has(unit.id)).map(unit => unit.id);
}

export function unitIdsForTemplateFamilies(baseTemplateIds: string[]): string[] {
  const wanted = new Set(baseTemplateIds);
  return generatedPlayerUnits
    .filter(unit => unit.gameCodeLabels.some(templateId => (
      wanted.has(templateId) || wanted.has(stripGeneralPrefix(templateId))
    )))
    .map(unit => unit.id);
}

export const generatedEnemySpawnables: EnemySpawnableUnit[] = [
  {
    "id": "spawn_GLAInfantryAngryMobNexus",
    "label": "<<ANGRY M0B>>",
    "faction": "GLA",
    "sourceMetadata": "Generated from Archipelago UnlockGroup Units in Data/INI/Archipelago.ini.",
    "engineTemplateIds": [
      "Chem_GLAInfantryAngryMobNexus",
      "Demo_GLAInfantryAngryMobNexus",
      "GLAInfantryAngryMobNexus",
      "Slth_GLAInfantryAngryMobNexus",
      "Toxin_GLAInfantryAngryMobNexus"
    ],
    "variantPolicy": "all_equivalent_variants",
    "variantNotes": "General-prefixed templates are grouped here because the current repo data does not mark them as gameplay-distinct.",
    "spawnPools": [
      "easy"
    ],
    "defaultRole": "core",
    "clusterWeaknessTagIds": [
      "anti_rifle_infantry"
    ],
    "traits": [
      "infantry_rifle"
    ],
    "designNotes": "Foundry ID is an authoring key. Spawn/export code must use engineTemplateIds.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini",
      "Data/Archipelago/unit_matchup_archetypes.json"
    ],
    "schemaVersion": 2
  },
  {
    "id": "spawn_AmericaVehicleMedic",
    "label": "Ambulance",
    "faction": "USA",
    "sourceMetadata": "Generated from Archipelago UnlockGroup Units in Data/INI/Archipelago.ini.",
    "engineTemplateIds": [
      "AirF_AmericaVehicleMedic",
      "AmericaVehicleMedic",
      "Lazr_AmericaVehicleMedic",
      "SupW_AmericaVehicleMedic"
    ],
    "variantPolicy": "all_equivalent_variants",
    "variantNotes": "General-prefixed templates are grouped here because the current repo data does not mark them as gameplay-distinct.",
    "spawnPools": [
      "medium"
    ],
    "defaultRole": "core",
    "clusterWeaknessTagIds": [
      "anti_light_vehicle"
    ],
    "traits": [
      "vehicle_light"
    ],
    "designNotes": "Foundry ID is an authoring key. Spawn/export code must use engineTemplateIds.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini",
      "Data/Archipelago/unit_matchup_archetypes.json"
    ],
    "schemaVersion": 2
  },
  {
    "id": "spawn_AmericaJetAurora",
    "label": "Aurora Bomber",
    "faction": "USA",
    "sourceMetadata": "Generated from Archipelago UnlockGroup Units in Data/INI/Archipelago.ini.",
    "engineTemplateIds": [
      "AirF_AmericaJetAurora",
      "AmericaJetAurora",
      "Lazr_AmericaJetAurora",
      "SupW_AmericaJetAurora"
    ],
    "variantPolicy": "all_equivalent_variants",
    "variantNotes": "General-prefixed templates are grouped here because the current repo data does not mark them as gameplay-distinct.",
    "spawnPools": [
      "hard"
    ],
    "defaultRole": "support",
    "clusterWeaknessTagIds": [
      "anti_air"
    ],
    "traits": [
      "air_plane"
    ],
    "designNotes": "Foundry ID is an authoring key. Spawn/export code must use engineTemplateIds.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini",
      "Data/Archipelago/unit_matchup_archetypes.json"
    ],
    "schemaVersion": 2
  },
  {
    "id": "spawn_ChinaTankBattleMaster",
    "label": "Battlemaster",
    "faction": "China",
    "sourceMetadata": "Generated from Archipelago UnlockGroup Units in Data/INI/Archipelago.ini.",
    "engineTemplateIds": [
      "ChinaTankBattleMaster",
      "Infa_ChinaTankBattleMaster",
      "Nuke_ChinaTankBattleMaster",
      "Tank_ChinaTankBattleMaster"
    ],
    "variantPolicy": "all_equivalent_variants",
    "variantNotes": "General-prefixed templates are grouped here because the current repo data does not mark them as gameplay-distinct.",
    "spawnPools": [
      "medium"
    ],
    "defaultRole": "core",
    "clusterWeaknessTagIds": [
      "anti_tank"
    ],
    "traits": [
      "tank_medium"
    ],
    "designNotes": "Foundry ID is an authoring key. Spawn/export code must use engineTemplateIds.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini",
      "Data/Archipelago/unit_matchup_archetypes.json"
    ],
    "schemaVersion": 2
  },
  {
    "id": "spawn_GLAVehicleBombTruck",
    "label": "Bomb Truck",
    "faction": "GLA",
    "sourceMetadata": "Generated from Archipelago UnlockGroup Units in Data/INI/Archipelago.ini.",
    "engineTemplateIds": [
      "Chem_GLAVehicleBombTruck",
      "Demo_GLAVehicleBombTruck",
      "GLAVehicleBombTruck",
      "Slth_GLAVehicleBombTruck",
      "Toxin_GLAVehicleBombTruck"
    ],
    "variantPolicy": "all_equivalent_variants",
    "variantNotes": "General-prefixed templates are grouped here because the current repo data does not mark them as gameplay-distinct.",
    "spawnPools": [
      "easy"
    ],
    "defaultRole": "core",
    "clusterWeaknessTagIds": [
      "anti_light_vehicle"
    ],
    "traits": [
      "suicide"
    ],
    "designNotes": "Foundry ID is an authoring key. Spawn/export code must use engineTemplateIds.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini",
      "Data/Archipelago/unit_matchup_archetypes.json"
    ],
    "schemaVersion": 2
  },
  {
    "id": "spawn_AmericaInfantryColonelBurton",
    "label": "Colonel Burton",
    "faction": "USA",
    "sourceMetadata": "Generated from Archipelago UnlockGroup Units in Data/INI/Archipelago.ini.",
    "engineTemplateIds": [
      "AirF_AmericaInfantryColonelBurton",
      "AmericaInfantryColonelBurton",
      "Lazr_AmericaInfantryColonelBurton",
      "SupW_AmericaInfantryColonelBurton"
    ],
    "variantPolicy": "all_equivalent_variants",
    "variantNotes": "General-prefixed templates are grouped here because the current repo data does not mark them as gameplay-distinct.",
    "spawnPools": [
      "hard"
    ],
    "defaultRole": "boss",
    "clusterWeaknessTagIds": [
      "anti_elite"
    ],
    "traits": [
      "infantry_elite"
    ],
    "designNotes": "Foundry ID is an authoring key. Spawn/export code must use engineTemplateIds.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini",
      "Data/Archipelago/unit_matchup_archetypes.json"
    ],
    "schemaVersion": 2
  },
  {
    "id": "spawn_AmericaVehicleComanche",
    "label": "Comanche",
    "faction": "USA",
    "sourceMetadata": "Generated from Archipelago UnlockGroup Units in Data/INI/Archipelago.ini.",
    "engineTemplateIds": [
      "AirF_AmericaVehicleComanche",
      "AmericaVehicleComanche",
      "Lazr_AmericaVehicleComanche",
      "SupW_AmericaVehicleComanche"
    ],
    "variantPolicy": "all_equivalent_variants",
    "variantNotes": "General-prefixed templates are grouped here because the current repo data does not mark them as gameplay-distinct.",
    "spawnPools": [
      "hard"
    ],
    "defaultRole": "support",
    "clusterWeaknessTagIds": [
      "anti_air"
    ],
    "traits": [
      "air_helicopter"
    ],
    "designNotes": "Foundry ID is an authoring key. Spawn/export code must use engineTemplateIds.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini",
      "Data/Archipelago/unit_matchup_archetypes.json"
    ],
    "schemaVersion": 2
  },
  {
    "id": "spawn_AmericaTankCrusader",
    "label": "Crusader",
    "faction": "USA",
    "sourceMetadata": "Generated from Archipelago UnlockGroup Units in Data/INI/Archipelago.ini.",
    "engineTemplateIds": [
      "AirF_AmericaTankCrusader",
      "AmericaTankCrusader",
      "Lazr_AmericaTankCrusader",
      "SupW_AmericaTankCrusader"
    ],
    "variantPolicy": "all_equivalent_variants",
    "variantNotes": "General-prefixed templates are grouped here because the current repo data does not mark them as gameplay-distinct.",
    "spawnPools": [
      "medium"
    ],
    "defaultRole": "core",
    "clusterWeaknessTagIds": [
      "anti_tank"
    ],
    "traits": [
      "tank_medium"
    ],
    "designNotes": "Foundry ID is an authoring key. Spawn/export code must use engineTemplateIds.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini",
      "Data/Archipelago/unit_matchup_archetypes.json"
    ],
    "schemaVersion": 2
  },
  {
    "id": "spawn_ChinaTankDragon",
    "label": "Dragon Tank",
    "faction": "China",
    "sourceMetadata": "Generated from Archipelago UnlockGroup Units in Data/INI/Archipelago.ini.",
    "engineTemplateIds": [
      "ChinaTankDragon",
      "Infa_ChinaTankDragon",
      "Nuke_ChinaTankDragon",
      "Tank_ChinaTankDragon"
    ],
    "variantPolicy": "all_equivalent_variants",
    "variantNotes": "General-prefixed templates are grouped here because the current repo data does not mark them as gameplay-distinct.",
    "spawnPools": [
      "medium"
    ],
    "defaultRole": "core",
    "clusterWeaknessTagIds": [
      "anti_tank"
    ],
    "traits": [
      "tank_medium"
    ],
    "designNotes": "Foundry ID is an authoring key. Spawn/export code must use engineTemplateIds.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini",
      "Data/Archipelago/unit_matchup_archetypes.json"
    ],
    "schemaVersion": 2
  },
  {
    "id": "spawn_ChinaTankGattling",
    "label": "Gattling Tank",
    "faction": "China",
    "sourceMetadata": "Generated from Archipelago UnlockGroup Units in Data/INI/Archipelago.ini.",
    "engineTemplateIds": [
      "ChinaTankGattling",
      "Infa_ChinaTankGattling",
      "Nuke_ChinaTankGattling",
      "Tank_ChinaTankGattling"
    ],
    "variantPolicy": "all_equivalent_variants",
    "variantNotes": "General-prefixed templates are grouped here because the current repo data does not mark them as gameplay-distinct.",
    "spawnPools": [
      "medium"
    ],
    "defaultRole": "core",
    "clusterWeaknessTagIds": [
      "anti_light_vehicle"
    ],
    "traits": [
      "vehicle_anti_air"
    ],
    "designNotes": "Foundry ID is an authoring key. Spawn/export code must use engineTemplateIds.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini",
      "Data/Archipelago/unit_matchup_archetypes.json"
    ],
    "schemaVersion": 2
  },
  {
    "id": "spawn_ChinaHelixPropagandaTower",
    "label": "Helix Propaganda Tower",
    "faction": "China",
    "sourceMetadata": "Generated from Archipelago UnlockGroup Units in Data/INI/Archipelago.ini.",
    "engineTemplateIds": [
      "ChinaHelixPropagandaTower",
      "Infa_ChinaHelixPropagandaTower",
      "Nuke_ChinaHelixPropagandaTower",
      "Tank_ChinaHelixPropagandaTower"
    ],
    "variantPolicy": "all_equivalent_variants",
    "variantNotes": "General-prefixed templates are grouped here because the current repo data does not mark them as gameplay-distinct.",
    "spawnPools": [
      "hard"
    ],
    "defaultRole": "support",
    "clusterWeaknessTagIds": [
      "anti_air"
    ],
    "traits": [
      "air_helicopter"
    ],
    "designNotes": "Foundry ID is an authoring key. Spawn/export code must use engineTemplateIds.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini",
      "Data/Archipelago/unit_matchup_archetypes.json"
    ],
    "schemaVersion": 2
  },
  {
    "id": "spawn_AmericaVehicleHumvee",
    "label": "Humvee",
    "faction": "USA",
    "sourceMetadata": "Generated from Archipelago UnlockGroup Units in Data/INI/Archipelago.ini.",
    "engineTemplateIds": [
      "AirF_AmericaVehicleHumvee",
      "AmericaVehicleHumvee",
      "Lazr_AmericaVehicleHumvee",
      "SupW_AmericaVehicleHumvee"
    ],
    "variantPolicy": "all_equivalent_variants",
    "variantNotes": "General-prefixed templates are grouped here because the current repo data does not mark them as gameplay-distinct.",
    "spawnPools": [
      "easy"
    ],
    "defaultRole": "core",
    "clusterWeaknessTagIds": [
      "anti_light_vehicle"
    ],
    "traits": [
      "vehicle_light"
    ],
    "designNotes": "Foundry ID is an authoring key. Spawn/export code must use engineTemplateIds.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini",
      "Data/Archipelago/unit_matchup_archetypes.json"
    ],
    "schemaVersion": 2
  },
  {
    "id": "spawn_ChinaInfantryMiniGunner",
    "label": "Infantry Mini Gunner",
    "faction": "China",
    "sourceMetadata": "Generated from Archipelago UnlockGroup Units in Data/INI/Archipelago.ini.",
    "engineTemplateIds": [
      "ChinaInfantryMiniGunner",
      "Infa_ChinaInfantryMiniGunner",
      "Nuke_ChinaInfantryMiniGunner",
      "Tank_ChinaInfantryMiniGunner"
    ],
    "variantPolicy": "all_equivalent_variants",
    "variantNotes": "General-prefixed templates are grouped here because the current repo data does not mark them as gameplay-distinct.",
    "spawnPools": [
      "easy"
    ],
    "defaultRole": "core",
    "clusterWeaknessTagIds": [
      "anti_rifle_infantry"
    ],
    "traits": [
      "infantry_rifle"
    ],
    "designNotes": "Foundry ID is an authoring key. Spawn/export code must use engineTemplateIds.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini",
      "Data/Archipelago/unit_matchup_archetypes.json"
    ],
    "schemaVersion": 2
  },
  {
    "id": "spawn_ChinaVehicleInfernoCannon",
    "label": "Inferno Cannon",
    "faction": "China",
    "sourceMetadata": "Generated from Archipelago UnlockGroup Units in Data/INI/Archipelago.ini.",
    "engineTemplateIds": [
      "ChinaVehicleInfernoCannon",
      "Infa_ChinaVehicleInfernoCannon",
      "Nuke_ChinaVehicleInfernoCannon",
      "Tank_ChinaVehicleInfernoCannon"
    ],
    "variantPolicy": "all_equivalent_variants",
    "variantNotes": "General-prefixed templates are grouped here because the current repo data does not mark them as gameplay-distinct.",
    "spawnPools": [
      "medium"
    ],
    "defaultRole": "core",
    "clusterWeaknessTagIds": [
      "anti_light_vehicle"
    ],
    "traits": [
      "artillery"
    ],
    "designNotes": "Foundry ID is an authoring key. Spawn/export code must use engineTemplateIds.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini",
      "Data/Archipelago/unit_matchup_archetypes.json"
    ],
    "schemaVersion": 2
  },
  {
    "id": "spawn_GLATankMarauder",
    "label": "Marauder Tank",
    "faction": "GLA",
    "sourceMetadata": "Generated from Archipelago UnlockGroup Units in Data/INI/Archipelago.ini.",
    "engineTemplateIds": [
      "Chem_GLATankMarauder",
      "Demo_GLATankMarauder",
      "GLATankMarauder",
      "Slth_GLATankMarauder",
      "Toxin_GLATankMarauder"
    ],
    "variantPolicy": "all_equivalent_variants",
    "variantNotes": "General-prefixed templates are grouped here because the current repo data does not mark them as gameplay-distinct.",
    "spawnPools": [
      "hard"
    ],
    "defaultRole": "boss",
    "clusterWeaknessTagIds": [
      "anti_elite"
    ],
    "traits": [
      "tank_heavy"
    ],
    "designNotes": "Foundry ID is an authoring key. Spawn/export code must use engineTemplateIds.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini",
      "Data/Archipelago/unit_matchup_archetypes.json"
    ],
    "schemaVersion": 2
  },
  {
    "id": "spawn_ChinaJetMIG",
    "label": "MiG",
    "faction": "China",
    "sourceMetadata": "Generated from Archipelago UnlockGroup Units in Data/INI/Archipelago.ini.",
    "engineTemplateIds": [
      "ChinaJetMIG",
      "Infa_ChinaJetMIG",
      "Nuke_ChinaJetMIG",
      "Tank_ChinaJetMIG"
    ],
    "variantPolicy": "all_equivalent_variants",
    "variantNotes": "General-prefixed templates are grouped here because the current repo data does not mark them as gameplay-distinct.",
    "spawnPools": [
      "hard"
    ],
    "defaultRole": "support",
    "clusterWeaknessTagIds": [
      "anti_air"
    ],
    "traits": [
      "air_plane"
    ],
    "designNotes": "Foundry ID is an authoring key. Spawn/export code must use engineTemplateIds.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini",
      "Data/Archipelago/unit_matchup_archetypes.json"
    ],
    "schemaVersion": 2
  },
  {
    "id": "spawn_ChinaJetMIGNapalmStriker",
    "label": "MiG",
    "faction": "China",
    "sourceMetadata": "Generated from Archipelago UnlockGroup Units in Data/INI/Archipelago.ini.",
    "engineTemplateIds": [
      "ChinaJetMIGNapalmStriker",
      "Infa_ChinaJetMIGNapalmStriker",
      "Nuke_ChinaJetMIGNapalmStriker",
      "Tank_ChinaJetMIGNapalmStriker"
    ],
    "variantPolicy": "all_equivalent_variants",
    "variantNotes": "General-prefixed templates are grouped here because the current repo data does not mark them as gameplay-distinct.",
    "spawnPools": [
      "hard"
    ],
    "defaultRole": "support",
    "clusterWeaknessTagIds": [
      "anti_air"
    ],
    "traits": [
      "air_plane"
    ],
    "designNotes": "Foundry ID is an authoring key. Spawn/export code must use engineTemplateIds.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini",
      "Data/Archipelago/unit_matchup_archetypes.json"
    ],
    "schemaVersion": 2
  },
  {
    "id": "spawn_AmericaInfantryMissileDefender",
    "label": "Missile Defender",
    "faction": "USA",
    "sourceMetadata": "Generated from Archipelago UnlockGroup Units in Data/INI/Archipelago.ini.",
    "engineTemplateIds": [
      "AirF_AmericaInfantryMissileDefender",
      "AmericaInfantryMissileDefender",
      "Lazr_AmericaInfantryMissileDefender",
      "SupW_AmericaInfantryMissileDefender"
    ],
    "variantPolicy": "all_equivalent_variants",
    "variantNotes": "General-prefixed templates are grouped here because the current repo data does not mark them as gameplay-distinct.",
    "spawnPools": [
      "medium"
    ],
    "defaultRole": "core",
    "clusterWeaknessTagIds": [
      "anti_rocket_infantry"
    ],
    "traits": [
      "infantry_rocket"
    ],
    "designNotes": "Foundry ID is an authoring key. Spawn/export code must use engineTemplateIds.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini",
      "Data/Archipelago/unit_matchup_archetypes.json"
    ],
    "schemaVersion": 2
  },
  {
    "id": "spawn_ChinaVehicleNukeLauncher",
    "label": "Nuke Cannon",
    "faction": "China",
    "sourceMetadata": "Generated from Archipelago UnlockGroup Units in Data/INI/Archipelago.ini.",
    "engineTemplateIds": [
      "ChinaVehicleNukeLauncher",
      "Infa_ChinaVehicleNukeLauncher",
      "Nuke_ChinaVehicleNukeLauncher",
      "Tank_ChinaVehicleNukeLauncher"
    ],
    "variantPolicy": "all_equivalent_variants",
    "variantNotes": "General-prefixed templates are grouped here because the current repo data does not mark them as gameplay-distinct.",
    "spawnPools": [
      "medium"
    ],
    "defaultRole": "core",
    "clusterWeaknessTagIds": [
      "anti_light_vehicle"
    ],
    "traits": [
      "artillery"
    ],
    "designNotes": "Foundry ID is an authoring key. Spawn/export code must use engineTemplateIds.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini",
      "Data/Archipelago/unit_matchup_archetypes.json"
    ],
    "schemaVersion": 2
  },
  {
    "id": "spawn_ChinaTankOverlord",
    "label": "Overlord",
    "faction": "China",
    "sourceMetadata": "Generated from Archipelago UnlockGroup Units in Data/INI/Archipelago.ini.",
    "engineTemplateIds": [
      "ChinaTankOverlord",
      "Infa_ChinaTankOverlord",
      "Nuke_ChinaTankOverlord",
      "Tank_ChinaTankOverlord"
    ],
    "variantPolicy": "all_equivalent_variants",
    "variantNotes": "General-prefixed templates are grouped here because the current repo data does not mark them as gameplay-distinct.",
    "spawnPools": [
      "hard"
    ],
    "defaultRole": "boss",
    "clusterWeaknessTagIds": [
      "anti_elite"
    ],
    "traits": [
      "tank_heavy"
    ],
    "designNotes": "Foundry ID is an authoring key. Spawn/export code must use engineTemplateIds.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini",
      "Data/Archipelago/unit_matchup_archetypes.json"
    ],
    "schemaVersion": 2
  },
  {
    "id": "spawn_AmericaTankPaladin",
    "label": "Paladin",
    "faction": "USA",
    "sourceMetadata": "Generated from Archipelago UnlockGroup Units in Data/INI/Archipelago.ini.",
    "engineTemplateIds": [
      "AirF_AmericaTankPaladin",
      "AmericaTankPaladin",
      "Lazr_AmericaTankPaladin",
      "SupW_AmericaTankPaladin"
    ],
    "variantPolicy": "all_equivalent_variants",
    "variantNotes": "General-prefixed templates are grouped here because the current repo data does not mark them as gameplay-distinct.",
    "spawnPools": [
      "hard"
    ],
    "defaultRole": "boss",
    "clusterWeaknessTagIds": [
      "anti_elite"
    ],
    "traits": [
      "tank_heavy"
    ],
    "designNotes": "Foundry ID is an authoring key. Spawn/export code must use engineTemplateIds.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini",
      "Data/Archipelago/unit_matchup_archetypes.json"
    ],
    "schemaVersion": 2
  },
  {
    "id": "spawn_AmericaInfantryPathfinder",
    "label": "Pathfinder",
    "faction": "USA",
    "sourceMetadata": "Generated from Archipelago UnlockGroup Units in Data/INI/Archipelago.ini.",
    "engineTemplateIds": [
      "AirF_AmericaInfantryPathfinder",
      "AmericaInfantryPathfinder",
      "Lazr_AmericaInfantryPathfinder",
      "SupW_AmericaInfantryPathfinder"
    ],
    "variantPolicy": "all_equivalent_variants",
    "variantNotes": "General-prefixed templates are grouped here because the current repo data does not mark them as gameplay-distinct.",
    "spawnPools": [
      "easy"
    ],
    "defaultRole": "boss",
    "clusterWeaknessTagIds": [
      "anti_elite"
    ],
    "traits": [
      "infantry_elite"
    ],
    "designNotes": "Foundry ID is an authoring key. Spawn/export code must use engineTemplateIds.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini",
      "Data/Archipelago/unit_matchup_archetypes.json"
    ],
    "schemaVersion": 2
  },
  {
    "id": "spawn_GLAVehicleQuadCannon",
    "label": "Quad Cannon",
    "faction": "GLA",
    "sourceMetadata": "Generated from Archipelago UnlockGroup Units in Data/INI/Archipelago.ini.",
    "engineTemplateIds": [
      "Chem_GLAVehicleQuadCannon",
      "Demo_GLAVehicleQuadCannon",
      "GLAVehicleQuadCannon",
      "Slth_GLAVehicleQuadCannon",
      "Toxin_GLAVehicleQuadCannon"
    ],
    "variantPolicy": "all_equivalent_variants",
    "variantNotes": "General-prefixed templates are grouped here because the current repo data does not mark them as gameplay-distinct.",
    "spawnPools": [
      "medium"
    ],
    "defaultRole": "core",
    "clusterWeaknessTagIds": [
      "anti_light_vehicle"
    ],
    "traits": [
      "vehicle_anti_air"
    ],
    "designNotes": "Foundry ID is an authoring key. Spawn/export code must use engineTemplateIds.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini",
      "Data/Archipelago/unit_matchup_archetypes.json"
    ],
    "schemaVersion": 2
  },
  {
    "id": "spawn_AmericaInfantryRanger",
    "label": "Ranger",
    "faction": "USA",
    "sourceMetadata": "Generated from Archipelago UnlockGroup Units in Data/INI/Archipelago.ini.",
    "engineTemplateIds": [
      "AirF_AmericaInfantryRanger",
      "AmericaInfantryRanger",
      "Lazr_AmericaInfantryRanger",
      "SupW_AmericaInfantryRanger"
    ],
    "variantPolicy": "all_equivalent_variants",
    "variantNotes": "General-prefixed templates are grouped here because the current repo data does not mark them as gameplay-distinct.",
    "spawnPools": [
      "easy",
      "medium"
    ],
    "defaultRole": "core",
    "clusterWeaknessTagIds": [
      "anti_rifle_infantry"
    ],
    "traits": [
      "infantry_rifle"
    ],
    "designNotes": "Foundry ID is an authoring key. Spawn/export code must use engineTemplateIds.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini",
      "Data/Archipelago/unit_matchup_archetypes.json"
    ],
    "schemaVersion": 2
  },
  {
    "id": "spawn_AmericaJetRaptor",
    "label": "Raptor",
    "faction": "USA",
    "sourceMetadata": "Generated from Archipelago UnlockGroup Units in Data/INI/Archipelago.ini.",
    "engineTemplateIds": [
      "AirF_AmericaJetRaptor",
      "AmericaJetRaptor",
      "Lazr_AmericaJetRaptor",
      "SupW_AmericaJetRaptor"
    ],
    "variantPolicy": "all_equivalent_variants",
    "variantNotes": "General-prefixed templates are grouped here because the current repo data does not mark them as gameplay-distinct.",
    "spawnPools": [
      "hard"
    ],
    "defaultRole": "support",
    "clusterWeaknessTagIds": [
      "anti_air"
    ],
    "traits": [
      "air_plane"
    ],
    "designNotes": "Foundry ID is an authoring key. Spawn/export code must use engineTemplateIds.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini",
      "Data/Archipelago/unit_matchup_archetypes.json"
    ],
    "schemaVersion": 2
  },
  {
    "id": "spawn_GLAInfantryRebel",
    "label": "Rebel",
    "faction": "GLA",
    "sourceMetadata": "Generated from Archipelago UnlockGroup Units in Data/INI/Archipelago.ini.",
    "engineTemplateIds": [
      "Demo_GLAInfantryRebel",
      "GLAInfantryRebel",
      "Slth_GLAInfantryRebel"
    ],
    "variantPolicy": "all_equivalent_variants",
    "variantNotes": "General-prefixed templates are grouped here because the current repo data does not mark them as gameplay-distinct.",
    "spawnPools": [
      "easy",
      "medium"
    ],
    "defaultRole": "core",
    "clusterWeaknessTagIds": [
      "anti_rifle_infantry"
    ],
    "traits": [
      "infantry_rifle"
    ],
    "designNotes": "Foundry ID is an authoring key. Spawn/export code must use engineTemplateIds.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini",
      "Data/Archipelago/unit_matchup_archetypes.json"
    ],
    "schemaVersion": 2
  },
  {
    "id": "spawn_Toxin_GLAInfantryRebel",
    "label": "Rebel (Toxin)",
    "faction": "GLA",
    "general": "Toxin",
    "sourceMetadata": "Generated from Archipelago UnlockGroup Units in Data/INI/Archipelago.ini.",
    "engineTemplateIds": [
      "Chem_GLAInfantryRebel",
      "Toxin_GLAInfantryRebel"
    ],
    "variantPolicy": "exception_variant",
    "variantNotes": "Unique enemy-spawnable exception for the Toxin General Rebel. All toxin engine labels remain in this row.",
    "spawnPools": [
      "easy",
      "medium"
    ],
    "defaultRole": "core",
    "clusterWeaknessTagIds": [
      "anti_rifle_infantry"
    ],
    "traits": [
      "infantry_rifle"
    ],
    "designNotes": "Foundry ID is an authoring key. Spawn/export code must use engineTemplateIds.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini",
      "Data/Archipelago/unit_matchup_archetypes.json"
    ],
    "schemaVersion": 2
  },
  {
    "id": "spawn_ChinaInfantryRedguard",
    "label": "Red Guard",
    "faction": "China",
    "sourceMetadata": "Generated from Archipelago UnlockGroup Units in Data/INI/Archipelago.ini.",
    "engineTemplateIds": [
      "ChinaInfantryRedguard",
      "Infa_ChinaInfantryRedguard",
      "Nuke_ChinaInfantryRedguard",
      "Tank_ChinaInfantryRedguard"
    ],
    "variantPolicy": "all_equivalent_variants",
    "variantNotes": "General-prefixed templates are grouped here because the current repo data does not mark them as gameplay-distinct.",
    "spawnPools": [
      "easy",
      "medium"
    ],
    "defaultRole": "core",
    "clusterWeaknessTagIds": [
      "anti_rifle_infantry"
    ],
    "traits": [
      "infantry_rifle"
    ],
    "designNotes": "Foundry ID is an authoring key. Spawn/export code must use engineTemplateIds.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini",
      "Data/Archipelago/unit_matchup_archetypes.json"
    ],
    "schemaVersion": 2
  },
  {
    "id": "spawn_GLAVehicleRocketBuggy",
    "label": "Rocket Buggy",
    "faction": "GLA",
    "sourceMetadata": "Generated from Archipelago UnlockGroup Units in Data/INI/Archipelago.ini.",
    "engineTemplateIds": [
      "Chem_GLAVehicleRocketBuggy",
      "Demo_GLAVehicleRocketBuggy",
      "GLAVehicleRocketBuggy",
      "Slth_GLAVehicleRocketBuggy",
      "Toxin_GLAVehicleRocketBuggy"
    ],
    "variantPolicy": "all_equivalent_variants",
    "variantNotes": "General-prefixed templates are grouped here because the current repo data does not mark them as gameplay-distinct.",
    "spawnPools": [
      "medium"
    ],
    "defaultRole": "core",
    "clusterWeaknessTagIds": [
      "anti_light_vehicle"
    ],
    "traits": [
      "artillery"
    ],
    "designNotes": "Foundry ID is an authoring key. Spawn/export code must use engineTemplateIds.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini",
      "Data/Archipelago/unit_matchup_archetypes.json"
    ],
    "schemaVersion": 2
  },
  {
    "id": "spawn_GLAInfantryTunnelDefender",
    "label": "RPG Trooper",
    "faction": "GLA",
    "sourceMetadata": "Generated from Archipelago UnlockGroup Units in Data/INI/Archipelago.ini.",
    "engineTemplateIds": [
      "Chem_GLAInfantryTunnelDefender",
      "Demo_GLAInfantryTunnelDefender",
      "GLAInfantryTunnelDefender",
      "Slth_GLAInfantryTunnelDefender",
      "Toxin_GLAInfantryTunnelDefender"
    ],
    "variantPolicy": "all_equivalent_variants",
    "variantNotes": "General-prefixed templates are grouped here because the current repo data does not mark them as gameplay-distinct.",
    "spawnPools": [
      "medium"
    ],
    "defaultRole": "core",
    "clusterWeaknessTagIds": [
      "anti_rocket_infantry"
    ],
    "traits": [
      "infantry_rocket"
    ],
    "designNotes": "Foundry ID is an authoring key. Spawn/export code must use engineTemplateIds.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini",
      "Data/Archipelago/unit_matchup_archetypes.json"
    ],
    "schemaVersion": 2
  },
  {
    "id": "spawn_GLALightTank",
    "label": "Scorpion",
    "faction": "GLA",
    "sourceMetadata": "Generated from Archipelago UnlockGroup Units in Data/INI/Archipelago.ini.",
    "engineTemplateIds": [
      "Chem_GLALightTank",
      "Demo_GLALightTank",
      "GLALightTank",
      "Slth_GLALightTank",
      "Toxin_GLALightTank"
    ],
    "variantPolicy": "all_equivalent_variants",
    "variantNotes": "General-prefixed templates are grouped here because the current repo data does not mark them as gameplay-distinct.",
    "spawnPools": [
      "medium"
    ],
    "defaultRole": "core",
    "clusterWeaknessTagIds": [
      "anti_tank"
    ],
    "traits": [
      "tank_medium"
    ],
    "designNotes": "Foundry ID is an authoring key. Spawn/export code must use engineTemplateIds.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini",
      "Data/Archipelago/unit_matchup_archetypes.json"
    ],
    "schemaVersion": 2
  },
  {
    "id": "spawn_GLATankScorpion",
    "label": "Scorpion",
    "faction": "GLA",
    "sourceMetadata": "Generated from Archipelago UnlockGroup Units in Data/INI/Archipelago.ini.",
    "engineTemplateIds": [
      "Chem_GLATankScorpion",
      "Demo_GLATankScorpion",
      "GLATankScorpion",
      "Slth_GLATankScorpion",
      "Toxin_GLATankScorpion"
    ],
    "variantPolicy": "all_equivalent_variants",
    "variantNotes": "General-prefixed templates are grouped here because the current repo data does not mark them as gameplay-distinct.",
    "spawnPools": [
      "medium"
    ],
    "defaultRole": "core",
    "clusterWeaknessTagIds": [
      "anti_tank"
    ],
    "traits": [
      "tank_medium"
    ],
    "designNotes": "Foundry ID is an authoring key. Spawn/export code must use engineTemplateIds.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini",
      "Data/Archipelago/unit_matchup_archetypes.json"
    ],
    "schemaVersion": 2
  },
  {
    "id": "spawn_GLAVehicleScudLauncher",
    "label": "SCUD Launcher",
    "faction": "GLA",
    "sourceMetadata": "Generated from Archipelago UnlockGroup Units in Data/INI/Archipelago.ini.",
    "engineTemplateIds": [
      "Chem_GLAVehicleScudLauncher",
      "Demo_GLAVehicleScudLauncher",
      "GLAVehicleScudLauncher",
      "Slth_GLAVehicleScudLauncher",
      "Toxin_GLAVehicleScudLauncher"
    ],
    "variantPolicy": "all_equivalent_variants",
    "variantNotes": "General-prefixed templates are grouped here because the current repo data does not mark them as gameplay-distinct.",
    "spawnPools": [
      "medium"
    ],
    "defaultRole": "core",
    "clusterWeaknessTagIds": [
      "anti_light_vehicle"
    ],
    "traits": [
      "artillery"
    ],
    "designNotes": "Foundry ID is an authoring key. Spawn/export code must use engineTemplateIds.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini",
      "Data/Archipelago/unit_matchup_archetypes.json"
    ],
    "schemaVersion": 2
  },
  {
    "id": "spawn_GLAInfantryStingerSoldier",
    "label": "Stinger Soldier",
    "faction": "GLA",
    "sourceMetadata": "Generated from Archipelago UnlockGroup Units in Data/INI/Archipelago.ini.",
    "engineTemplateIds": [
      "Chem_GLAInfantryStingerSoldier",
      "Demo_GLAInfantryStingerSoldier",
      "GLAInfantryStingerSoldier",
      "Slth_GLAInfantryStingerSoldier",
      "Toxin_GLAInfantryStingerSoldier"
    ],
    "variantPolicy": "all_equivalent_variants",
    "variantNotes": "General-prefixed templates are grouped here because the current repo data does not mark them as gameplay-distinct.",
    "spawnPools": [
      "medium"
    ],
    "defaultRole": "core",
    "clusterWeaknessTagIds": [
      "anti_rocket_infantry"
    ],
    "traits": [
      "infantry_rocket"
    ],
    "designNotes": "Foundry ID is an authoring key. Spawn/export code must use engineTemplateIds.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini",
      "Data/Archipelago/unit_matchup_archetypes.json"
    ],
    "schemaVersion": 2
  },
  {
    "id": "spawn_AmericaTankAvenger",
    "label": "Tank Avenger",
    "faction": "USA",
    "sourceMetadata": "Generated from Archipelago UnlockGroup Units in Data/INI/Archipelago.ini.",
    "engineTemplateIds": [
      "AirF_AmericaTankAvenger",
      "AmericaTankAvenger",
      "Lazr_AmericaTankAvenger",
      "SupW_AmericaTankAvenger"
    ],
    "variantPolicy": "all_equivalent_variants",
    "variantNotes": "General-prefixed templates are grouped here because the current repo data does not mark them as gameplay-distinct.",
    "spawnPools": [
      "medium",
      "hard"
    ],
    "defaultRole": "core",
    "clusterWeaknessTagIds": [
      "anti_light_vehicle"
    ],
    "traits": [
      "vehicle_anti_air"
    ],
    "designNotes": "Foundry ID is an authoring key. Spawn/export code must use engineTemplateIds.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini",
      "Data/Archipelago/unit_matchup_archetypes.json"
    ],
    "schemaVersion": 2
  },
  {
    "id": "spawn_AmericaTankAvengerLaserTurret",
    "label": "Tank Avenger Laser Turret",
    "faction": "USA",
    "sourceMetadata": "Generated from Archipelago UnlockGroup Units in Data/INI/Archipelago.ini.",
    "engineTemplateIds": [
      "AirF_AmericaTankAvengerLaserTurret",
      "AmericaTankAvengerLaserTurret",
      "Lazr_AmericaTankAvengerLaserTurret",
      "SupW_AmericaTankAvengerLaserTurret"
    ],
    "variantPolicy": "all_equivalent_variants",
    "variantNotes": "General-prefixed templates are grouped here because the current repo data does not mark them as gameplay-distinct.",
    "spawnPools": [
      "medium",
      "hard"
    ],
    "defaultRole": "core",
    "clusterWeaknessTagIds": [
      "anti_light_vehicle"
    ],
    "traits": [
      "vehicle_anti_air"
    ],
    "designNotes": "Foundry ID is an authoring key. Spawn/export code must use engineTemplateIds.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini",
      "Data/Archipelago/unit_matchup_archetypes.json"
    ],
    "schemaVersion": 2
  },
  {
    "id": "spawn_ChinaInfantryTankHunter",
    "label": "Tank Hunter",
    "faction": "China",
    "sourceMetadata": "Generated from Archipelago UnlockGroup Units in Data/INI/Archipelago.ini.",
    "engineTemplateIds": [
      "ChinaInfantryTankHunter",
      "Infa_ChinaInfantryTankHunter",
      "Nuke_ChinaInfantryTankHunter",
      "Tank_ChinaInfantryTankHunter"
    ],
    "variantPolicy": "all_equivalent_variants",
    "variantNotes": "General-prefixed templates are grouped here because the current repo data does not mark them as gameplay-distinct.",
    "spawnPools": [
      "medium"
    ],
    "defaultRole": "core",
    "clusterWeaknessTagIds": [
      "anti_rocket_infantry"
    ],
    "traits": [
      "infantry_rocket"
    ],
    "designNotes": "Foundry ID is an authoring key. Spawn/export code must use engineTemplateIds.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini",
      "Data/Archipelago/unit_matchup_archetypes.json"
    ],
    "schemaVersion": 2
  },
  {
    "id": "spawn_ChinaTankOverlordPropagandaTower",
    "label": "Tank Overlord Propaganda Tower",
    "faction": "China",
    "sourceMetadata": "Generated from Archipelago UnlockGroup Units in Data/INI/Archipelago.ini.",
    "engineTemplateIds": [
      "ChinaTankOverlordPropagandaTower",
      "Infa_ChinaTankOverlordPropagandaTower",
      "Nuke_ChinaTankOverlordPropagandaTower",
      "Tank_ChinaTankOverlordPropagandaTower"
    ],
    "variantPolicy": "all_equivalent_variants",
    "variantNotes": "General-prefixed templates are grouped here because the current repo data does not mark them as gameplay-distinct.",
    "spawnPools": [
      "hard"
    ],
    "defaultRole": "boss",
    "clusterWeaknessTagIds": [
      "anti_elite"
    ],
    "traits": [
      "tank_heavy"
    ],
    "designNotes": "Foundry ID is an authoring key. Spawn/export code must use engineTemplateIds.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini",
      "Data/Archipelago/unit_matchup_archetypes.json"
    ],
    "schemaVersion": 2
  },
  {
    "id": "spawn_GLAVehicleTechnical",
    "label": "Technical",
    "faction": "GLA",
    "sourceMetadata": "Generated from Archipelago UnlockGroup Units in Data/INI/Archipelago.ini.",
    "engineTemplateIds": [
      "Chem_GLAVehicleTechnical",
      "Demo_GLAVehicleTechnical",
      "GLAVehicleTechnical",
      "Slth_GLAVehicleTechnical",
      "Toxin_GLAVehicleTechnical"
    ],
    "variantPolicy": "all_equivalent_variants",
    "variantNotes": "General-prefixed templates are grouped here because the current repo data does not mark them as gameplay-distinct.",
    "spawnPools": [
      "easy"
    ],
    "defaultRole": "core",
    "clusterWeaknessTagIds": [
      "anti_light_vehicle"
    ],
    "traits": [
      "vehicle_light"
    ],
    "designNotes": "Foundry ID is an authoring key. Spawn/export code must use engineTemplateIds.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini",
      "Data/Archipelago/unit_matchup_archetypes.json"
    ],
    "schemaVersion": 2
  },
  {
    "id": "spawn_AmericaVehicleTomahawk",
    "label": "Tomahawk",
    "faction": "USA",
    "sourceMetadata": "Generated from Archipelago UnlockGroup Units in Data/INI/Archipelago.ini.",
    "engineTemplateIds": [
      "AirF_AmericaVehicleTomahawk",
      "AmericaVehicleTomahawk",
      "Lazr_AmericaVehicleTomahawk",
      "SupW_AmericaVehicleTomahawk"
    ],
    "variantPolicy": "all_equivalent_variants",
    "variantNotes": "General-prefixed templates are grouped here because the current repo data does not mark them as gameplay-distinct.",
    "spawnPools": [
      "medium"
    ],
    "defaultRole": "core",
    "clusterWeaknessTagIds": [
      "anti_light_vehicle"
    ],
    "traits": [
      "artillery"
    ],
    "designNotes": "Foundry ID is an authoring key. Spawn/export code must use engineTemplateIds.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini",
      "Data/Archipelago/unit_matchup_archetypes.json"
    ],
    "schemaVersion": 2
  },
  {
    "id": "spawn_GLAVehicleBattleBus",
    "label": "Vehicle Battle Bus",
    "faction": "GLA",
    "sourceMetadata": "Generated from Archipelago UnlockGroup Units in Data/INI/Archipelago.ini.",
    "engineTemplateIds": [
      "Chem_GLAVehicleBattleBus",
      "Demo_GLAVehicleBattleBus",
      "GLAVehicleBattleBus",
      "Slth_GLAVehicleBattleBus",
      "Toxin_GLAVehicleBattleBus"
    ],
    "variantPolicy": "all_equivalent_variants",
    "variantNotes": "General-prefixed templates are grouped here because the current repo data does not mark them as gameplay-distinct.",
    "spawnPools": [
      "hard"
    ],
    "defaultRole": "core",
    "clusterWeaknessTagIds": [
      "anti_light_vehicle"
    ],
    "traits": [
      "vehicle_light"
    ],
    "designNotes": "Foundry ID is an authoring key. Spawn/export code must use engineTemplateIds.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini",
      "Data/Archipelago/unit_matchup_archetypes.json"
    ],
    "schemaVersion": 2
  },
  {
    "id": "spawn_GLAVehicleCombatBike",
    "label": "Vehicle Combat Bike",
    "faction": "GLA",
    "sourceMetadata": "Generated from Archipelago UnlockGroup Units in Data/INI/Archipelago.ini.",
    "engineTemplateIds": [
      "Chem_GLAVehicleCombatBike",
      "Demo_GLAVehicleCombatBike",
      "GLAVehicleCombatBike",
      "Slth_GLAVehicleCombatBike",
      "Toxin_GLAVehicleCombatBike"
    ],
    "variantPolicy": "all_equivalent_variants",
    "variantNotes": "General-prefixed templates are grouped here because the current repo data does not mark them as gameplay-distinct.",
    "spawnPools": [
      "medium"
    ],
    "defaultRole": "core",
    "clusterWeaknessTagIds": [
      "anti_light_vehicle"
    ],
    "traits": [
      "vehicle_light"
    ],
    "designNotes": "Foundry ID is an authoring key. Spawn/export code must use engineTemplateIds.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini",
      "Data/Archipelago/unit_matchup_archetypes.json"
    ],
    "schemaVersion": 2
  },
  {
    "id": "spawn_ChinaVehicleHelix",
    "label": "Vehicle Helix",
    "faction": "China",
    "sourceMetadata": "Generated from Archipelago UnlockGroup Units in Data/INI/Archipelago.ini.",
    "engineTemplateIds": [
      "ChinaVehicleHelix",
      "Infa_ChinaVehicleHelix",
      "Nuke_ChinaVehicleHelix",
      "Tank_ChinaVehicleHelix"
    ],
    "variantPolicy": "all_equivalent_variants",
    "variantNotes": "General-prefixed templates are grouped here because the current repo data does not mark them as gameplay-distinct.",
    "spawnPools": [
      "hard"
    ],
    "defaultRole": "support",
    "clusterWeaknessTagIds": [
      "anti_air"
    ],
    "traits": [
      "air_helicopter"
    ],
    "designNotes": "Foundry ID is an authoring key. Spawn/export code must use engineTemplateIds.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini",
      "Data/Archipelago/unit_matchup_archetypes.json"
    ],
    "schemaVersion": 2
  }
];

export const generatedPlayerUnits: IndividualPlayerUnit[] = [
  {
    "id": "unit_AmericaInfantryRanger",
    "displayName": "Ranger",
    "faction": "USA",
    "kind": "infantry",
    "category": "rifle_infantry",
    "gameCodeLabels": [
      "AmericaInfantryRanger"
    ],
    "sourceUnlockGroupIds": [
      "AlwaysUnlocked",
      "Shared_RifleInfantry"
    ],
    "productionFacilityIds": [
      "usa_barracks"
    ],
    "requiredItemIds": [
      "Shared_RifleInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_rifle.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_AirF_AmericaInfantryRanger",
    "displayName": "Ranger (Air Force)",
    "faction": "USA",
    "general": "Air Force",
    "kind": "infantry",
    "category": "rifle_infantry",
    "gameCodeLabels": [
      "AirF_AmericaInfantryRanger"
    ],
    "sourceUnlockGroupIds": [
      "AlwaysUnlocked",
      "Shared_RifleInfantry"
    ],
    "productionFacilityIds": [
      "usa_barracks"
    ],
    "requiredItemIds": [
      "Shared_RifleInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_rifle.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Lazr_AmericaInfantryRanger",
    "displayName": "Ranger (Laser)",
    "faction": "USA",
    "general": "Laser",
    "kind": "infantry",
    "category": "rifle_infantry",
    "gameCodeLabels": [
      "Lazr_AmericaInfantryRanger"
    ],
    "sourceUnlockGroupIds": [
      "AlwaysUnlocked",
      "Shared_RifleInfantry"
    ],
    "productionFacilityIds": [
      "usa_barracks"
    ],
    "requiredItemIds": [
      "Shared_RifleInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_rifle.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_SupW_AmericaInfantryRanger",
    "displayName": "Ranger (Superweapon)",
    "faction": "USA",
    "general": "Superweapon",
    "kind": "infantry",
    "category": "rifle_infantry",
    "gameCodeLabels": [
      "SupW_AmericaInfantryRanger"
    ],
    "sourceUnlockGroupIds": [
      "AlwaysUnlocked",
      "Shared_RifleInfantry"
    ],
    "productionFacilityIds": [
      "usa_barracks"
    ],
    "requiredItemIds": [
      "Shared_RifleInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_rifle.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_GLAInfantryRebel",
    "displayName": "Rebel",
    "faction": "GLA",
    "kind": "infantry",
    "category": "rifle_infantry",
    "gameCodeLabels": [
      "GLAInfantryRebel"
    ],
    "sourceUnlockGroupIds": [
      "AlwaysUnlocked",
      "Shared_RifleInfantry"
    ],
    "productionFacilityIds": [
      "gla_barracks"
    ],
    "requiredItemIds": [
      "Shared_RifleInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_rifle.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Demo_GLAInfantryRebel",
    "displayName": "Rebel (Demolition)",
    "faction": "GLA",
    "general": "Demolition",
    "kind": "infantry",
    "category": "rifle_infantry",
    "gameCodeLabels": [
      "Demo_GLAInfantryRebel"
    ],
    "sourceUnlockGroupIds": [
      "AlwaysUnlocked",
      "Shared_RifleInfantry"
    ],
    "productionFacilityIds": [
      "gla_barracks"
    ],
    "requiredItemIds": [
      "Shared_RifleInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_rifle.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Slth_GLAInfantryRebel",
    "displayName": "Rebel (Stealth)",
    "faction": "GLA",
    "general": "Stealth",
    "kind": "infantry",
    "category": "rifle_infantry",
    "gameCodeLabels": [
      "Slth_GLAInfantryRebel"
    ],
    "sourceUnlockGroupIds": [
      "AlwaysUnlocked",
      "Shared_RifleInfantry"
    ],
    "productionFacilityIds": [
      "gla_barracks"
    ],
    "requiredItemIds": [
      "Shared_RifleInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_rifle.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Chem_GLAInfantryRebel",
    "displayName": "Rebel (Toxin)",
    "faction": "GLA",
    "general": "Toxin",
    "kind": "infantry",
    "category": "rifle_infantry",
    "gameCodeLabels": [
      "Chem_GLAInfantryRebel"
    ],
    "sourceUnlockGroupIds": [
      "AlwaysUnlocked",
      "Shared_RifleInfantry"
    ],
    "productionFacilityIds": [
      "gla_barracks"
    ],
    "requiredItemIds": [
      "Shared_RifleInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_rifle.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Toxin_GLAInfantryRebel",
    "displayName": "Rebel (Toxin)",
    "faction": "GLA",
    "general": "Toxin",
    "kind": "infantry",
    "category": "rifle_infantry",
    "gameCodeLabels": [
      "Toxin_GLAInfantryRebel"
    ],
    "sourceUnlockGroupIds": [
      "AlwaysUnlocked",
      "Shared_RifleInfantry"
    ],
    "productionFacilityIds": [
      "gla_barracks"
    ],
    "requiredItemIds": [
      "Shared_RifleInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_rifle.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_ChinaInfantryRedguard",
    "displayName": "Red Guard",
    "faction": "China",
    "kind": "infantry",
    "category": "rifle_infantry",
    "gameCodeLabels": [
      "ChinaInfantryRedguard"
    ],
    "sourceUnlockGroupIds": [
      "AlwaysUnlocked",
      "Shared_RifleInfantry"
    ],
    "productionFacilityIds": [
      "china_barracks"
    ],
    "requiredItemIds": [
      "Shared_RifleInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_rifle.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Infa_ChinaInfantryRedguard",
    "displayName": "Red Guard (Infantry)",
    "faction": "China",
    "general": "Infantry",
    "kind": "infantry",
    "category": "rifle_infantry",
    "gameCodeLabels": [
      "Infa_ChinaInfantryRedguard"
    ],
    "sourceUnlockGroupIds": [
      "AlwaysUnlocked",
      "Shared_RifleInfantry"
    ],
    "productionFacilityIds": [
      "china_barracks"
    ],
    "requiredItemIds": [
      "Shared_RifleInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_rifle.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Nuke_ChinaInfantryRedguard",
    "displayName": "Red Guard (Nuke)",
    "faction": "China",
    "general": "Nuke",
    "kind": "infantry",
    "category": "rifle_infantry",
    "gameCodeLabels": [
      "Nuke_ChinaInfantryRedguard"
    ],
    "sourceUnlockGroupIds": [
      "AlwaysUnlocked",
      "Shared_RifleInfantry"
    ],
    "productionFacilityIds": [
      "china_barracks"
    ],
    "requiredItemIds": [
      "Shared_RifleInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_rifle.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Tank_ChinaInfantryRedguard",
    "displayName": "Red Guard (Tank)",
    "faction": "China",
    "general": "Tank",
    "kind": "infantry",
    "category": "rifle_infantry",
    "gameCodeLabels": [
      "Tank_ChinaInfantryRedguard"
    ],
    "sourceUnlockGroupIds": [
      "AlwaysUnlocked",
      "Shared_RifleInfantry"
    ],
    "productionFacilityIds": [
      "china_barracks"
    ],
    "requiredItemIds": [
      "Shared_RifleInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_rifle.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_AmericaInfantryMissileDefender",
    "displayName": "Missile Defender",
    "faction": "USA",
    "kind": "infantry",
    "category": "rocket_infantry",
    "gameCodeLabels": [
      "AmericaInfantryMissileDefender"
    ],
    "sourceUnlockGroupIds": [
      "Shared_RocketInfantry"
    ],
    "productionFacilityIds": [
      "usa_barracks"
    ],
    "requiredItemIds": [
      "Shared_RocketInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_rocket.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_AirF_AmericaInfantryMissileDefender",
    "displayName": "Missile Defender (Air Force)",
    "faction": "USA",
    "general": "Air Force",
    "kind": "infantry",
    "category": "rocket_infantry",
    "gameCodeLabels": [
      "AirF_AmericaInfantryMissileDefender"
    ],
    "sourceUnlockGroupIds": [
      "Shared_RocketInfantry"
    ],
    "productionFacilityIds": [
      "usa_barracks"
    ],
    "requiredItemIds": [
      "Shared_RocketInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_rocket.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Lazr_AmericaInfantryMissileDefender",
    "displayName": "Missile Defender (Laser)",
    "faction": "USA",
    "general": "Laser",
    "kind": "infantry",
    "category": "rocket_infantry",
    "gameCodeLabels": [
      "Lazr_AmericaInfantryMissileDefender"
    ],
    "sourceUnlockGroupIds": [
      "Shared_RocketInfantry"
    ],
    "productionFacilityIds": [
      "usa_barracks"
    ],
    "requiredItemIds": [
      "Shared_RocketInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_rocket.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_SupW_AmericaInfantryMissileDefender",
    "displayName": "Missile Defender (Superweapon)",
    "faction": "USA",
    "general": "Superweapon",
    "kind": "infantry",
    "category": "rocket_infantry",
    "gameCodeLabels": [
      "SupW_AmericaInfantryMissileDefender"
    ],
    "sourceUnlockGroupIds": [
      "Shared_RocketInfantry"
    ],
    "productionFacilityIds": [
      "usa_barracks"
    ],
    "requiredItemIds": [
      "Shared_RocketInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_rocket.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_GLAInfantryTunnelDefender",
    "displayName": "RPG Trooper",
    "faction": "GLA",
    "kind": "infantry",
    "category": "rocket_infantry",
    "gameCodeLabels": [
      "GLAInfantryTunnelDefender"
    ],
    "sourceUnlockGroupIds": [
      "Shared_RocketInfantry"
    ],
    "productionFacilityIds": [
      "gla_barracks"
    ],
    "requiredItemIds": [
      "Shared_RocketInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_rocket.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Demo_GLAInfantryTunnelDefender",
    "displayName": "RPG Trooper (Demolition)",
    "faction": "GLA",
    "general": "Demolition",
    "kind": "infantry",
    "category": "rocket_infantry",
    "gameCodeLabels": [
      "Demo_GLAInfantryTunnelDefender"
    ],
    "sourceUnlockGroupIds": [
      "Shared_RocketInfantry"
    ],
    "productionFacilityIds": [
      "gla_barracks"
    ],
    "requiredItemIds": [
      "Shared_RocketInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_rocket.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Slth_GLAInfantryTunnelDefender",
    "displayName": "RPG Trooper (Stealth)",
    "faction": "GLA",
    "general": "Stealth",
    "kind": "infantry",
    "category": "rocket_infantry",
    "gameCodeLabels": [
      "Slth_GLAInfantryTunnelDefender"
    ],
    "sourceUnlockGroupIds": [
      "Shared_RocketInfantry"
    ],
    "productionFacilityIds": [
      "gla_barracks"
    ],
    "requiredItemIds": [
      "Shared_RocketInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_rocket.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Chem_GLAInfantryTunnelDefender",
    "displayName": "RPG Trooper (Toxin)",
    "faction": "GLA",
    "general": "Toxin",
    "kind": "infantry",
    "category": "rocket_infantry",
    "gameCodeLabels": [
      "Chem_GLAInfantryTunnelDefender"
    ],
    "sourceUnlockGroupIds": [
      "Shared_RocketInfantry"
    ],
    "productionFacilityIds": [
      "gla_barracks"
    ],
    "requiredItemIds": [
      "Shared_RocketInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_rocket.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Toxin_GLAInfantryTunnelDefender",
    "displayName": "RPG Trooper (Toxin)",
    "faction": "GLA",
    "general": "Toxin",
    "kind": "infantry",
    "category": "rocket_infantry",
    "gameCodeLabels": [
      "Toxin_GLAInfantryTunnelDefender"
    ],
    "sourceUnlockGroupIds": [
      "Shared_RocketInfantry"
    ],
    "productionFacilityIds": [
      "gla_barracks"
    ],
    "requiredItemIds": [
      "Shared_RocketInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_rocket.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_GLAInfantryStingerSoldier",
    "displayName": "Stinger Soldier",
    "faction": "GLA",
    "kind": "infantry",
    "category": "rocket_infantry",
    "gameCodeLabels": [
      "GLAInfantryStingerSoldier"
    ],
    "sourceUnlockGroupIds": [
      "Shared_RocketInfantry"
    ],
    "productionFacilityIds": [
      "gla_barracks"
    ],
    "requiredItemIds": [
      "Shared_RocketInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_rocket.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Demo_GLAInfantryStingerSoldier",
    "displayName": "Stinger Soldier (Demolition)",
    "faction": "GLA",
    "general": "Demolition",
    "kind": "infantry",
    "category": "rocket_infantry",
    "gameCodeLabels": [
      "Demo_GLAInfantryStingerSoldier"
    ],
    "sourceUnlockGroupIds": [
      "Shared_RocketInfantry"
    ],
    "productionFacilityIds": [
      "gla_barracks"
    ],
    "requiredItemIds": [
      "Shared_RocketInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_rocket.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Slth_GLAInfantryStingerSoldier",
    "displayName": "Stinger Soldier (Stealth)",
    "faction": "GLA",
    "general": "Stealth",
    "kind": "infantry",
    "category": "rocket_infantry",
    "gameCodeLabels": [
      "Slth_GLAInfantryStingerSoldier"
    ],
    "sourceUnlockGroupIds": [
      "Shared_RocketInfantry"
    ],
    "productionFacilityIds": [
      "gla_barracks"
    ],
    "requiredItemIds": [
      "Shared_RocketInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_rocket.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Chem_GLAInfantryStingerSoldier",
    "displayName": "Stinger Soldier (Toxin)",
    "faction": "GLA",
    "general": "Toxin",
    "kind": "infantry",
    "category": "rocket_infantry",
    "gameCodeLabels": [
      "Chem_GLAInfantryStingerSoldier"
    ],
    "sourceUnlockGroupIds": [
      "Shared_RocketInfantry"
    ],
    "productionFacilityIds": [
      "gla_barracks"
    ],
    "requiredItemIds": [
      "Shared_RocketInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_rocket.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Toxin_GLAInfantryStingerSoldier",
    "displayName": "Stinger Soldier (Toxin)",
    "faction": "GLA",
    "general": "Toxin",
    "kind": "infantry",
    "category": "rocket_infantry",
    "gameCodeLabels": [
      "Toxin_GLAInfantryStingerSoldier"
    ],
    "sourceUnlockGroupIds": [
      "Shared_RocketInfantry"
    ],
    "productionFacilityIds": [
      "gla_barracks"
    ],
    "requiredItemIds": [
      "Shared_RocketInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_rocket.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_ChinaInfantryTankHunter",
    "displayName": "Tank Hunter",
    "faction": "China",
    "kind": "infantry",
    "category": "rocket_infantry",
    "gameCodeLabels": [
      "ChinaInfantryTankHunter"
    ],
    "sourceUnlockGroupIds": [
      "Shared_RocketInfantry"
    ],
    "productionFacilityIds": [
      "china_barracks"
    ],
    "requiredItemIds": [
      "Shared_RocketInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_rocket.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Infa_ChinaInfantryTankHunter",
    "displayName": "Tank Hunter (Infantry)",
    "faction": "China",
    "general": "Infantry",
    "kind": "infantry",
    "category": "rocket_infantry",
    "gameCodeLabels": [
      "Infa_ChinaInfantryTankHunter"
    ],
    "sourceUnlockGroupIds": [
      "Shared_RocketInfantry"
    ],
    "productionFacilityIds": [
      "china_barracks"
    ],
    "requiredItemIds": [
      "Shared_RocketInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_rocket.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Nuke_ChinaInfantryTankHunter",
    "displayName": "Tank Hunter (Nuke)",
    "faction": "China",
    "general": "Nuke",
    "kind": "infantry",
    "category": "rocket_infantry",
    "gameCodeLabels": [
      "Nuke_ChinaInfantryTankHunter"
    ],
    "sourceUnlockGroupIds": [
      "Shared_RocketInfantry"
    ],
    "productionFacilityIds": [
      "china_barracks"
    ],
    "requiredItemIds": [
      "Shared_RocketInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_rocket.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Tank_ChinaInfantryTankHunter",
    "displayName": "Tank Hunter (Tank)",
    "faction": "China",
    "general": "Tank",
    "kind": "infantry",
    "category": "rocket_infantry",
    "gameCodeLabels": [
      "Tank_ChinaInfantryTankHunter"
    ],
    "sourceUnlockGroupIds": [
      "Shared_RocketInfantry"
    ],
    "productionFacilityIds": [
      "china_barracks"
    ],
    "requiredItemIds": [
      "Shared_RocketInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_rocket.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_GLAInfantryAngryMobNexus",
    "displayName": "<<ANGRY M0B>>",
    "faction": "GLA",
    "kind": "infantry",
    "category": "misc_infantry",
    "gameCodeLabels": [
      "GLAInfantryAngryMobNexus"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscInfantry"
    ],
    "productionFacilityIds": [
      "gla_barracks"
    ],
    "requiredItemIds": [
      "Shared_MiscInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_rifle.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Demo_GLAInfantryAngryMobNexus",
    "displayName": "<<ANGRY M0B>> (Demolition)",
    "faction": "GLA",
    "general": "Demolition",
    "kind": "infantry",
    "category": "misc_infantry",
    "gameCodeLabels": [
      "Demo_GLAInfantryAngryMobNexus"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscInfantry"
    ],
    "productionFacilityIds": [
      "gla_barracks"
    ],
    "requiredItemIds": [
      "Shared_MiscInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_rifle.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Slth_GLAInfantryAngryMobNexus",
    "displayName": "<<ANGRY M0B>> (Stealth)",
    "faction": "GLA",
    "general": "Stealth",
    "kind": "infantry",
    "category": "misc_infantry",
    "gameCodeLabels": [
      "Slth_GLAInfantryAngryMobNexus"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscInfantry"
    ],
    "productionFacilityIds": [
      "gla_barracks"
    ],
    "requiredItemIds": [
      "Shared_MiscInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_rifle.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Chem_GLAInfantryAngryMobNexus",
    "displayName": "<<ANGRY M0B>> (Toxin)",
    "faction": "GLA",
    "general": "Toxin",
    "kind": "infantry",
    "category": "misc_infantry",
    "gameCodeLabels": [
      "Chem_GLAInfantryAngryMobNexus"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscInfantry"
    ],
    "productionFacilityIds": [
      "gla_barracks"
    ],
    "requiredItemIds": [
      "Shared_MiscInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_rifle.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Toxin_GLAInfantryAngryMobNexus",
    "displayName": "<<ANGRY M0B>> (Toxin)",
    "faction": "GLA",
    "general": "Toxin",
    "kind": "infantry",
    "category": "misc_infantry",
    "gameCodeLabels": [
      "Toxin_GLAInfantryAngryMobNexus"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscInfantry"
    ],
    "productionFacilityIds": [
      "gla_barracks"
    ],
    "requiredItemIds": [
      "Shared_MiscInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_rifle.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_ChinaInfantryBlackLotus",
    "displayName": "Black Lotus",
    "faction": "China",
    "kind": "infantry",
    "category": "misc_infantry",
    "gameCodeLabels": [
      "ChinaInfantryBlackLotus"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscInfantry"
    ],
    "productionFacilityIds": [
      "china_barracks"
    ],
    "requiredItemIds": [
      "Shared_MiscInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_elite.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Infa_ChinaInfantryBlackLotus",
    "displayName": "Black Lotus (Infantry)",
    "faction": "China",
    "general": "Infantry",
    "kind": "infantry",
    "category": "misc_infantry",
    "gameCodeLabels": [
      "Infa_ChinaInfantryBlackLotus"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscInfantry"
    ],
    "productionFacilityIds": [
      "china_barracks"
    ],
    "requiredItemIds": [
      "Shared_MiscInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_elite.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Nuke_ChinaInfantryBlackLotus",
    "displayName": "Black Lotus (Nuke)",
    "faction": "China",
    "general": "Nuke",
    "kind": "infantry",
    "category": "misc_infantry",
    "gameCodeLabels": [
      "Nuke_ChinaInfantryBlackLotus"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscInfantry"
    ],
    "productionFacilityIds": [
      "china_barracks"
    ],
    "requiredItemIds": [
      "Shared_MiscInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_elite.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Tank_ChinaInfantryBlackLotus",
    "displayName": "Black Lotus (Tank)",
    "faction": "China",
    "general": "Tank",
    "kind": "infantry",
    "category": "misc_infantry",
    "gameCodeLabels": [
      "Tank_ChinaInfantryBlackLotus"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscInfantry"
    ],
    "productionFacilityIds": [
      "china_barracks"
    ],
    "requiredItemIds": [
      "Shared_MiscInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_elite.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_AmericaInfantryColonelBurton",
    "displayName": "Colonel Burton",
    "faction": "USA",
    "kind": "infantry",
    "category": "misc_infantry",
    "gameCodeLabels": [
      "AmericaInfantryColonelBurton"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscInfantry"
    ],
    "productionFacilityIds": [
      "usa_barracks"
    ],
    "requiredItemIds": [
      "Shared_MiscInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_elite.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_AirF_AmericaInfantryColonelBurton",
    "displayName": "Colonel Burton (Air Force)",
    "faction": "USA",
    "general": "Air Force",
    "kind": "infantry",
    "category": "misc_infantry",
    "gameCodeLabels": [
      "AirF_AmericaInfantryColonelBurton"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscInfantry"
    ],
    "productionFacilityIds": [
      "usa_barracks"
    ],
    "requiredItemIds": [
      "Shared_MiscInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_elite.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Lazr_AmericaInfantryColonelBurton",
    "displayName": "Colonel Burton (Laser)",
    "faction": "USA",
    "general": "Laser",
    "kind": "infantry",
    "category": "misc_infantry",
    "gameCodeLabels": [
      "Lazr_AmericaInfantryColonelBurton"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscInfantry"
    ],
    "productionFacilityIds": [
      "usa_barracks"
    ],
    "requiredItemIds": [
      "Shared_MiscInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_elite.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_SupW_AmericaInfantryColonelBurton",
    "displayName": "Colonel Burton (Superweapon)",
    "faction": "USA",
    "general": "Superweapon",
    "kind": "infantry",
    "category": "misc_infantry",
    "gameCodeLabels": [
      "SupW_AmericaInfantryColonelBurton"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscInfantry"
    ],
    "productionFacilityIds": [
      "usa_barracks"
    ],
    "requiredItemIds": [
      "Shared_MiscInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_elite.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_ChinaInfantryHacker",
    "displayName": "Hacker",
    "faction": "China",
    "kind": "other",
    "category": "misc_infantry",
    "gameCodeLabels": [
      "ChinaInfantryHacker"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscInfantry"
    ],
    "productionFacilityIds": [],
    "requiredItemIds": [
      "Shared_MiscInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_rifle.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Infa_ChinaInfantryHacker",
    "displayName": "Hacker (Infantry)",
    "faction": "China",
    "general": "Infantry",
    "kind": "other",
    "category": "misc_infantry",
    "gameCodeLabels": [
      "Infa_ChinaInfantryHacker"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscInfantry"
    ],
    "productionFacilityIds": [],
    "requiredItemIds": [
      "Shared_MiscInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_rifle.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Nuke_ChinaInfantryHacker",
    "displayName": "Hacker (Nuke)",
    "faction": "China",
    "general": "Nuke",
    "kind": "other",
    "category": "misc_infantry",
    "gameCodeLabels": [
      "Nuke_ChinaInfantryHacker"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscInfantry"
    ],
    "productionFacilityIds": [],
    "requiredItemIds": [
      "Shared_MiscInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_rifle.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Tank_ChinaInfantryHacker",
    "displayName": "Hacker (Tank)",
    "faction": "China",
    "general": "Tank",
    "kind": "other",
    "category": "misc_infantry",
    "gameCodeLabels": [
      "Tank_ChinaInfantryHacker"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscInfantry"
    ],
    "productionFacilityIds": [],
    "requiredItemIds": [
      "Shared_MiscInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_rifle.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_GLAInfantryHijacker",
    "displayName": "Hijacker",
    "faction": "GLA",
    "kind": "other",
    "category": "misc_infantry",
    "gameCodeLabels": [
      "GLAInfantryHijacker"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscInfantry"
    ],
    "productionFacilityIds": [],
    "requiredItemIds": [
      "Shared_MiscInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_elite.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Demo_GLAInfantryHijacker",
    "displayName": "Hijacker (Demolition)",
    "faction": "GLA",
    "general": "Demolition",
    "kind": "other",
    "category": "misc_infantry",
    "gameCodeLabels": [
      "Demo_GLAInfantryHijacker"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscInfantry"
    ],
    "productionFacilityIds": [],
    "requiredItemIds": [
      "Shared_MiscInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_elite.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Slth_GLAInfantryHijacker",
    "displayName": "Hijacker (Stealth)",
    "faction": "GLA",
    "general": "Stealth",
    "kind": "other",
    "category": "misc_infantry",
    "gameCodeLabels": [
      "Slth_GLAInfantryHijacker"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscInfantry"
    ],
    "productionFacilityIds": [],
    "requiredItemIds": [
      "Shared_MiscInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_elite.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Chem_GLAInfantryHijacker",
    "displayName": "Hijacker (Toxin)",
    "faction": "GLA",
    "general": "Toxin",
    "kind": "other",
    "category": "misc_infantry",
    "gameCodeLabels": [
      "Chem_GLAInfantryHijacker"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscInfantry"
    ],
    "productionFacilityIds": [],
    "requiredItemIds": [
      "Shared_MiscInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_elite.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Toxin_GLAInfantryHijacker",
    "displayName": "Hijacker (Toxin)",
    "faction": "GLA",
    "general": "Toxin",
    "kind": "other",
    "category": "misc_infantry",
    "gameCodeLabels": [
      "Toxin_GLAInfantryHijacker"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscInfantry"
    ],
    "productionFacilityIds": [],
    "requiredItemIds": [
      "Shared_MiscInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_elite.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_ChinaInfantryMiniGunner",
    "displayName": "Infantry Mini Gunner",
    "faction": "China",
    "kind": "infantry",
    "category": "misc_infantry",
    "gameCodeLabels": [
      "ChinaInfantryMiniGunner"
    ],
    "sourceUnlockGroupIds": [
      "AlwaysUnlocked",
      "Shared_MiscInfantry"
    ],
    "productionFacilityIds": [
      "china_barracks"
    ],
    "requiredItemIds": [
      "Shared_MiscInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_rifle.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Infa_ChinaInfantryMiniGunner",
    "displayName": "Infantry Mini Gunner (Infantry)",
    "faction": "China",
    "general": "Infantry",
    "kind": "infantry",
    "category": "misc_infantry",
    "gameCodeLabels": [
      "Infa_ChinaInfantryMiniGunner"
    ],
    "sourceUnlockGroupIds": [
      "AlwaysUnlocked",
      "Shared_MiscInfantry"
    ],
    "productionFacilityIds": [
      "china_barracks"
    ],
    "requiredItemIds": [
      "Shared_MiscInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_rifle.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Nuke_ChinaInfantryMiniGunner",
    "displayName": "Infantry Mini Gunner (Nuke)",
    "faction": "China",
    "general": "Nuke",
    "kind": "infantry",
    "category": "misc_infantry",
    "gameCodeLabels": [
      "Nuke_ChinaInfantryMiniGunner"
    ],
    "sourceUnlockGroupIds": [
      "AlwaysUnlocked",
      "Shared_MiscInfantry"
    ],
    "productionFacilityIds": [
      "china_barracks"
    ],
    "requiredItemIds": [
      "Shared_MiscInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_rifle.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Tank_ChinaInfantryMiniGunner",
    "displayName": "Infantry Mini Gunner (Tank)",
    "faction": "China",
    "general": "Tank",
    "kind": "infantry",
    "category": "misc_infantry",
    "gameCodeLabels": [
      "Tank_ChinaInfantryMiniGunner"
    ],
    "sourceUnlockGroupIds": [
      "AlwaysUnlocked",
      "Shared_MiscInfantry"
    ],
    "productionFacilityIds": [
      "china_barracks"
    ],
    "requiredItemIds": [
      "Shared_MiscInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_rifle.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_GLAInfantrySaboteur",
    "displayName": "Infantry Saboteur",
    "faction": "GLA",
    "kind": "infantry",
    "category": "misc_infantry",
    "gameCodeLabels": [
      "GLAInfantrySaboteur"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscInfantry"
    ],
    "productionFacilityIds": [
      "gla_barracks"
    ],
    "requiredItemIds": [
      "Shared_MiscInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_elite.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Demo_GLAInfantrySaboteur",
    "displayName": "Infantry Saboteur (Demolition)",
    "faction": "GLA",
    "general": "Demolition",
    "kind": "infantry",
    "category": "misc_infantry",
    "gameCodeLabels": [
      "Demo_GLAInfantrySaboteur"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscInfantry"
    ],
    "productionFacilityIds": [
      "gla_barracks"
    ],
    "requiredItemIds": [
      "Shared_MiscInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_elite.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Slth_GLAInfantrySaboteur",
    "displayName": "Infantry Saboteur (Stealth)",
    "faction": "GLA",
    "general": "Stealth",
    "kind": "infantry",
    "category": "misc_infantry",
    "gameCodeLabels": [
      "Slth_GLAInfantrySaboteur"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscInfantry"
    ],
    "productionFacilityIds": [
      "gla_barracks"
    ],
    "requiredItemIds": [
      "Shared_MiscInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_elite.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Chem_GLAInfantrySaboteur",
    "displayName": "Infantry Saboteur (Toxin)",
    "faction": "GLA",
    "general": "Toxin",
    "kind": "infantry",
    "category": "misc_infantry",
    "gameCodeLabels": [
      "Chem_GLAInfantrySaboteur"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscInfantry"
    ],
    "productionFacilityIds": [
      "gla_barracks"
    ],
    "requiredItemIds": [
      "Shared_MiscInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_elite.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Toxin_GLAInfantrySaboteur",
    "displayName": "Infantry Saboteur (Toxin)",
    "faction": "GLA",
    "general": "Toxin",
    "kind": "infantry",
    "category": "misc_infantry",
    "gameCodeLabels": [
      "Toxin_GLAInfantrySaboteur"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscInfantry"
    ],
    "productionFacilityIds": [
      "gla_barracks"
    ],
    "requiredItemIds": [
      "Shared_MiscInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_elite.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_GLAInfantryJarmenKell",
    "displayName": "Jarmen Kell",
    "faction": "GLA",
    "kind": "infantry",
    "category": "misc_infantry",
    "gameCodeLabels": [
      "GLAInfantryJarmenKell"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscInfantry"
    ],
    "productionFacilityIds": [
      "gla_barracks"
    ],
    "requiredItemIds": [
      "Shared_MiscInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_elite.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Demo_GLAInfantryJarmenKell",
    "displayName": "Jarmen Kell (Demolition)",
    "faction": "GLA",
    "general": "Demolition",
    "kind": "infantry",
    "category": "misc_infantry",
    "gameCodeLabels": [
      "Demo_GLAInfantryJarmenKell"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscInfantry"
    ],
    "productionFacilityIds": [
      "gla_barracks"
    ],
    "requiredItemIds": [
      "Shared_MiscInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_elite.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Slth_GLAInfantryJarmenKell",
    "displayName": "Jarmen Kell (Stealth)",
    "faction": "GLA",
    "general": "Stealth",
    "kind": "infantry",
    "category": "misc_infantry",
    "gameCodeLabels": [
      "Slth_GLAInfantryJarmenKell"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscInfantry"
    ],
    "productionFacilityIds": [
      "gla_barracks"
    ],
    "requiredItemIds": [
      "Shared_MiscInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_elite.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Chem_GLAInfantryJarmenKell",
    "displayName": "Jarmen Kell (Toxin)",
    "faction": "GLA",
    "general": "Toxin",
    "kind": "infantry",
    "category": "misc_infantry",
    "gameCodeLabels": [
      "Chem_GLAInfantryJarmenKell"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscInfantry"
    ],
    "productionFacilityIds": [
      "gla_barracks"
    ],
    "requiredItemIds": [
      "Shared_MiscInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_elite.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Toxin_GLAInfantryJarmenKell",
    "displayName": "Jarmen Kell (Toxin)",
    "faction": "GLA",
    "general": "Toxin",
    "kind": "infantry",
    "category": "misc_infantry",
    "gameCodeLabels": [
      "Toxin_GLAInfantryJarmenKell"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscInfantry"
    ],
    "productionFacilityIds": [
      "gla_barracks"
    ],
    "requiredItemIds": [
      "Shared_MiscInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_elite.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_AmericaInfantryPathfinder",
    "displayName": "Pathfinder",
    "faction": "USA",
    "kind": "infantry",
    "category": "misc_infantry",
    "gameCodeLabels": [
      "AmericaInfantryPathfinder"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscInfantry"
    ],
    "productionFacilityIds": [
      "usa_barracks"
    ],
    "requiredItemIds": [
      "Shared_MiscInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_elite.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_AirF_AmericaInfantryPathfinder",
    "displayName": "Pathfinder (Air Force)",
    "faction": "USA",
    "general": "Air Force",
    "kind": "infantry",
    "category": "misc_infantry",
    "gameCodeLabels": [
      "AirF_AmericaInfantryPathfinder"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscInfantry"
    ],
    "productionFacilityIds": [
      "usa_barracks"
    ],
    "requiredItemIds": [
      "Shared_MiscInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_elite.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Lazr_AmericaInfantryPathfinder",
    "displayName": "Pathfinder (Laser)",
    "faction": "USA",
    "general": "Laser",
    "kind": "infantry",
    "category": "misc_infantry",
    "gameCodeLabels": [
      "Lazr_AmericaInfantryPathfinder"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscInfantry"
    ],
    "productionFacilityIds": [
      "usa_barracks"
    ],
    "requiredItemIds": [
      "Shared_MiscInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_elite.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_SupW_AmericaInfantryPathfinder",
    "displayName": "Pathfinder (Superweapon)",
    "faction": "USA",
    "general": "Superweapon",
    "kind": "infantry",
    "category": "misc_infantry",
    "gameCodeLabels": [
      "SupW_AmericaInfantryPathfinder"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscInfantry"
    ],
    "productionFacilityIds": [
      "usa_barracks"
    ],
    "requiredItemIds": [
      "Shared_MiscInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_elite.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_GLAInfantryTerrorist",
    "displayName": "Terrorist",
    "faction": "GLA",
    "kind": "infantry",
    "category": "misc_infantry",
    "gameCodeLabels": [
      "GLAInfantryTerrorist"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscInfantry"
    ],
    "productionFacilityIds": [
      "gla_barracks"
    ],
    "requiredItemIds": [
      "Shared_MiscInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: suicide.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Demo_GLAInfantryTerrorist",
    "displayName": "Terrorist (Demolition)",
    "faction": "GLA",
    "general": "Demolition",
    "kind": "infantry",
    "category": "misc_infantry",
    "gameCodeLabels": [
      "Demo_GLAInfantryTerrorist"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscInfantry"
    ],
    "productionFacilityIds": [
      "gla_barracks"
    ],
    "requiredItemIds": [
      "Shared_MiscInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: suicide.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Slth_GLAInfantryTerrorist",
    "displayName": "Terrorist (Stealth)",
    "faction": "GLA",
    "general": "Stealth",
    "kind": "infantry",
    "category": "misc_infantry",
    "gameCodeLabels": [
      "Slth_GLAInfantryTerrorist"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscInfantry"
    ],
    "productionFacilityIds": [
      "gla_barracks"
    ],
    "requiredItemIds": [
      "Shared_MiscInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: suicide.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Chem_GLAInfantryTerrorist",
    "displayName": "Terrorist (Toxin)",
    "faction": "GLA",
    "general": "Toxin",
    "kind": "infantry",
    "category": "misc_infantry",
    "gameCodeLabels": [
      "Chem_GLAInfantryTerrorist"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscInfantry"
    ],
    "productionFacilityIds": [
      "gla_barracks"
    ],
    "requiredItemIds": [
      "Shared_MiscInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: suicide.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Toxin_GLAInfantryTerrorist",
    "displayName": "Terrorist (Toxin)",
    "faction": "GLA",
    "general": "Toxin",
    "kind": "infantry",
    "category": "misc_infantry",
    "gameCodeLabels": [
      "Toxin_GLAInfantryTerrorist"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscInfantry"
    ],
    "productionFacilityIds": [
      "gla_barracks"
    ],
    "requiredItemIds": [
      "Shared_MiscInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: suicide.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_GLAInfantryWorker",
    "displayName": "Worker",
    "faction": "GLA",
    "kind": "other",
    "category": "misc_infantry",
    "gameCodeLabels": [
      "GLAInfantryWorker"
    ],
    "sourceUnlockGroupIds": [
      "AlwaysUnlocked",
      "Shared_MiscInfantry"
    ],
    "productionFacilityIds": [],
    "requiredItemIds": [
      "Shared_MiscInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_rifle.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Demo_GLAInfantryWorker",
    "displayName": "Worker (Demolition)",
    "faction": "GLA",
    "general": "Demolition",
    "kind": "other",
    "category": "misc_infantry",
    "gameCodeLabels": [
      "Demo_GLAInfantryWorker"
    ],
    "sourceUnlockGroupIds": [
      "AlwaysUnlocked",
      "Shared_MiscInfantry"
    ],
    "productionFacilityIds": [],
    "requiredItemIds": [
      "Shared_MiscInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_rifle.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Slth_GLAInfantryWorker",
    "displayName": "Worker (Stealth)",
    "faction": "GLA",
    "general": "Stealth",
    "kind": "other",
    "category": "misc_infantry",
    "gameCodeLabels": [
      "Slth_GLAInfantryWorker"
    ],
    "sourceUnlockGroupIds": [
      "AlwaysUnlocked",
      "Shared_MiscInfantry"
    ],
    "productionFacilityIds": [],
    "requiredItemIds": [
      "Shared_MiscInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_rifle.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Chem_GLAInfantryWorker",
    "displayName": "Worker (Toxin)",
    "faction": "GLA",
    "general": "Toxin",
    "kind": "other",
    "category": "misc_infantry",
    "gameCodeLabels": [
      "Chem_GLAInfantryWorker"
    ],
    "sourceUnlockGroupIds": [
      "AlwaysUnlocked",
      "Shared_MiscInfantry"
    ],
    "productionFacilityIds": [],
    "requiredItemIds": [
      "Shared_MiscInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_rifle.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Toxin_GLAInfantryWorker",
    "displayName": "Worker (Toxin)",
    "faction": "GLA",
    "general": "Toxin",
    "kind": "other",
    "category": "misc_infantry",
    "gameCodeLabels": [
      "Toxin_GLAInfantryWorker"
    ],
    "sourceUnlockGroupIds": [
      "AlwaysUnlocked",
      "Shared_MiscInfantry"
    ],
    "productionFacilityIds": [],
    "requiredItemIds": [
      "Shared_MiscInfantry"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: infantry_rifle.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_AmericaVehicleMedic",
    "displayName": "Ambulance",
    "faction": "USA",
    "kind": "vehicle",
    "category": "light_vehicle",
    "gameCodeLabels": [
      "AmericaVehicleMedic"
    ],
    "sourceUnlockGroupIds": [
      "Shared_InfantryVehicles"
    ],
    "productionFacilityIds": [
      "usa_war_factory"
    ],
    "requiredItemIds": [
      "Shared_InfantryVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: vehicle_light.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_AirF_AmericaVehicleMedic",
    "displayName": "Ambulance (Air Force)",
    "faction": "USA",
    "general": "Air Force",
    "kind": "vehicle",
    "category": "light_vehicle",
    "gameCodeLabels": [
      "AirF_AmericaVehicleMedic"
    ],
    "sourceUnlockGroupIds": [
      "Shared_InfantryVehicles"
    ],
    "productionFacilityIds": [
      "usa_war_factory"
    ],
    "requiredItemIds": [
      "Shared_InfantryVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: vehicle_light.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Lazr_AmericaVehicleMedic",
    "displayName": "Ambulance (Laser)",
    "faction": "USA",
    "general": "Laser",
    "kind": "vehicle",
    "category": "light_vehicle",
    "gameCodeLabels": [
      "Lazr_AmericaVehicleMedic"
    ],
    "sourceUnlockGroupIds": [
      "Shared_InfantryVehicles"
    ],
    "productionFacilityIds": [
      "usa_war_factory"
    ],
    "requiredItemIds": [
      "Shared_InfantryVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: vehicle_light.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_SupW_AmericaVehicleMedic",
    "displayName": "Ambulance (Superweapon)",
    "faction": "USA",
    "general": "Superweapon",
    "kind": "vehicle",
    "category": "light_vehicle",
    "gameCodeLabels": [
      "SupW_AmericaVehicleMedic"
    ],
    "sourceUnlockGroupIds": [
      "Shared_InfantryVehicles"
    ],
    "productionFacilityIds": [
      "usa_war_factory"
    ],
    "requiredItemIds": [
      "Shared_InfantryVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: vehicle_light.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_AmericaVehicleHumvee",
    "displayName": "Humvee",
    "faction": "USA",
    "kind": "vehicle",
    "category": "light_vehicle",
    "gameCodeLabels": [
      "AmericaVehicleHumvee"
    ],
    "sourceUnlockGroupIds": [
      "Shared_InfantryVehicles"
    ],
    "productionFacilityIds": [
      "usa_war_factory"
    ],
    "requiredItemIds": [
      "Shared_InfantryVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: vehicle_light.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_AirF_AmericaVehicleHumvee",
    "displayName": "Humvee (Air Force)",
    "faction": "USA",
    "general": "Air Force",
    "kind": "vehicle",
    "category": "light_vehicle",
    "gameCodeLabels": [
      "AirF_AmericaVehicleHumvee"
    ],
    "sourceUnlockGroupIds": [
      "Shared_InfantryVehicles"
    ],
    "productionFacilityIds": [
      "usa_war_factory"
    ],
    "requiredItemIds": [
      "Shared_InfantryVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: vehicle_light.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Lazr_AmericaVehicleHumvee",
    "displayName": "Humvee (Laser)",
    "faction": "USA",
    "general": "Laser",
    "kind": "vehicle",
    "category": "light_vehicle",
    "gameCodeLabels": [
      "Lazr_AmericaVehicleHumvee"
    ],
    "sourceUnlockGroupIds": [
      "Shared_InfantryVehicles"
    ],
    "productionFacilityIds": [
      "usa_war_factory"
    ],
    "requiredItemIds": [
      "Shared_InfantryVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: vehicle_light.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_SupW_AmericaVehicleHumvee",
    "displayName": "Humvee (Superweapon)",
    "faction": "USA",
    "general": "Superweapon",
    "kind": "vehicle",
    "category": "light_vehicle",
    "gameCodeLabels": [
      "SupW_AmericaVehicleHumvee"
    ],
    "sourceUnlockGroupIds": [
      "Shared_InfantryVehicles"
    ],
    "productionFacilityIds": [
      "usa_war_factory"
    ],
    "requiredItemIds": [
      "Shared_InfantryVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: vehicle_light.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_GLAVehicleTechnical",
    "displayName": "Technical",
    "faction": "GLA",
    "kind": "vehicle",
    "category": "light_vehicle",
    "gameCodeLabels": [
      "GLAVehicleTechnical"
    ],
    "sourceUnlockGroupIds": [
      "Shared_InfantryVehicles"
    ],
    "productionFacilityIds": [
      "gla_arms_dealer"
    ],
    "requiredItemIds": [
      "Shared_InfantryVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: vehicle_light.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Demo_GLAVehicleTechnical",
    "displayName": "Technical (Demolition)",
    "faction": "GLA",
    "general": "Demolition",
    "kind": "vehicle",
    "category": "light_vehicle",
    "gameCodeLabels": [
      "Demo_GLAVehicleTechnical"
    ],
    "sourceUnlockGroupIds": [
      "Shared_InfantryVehicles"
    ],
    "productionFacilityIds": [
      "gla_arms_dealer"
    ],
    "requiredItemIds": [
      "Shared_InfantryVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: vehicle_light.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Slth_GLAVehicleTechnical",
    "displayName": "Technical (Stealth)",
    "faction": "GLA",
    "general": "Stealth",
    "kind": "vehicle",
    "category": "light_vehicle",
    "gameCodeLabels": [
      "Slth_GLAVehicleTechnical"
    ],
    "sourceUnlockGroupIds": [
      "Shared_InfantryVehicles"
    ],
    "productionFacilityIds": [
      "gla_arms_dealer"
    ],
    "requiredItemIds": [
      "Shared_InfantryVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: vehicle_light.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Chem_GLAVehicleTechnical",
    "displayName": "Technical (Toxin)",
    "faction": "GLA",
    "general": "Toxin",
    "kind": "vehicle",
    "category": "light_vehicle",
    "gameCodeLabels": [
      "Chem_GLAVehicleTechnical"
    ],
    "sourceUnlockGroupIds": [
      "Shared_InfantryVehicles"
    ],
    "productionFacilityIds": [
      "gla_arms_dealer"
    ],
    "requiredItemIds": [
      "Shared_InfantryVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: vehicle_light.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Toxin_GLAVehicleTechnical",
    "displayName": "Technical (Toxin)",
    "faction": "GLA",
    "general": "Toxin",
    "kind": "vehicle",
    "category": "light_vehicle",
    "gameCodeLabels": [
      "Toxin_GLAVehicleTechnical"
    ],
    "sourceUnlockGroupIds": [
      "Shared_InfantryVehicles"
    ],
    "productionFacilityIds": [
      "gla_arms_dealer"
    ],
    "requiredItemIds": [
      "Shared_InfantryVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: vehicle_light.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_ChinaVehicleTroopCrawler",
    "displayName": "Troop Crawler",
    "faction": "China",
    "kind": "vehicle",
    "category": "light_vehicle",
    "gameCodeLabels": [
      "ChinaVehicleTroopCrawler"
    ],
    "sourceUnlockGroupIds": [
      "Shared_InfantryVehicles"
    ],
    "productionFacilityIds": [
      "china_war_factory"
    ],
    "requiredItemIds": [
      "Shared_InfantryVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: vehicle_light.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Infa_ChinaVehicleTroopCrawler",
    "displayName": "Troop Crawler (Infantry)",
    "faction": "China",
    "general": "Infantry",
    "kind": "vehicle",
    "category": "light_vehicle",
    "gameCodeLabels": [
      "Infa_ChinaVehicleTroopCrawler"
    ],
    "sourceUnlockGroupIds": [
      "Shared_InfantryVehicles"
    ],
    "productionFacilityIds": [
      "china_war_factory"
    ],
    "requiredItemIds": [
      "Shared_InfantryVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: vehicle_light.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Nuke_ChinaVehicleTroopCrawler",
    "displayName": "Troop Crawler (Nuke)",
    "faction": "China",
    "general": "Nuke",
    "kind": "vehicle",
    "category": "light_vehicle",
    "gameCodeLabels": [
      "Nuke_ChinaVehicleTroopCrawler"
    ],
    "sourceUnlockGroupIds": [
      "Shared_InfantryVehicles"
    ],
    "productionFacilityIds": [
      "china_war_factory"
    ],
    "requiredItemIds": [
      "Shared_InfantryVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: vehicle_light.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Tank_ChinaVehicleTroopCrawler",
    "displayName": "Troop Crawler (Tank)",
    "faction": "China",
    "general": "Tank",
    "kind": "vehicle",
    "category": "light_vehicle",
    "gameCodeLabels": [
      "Tank_ChinaVehicleTroopCrawler"
    ],
    "sourceUnlockGroupIds": [
      "Shared_InfantryVehicles"
    ],
    "productionFacilityIds": [
      "china_war_factory"
    ],
    "requiredItemIds": [
      "Shared_InfantryVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: vehicle_light.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_GLAVehicleBattleBus",
    "displayName": "Vehicle Battle Bus",
    "faction": "GLA",
    "kind": "vehicle",
    "category": "light_vehicle",
    "gameCodeLabels": [
      "GLAVehicleBattleBus"
    ],
    "sourceUnlockGroupIds": [
      "Shared_InfantryVehicles"
    ],
    "productionFacilityIds": [
      "gla_arms_dealer"
    ],
    "requiredItemIds": [
      "Shared_InfantryVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: vehicle_light.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Demo_GLAVehicleBattleBus",
    "displayName": "Vehicle Battle Bus (Demolition)",
    "faction": "GLA",
    "general": "Demolition",
    "kind": "vehicle",
    "category": "light_vehicle",
    "gameCodeLabels": [
      "Demo_GLAVehicleBattleBus"
    ],
    "sourceUnlockGroupIds": [
      "Shared_InfantryVehicles"
    ],
    "productionFacilityIds": [
      "gla_arms_dealer"
    ],
    "requiredItemIds": [
      "Shared_InfantryVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: vehicle_light.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Slth_GLAVehicleBattleBus",
    "displayName": "Vehicle Battle Bus (Stealth)",
    "faction": "GLA",
    "general": "Stealth",
    "kind": "vehicle",
    "category": "light_vehicle",
    "gameCodeLabels": [
      "Slth_GLAVehicleBattleBus"
    ],
    "sourceUnlockGroupIds": [
      "Shared_InfantryVehicles"
    ],
    "productionFacilityIds": [
      "gla_arms_dealer"
    ],
    "requiredItemIds": [
      "Shared_InfantryVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: vehicle_light.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Chem_GLAVehicleBattleBus",
    "displayName": "Vehicle Battle Bus (Toxin)",
    "faction": "GLA",
    "general": "Toxin",
    "kind": "vehicle",
    "category": "light_vehicle",
    "gameCodeLabels": [
      "Chem_GLAVehicleBattleBus"
    ],
    "sourceUnlockGroupIds": [
      "Shared_InfantryVehicles"
    ],
    "productionFacilityIds": [
      "gla_arms_dealer"
    ],
    "requiredItemIds": [
      "Shared_InfantryVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: vehicle_light.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Toxin_GLAVehicleBattleBus",
    "displayName": "Vehicle Battle Bus (Toxin)",
    "faction": "GLA",
    "general": "Toxin",
    "kind": "vehicle",
    "category": "light_vehicle",
    "gameCodeLabels": [
      "Toxin_GLAVehicleBattleBus"
    ],
    "sourceUnlockGroupIds": [
      "Shared_InfantryVehicles"
    ],
    "productionFacilityIds": [
      "gla_arms_dealer"
    ],
    "requiredItemIds": [
      "Shared_InfantryVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: vehicle_light.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_GLAVehicleCombatBike",
    "displayName": "Vehicle Combat Bike",
    "faction": "GLA",
    "kind": "vehicle",
    "category": "light_vehicle",
    "gameCodeLabels": [
      "GLAVehicleCombatBike"
    ],
    "sourceUnlockGroupIds": [
      "Shared_InfantryVehicles"
    ],
    "productionFacilityIds": [
      "gla_arms_dealer"
    ],
    "requiredItemIds": [
      "Shared_InfantryVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: vehicle_light.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Demo_GLAVehicleCombatBike",
    "displayName": "Vehicle Combat Bike (Demolition)",
    "faction": "GLA",
    "general": "Demolition",
    "kind": "vehicle",
    "category": "light_vehicle",
    "gameCodeLabels": [
      "Demo_GLAVehicleCombatBike"
    ],
    "sourceUnlockGroupIds": [
      "Shared_InfantryVehicles"
    ],
    "productionFacilityIds": [
      "gla_arms_dealer"
    ],
    "requiredItemIds": [
      "Shared_InfantryVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: vehicle_light.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Slth_GLAVehicleCombatBike",
    "displayName": "Vehicle Combat Bike (Stealth)",
    "faction": "GLA",
    "general": "Stealth",
    "kind": "vehicle",
    "category": "light_vehicle",
    "gameCodeLabels": [
      "Slth_GLAVehicleCombatBike"
    ],
    "sourceUnlockGroupIds": [
      "Shared_InfantryVehicles"
    ],
    "productionFacilityIds": [
      "gla_arms_dealer"
    ],
    "requiredItemIds": [
      "Shared_InfantryVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: vehicle_light.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Chem_GLAVehicleCombatBike",
    "displayName": "Vehicle Combat Bike (Toxin)",
    "faction": "GLA",
    "general": "Toxin",
    "kind": "vehicle",
    "category": "light_vehicle",
    "gameCodeLabels": [
      "Chem_GLAVehicleCombatBike"
    ],
    "sourceUnlockGroupIds": [
      "Shared_InfantryVehicles"
    ],
    "productionFacilityIds": [
      "gla_arms_dealer"
    ],
    "requiredItemIds": [
      "Shared_InfantryVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: vehicle_light.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Toxin_GLAVehicleCombatBike",
    "displayName": "Vehicle Combat Bike (Toxin)",
    "faction": "GLA",
    "general": "Toxin",
    "kind": "vehicle",
    "category": "light_vehicle",
    "gameCodeLabels": [
      "Toxin_GLAVehicleCombatBike"
    ],
    "sourceUnlockGroupIds": [
      "Shared_InfantryVehicles"
    ],
    "productionFacilityIds": [
      "gla_arms_dealer"
    ],
    "requiredItemIds": [
      "Shared_InfantryVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: vehicle_light.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_ChinaVehicleListeningOutpost",
    "displayName": "Vehicle Listening Outpost",
    "faction": "China",
    "kind": "vehicle",
    "category": "light_vehicle",
    "gameCodeLabels": [
      "ChinaVehicleListeningOutpost"
    ],
    "sourceUnlockGroupIds": [
      "Shared_InfantryVehicles"
    ],
    "productionFacilityIds": [
      "china_war_factory"
    ],
    "requiredItemIds": [
      "Shared_InfantryVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: vehicle_light.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Infa_ChinaVehicleListeningOutpost",
    "displayName": "Vehicle Listening Outpost (Infantry)",
    "faction": "China",
    "general": "Infantry",
    "kind": "vehicle",
    "category": "light_vehicle",
    "gameCodeLabels": [
      "Infa_ChinaVehicleListeningOutpost"
    ],
    "sourceUnlockGroupIds": [
      "Shared_InfantryVehicles"
    ],
    "productionFacilityIds": [
      "china_war_factory"
    ],
    "requiredItemIds": [
      "Shared_InfantryVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: vehicle_light.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Nuke_ChinaVehicleListeningOutpost",
    "displayName": "Vehicle Listening Outpost (Nuke)",
    "faction": "China",
    "general": "Nuke",
    "kind": "vehicle",
    "category": "light_vehicle",
    "gameCodeLabels": [
      "Nuke_ChinaVehicleListeningOutpost"
    ],
    "sourceUnlockGroupIds": [
      "Shared_InfantryVehicles"
    ],
    "productionFacilityIds": [
      "china_war_factory"
    ],
    "requiredItemIds": [
      "Shared_InfantryVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: vehicle_light.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Tank_ChinaVehicleListeningOutpost",
    "displayName": "Vehicle Listening Outpost (Tank)",
    "faction": "China",
    "general": "Tank",
    "kind": "vehicle",
    "category": "light_vehicle",
    "gameCodeLabels": [
      "Tank_ChinaVehicleListeningOutpost"
    ],
    "sourceUnlockGroupIds": [
      "Shared_InfantryVehicles"
    ],
    "productionFacilityIds": [
      "china_war_factory"
    ],
    "requiredItemIds": [
      "Shared_InfantryVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: vehicle_light.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_ChinaTankBattleMaster",
    "displayName": "Battlemaster",
    "faction": "China",
    "kind": "vehicle",
    "category": "tank",
    "gameCodeLabels": [
      "ChinaTankBattleMaster"
    ],
    "sourceUnlockGroupIds": [
      "Shared_Tanks"
    ],
    "productionFacilityIds": [
      "china_war_factory"
    ],
    "requiredItemIds": [
      "Shared_Tanks"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: tank_medium.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Infa_ChinaTankBattleMaster",
    "displayName": "Battlemaster (Infantry)",
    "faction": "China",
    "general": "Infantry",
    "kind": "vehicle",
    "category": "tank",
    "gameCodeLabels": [
      "Infa_ChinaTankBattleMaster"
    ],
    "sourceUnlockGroupIds": [
      "Shared_Tanks"
    ],
    "productionFacilityIds": [
      "china_war_factory"
    ],
    "requiredItemIds": [
      "Shared_Tanks"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: tank_medium.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Nuke_ChinaTankBattleMaster",
    "displayName": "Battlemaster (Nuke)",
    "faction": "China",
    "general": "Nuke",
    "kind": "vehicle",
    "category": "tank",
    "gameCodeLabels": [
      "Nuke_ChinaTankBattleMaster"
    ],
    "sourceUnlockGroupIds": [
      "Shared_Tanks"
    ],
    "productionFacilityIds": [
      "china_war_factory"
    ],
    "requiredItemIds": [
      "Shared_Tanks"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: tank_medium.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Tank_ChinaTankBattleMaster",
    "displayName": "Battlemaster (Tank)",
    "faction": "China",
    "general": "Tank",
    "kind": "vehicle",
    "category": "tank",
    "gameCodeLabels": [
      "Tank_ChinaTankBattleMaster"
    ],
    "sourceUnlockGroupIds": [
      "Shared_Tanks"
    ],
    "productionFacilityIds": [
      "china_war_factory"
    ],
    "requiredItemIds": [
      "Shared_Tanks"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: tank_medium.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_AmericaTankCrusader",
    "displayName": "Crusader",
    "faction": "USA",
    "kind": "vehicle",
    "category": "tank",
    "gameCodeLabels": [
      "AmericaTankCrusader"
    ],
    "sourceUnlockGroupIds": [
      "Shared_Tanks"
    ],
    "productionFacilityIds": [
      "usa_war_factory"
    ],
    "requiredItemIds": [
      "Shared_Tanks"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: tank_medium.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_AirF_AmericaTankCrusader",
    "displayName": "Crusader (Air Force)",
    "faction": "USA",
    "general": "Air Force",
    "kind": "vehicle",
    "category": "tank",
    "gameCodeLabels": [
      "AirF_AmericaTankCrusader"
    ],
    "sourceUnlockGroupIds": [
      "Shared_Tanks"
    ],
    "productionFacilityIds": [
      "usa_war_factory"
    ],
    "requiredItemIds": [
      "Shared_Tanks"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: tank_medium.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Lazr_AmericaTankCrusader",
    "displayName": "Crusader (Laser)",
    "faction": "USA",
    "general": "Laser",
    "kind": "vehicle",
    "category": "tank",
    "gameCodeLabels": [
      "Lazr_AmericaTankCrusader"
    ],
    "sourceUnlockGroupIds": [
      "Shared_Tanks"
    ],
    "productionFacilityIds": [
      "usa_war_factory"
    ],
    "requiredItemIds": [
      "Shared_Tanks"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: tank_medium.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_SupW_AmericaTankCrusader",
    "displayName": "Crusader (Superweapon)",
    "faction": "USA",
    "general": "Superweapon",
    "kind": "vehicle",
    "category": "tank",
    "gameCodeLabels": [
      "SupW_AmericaTankCrusader"
    ],
    "sourceUnlockGroupIds": [
      "Shared_Tanks"
    ],
    "productionFacilityIds": [
      "usa_war_factory"
    ],
    "requiredItemIds": [
      "Shared_Tanks"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: tank_medium.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_GLATankMarauder",
    "displayName": "Marauder Tank",
    "faction": "GLA",
    "kind": "vehicle",
    "category": "tank",
    "gameCodeLabels": [
      "GLATankMarauder"
    ],
    "sourceUnlockGroupIds": [
      "Shared_Tanks"
    ],
    "productionFacilityIds": [
      "gla_arms_dealer"
    ],
    "requiredItemIds": [
      "Shared_Tanks"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: tank_heavy.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Demo_GLATankMarauder",
    "displayName": "Marauder Tank (Demolition)",
    "faction": "GLA",
    "general": "Demolition",
    "kind": "vehicle",
    "category": "tank",
    "gameCodeLabels": [
      "Demo_GLATankMarauder"
    ],
    "sourceUnlockGroupIds": [
      "Shared_Tanks"
    ],
    "productionFacilityIds": [
      "gla_arms_dealer"
    ],
    "requiredItemIds": [
      "Shared_Tanks"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: tank_heavy.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Slth_GLATankMarauder",
    "displayName": "Marauder Tank (Stealth)",
    "faction": "GLA",
    "general": "Stealth",
    "kind": "vehicle",
    "category": "tank",
    "gameCodeLabels": [
      "Slth_GLATankMarauder"
    ],
    "sourceUnlockGroupIds": [
      "Shared_Tanks"
    ],
    "productionFacilityIds": [
      "gla_arms_dealer"
    ],
    "requiredItemIds": [
      "Shared_Tanks"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: tank_heavy.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Chem_GLATankMarauder",
    "displayName": "Marauder Tank (Toxin)",
    "faction": "GLA",
    "general": "Toxin",
    "kind": "vehicle",
    "category": "tank",
    "gameCodeLabels": [
      "Chem_GLATankMarauder"
    ],
    "sourceUnlockGroupIds": [
      "Shared_Tanks"
    ],
    "productionFacilityIds": [
      "gla_arms_dealer"
    ],
    "requiredItemIds": [
      "Shared_Tanks"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: tank_heavy.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Toxin_GLATankMarauder",
    "displayName": "Marauder Tank (Toxin)",
    "faction": "GLA",
    "general": "Toxin",
    "kind": "vehicle",
    "category": "tank",
    "gameCodeLabels": [
      "Toxin_GLATankMarauder"
    ],
    "sourceUnlockGroupIds": [
      "Shared_Tanks"
    ],
    "productionFacilityIds": [
      "gla_arms_dealer"
    ],
    "requiredItemIds": [
      "Shared_Tanks"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: tank_heavy.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_ChinaTankOverlord",
    "displayName": "Overlord",
    "faction": "China",
    "kind": "vehicle",
    "category": "tank",
    "gameCodeLabels": [
      "ChinaTankOverlord"
    ],
    "sourceUnlockGroupIds": [
      "Shared_Tanks"
    ],
    "productionFacilityIds": [
      "china_war_factory"
    ],
    "requiredItemIds": [
      "Shared_Tanks"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: tank_heavy.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Infa_ChinaTankOverlord",
    "displayName": "Overlord (Infantry)",
    "faction": "China",
    "general": "Infantry",
    "kind": "vehicle",
    "category": "tank",
    "gameCodeLabels": [
      "Infa_ChinaTankOverlord"
    ],
    "sourceUnlockGroupIds": [
      "Shared_Tanks"
    ],
    "productionFacilityIds": [
      "china_war_factory"
    ],
    "requiredItemIds": [
      "Shared_Tanks"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: tank_heavy.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Nuke_ChinaTankOverlord",
    "displayName": "Overlord (Nuke)",
    "faction": "China",
    "general": "Nuke",
    "kind": "vehicle",
    "category": "tank",
    "gameCodeLabels": [
      "Nuke_ChinaTankOverlord"
    ],
    "sourceUnlockGroupIds": [
      "Shared_Tanks"
    ],
    "productionFacilityIds": [
      "china_war_factory"
    ],
    "requiredItemIds": [
      "Shared_Tanks"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: tank_heavy.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Tank_ChinaTankOverlord",
    "displayName": "Overlord (Tank)",
    "faction": "China",
    "general": "Tank",
    "kind": "vehicle",
    "category": "tank",
    "gameCodeLabels": [
      "Tank_ChinaTankOverlord"
    ],
    "sourceUnlockGroupIds": [
      "Shared_Tanks"
    ],
    "productionFacilityIds": [
      "china_war_factory"
    ],
    "requiredItemIds": [
      "Shared_Tanks"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: tank_heavy.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_AmericaTankPaladin",
    "displayName": "Paladin",
    "faction": "USA",
    "kind": "vehicle",
    "category": "tank",
    "gameCodeLabels": [
      "AmericaTankPaladin"
    ],
    "sourceUnlockGroupIds": [
      "Shared_Tanks"
    ],
    "productionFacilityIds": [
      "usa_war_factory"
    ],
    "requiredItemIds": [
      "Shared_Tanks"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: tank_heavy.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_AirF_AmericaTankPaladin",
    "displayName": "Paladin (Air Force)",
    "faction": "USA",
    "general": "Air Force",
    "kind": "vehicle",
    "category": "tank",
    "gameCodeLabels": [
      "AirF_AmericaTankPaladin"
    ],
    "sourceUnlockGroupIds": [
      "Shared_Tanks"
    ],
    "productionFacilityIds": [
      "usa_war_factory"
    ],
    "requiredItemIds": [
      "Shared_Tanks"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: tank_heavy.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Lazr_AmericaTankPaladin",
    "displayName": "Paladin (Laser)",
    "faction": "USA",
    "general": "Laser",
    "kind": "vehicle",
    "category": "tank",
    "gameCodeLabels": [
      "Lazr_AmericaTankPaladin"
    ],
    "sourceUnlockGroupIds": [
      "Shared_Tanks"
    ],
    "productionFacilityIds": [
      "usa_war_factory"
    ],
    "requiredItemIds": [
      "Shared_Tanks"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: tank_heavy.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_SupW_AmericaTankPaladin",
    "displayName": "Paladin (Superweapon)",
    "faction": "USA",
    "general": "Superweapon",
    "kind": "vehicle",
    "category": "tank",
    "gameCodeLabels": [
      "SupW_AmericaTankPaladin"
    ],
    "sourceUnlockGroupIds": [
      "Shared_Tanks"
    ],
    "productionFacilityIds": [
      "usa_war_factory"
    ],
    "requiredItemIds": [
      "Shared_Tanks"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: tank_heavy.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_GLALightTank",
    "displayName": "Scorpion",
    "faction": "GLA",
    "kind": "vehicle",
    "category": "tank",
    "gameCodeLabels": [
      "GLALightTank"
    ],
    "sourceUnlockGroupIds": [
      "Shared_Tanks"
    ],
    "productionFacilityIds": [
      "gla_arms_dealer"
    ],
    "requiredItemIds": [
      "Shared_Tanks"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: tank_medium.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_GLATankScorpion",
    "displayName": "Scorpion",
    "faction": "GLA",
    "kind": "vehicle",
    "category": "tank",
    "gameCodeLabels": [
      "GLATankScorpion"
    ],
    "sourceUnlockGroupIds": [
      "Shared_Tanks"
    ],
    "productionFacilityIds": [
      "gla_arms_dealer"
    ],
    "requiredItemIds": [
      "Shared_Tanks"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: tank_medium.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Demo_GLALightTank",
    "displayName": "Scorpion (Demolition)",
    "faction": "GLA",
    "general": "Demolition",
    "kind": "vehicle",
    "category": "tank",
    "gameCodeLabels": [
      "Demo_GLALightTank"
    ],
    "sourceUnlockGroupIds": [
      "Shared_Tanks"
    ],
    "productionFacilityIds": [
      "gla_arms_dealer"
    ],
    "requiredItemIds": [
      "Shared_Tanks"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: tank_medium.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Demo_GLATankScorpion",
    "displayName": "Scorpion (Demolition)",
    "faction": "GLA",
    "general": "Demolition",
    "kind": "vehicle",
    "category": "tank",
    "gameCodeLabels": [
      "Demo_GLATankScorpion"
    ],
    "sourceUnlockGroupIds": [
      "Shared_Tanks"
    ],
    "productionFacilityIds": [
      "gla_arms_dealer"
    ],
    "requiredItemIds": [
      "Shared_Tanks"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: tank_medium.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Slth_GLALightTank",
    "displayName": "Scorpion (Stealth)",
    "faction": "GLA",
    "general": "Stealth",
    "kind": "vehicle",
    "category": "tank",
    "gameCodeLabels": [
      "Slth_GLALightTank"
    ],
    "sourceUnlockGroupIds": [
      "Shared_Tanks"
    ],
    "productionFacilityIds": [
      "gla_arms_dealer"
    ],
    "requiredItemIds": [
      "Shared_Tanks"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: tank_medium.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Slth_GLATankScorpion",
    "displayName": "Scorpion (Stealth)",
    "faction": "GLA",
    "general": "Stealth",
    "kind": "vehicle",
    "category": "tank",
    "gameCodeLabels": [
      "Slth_GLATankScorpion"
    ],
    "sourceUnlockGroupIds": [
      "Shared_Tanks"
    ],
    "productionFacilityIds": [
      "gla_arms_dealer"
    ],
    "requiredItemIds": [
      "Shared_Tanks"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: tank_medium.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Chem_GLALightTank",
    "displayName": "Scorpion (Toxin)",
    "faction": "GLA",
    "general": "Toxin",
    "kind": "vehicle",
    "category": "tank",
    "gameCodeLabels": [
      "Chem_GLALightTank"
    ],
    "sourceUnlockGroupIds": [
      "Shared_Tanks"
    ],
    "productionFacilityIds": [
      "gla_arms_dealer"
    ],
    "requiredItemIds": [
      "Shared_Tanks"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: tank_medium.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Chem_GLATankScorpion",
    "displayName": "Scorpion (Toxin)",
    "faction": "GLA",
    "general": "Toxin",
    "kind": "vehicle",
    "category": "tank",
    "gameCodeLabels": [
      "Chem_GLATankScorpion"
    ],
    "sourceUnlockGroupIds": [
      "Shared_Tanks"
    ],
    "productionFacilityIds": [
      "gla_arms_dealer"
    ],
    "requiredItemIds": [
      "Shared_Tanks"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: tank_medium.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Toxin_GLALightTank",
    "displayName": "Scorpion (Toxin)",
    "faction": "GLA",
    "general": "Toxin",
    "kind": "vehicle",
    "category": "tank",
    "gameCodeLabels": [
      "Toxin_GLALightTank"
    ],
    "sourceUnlockGroupIds": [
      "Shared_Tanks"
    ],
    "productionFacilityIds": [
      "gla_arms_dealer"
    ],
    "requiredItemIds": [
      "Shared_Tanks"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: tank_medium.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Toxin_GLATankScorpion",
    "displayName": "Scorpion (Toxin)",
    "faction": "GLA",
    "general": "Toxin",
    "kind": "vehicle",
    "category": "tank",
    "gameCodeLabels": [
      "Toxin_GLATankScorpion"
    ],
    "sourceUnlockGroupIds": [
      "Shared_Tanks"
    ],
    "productionFacilityIds": [
      "gla_arms_dealer"
    ],
    "requiredItemIds": [
      "Shared_Tanks"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: tank_medium.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_ChinaTankOverlordBattleBunker",
    "displayName": "Tank Overlord Battle Bunker",
    "faction": "China",
    "kind": "vehicle",
    "category": "tank",
    "gameCodeLabels": [
      "ChinaTankOverlordBattleBunker"
    ],
    "sourceUnlockGroupIds": [
      "Shared_Tanks"
    ],
    "productionFacilityIds": [
      "china_war_factory"
    ],
    "requiredItemIds": [
      "Shared_Tanks"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: tank_heavy.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Infa_ChinaTankOverlordBattleBunker",
    "displayName": "Tank Overlord Battle Bunker (Infantry)",
    "faction": "China",
    "general": "Infantry",
    "kind": "vehicle",
    "category": "tank",
    "gameCodeLabels": [
      "Infa_ChinaTankOverlordBattleBunker"
    ],
    "sourceUnlockGroupIds": [
      "Shared_Tanks"
    ],
    "productionFacilityIds": [
      "china_war_factory"
    ],
    "requiredItemIds": [
      "Shared_Tanks"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: tank_heavy.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Nuke_ChinaTankOverlordBattleBunker",
    "displayName": "Tank Overlord Battle Bunker (Nuke)",
    "faction": "China",
    "general": "Nuke",
    "kind": "vehicle",
    "category": "tank",
    "gameCodeLabels": [
      "Nuke_ChinaTankOverlordBattleBunker"
    ],
    "sourceUnlockGroupIds": [
      "Shared_Tanks"
    ],
    "productionFacilityIds": [
      "china_war_factory"
    ],
    "requiredItemIds": [
      "Shared_Tanks"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: tank_heavy.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Tank_ChinaTankOverlordBattleBunker",
    "displayName": "Tank Overlord Battle Bunker (Tank)",
    "faction": "China",
    "general": "Tank",
    "kind": "vehicle",
    "category": "tank",
    "gameCodeLabels": [
      "Tank_ChinaTankOverlordBattleBunker"
    ],
    "sourceUnlockGroupIds": [
      "Shared_Tanks"
    ],
    "productionFacilityIds": [
      "china_war_factory"
    ],
    "requiredItemIds": [
      "Shared_Tanks"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: tank_heavy.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_ChinaTankOverlordGattlingCannon",
    "displayName": "Tank Overlord Gattling Cannon",
    "faction": "China",
    "kind": "vehicle",
    "category": "tank",
    "gameCodeLabels": [
      "ChinaTankOverlordGattlingCannon"
    ],
    "sourceUnlockGroupIds": [
      "Shared_Tanks"
    ],
    "productionFacilityIds": [
      "china_war_factory"
    ],
    "requiredItemIds": [
      "Shared_Tanks"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: tank_heavy.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Infa_ChinaTankOverlordGattlingCannon",
    "displayName": "Tank Overlord Gattling Cannon (Infantry)",
    "faction": "China",
    "general": "Infantry",
    "kind": "vehicle",
    "category": "tank",
    "gameCodeLabels": [
      "Infa_ChinaTankOverlordGattlingCannon"
    ],
    "sourceUnlockGroupIds": [
      "Shared_Tanks"
    ],
    "productionFacilityIds": [
      "china_war_factory"
    ],
    "requiredItemIds": [
      "Shared_Tanks"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: tank_heavy.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Nuke_ChinaTankOverlordGattlingCannon",
    "displayName": "Tank Overlord Gattling Cannon (Nuke)",
    "faction": "China",
    "general": "Nuke",
    "kind": "vehicle",
    "category": "tank",
    "gameCodeLabels": [
      "Nuke_ChinaTankOverlordGattlingCannon"
    ],
    "sourceUnlockGroupIds": [
      "Shared_Tanks"
    ],
    "productionFacilityIds": [
      "china_war_factory"
    ],
    "requiredItemIds": [
      "Shared_Tanks"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: tank_heavy.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Tank_ChinaTankOverlordGattlingCannon",
    "displayName": "Tank Overlord Gattling Cannon (Tank)",
    "faction": "China",
    "general": "Tank",
    "kind": "vehicle",
    "category": "tank",
    "gameCodeLabels": [
      "Tank_ChinaTankOverlordGattlingCannon"
    ],
    "sourceUnlockGroupIds": [
      "Shared_Tanks"
    ],
    "productionFacilityIds": [
      "china_war_factory"
    ],
    "requiredItemIds": [
      "Shared_Tanks"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: tank_heavy.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_ChinaTankOverlordPropagandaTower",
    "displayName": "Tank Overlord Propaganda Tower",
    "faction": "China",
    "kind": "vehicle",
    "category": "tank",
    "gameCodeLabels": [
      "ChinaTankOverlordPropagandaTower"
    ],
    "sourceUnlockGroupIds": [
      "Shared_Tanks"
    ],
    "productionFacilityIds": [
      "china_war_factory"
    ],
    "requiredItemIds": [
      "Shared_Tanks"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: tank_heavy.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Infa_ChinaTankOverlordPropagandaTower",
    "displayName": "Tank Overlord Propaganda Tower (Infantry)",
    "faction": "China",
    "general": "Infantry",
    "kind": "vehicle",
    "category": "tank",
    "gameCodeLabels": [
      "Infa_ChinaTankOverlordPropagandaTower"
    ],
    "sourceUnlockGroupIds": [
      "Shared_Tanks"
    ],
    "productionFacilityIds": [
      "china_war_factory"
    ],
    "requiredItemIds": [
      "Shared_Tanks"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: tank_heavy.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Nuke_ChinaTankOverlordPropagandaTower",
    "displayName": "Tank Overlord Propaganda Tower (Nuke)",
    "faction": "China",
    "general": "Nuke",
    "kind": "vehicle",
    "category": "tank",
    "gameCodeLabels": [
      "Nuke_ChinaTankOverlordPropagandaTower"
    ],
    "sourceUnlockGroupIds": [
      "Shared_Tanks"
    ],
    "productionFacilityIds": [
      "china_war_factory"
    ],
    "requiredItemIds": [
      "Shared_Tanks"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: tank_heavy.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Tank_ChinaTankOverlordPropagandaTower",
    "displayName": "Tank Overlord Propaganda Tower (Tank)",
    "faction": "China",
    "general": "Tank",
    "kind": "vehicle",
    "category": "tank",
    "gameCodeLabels": [
      "Tank_ChinaTankOverlordPropagandaTower"
    ],
    "sourceUnlockGroupIds": [
      "Shared_Tanks"
    ],
    "productionFacilityIds": [
      "china_war_factory"
    ],
    "requiredItemIds": [
      "Shared_Tanks"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: tank_heavy.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_ChinaTankGattling",
    "displayName": "Gattling Tank",
    "faction": "China",
    "kind": "vehicle",
    "category": "anti_air_vehicle",
    "gameCodeLabels": [
      "ChinaTankGattling"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MachineGunVehicles"
    ],
    "productionFacilityIds": [
      "china_war_factory"
    ],
    "requiredItemIds": [
      "Shared_MachineGunVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: vehicle_anti_air.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Infa_ChinaTankGattling",
    "displayName": "Gattling Tank (Infantry)",
    "faction": "China",
    "general": "Infantry",
    "kind": "vehicle",
    "category": "anti_air_vehicle",
    "gameCodeLabels": [
      "Infa_ChinaTankGattling"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MachineGunVehicles"
    ],
    "productionFacilityIds": [
      "china_war_factory"
    ],
    "requiredItemIds": [
      "Shared_MachineGunVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: vehicle_anti_air.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Nuke_ChinaTankGattling",
    "displayName": "Gattling Tank (Nuke)",
    "faction": "China",
    "general": "Nuke",
    "kind": "vehicle",
    "category": "anti_air_vehicle",
    "gameCodeLabels": [
      "Nuke_ChinaTankGattling"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MachineGunVehicles"
    ],
    "productionFacilityIds": [
      "china_war_factory"
    ],
    "requiredItemIds": [
      "Shared_MachineGunVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: vehicle_anti_air.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Tank_ChinaTankGattling",
    "displayName": "Gattling Tank (Tank)",
    "faction": "China",
    "general": "Tank",
    "kind": "vehicle",
    "category": "anti_air_vehicle",
    "gameCodeLabels": [
      "Tank_ChinaTankGattling"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MachineGunVehicles"
    ],
    "productionFacilityIds": [
      "china_war_factory"
    ],
    "requiredItemIds": [
      "Shared_MachineGunVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: vehicle_anti_air.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_GLAVehicleQuadCannon",
    "displayName": "Quad Cannon",
    "faction": "GLA",
    "kind": "vehicle",
    "category": "anti_air_vehicle",
    "gameCodeLabels": [
      "GLAVehicleQuadCannon"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MachineGunVehicles"
    ],
    "productionFacilityIds": [
      "gla_arms_dealer"
    ],
    "requiredItemIds": [
      "Shared_MachineGunVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: vehicle_anti_air.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Demo_GLAVehicleQuadCannon",
    "displayName": "Quad Cannon (Demolition)",
    "faction": "GLA",
    "general": "Demolition",
    "kind": "vehicle",
    "category": "anti_air_vehicle",
    "gameCodeLabels": [
      "Demo_GLAVehicleQuadCannon"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MachineGunVehicles"
    ],
    "productionFacilityIds": [
      "gla_arms_dealer"
    ],
    "requiredItemIds": [
      "Shared_MachineGunVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: vehicle_anti_air.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Slth_GLAVehicleQuadCannon",
    "displayName": "Quad Cannon (Stealth)",
    "faction": "GLA",
    "general": "Stealth",
    "kind": "vehicle",
    "category": "anti_air_vehicle",
    "gameCodeLabels": [
      "Slth_GLAVehicleQuadCannon"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MachineGunVehicles"
    ],
    "productionFacilityIds": [
      "gla_arms_dealer"
    ],
    "requiredItemIds": [
      "Shared_MachineGunVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: vehicle_anti_air.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Chem_GLAVehicleQuadCannon",
    "displayName": "Quad Cannon (Toxin)",
    "faction": "GLA",
    "general": "Toxin",
    "kind": "vehicle",
    "category": "anti_air_vehicle",
    "gameCodeLabels": [
      "Chem_GLAVehicleQuadCannon"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MachineGunVehicles"
    ],
    "productionFacilityIds": [
      "gla_arms_dealer"
    ],
    "requiredItemIds": [
      "Shared_MachineGunVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: vehicle_anti_air.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Toxin_GLAVehicleQuadCannon",
    "displayName": "Quad Cannon (Toxin)",
    "faction": "GLA",
    "general": "Toxin",
    "kind": "vehicle",
    "category": "anti_air_vehicle",
    "gameCodeLabels": [
      "Toxin_GLAVehicleQuadCannon"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MachineGunVehicles"
    ],
    "productionFacilityIds": [
      "gla_arms_dealer"
    ],
    "requiredItemIds": [
      "Shared_MachineGunVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: vehicle_anti_air.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_ChinaVehicleInfernoCannon",
    "displayName": "Inferno Cannon",
    "faction": "China",
    "kind": "vehicle",
    "category": "artillery",
    "gameCodeLabels": [
      "ChinaVehicleInfernoCannon"
    ],
    "sourceUnlockGroupIds": [
      "Shared_Artillery"
    ],
    "productionFacilityIds": [
      "china_war_factory"
    ],
    "requiredItemIds": [
      "Shared_Artillery"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: artillery.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Infa_ChinaVehicleInfernoCannon",
    "displayName": "Inferno Cannon (Infantry)",
    "faction": "China",
    "general": "Infantry",
    "kind": "vehicle",
    "category": "artillery",
    "gameCodeLabels": [
      "Infa_ChinaVehicleInfernoCannon"
    ],
    "sourceUnlockGroupIds": [
      "Shared_Artillery"
    ],
    "productionFacilityIds": [
      "china_war_factory"
    ],
    "requiredItemIds": [
      "Shared_Artillery"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: artillery.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Nuke_ChinaVehicleInfernoCannon",
    "displayName": "Inferno Cannon (Nuke)",
    "faction": "China",
    "general": "Nuke",
    "kind": "vehicle",
    "category": "artillery",
    "gameCodeLabels": [
      "Nuke_ChinaVehicleInfernoCannon"
    ],
    "sourceUnlockGroupIds": [
      "Shared_Artillery"
    ],
    "productionFacilityIds": [
      "china_war_factory"
    ],
    "requiredItemIds": [
      "Shared_Artillery"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: artillery.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Tank_ChinaVehicleInfernoCannon",
    "displayName": "Inferno Cannon (Tank)",
    "faction": "China",
    "general": "Tank",
    "kind": "vehicle",
    "category": "artillery",
    "gameCodeLabels": [
      "Tank_ChinaVehicleInfernoCannon"
    ],
    "sourceUnlockGroupIds": [
      "Shared_Artillery"
    ],
    "productionFacilityIds": [
      "china_war_factory"
    ],
    "requiredItemIds": [
      "Shared_Artillery"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: artillery.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_ChinaVehicleNukeLauncher",
    "displayName": "Nuke Cannon",
    "faction": "China",
    "kind": "vehicle",
    "category": "artillery",
    "gameCodeLabels": [
      "ChinaVehicleNukeLauncher"
    ],
    "sourceUnlockGroupIds": [
      "Shared_Artillery"
    ],
    "productionFacilityIds": [
      "china_war_factory"
    ],
    "requiredItemIds": [
      "Shared_Artillery"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: artillery.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Infa_ChinaVehicleNukeLauncher",
    "displayName": "Nuke Cannon (Infantry)",
    "faction": "China",
    "general": "Infantry",
    "kind": "vehicle",
    "category": "artillery",
    "gameCodeLabels": [
      "Infa_ChinaVehicleNukeLauncher"
    ],
    "sourceUnlockGroupIds": [
      "Shared_Artillery"
    ],
    "productionFacilityIds": [
      "china_war_factory"
    ],
    "requiredItemIds": [
      "Shared_Artillery"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: artillery.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Nuke_ChinaVehicleNukeLauncher",
    "displayName": "Nuke Cannon (Nuke)",
    "faction": "China",
    "general": "Nuke",
    "kind": "vehicle",
    "category": "artillery",
    "gameCodeLabels": [
      "Nuke_ChinaVehicleNukeLauncher"
    ],
    "sourceUnlockGroupIds": [
      "Shared_Artillery"
    ],
    "productionFacilityIds": [
      "china_war_factory"
    ],
    "requiredItemIds": [
      "Shared_Artillery"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: artillery.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Tank_ChinaVehicleNukeLauncher",
    "displayName": "Nuke Cannon (Tank)",
    "faction": "China",
    "general": "Tank",
    "kind": "vehicle",
    "category": "artillery",
    "gameCodeLabels": [
      "Tank_ChinaVehicleNukeLauncher"
    ],
    "sourceUnlockGroupIds": [
      "Shared_Artillery"
    ],
    "productionFacilityIds": [
      "china_war_factory"
    ],
    "requiredItemIds": [
      "Shared_Artillery"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: artillery.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_GLAVehicleRocketBuggy",
    "displayName": "Rocket Buggy",
    "faction": "GLA",
    "kind": "vehicle",
    "category": "artillery",
    "gameCodeLabels": [
      "GLAVehicleRocketBuggy"
    ],
    "sourceUnlockGroupIds": [
      "Shared_Artillery"
    ],
    "productionFacilityIds": [
      "gla_arms_dealer"
    ],
    "requiredItemIds": [
      "Shared_Artillery"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: artillery.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Demo_GLAVehicleRocketBuggy",
    "displayName": "Rocket Buggy (Demolition)",
    "faction": "GLA",
    "general": "Demolition",
    "kind": "vehicle",
    "category": "artillery",
    "gameCodeLabels": [
      "Demo_GLAVehicleRocketBuggy"
    ],
    "sourceUnlockGroupIds": [
      "Shared_Artillery"
    ],
    "productionFacilityIds": [
      "gla_arms_dealer"
    ],
    "requiredItemIds": [
      "Shared_Artillery"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: artillery.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Slth_GLAVehicleRocketBuggy",
    "displayName": "Rocket Buggy (Stealth)",
    "faction": "GLA",
    "general": "Stealth",
    "kind": "vehicle",
    "category": "artillery",
    "gameCodeLabels": [
      "Slth_GLAVehicleRocketBuggy"
    ],
    "sourceUnlockGroupIds": [
      "Shared_Artillery"
    ],
    "productionFacilityIds": [
      "gla_arms_dealer"
    ],
    "requiredItemIds": [
      "Shared_Artillery"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: artillery.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Chem_GLAVehicleRocketBuggy",
    "displayName": "Rocket Buggy (Toxin)",
    "faction": "GLA",
    "general": "Toxin",
    "kind": "vehicle",
    "category": "artillery",
    "gameCodeLabels": [
      "Chem_GLAVehicleRocketBuggy"
    ],
    "sourceUnlockGroupIds": [
      "Shared_Artillery"
    ],
    "productionFacilityIds": [
      "gla_arms_dealer"
    ],
    "requiredItemIds": [
      "Shared_Artillery"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: artillery.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Toxin_GLAVehicleRocketBuggy",
    "displayName": "Rocket Buggy (Toxin)",
    "faction": "GLA",
    "general": "Toxin",
    "kind": "vehicle",
    "category": "artillery",
    "gameCodeLabels": [
      "Toxin_GLAVehicleRocketBuggy"
    ],
    "sourceUnlockGroupIds": [
      "Shared_Artillery"
    ],
    "productionFacilityIds": [
      "gla_arms_dealer"
    ],
    "requiredItemIds": [
      "Shared_Artillery"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: artillery.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_GLAVehicleScudLauncher",
    "displayName": "SCUD Launcher",
    "faction": "GLA",
    "kind": "vehicle",
    "category": "artillery",
    "gameCodeLabels": [
      "GLAVehicleScudLauncher"
    ],
    "sourceUnlockGroupIds": [
      "Shared_Artillery"
    ],
    "productionFacilityIds": [
      "gla_arms_dealer"
    ],
    "requiredItemIds": [
      "Shared_Artillery"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: artillery.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Demo_GLAVehicleScudLauncher",
    "displayName": "SCUD Launcher (Demolition)",
    "faction": "GLA",
    "general": "Demolition",
    "kind": "vehicle",
    "category": "artillery",
    "gameCodeLabels": [
      "Demo_GLAVehicleScudLauncher"
    ],
    "sourceUnlockGroupIds": [
      "Shared_Artillery"
    ],
    "productionFacilityIds": [
      "gla_arms_dealer"
    ],
    "requiredItemIds": [
      "Shared_Artillery"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: artillery.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Slth_GLAVehicleScudLauncher",
    "displayName": "SCUD Launcher (Stealth)",
    "faction": "GLA",
    "general": "Stealth",
    "kind": "vehicle",
    "category": "artillery",
    "gameCodeLabels": [
      "Slth_GLAVehicleScudLauncher"
    ],
    "sourceUnlockGroupIds": [
      "Shared_Artillery"
    ],
    "productionFacilityIds": [
      "gla_arms_dealer"
    ],
    "requiredItemIds": [
      "Shared_Artillery"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: artillery.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Chem_GLAVehicleScudLauncher",
    "displayName": "SCUD Launcher (Toxin)",
    "faction": "GLA",
    "general": "Toxin",
    "kind": "vehicle",
    "category": "artillery",
    "gameCodeLabels": [
      "Chem_GLAVehicleScudLauncher"
    ],
    "sourceUnlockGroupIds": [
      "Shared_Artillery"
    ],
    "productionFacilityIds": [
      "gla_arms_dealer"
    ],
    "requiredItemIds": [
      "Shared_Artillery"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: artillery.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Toxin_GLAVehicleScudLauncher",
    "displayName": "SCUD Launcher (Toxin)",
    "faction": "GLA",
    "general": "Toxin",
    "kind": "vehicle",
    "category": "artillery",
    "gameCodeLabels": [
      "Toxin_GLAVehicleScudLauncher"
    ],
    "sourceUnlockGroupIds": [
      "Shared_Artillery"
    ],
    "productionFacilityIds": [
      "gla_arms_dealer"
    ],
    "requiredItemIds": [
      "Shared_Artillery"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: artillery.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_AmericaVehicleTomahawk",
    "displayName": "Tomahawk",
    "faction": "USA",
    "kind": "vehicle",
    "category": "artillery",
    "gameCodeLabels": [
      "AmericaVehicleTomahawk"
    ],
    "sourceUnlockGroupIds": [
      "Shared_Artillery"
    ],
    "productionFacilityIds": [
      "usa_war_factory"
    ],
    "requiredItemIds": [
      "Shared_Artillery"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: artillery.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_AirF_AmericaVehicleTomahawk",
    "displayName": "Tomahawk (Air Force)",
    "faction": "USA",
    "general": "Air Force",
    "kind": "vehicle",
    "category": "artillery",
    "gameCodeLabels": [
      "AirF_AmericaVehicleTomahawk"
    ],
    "sourceUnlockGroupIds": [
      "Shared_Artillery"
    ],
    "productionFacilityIds": [
      "usa_war_factory"
    ],
    "requiredItemIds": [
      "Shared_Artillery"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: artillery.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Lazr_AmericaVehicleTomahawk",
    "displayName": "Tomahawk (Laser)",
    "faction": "USA",
    "general": "Laser",
    "kind": "vehicle",
    "category": "artillery",
    "gameCodeLabels": [
      "Lazr_AmericaVehicleTomahawk"
    ],
    "sourceUnlockGroupIds": [
      "Shared_Artillery"
    ],
    "productionFacilityIds": [
      "usa_war_factory"
    ],
    "requiredItemIds": [
      "Shared_Artillery"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: artillery.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_SupW_AmericaVehicleTomahawk",
    "displayName": "Tomahawk (Superweapon)",
    "faction": "USA",
    "general": "Superweapon",
    "kind": "vehicle",
    "category": "artillery",
    "gameCodeLabels": [
      "SupW_AmericaVehicleTomahawk"
    ],
    "sourceUnlockGroupIds": [
      "Shared_Artillery"
    ],
    "productionFacilityIds": [
      "usa_war_factory"
    ],
    "requiredItemIds": [
      "Shared_Artillery"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: artillery.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_AmericaJetAurora",
    "displayName": "Aurora Bomber",
    "faction": "USA",
    "kind": "aircraft",
    "category": "aircraft",
    "gameCodeLabels": [
      "AmericaJetAurora"
    ],
    "sourceUnlockGroupIds": [
      "Shared_PlaneTypeAircraft"
    ],
    "productionFacilityIds": [
      "usa_airfield"
    ],
    "requiredItemIds": [
      "Shared_PlaneTypeAircraft"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: air_plane.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_AirF_AmericaJetAurora",
    "displayName": "Aurora Bomber (Air Force)",
    "faction": "USA",
    "general": "Air Force",
    "kind": "aircraft",
    "category": "aircraft",
    "gameCodeLabels": [
      "AirF_AmericaJetAurora"
    ],
    "sourceUnlockGroupIds": [
      "Shared_PlaneTypeAircraft"
    ],
    "productionFacilityIds": [
      "usa_airfield"
    ],
    "requiredItemIds": [
      "Shared_PlaneTypeAircraft"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: air_plane.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Lazr_AmericaJetAurora",
    "displayName": "Aurora Bomber (Laser)",
    "faction": "USA",
    "general": "Laser",
    "kind": "aircraft",
    "category": "aircraft",
    "gameCodeLabels": [
      "Lazr_AmericaJetAurora"
    ],
    "sourceUnlockGroupIds": [
      "Shared_PlaneTypeAircraft"
    ],
    "productionFacilityIds": [
      "usa_airfield"
    ],
    "requiredItemIds": [
      "Shared_PlaneTypeAircraft"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: air_plane.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_SupW_AmericaJetAurora",
    "displayName": "Aurora Bomber (Superweapon)",
    "faction": "USA",
    "general": "Superweapon",
    "kind": "aircraft",
    "category": "aircraft",
    "gameCodeLabels": [
      "SupW_AmericaJetAurora"
    ],
    "sourceUnlockGroupIds": [
      "Shared_PlaneTypeAircraft"
    ],
    "productionFacilityIds": [
      "usa_airfield"
    ],
    "requiredItemIds": [
      "Shared_PlaneTypeAircraft"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: air_plane.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_AmericaVehicleComanche",
    "displayName": "Comanche",
    "faction": "USA",
    "kind": "aircraft",
    "category": "aircraft",
    "gameCodeLabels": [
      "AmericaVehicleComanche"
    ],
    "sourceUnlockGroupIds": [
      "Shared_ComanchesHelixes"
    ],
    "productionFacilityIds": [
      "usa_airfield"
    ],
    "requiredItemIds": [
      "Shared_ComanchesHelixes"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: air_helicopter.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_AirF_AmericaVehicleComanche",
    "displayName": "Comanche (Air Force)",
    "faction": "USA",
    "general": "Air Force",
    "kind": "aircraft",
    "category": "aircraft",
    "gameCodeLabels": [
      "AirF_AmericaVehicleComanche"
    ],
    "sourceUnlockGroupIds": [
      "Shared_ComanchesHelixes"
    ],
    "productionFacilityIds": [
      "usa_airfield"
    ],
    "requiredItemIds": [
      "Shared_ComanchesHelixes"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: air_helicopter.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Lazr_AmericaVehicleComanche",
    "displayName": "Comanche (Laser)",
    "faction": "USA",
    "general": "Laser",
    "kind": "aircraft",
    "category": "aircraft",
    "gameCodeLabels": [
      "Lazr_AmericaVehicleComanche"
    ],
    "sourceUnlockGroupIds": [
      "Shared_ComanchesHelixes"
    ],
    "productionFacilityIds": [
      "usa_airfield"
    ],
    "requiredItemIds": [
      "Shared_ComanchesHelixes"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: air_helicopter.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_SupW_AmericaVehicleComanche",
    "displayName": "Comanche (Superweapon)",
    "faction": "USA",
    "general": "Superweapon",
    "kind": "aircraft",
    "category": "aircraft",
    "gameCodeLabels": [
      "SupW_AmericaVehicleComanche"
    ],
    "sourceUnlockGroupIds": [
      "Shared_ComanchesHelixes"
    ],
    "productionFacilityIds": [
      "usa_airfield"
    ],
    "requiredItemIds": [
      "Shared_ComanchesHelixes"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: air_helicopter.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_ChinaHelixBattleBunker",
    "displayName": "Helix Battle Bunker",
    "faction": "China",
    "kind": "aircraft",
    "category": "aircraft",
    "gameCodeLabels": [
      "ChinaHelixBattleBunker"
    ],
    "sourceUnlockGroupIds": [
      "Shared_ComanchesHelixes"
    ],
    "productionFacilityIds": [
      "china_airfield"
    ],
    "requiredItemIds": [
      "Shared_ComanchesHelixes"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: air_helicopter.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Infa_ChinaHelixBattleBunker",
    "displayName": "Helix Battle Bunker (Infantry)",
    "faction": "China",
    "general": "Infantry",
    "kind": "aircraft",
    "category": "aircraft",
    "gameCodeLabels": [
      "Infa_ChinaHelixBattleBunker"
    ],
    "sourceUnlockGroupIds": [
      "Shared_ComanchesHelixes"
    ],
    "productionFacilityIds": [
      "china_airfield"
    ],
    "requiredItemIds": [
      "Shared_ComanchesHelixes"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: air_helicopter.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Nuke_ChinaHelixBattleBunker",
    "displayName": "Helix Battle Bunker (Nuke)",
    "faction": "China",
    "general": "Nuke",
    "kind": "aircraft",
    "category": "aircraft",
    "gameCodeLabels": [
      "Nuke_ChinaHelixBattleBunker"
    ],
    "sourceUnlockGroupIds": [
      "Shared_ComanchesHelixes"
    ],
    "productionFacilityIds": [
      "china_airfield"
    ],
    "requiredItemIds": [
      "Shared_ComanchesHelixes"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: air_helicopter.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Tank_ChinaHelixBattleBunker",
    "displayName": "Helix Battle Bunker (Tank)",
    "faction": "China",
    "general": "Tank",
    "kind": "aircraft",
    "category": "aircraft",
    "gameCodeLabels": [
      "Tank_ChinaHelixBattleBunker"
    ],
    "sourceUnlockGroupIds": [
      "Shared_ComanchesHelixes"
    ],
    "productionFacilityIds": [
      "china_airfield"
    ],
    "requiredItemIds": [
      "Shared_ComanchesHelixes"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: air_helicopter.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_ChinaHelixGattlingCannon",
    "displayName": "Helix Gattling Cannon",
    "faction": "China",
    "kind": "aircraft",
    "category": "aircraft",
    "gameCodeLabels": [
      "ChinaHelixGattlingCannon"
    ],
    "sourceUnlockGroupIds": [
      "Shared_ComanchesHelixes"
    ],
    "productionFacilityIds": [
      "china_airfield"
    ],
    "requiredItemIds": [
      "Shared_ComanchesHelixes"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: air_helicopter.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Infa_ChinaHelixGattlingCannon",
    "displayName": "Helix Gattling Cannon (Infantry)",
    "faction": "China",
    "general": "Infantry",
    "kind": "aircraft",
    "category": "aircraft",
    "gameCodeLabels": [
      "Infa_ChinaHelixGattlingCannon"
    ],
    "sourceUnlockGroupIds": [
      "Shared_ComanchesHelixes"
    ],
    "productionFacilityIds": [
      "china_airfield"
    ],
    "requiredItemIds": [
      "Shared_ComanchesHelixes"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: air_helicopter.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Nuke_ChinaHelixGattlingCannon",
    "displayName": "Helix Gattling Cannon (Nuke)",
    "faction": "China",
    "general": "Nuke",
    "kind": "aircraft",
    "category": "aircraft",
    "gameCodeLabels": [
      "Nuke_ChinaHelixGattlingCannon"
    ],
    "sourceUnlockGroupIds": [
      "Shared_ComanchesHelixes"
    ],
    "productionFacilityIds": [
      "china_airfield"
    ],
    "requiredItemIds": [
      "Shared_ComanchesHelixes"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: air_helicopter.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Tank_ChinaHelixGattlingCannon",
    "displayName": "Helix Gattling Cannon (Tank)",
    "faction": "China",
    "general": "Tank",
    "kind": "aircraft",
    "category": "aircraft",
    "gameCodeLabels": [
      "Tank_ChinaHelixGattlingCannon"
    ],
    "sourceUnlockGroupIds": [
      "Shared_ComanchesHelixes"
    ],
    "productionFacilityIds": [
      "china_airfield"
    ],
    "requiredItemIds": [
      "Shared_ComanchesHelixes"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: air_helicopter.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_ChinaHelixPropagandaTower",
    "displayName": "Helix Propaganda Tower",
    "faction": "China",
    "kind": "aircraft",
    "category": "aircraft",
    "gameCodeLabels": [
      "ChinaHelixPropagandaTower"
    ],
    "sourceUnlockGroupIds": [
      "Shared_ComanchesHelixes"
    ],
    "productionFacilityIds": [
      "china_airfield"
    ],
    "requiredItemIds": [
      "Shared_ComanchesHelixes"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: air_helicopter.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Infa_ChinaHelixPropagandaTower",
    "displayName": "Helix Propaganda Tower (Infantry)",
    "faction": "China",
    "general": "Infantry",
    "kind": "aircraft",
    "category": "aircraft",
    "gameCodeLabels": [
      "Infa_ChinaHelixPropagandaTower"
    ],
    "sourceUnlockGroupIds": [
      "Shared_ComanchesHelixes"
    ],
    "productionFacilityIds": [
      "china_airfield"
    ],
    "requiredItemIds": [
      "Shared_ComanchesHelixes"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: air_helicopter.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Nuke_ChinaHelixPropagandaTower",
    "displayName": "Helix Propaganda Tower (Nuke)",
    "faction": "China",
    "general": "Nuke",
    "kind": "aircraft",
    "category": "aircraft",
    "gameCodeLabels": [
      "Nuke_ChinaHelixPropagandaTower"
    ],
    "sourceUnlockGroupIds": [
      "Shared_ComanchesHelixes"
    ],
    "productionFacilityIds": [
      "china_airfield"
    ],
    "requiredItemIds": [
      "Shared_ComanchesHelixes"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: air_helicopter.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Tank_ChinaHelixPropagandaTower",
    "displayName": "Helix Propaganda Tower (Tank)",
    "faction": "China",
    "general": "Tank",
    "kind": "aircraft",
    "category": "aircraft",
    "gameCodeLabels": [
      "Tank_ChinaHelixPropagandaTower"
    ],
    "sourceUnlockGroupIds": [
      "Shared_ComanchesHelixes"
    ],
    "productionFacilityIds": [
      "china_airfield"
    ],
    "requiredItemIds": [
      "Shared_ComanchesHelixes"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: air_helicopter.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_ChinaJetMIG",
    "displayName": "MiG",
    "faction": "China",
    "kind": "aircraft",
    "category": "aircraft",
    "gameCodeLabels": [
      "ChinaJetMIG"
    ],
    "sourceUnlockGroupIds": [
      "Shared_PlaneTypeAircraft"
    ],
    "productionFacilityIds": [
      "china_airfield"
    ],
    "requiredItemIds": [
      "Shared_PlaneTypeAircraft"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: air_plane.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_ChinaJetMIGNapalmStriker",
    "displayName": "MiG",
    "faction": "China",
    "kind": "aircraft",
    "category": "aircraft",
    "gameCodeLabels": [
      "ChinaJetMIGNapalmStriker"
    ],
    "sourceUnlockGroupIds": [
      "Shared_PlaneTypeAircraft"
    ],
    "productionFacilityIds": [
      "china_airfield"
    ],
    "requiredItemIds": [
      "Shared_PlaneTypeAircraft"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: air_plane.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Infa_ChinaJetMIG",
    "displayName": "MiG (Infantry)",
    "faction": "China",
    "general": "Infantry",
    "kind": "aircraft",
    "category": "aircraft",
    "gameCodeLabels": [
      "Infa_ChinaJetMIG"
    ],
    "sourceUnlockGroupIds": [
      "Shared_PlaneTypeAircraft"
    ],
    "productionFacilityIds": [
      "china_airfield"
    ],
    "requiredItemIds": [
      "Shared_PlaneTypeAircraft"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: air_plane.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Infa_ChinaJetMIGNapalmStriker",
    "displayName": "MiG (Infantry)",
    "faction": "China",
    "general": "Infantry",
    "kind": "aircraft",
    "category": "aircraft",
    "gameCodeLabels": [
      "Infa_ChinaJetMIGNapalmStriker"
    ],
    "sourceUnlockGroupIds": [
      "Shared_PlaneTypeAircraft"
    ],
    "productionFacilityIds": [
      "china_airfield"
    ],
    "requiredItemIds": [
      "Shared_PlaneTypeAircraft"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: air_plane.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Nuke_ChinaJetMIG",
    "displayName": "MiG (Nuke)",
    "faction": "China",
    "general": "Nuke",
    "kind": "aircraft",
    "category": "aircraft",
    "gameCodeLabels": [
      "Nuke_ChinaJetMIG"
    ],
    "sourceUnlockGroupIds": [
      "Shared_PlaneTypeAircraft"
    ],
    "productionFacilityIds": [
      "china_airfield"
    ],
    "requiredItemIds": [
      "Shared_PlaneTypeAircraft"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: air_plane.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Nuke_ChinaJetMIGNapalmStriker",
    "displayName": "MiG (Nuke)",
    "faction": "China",
    "general": "Nuke",
    "kind": "aircraft",
    "category": "aircraft",
    "gameCodeLabels": [
      "Nuke_ChinaJetMIGNapalmStriker"
    ],
    "sourceUnlockGroupIds": [
      "Shared_PlaneTypeAircraft"
    ],
    "productionFacilityIds": [
      "china_airfield"
    ],
    "requiredItemIds": [
      "Shared_PlaneTypeAircraft"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: air_plane.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Tank_ChinaJetMIG",
    "displayName": "MiG (Tank)",
    "faction": "China",
    "general": "Tank",
    "kind": "aircraft",
    "category": "aircraft",
    "gameCodeLabels": [
      "Tank_ChinaJetMIG"
    ],
    "sourceUnlockGroupIds": [
      "Shared_PlaneTypeAircraft"
    ],
    "productionFacilityIds": [
      "china_airfield"
    ],
    "requiredItemIds": [
      "Shared_PlaneTypeAircraft"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: air_plane.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Tank_ChinaJetMIGNapalmStriker",
    "displayName": "MiG (Tank)",
    "faction": "China",
    "general": "Tank",
    "kind": "aircraft",
    "category": "aircraft",
    "gameCodeLabels": [
      "Tank_ChinaJetMIGNapalmStriker"
    ],
    "sourceUnlockGroupIds": [
      "Shared_PlaneTypeAircraft"
    ],
    "productionFacilityIds": [
      "china_airfield"
    ],
    "requiredItemIds": [
      "Shared_PlaneTypeAircraft"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: air_plane.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_AmericaJetRaptor",
    "displayName": "Raptor",
    "faction": "USA",
    "kind": "aircraft",
    "category": "aircraft",
    "gameCodeLabels": [
      "AmericaJetRaptor"
    ],
    "sourceUnlockGroupIds": [
      "Shared_PlaneTypeAircraft"
    ],
    "productionFacilityIds": [
      "usa_airfield"
    ],
    "requiredItemIds": [
      "Shared_PlaneTypeAircraft"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: air_plane.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_AirF_AmericaJetRaptor",
    "displayName": "Raptor (Air Force)",
    "faction": "USA",
    "general": "Air Force",
    "kind": "aircraft",
    "category": "aircraft",
    "gameCodeLabels": [
      "AirF_AmericaJetRaptor"
    ],
    "sourceUnlockGroupIds": [
      "Shared_PlaneTypeAircraft"
    ],
    "productionFacilityIds": [
      "usa_airfield"
    ],
    "requiredItemIds": [
      "Shared_PlaneTypeAircraft"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: air_plane.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Lazr_AmericaJetRaptor",
    "displayName": "Raptor (Laser)",
    "faction": "USA",
    "general": "Laser",
    "kind": "aircraft",
    "category": "aircraft",
    "gameCodeLabels": [
      "Lazr_AmericaJetRaptor"
    ],
    "sourceUnlockGroupIds": [
      "Shared_PlaneTypeAircraft"
    ],
    "productionFacilityIds": [
      "usa_airfield"
    ],
    "requiredItemIds": [
      "Shared_PlaneTypeAircraft"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: air_plane.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_SupW_AmericaJetRaptor",
    "displayName": "Raptor (Superweapon)",
    "faction": "USA",
    "general": "Superweapon",
    "kind": "aircraft",
    "category": "aircraft",
    "gameCodeLabels": [
      "SupW_AmericaJetRaptor"
    ],
    "sourceUnlockGroupIds": [
      "Shared_PlaneTypeAircraft"
    ],
    "productionFacilityIds": [
      "usa_airfield"
    ],
    "requiredItemIds": [
      "Shared_PlaneTypeAircraft"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: air_plane.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_AmericaJetStealthFighter",
    "displayName": "Stealth Fighter",
    "faction": "USA",
    "kind": "aircraft",
    "category": "aircraft",
    "gameCodeLabels": [
      "AmericaJetStealthFighter"
    ],
    "sourceUnlockGroupIds": [
      "Shared_PlaneTypeAircraft"
    ],
    "productionFacilityIds": [
      "usa_airfield"
    ],
    "requiredItemIds": [
      "Shared_PlaneTypeAircraft"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: air_plane.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_AirF_AmericaJetStealthFighter",
    "displayName": "Stealth Fighter (Air Force)",
    "faction": "USA",
    "general": "Air Force",
    "kind": "aircraft",
    "category": "aircraft",
    "gameCodeLabels": [
      "AirF_AmericaJetStealthFighter"
    ],
    "sourceUnlockGroupIds": [
      "Shared_PlaneTypeAircraft"
    ],
    "productionFacilityIds": [
      "usa_airfield"
    ],
    "requiredItemIds": [
      "Shared_PlaneTypeAircraft"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: air_plane.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Lazr_AmericaJetStealthFighter",
    "displayName": "Stealth Fighter (Laser)",
    "faction": "USA",
    "general": "Laser",
    "kind": "aircraft",
    "category": "aircraft",
    "gameCodeLabels": [
      "Lazr_AmericaJetStealthFighter"
    ],
    "sourceUnlockGroupIds": [
      "Shared_PlaneTypeAircraft"
    ],
    "productionFacilityIds": [
      "usa_airfield"
    ],
    "requiredItemIds": [
      "Shared_PlaneTypeAircraft"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: air_plane.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_SupW_AmericaJetStealthFighter",
    "displayName": "Stealth Fighter (Superweapon)",
    "faction": "USA",
    "general": "Superweapon",
    "kind": "aircraft",
    "category": "aircraft",
    "gameCodeLabels": [
      "SupW_AmericaJetStealthFighter"
    ],
    "sourceUnlockGroupIds": [
      "Shared_PlaneTypeAircraft"
    ],
    "productionFacilityIds": [
      "usa_airfield"
    ],
    "requiredItemIds": [
      "Shared_PlaneTypeAircraft"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: air_plane.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_ChinaVehicleHelix",
    "displayName": "Vehicle Helix",
    "faction": "China",
    "kind": "aircraft",
    "category": "aircraft",
    "gameCodeLabels": [
      "ChinaVehicleHelix"
    ],
    "sourceUnlockGroupIds": [
      "Shared_ComanchesHelixes"
    ],
    "productionFacilityIds": [
      "china_airfield"
    ],
    "requiredItemIds": [
      "Shared_ComanchesHelixes"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: air_helicopter.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Infa_ChinaVehicleHelix",
    "displayName": "Vehicle Helix (Infantry)",
    "faction": "China",
    "general": "Infantry",
    "kind": "aircraft",
    "category": "aircraft",
    "gameCodeLabels": [
      "Infa_ChinaVehicleHelix"
    ],
    "sourceUnlockGroupIds": [
      "Shared_ComanchesHelixes"
    ],
    "productionFacilityIds": [
      "china_airfield"
    ],
    "requiredItemIds": [
      "Shared_ComanchesHelixes"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: air_helicopter.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Nuke_ChinaVehicleHelix",
    "displayName": "Vehicle Helix (Nuke)",
    "faction": "China",
    "general": "Nuke",
    "kind": "aircraft",
    "category": "aircraft",
    "gameCodeLabels": [
      "Nuke_ChinaVehicleHelix"
    ],
    "sourceUnlockGroupIds": [
      "Shared_ComanchesHelixes"
    ],
    "productionFacilityIds": [
      "china_airfield"
    ],
    "requiredItemIds": [
      "Shared_ComanchesHelixes"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: air_helicopter.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Tank_ChinaVehicleHelix",
    "displayName": "Vehicle Helix (Tank)",
    "faction": "China",
    "general": "Tank",
    "kind": "aircraft",
    "category": "aircraft",
    "gameCodeLabels": [
      "Tank_ChinaVehicleHelix"
    ],
    "sourceUnlockGroupIds": [
      "Shared_ComanchesHelixes"
    ],
    "productionFacilityIds": [
      "china_airfield"
    ],
    "requiredItemIds": [
      "Shared_ComanchesHelixes"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: air_helicopter.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_GLAVehicleBombTruck",
    "displayName": "Bomb Truck",
    "faction": "GLA",
    "kind": "vehicle",
    "category": "misc_vehicle",
    "gameCodeLabels": [
      "GLAVehicleBombTruck"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscVehicles"
    ],
    "productionFacilityIds": [
      "gla_arms_dealer"
    ],
    "requiredItemIds": [
      "Shared_MiscVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: suicide.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Demo_GLAVehicleBombTruck",
    "displayName": "Bomb Truck (Demolition)",
    "faction": "GLA",
    "general": "Demolition",
    "kind": "vehicle",
    "category": "misc_vehicle",
    "gameCodeLabels": [
      "Demo_GLAVehicleBombTruck"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscVehicles"
    ],
    "productionFacilityIds": [
      "gla_arms_dealer"
    ],
    "requiredItemIds": [
      "Shared_MiscVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: suicide.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Slth_GLAVehicleBombTruck",
    "displayName": "Bomb Truck (Stealth)",
    "faction": "GLA",
    "general": "Stealth",
    "kind": "vehicle",
    "category": "misc_vehicle",
    "gameCodeLabels": [
      "Slth_GLAVehicleBombTruck"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscVehicles"
    ],
    "productionFacilityIds": [
      "gla_arms_dealer"
    ],
    "requiredItemIds": [
      "Shared_MiscVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: suicide.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Chem_GLAVehicleBombTruck",
    "displayName": "Bomb Truck (Toxin)",
    "faction": "GLA",
    "general": "Toxin",
    "kind": "vehicle",
    "category": "misc_vehicle",
    "gameCodeLabels": [
      "Chem_GLAVehicleBombTruck"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscVehicles"
    ],
    "productionFacilityIds": [
      "gla_arms_dealer"
    ],
    "requiredItemIds": [
      "Shared_MiscVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: suicide.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Toxin_GLAVehicleBombTruck",
    "displayName": "Bomb Truck (Toxin)",
    "faction": "GLA",
    "general": "Toxin",
    "kind": "vehicle",
    "category": "misc_vehicle",
    "gameCodeLabels": [
      "Toxin_GLAVehicleBombTruck"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscVehicles"
    ],
    "productionFacilityIds": [
      "gla_arms_dealer"
    ],
    "requiredItemIds": [
      "Shared_MiscVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: suicide.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_AmericaVehicleChinook",
    "displayName": "Chinook",
    "faction": "USA",
    "kind": "other",
    "category": "misc_vehicle",
    "gameCodeLabels": [
      "AmericaVehicleChinook"
    ],
    "sourceUnlockGroupIds": [
      "AlwaysUnlocked",
      "Shared_MiscVehicles"
    ],
    "productionFacilityIds": [],
    "requiredItemIds": [
      "Shared_MiscVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: support.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_AirF_AmericaVehicleChinook",
    "displayName": "Chinook (Air Force)",
    "faction": "USA",
    "general": "Air Force",
    "kind": "other",
    "category": "misc_vehicle",
    "gameCodeLabels": [
      "AirF_AmericaVehicleChinook"
    ],
    "sourceUnlockGroupIds": [
      "AlwaysUnlocked",
      "Shared_MiscVehicles"
    ],
    "productionFacilityIds": [],
    "requiredItemIds": [
      "Shared_MiscVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: support.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Lazr_AmericaVehicleChinook",
    "displayName": "Chinook (Laser)",
    "faction": "USA",
    "general": "Laser",
    "kind": "other",
    "category": "misc_vehicle",
    "gameCodeLabels": [
      "Lazr_AmericaVehicleChinook"
    ],
    "sourceUnlockGroupIds": [
      "AlwaysUnlocked",
      "Shared_MiscVehicles"
    ],
    "productionFacilityIds": [],
    "requiredItemIds": [
      "Shared_MiscVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: support.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_SupW_AmericaVehicleChinook",
    "displayName": "Chinook (Superweapon)",
    "faction": "USA",
    "general": "Superweapon",
    "kind": "other",
    "category": "misc_vehicle",
    "gameCodeLabels": [
      "SupW_AmericaVehicleChinook"
    ],
    "sourceUnlockGroupIds": [
      "AlwaysUnlocked",
      "Shared_MiscVehicles"
    ],
    "productionFacilityIds": [],
    "requiredItemIds": [
      "Shared_MiscVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: support.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_AmericaVehicleDozer",
    "displayName": "Construction Dozer",
    "faction": "USA",
    "kind": "other",
    "category": "misc_vehicle",
    "gameCodeLabels": [
      "AmericaVehicleDozer"
    ],
    "sourceUnlockGroupIds": [
      "AlwaysUnlocked",
      "Shared_MiscVehicles"
    ],
    "productionFacilityIds": [],
    "requiredItemIds": [
      "Shared_MiscVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: support.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_ChinaVehicleDozer",
    "displayName": "Construction Dozer",
    "faction": "China",
    "kind": "other",
    "category": "misc_vehicle",
    "gameCodeLabels": [
      "ChinaVehicleDozer"
    ],
    "sourceUnlockGroupIds": [
      "AlwaysUnlocked",
      "Shared_MiscVehicles"
    ],
    "productionFacilityIds": [],
    "requiredItemIds": [
      "Shared_MiscVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: support.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_GLAVehicleDozer",
    "displayName": "Construction Dozer",
    "faction": "GLA",
    "kind": "other",
    "category": "misc_vehicle",
    "gameCodeLabels": [
      "GLAVehicleDozer"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscVehicles"
    ],
    "productionFacilityIds": [],
    "requiredItemIds": [
      "Shared_MiscVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: support.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_AirF_AmericaVehicleDozer",
    "displayName": "Construction Dozer (Air Force)",
    "faction": "USA",
    "general": "Air Force",
    "kind": "other",
    "category": "misc_vehicle",
    "gameCodeLabels": [
      "AirF_AmericaVehicleDozer"
    ],
    "sourceUnlockGroupIds": [
      "AlwaysUnlocked",
      "Shared_MiscVehicles"
    ],
    "productionFacilityIds": [],
    "requiredItemIds": [
      "Shared_MiscVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: support.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Demo_GLAVehicleDozer",
    "displayName": "Construction Dozer (Demolition)",
    "faction": "GLA",
    "general": "Demolition",
    "kind": "other",
    "category": "misc_vehicle",
    "gameCodeLabels": [
      "Demo_GLAVehicleDozer"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscVehicles"
    ],
    "productionFacilityIds": [],
    "requiredItemIds": [
      "Shared_MiscVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: support.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Infa_ChinaVehicleDozer",
    "displayName": "Construction Dozer (Infantry)",
    "faction": "China",
    "general": "Infantry",
    "kind": "other",
    "category": "misc_vehicle",
    "gameCodeLabels": [
      "Infa_ChinaVehicleDozer"
    ],
    "sourceUnlockGroupIds": [
      "AlwaysUnlocked",
      "Shared_MiscVehicles"
    ],
    "productionFacilityIds": [],
    "requiredItemIds": [
      "Shared_MiscVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: support.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Lazr_AmericaVehicleDozer",
    "displayName": "Construction Dozer (Laser)",
    "faction": "USA",
    "general": "Laser",
    "kind": "other",
    "category": "misc_vehicle",
    "gameCodeLabels": [
      "Lazr_AmericaVehicleDozer"
    ],
    "sourceUnlockGroupIds": [
      "AlwaysUnlocked",
      "Shared_MiscVehicles"
    ],
    "productionFacilityIds": [],
    "requiredItemIds": [
      "Shared_MiscVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: support.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Nuke_ChinaVehicleDozer",
    "displayName": "Construction Dozer (Nuke)",
    "faction": "China",
    "general": "Nuke",
    "kind": "other",
    "category": "misc_vehicle",
    "gameCodeLabels": [
      "Nuke_ChinaVehicleDozer"
    ],
    "sourceUnlockGroupIds": [
      "AlwaysUnlocked",
      "Shared_MiscVehicles"
    ],
    "productionFacilityIds": [],
    "requiredItemIds": [
      "Shared_MiscVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: support.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Slth_GLAVehicleDozer",
    "displayName": "Construction Dozer (Stealth)",
    "faction": "GLA",
    "general": "Stealth",
    "kind": "other",
    "category": "misc_vehicle",
    "gameCodeLabels": [
      "Slth_GLAVehicleDozer"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscVehicles"
    ],
    "productionFacilityIds": [],
    "requiredItemIds": [
      "Shared_MiscVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: support.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_SupW_AmericaVehicleDozer",
    "displayName": "Construction Dozer (Superweapon)",
    "faction": "USA",
    "general": "Superweapon",
    "kind": "other",
    "category": "misc_vehicle",
    "gameCodeLabels": [
      "SupW_AmericaVehicleDozer"
    ],
    "sourceUnlockGroupIds": [
      "AlwaysUnlocked",
      "Shared_MiscVehicles"
    ],
    "productionFacilityIds": [],
    "requiredItemIds": [
      "Shared_MiscVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: support.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Tank_ChinaVehicleDozer",
    "displayName": "Construction Dozer (Tank)",
    "faction": "China",
    "general": "Tank",
    "kind": "other",
    "category": "misc_vehicle",
    "gameCodeLabels": [
      "Tank_ChinaVehicleDozer"
    ],
    "sourceUnlockGroupIds": [
      "AlwaysUnlocked",
      "Shared_MiscVehicles"
    ],
    "productionFacilityIds": [],
    "requiredItemIds": [
      "Shared_MiscVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: support.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Chem_GLAVehicleDozer",
    "displayName": "Construction Dozer (Toxin)",
    "faction": "GLA",
    "general": "Toxin",
    "kind": "other",
    "category": "misc_vehicle",
    "gameCodeLabels": [
      "Chem_GLAVehicleDozer"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscVehicles"
    ],
    "productionFacilityIds": [],
    "requiredItemIds": [
      "Shared_MiscVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: support.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Toxin_GLAVehicleDozer",
    "displayName": "Construction Dozer (Toxin)",
    "faction": "GLA",
    "general": "Toxin",
    "kind": "other",
    "category": "misc_vehicle",
    "gameCodeLabels": [
      "Toxin_GLAVehicleDozer"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscVehicles"
    ],
    "productionFacilityIds": [],
    "requiredItemIds": [
      "Shared_MiscVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: support.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_ChinaTankDragon",
    "displayName": "Dragon Tank",
    "faction": "China",
    "kind": "vehicle",
    "category": "misc_vehicle",
    "gameCodeLabels": [
      "ChinaTankDragon"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscVehicles"
    ],
    "productionFacilityIds": [
      "china_war_factory"
    ],
    "requiredItemIds": [
      "Shared_MiscVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: tank_medium.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Infa_ChinaTankDragon",
    "displayName": "Dragon Tank (Infantry)",
    "faction": "China",
    "general": "Infantry",
    "kind": "vehicle",
    "category": "misc_vehicle",
    "gameCodeLabels": [
      "Infa_ChinaTankDragon"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscVehicles"
    ],
    "productionFacilityIds": [
      "china_war_factory"
    ],
    "requiredItemIds": [
      "Shared_MiscVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: tank_medium.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Nuke_ChinaTankDragon",
    "displayName": "Dragon Tank (Nuke)",
    "faction": "China",
    "general": "Nuke",
    "kind": "vehicle",
    "category": "misc_vehicle",
    "gameCodeLabels": [
      "Nuke_ChinaTankDragon"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscVehicles"
    ],
    "productionFacilityIds": [
      "china_war_factory"
    ],
    "requiredItemIds": [
      "Shared_MiscVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: tank_medium.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Tank_ChinaTankDragon",
    "displayName": "Dragon Tank (Tank)",
    "faction": "China",
    "general": "Tank",
    "kind": "vehicle",
    "category": "misc_vehicle",
    "gameCodeLabels": [
      "Tank_ChinaTankDragon"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscVehicles"
    ],
    "productionFacilityIds": [
      "china_war_factory"
    ],
    "requiredItemIds": [
      "Shared_MiscVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: tank_medium.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_GLAVehicleRadarVan",
    "displayName": "Radar Van",
    "faction": "GLA",
    "kind": "other",
    "category": "misc_vehicle",
    "gameCodeLabels": [
      "GLAVehicleRadarVan"
    ],
    "sourceUnlockGroupIds": [
      "Upgrade_Radar"
    ],
    "productionFacilityIds": [],
    "requiredItemIds": [
      "Upgrade_Radar"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: support.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Demo_GLAVehicleRadarVan",
    "displayName": "Radar Van (Demolition)",
    "faction": "GLA",
    "general": "Demolition",
    "kind": "other",
    "category": "misc_vehicle",
    "gameCodeLabels": [
      "Demo_GLAVehicleRadarVan"
    ],
    "sourceUnlockGroupIds": [
      "Upgrade_Radar"
    ],
    "productionFacilityIds": [],
    "requiredItemIds": [
      "Upgrade_Radar"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: support.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Slth_GLAVehicleRadarVan",
    "displayName": "Radar Van (Stealth)",
    "faction": "GLA",
    "general": "Stealth",
    "kind": "other",
    "category": "misc_vehicle",
    "gameCodeLabels": [
      "Slth_GLAVehicleRadarVan"
    ],
    "sourceUnlockGroupIds": [
      "Upgrade_Radar"
    ],
    "productionFacilityIds": [],
    "requiredItemIds": [
      "Upgrade_Radar"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: support.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Chem_GLAVehicleRadarVan",
    "displayName": "Radar Van (Toxin)",
    "faction": "GLA",
    "general": "Toxin",
    "kind": "other",
    "category": "misc_vehicle",
    "gameCodeLabels": [
      "Chem_GLAVehicleRadarVan"
    ],
    "sourceUnlockGroupIds": [
      "Upgrade_Radar"
    ],
    "productionFacilityIds": [],
    "requiredItemIds": [
      "Upgrade_Radar"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: support.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Toxin_GLAVehicleRadarVan",
    "displayName": "Radar Van (Toxin)",
    "faction": "GLA",
    "general": "Toxin",
    "kind": "other",
    "category": "misc_vehicle",
    "gameCodeLabels": [
      "Toxin_GLAVehicleRadarVan"
    ],
    "sourceUnlockGroupIds": [
      "Upgrade_Radar"
    ],
    "productionFacilityIds": [],
    "requiredItemIds": [
      "Upgrade_Radar"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: support.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_ChinaVehicleSupplyTruck",
    "displayName": "Supply Truck",
    "faction": "China",
    "kind": "other",
    "category": "misc_vehicle",
    "gameCodeLabels": [
      "ChinaVehicleSupplyTruck"
    ],
    "sourceUnlockGroupIds": [
      "AlwaysUnlocked",
      "Shared_MiscVehicles"
    ],
    "productionFacilityIds": [],
    "requiredItemIds": [
      "Shared_MiscVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: support.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Infa_ChinaVehicleSupplyTruck",
    "displayName": "Supply Truck (Infantry)",
    "faction": "China",
    "general": "Infantry",
    "kind": "other",
    "category": "misc_vehicle",
    "gameCodeLabels": [
      "Infa_ChinaVehicleSupplyTruck"
    ],
    "sourceUnlockGroupIds": [
      "AlwaysUnlocked",
      "Shared_MiscVehicles"
    ],
    "productionFacilityIds": [],
    "requiredItemIds": [
      "Shared_MiscVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: support.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Nuke_ChinaVehicleSupplyTruck",
    "displayName": "Supply Truck (Nuke)",
    "faction": "China",
    "general": "Nuke",
    "kind": "other",
    "category": "misc_vehicle",
    "gameCodeLabels": [
      "Nuke_ChinaVehicleSupplyTruck"
    ],
    "sourceUnlockGroupIds": [
      "AlwaysUnlocked",
      "Shared_MiscVehicles"
    ],
    "productionFacilityIds": [],
    "requiredItemIds": [
      "Shared_MiscVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: support.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Tank_ChinaVehicleSupplyTruck",
    "displayName": "Supply Truck (Tank)",
    "faction": "China",
    "general": "Tank",
    "kind": "other",
    "category": "misc_vehicle",
    "gameCodeLabels": [
      "Tank_ChinaVehicleSupplyTruck"
    ],
    "sourceUnlockGroupIds": [
      "AlwaysUnlocked",
      "Shared_MiscVehicles"
    ],
    "productionFacilityIds": [],
    "requiredItemIds": [
      "Shared_MiscVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: support.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_AmericaTankAvenger",
    "displayName": "Tank Avenger",
    "faction": "USA",
    "kind": "vehicle",
    "category": "misc_vehicle",
    "gameCodeLabels": [
      "AmericaTankAvenger"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscVehicles"
    ],
    "productionFacilityIds": [
      "usa_war_factory"
    ],
    "requiredItemIds": [
      "Shared_MiscVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: vehicle_anti_air.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_AirF_AmericaTankAvenger",
    "displayName": "Tank Avenger (Air Force)",
    "faction": "USA",
    "general": "Air Force",
    "kind": "vehicle",
    "category": "misc_vehicle",
    "gameCodeLabels": [
      "AirF_AmericaTankAvenger"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscVehicles"
    ],
    "productionFacilityIds": [
      "usa_war_factory"
    ],
    "requiredItemIds": [
      "Shared_MiscVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: vehicle_anti_air.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Lazr_AmericaTankAvenger",
    "displayName": "Tank Avenger (Laser)",
    "faction": "USA",
    "general": "Laser",
    "kind": "vehicle",
    "category": "misc_vehicle",
    "gameCodeLabels": [
      "Lazr_AmericaTankAvenger"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscVehicles"
    ],
    "productionFacilityIds": [
      "usa_war_factory"
    ],
    "requiredItemIds": [
      "Shared_MiscVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: vehicle_anti_air.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_SupW_AmericaTankAvenger",
    "displayName": "Tank Avenger (Superweapon)",
    "faction": "USA",
    "general": "Superweapon",
    "kind": "vehicle",
    "category": "misc_vehicle",
    "gameCodeLabels": [
      "SupW_AmericaTankAvenger"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscVehicles"
    ],
    "productionFacilityIds": [
      "usa_war_factory"
    ],
    "requiredItemIds": [
      "Shared_MiscVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: vehicle_anti_air.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_AmericaTankAvengerLaserTurret",
    "displayName": "Tank Avenger Laser Turret",
    "faction": "USA",
    "kind": "vehicle",
    "category": "misc_vehicle",
    "gameCodeLabels": [
      "AmericaTankAvengerLaserTurret"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscVehicles"
    ],
    "productionFacilityIds": [
      "usa_war_factory"
    ],
    "requiredItemIds": [
      "Shared_MiscVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: vehicle_anti_air.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_AirF_AmericaTankAvengerLaserTurret",
    "displayName": "Tank Avenger Laser Turret (Air Force)",
    "faction": "USA",
    "general": "Air Force",
    "kind": "vehicle",
    "category": "misc_vehicle",
    "gameCodeLabels": [
      "AirF_AmericaTankAvengerLaserTurret"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscVehicles"
    ],
    "productionFacilityIds": [
      "usa_war_factory"
    ],
    "requiredItemIds": [
      "Shared_MiscVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: vehicle_anti_air.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Lazr_AmericaTankAvengerLaserTurret",
    "displayName": "Tank Avenger Laser Turret (Laser)",
    "faction": "USA",
    "general": "Laser",
    "kind": "vehicle",
    "category": "misc_vehicle",
    "gameCodeLabels": [
      "Lazr_AmericaTankAvengerLaserTurret"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscVehicles"
    ],
    "productionFacilityIds": [
      "usa_war_factory"
    ],
    "requiredItemIds": [
      "Shared_MiscVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: vehicle_anti_air.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_SupW_AmericaTankAvengerLaserTurret",
    "displayName": "Tank Avenger Laser Turret (Superweapon)",
    "faction": "USA",
    "general": "Superweapon",
    "kind": "vehicle",
    "category": "misc_vehicle",
    "gameCodeLabels": [
      "SupW_AmericaTankAvengerLaserTurret"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscVehicles"
    ],
    "productionFacilityIds": [
      "usa_war_factory"
    ],
    "requiredItemIds": [
      "Shared_MiscVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: vehicle_anti_air.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_ChinaTankECM",
    "displayName": "Tank ECM",
    "faction": "China",
    "kind": "other",
    "category": "misc_vehicle",
    "gameCodeLabels": [
      "ChinaTankECM"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscVehicles"
    ],
    "productionFacilityIds": [],
    "requiredItemIds": [
      "Shared_MiscVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: support.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Infa_ChinaTankECM",
    "displayName": "Tank ECM (Infantry)",
    "faction": "China",
    "general": "Infantry",
    "kind": "other",
    "category": "misc_vehicle",
    "gameCodeLabels": [
      "Infa_ChinaTankECM"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscVehicles"
    ],
    "productionFacilityIds": [],
    "requiredItemIds": [
      "Shared_MiscVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: support.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Nuke_ChinaTankECM",
    "displayName": "Tank ECM (Nuke)",
    "faction": "China",
    "general": "Nuke",
    "kind": "other",
    "category": "misc_vehicle",
    "gameCodeLabels": [
      "Nuke_ChinaTankECM"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscVehicles"
    ],
    "productionFacilityIds": [],
    "requiredItemIds": [
      "Shared_MiscVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: support.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Tank_ChinaTankECM",
    "displayName": "Tank ECM (Tank)",
    "faction": "China",
    "general": "Tank",
    "kind": "other",
    "category": "misc_vehicle",
    "gameCodeLabels": [
      "Tank_ChinaTankECM"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscVehicles"
    ],
    "productionFacilityIds": [],
    "requiredItemIds": [
      "Shared_MiscVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: support.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_AmericaTankMicrowave",
    "displayName": "Tank Microwave",
    "faction": "USA",
    "kind": "other",
    "category": "misc_vehicle",
    "gameCodeLabels": [
      "AmericaTankMicrowave"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscVehicles"
    ],
    "productionFacilityIds": [],
    "requiredItemIds": [
      "Shared_MiscVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: support.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_AirF_AmericaTankMicrowave",
    "displayName": "Tank Microwave (Air Force)",
    "faction": "USA",
    "general": "Air Force",
    "kind": "other",
    "category": "misc_vehicle",
    "gameCodeLabels": [
      "AirF_AmericaTankMicrowave"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscVehicles"
    ],
    "productionFacilityIds": [],
    "requiredItemIds": [
      "Shared_MiscVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: support.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Lazr_AmericaTankMicrowave",
    "displayName": "Tank Microwave (Laser)",
    "faction": "USA",
    "general": "Laser",
    "kind": "other",
    "category": "misc_vehicle",
    "gameCodeLabels": [
      "Lazr_AmericaTankMicrowave"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscVehicles"
    ],
    "productionFacilityIds": [],
    "requiredItemIds": [
      "Shared_MiscVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: support.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_SupW_AmericaTankMicrowave",
    "displayName": "Tank Microwave (Superweapon)",
    "faction": "USA",
    "general": "Superweapon",
    "kind": "other",
    "category": "misc_vehicle",
    "gameCodeLabels": [
      "SupW_AmericaTankMicrowave"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscVehicles"
    ],
    "productionFacilityIds": [],
    "requiredItemIds": [
      "Shared_MiscVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: support.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_GLAVehicleToxinTruck",
    "displayName": "Toxin Tractor",
    "faction": "GLA",
    "kind": "other",
    "category": "misc_vehicle",
    "gameCodeLabels": [
      "GLAVehicleToxinTruck"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscVehicles"
    ],
    "productionFacilityIds": [],
    "requiredItemIds": [
      "Shared_MiscVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: support.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Demo_GLAVehicleToxinTruck",
    "displayName": "Toxin Tractor (Demolition)",
    "faction": "GLA",
    "general": "Demolition",
    "kind": "other",
    "category": "misc_vehicle",
    "gameCodeLabels": [
      "Demo_GLAVehicleToxinTruck"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscVehicles"
    ],
    "productionFacilityIds": [],
    "requiredItemIds": [
      "Shared_MiscVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: support.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Slth_GLAVehicleToxinTruck",
    "displayName": "Toxin Tractor (Stealth)",
    "faction": "GLA",
    "general": "Stealth",
    "kind": "other",
    "category": "misc_vehicle",
    "gameCodeLabels": [
      "Slth_GLAVehicleToxinTruck"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscVehicles"
    ],
    "productionFacilityIds": [],
    "requiredItemIds": [
      "Shared_MiscVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: support.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Chem_GLAVehicleToxinTruck",
    "displayName": "Toxin Tractor (Toxin)",
    "faction": "GLA",
    "general": "Toxin",
    "kind": "other",
    "category": "misc_vehicle",
    "gameCodeLabels": [
      "Chem_GLAVehicleToxinTruck"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscVehicles"
    ],
    "productionFacilityIds": [],
    "requiredItemIds": [
      "Shared_MiscVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: support.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  },
  {
    "id": "unit_Toxin_GLAVehicleToxinTruck",
    "displayName": "Toxin Tractor (Toxin)",
    "faction": "GLA",
    "general": "Toxin",
    "kind": "other",
    "category": "misc_vehicle",
    "gameCodeLabels": [
      "Toxin_GLAVehicleToxinTruck"
    ],
    "sourceUnlockGroupIds": [
      "Shared_MiscVehicles"
    ],
    "productionFacilityIds": [],
    "requiredItemIds": [
      "Shared_MiscVehicles"
    ],
    "unitGroupIds": [],
    "designNotes": "Generated from Data/INI/Archipelago.ini. Archetype: support.",
    "sourceRefs": [
      "Data/INI/Archipelago.ini"
    ],
    "schemaVersion": 2
  }
];
