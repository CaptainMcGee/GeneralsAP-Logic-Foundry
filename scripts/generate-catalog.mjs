import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(scriptDir, '../../..');
const outFile = resolve(scriptDir, '../src/logic/generatedArchipelagoCatalog.ts');

const archipelagoIni = readFileSync(resolve(repoRoot, 'Data/INI/Archipelago.ini'), 'utf8');
const archipelagoGroups = JSON.parse(readFileSync(resolve(repoRoot, 'Data/Archipelago/groups.json'), 'utf8'));
const templateNames = JSON.parse(readFileSync(resolve(repoRoot, 'Data/Archipelago/template_ingame_names.json'), 'utf8'));
const archetypeConfig = JSON.parse(readFileSync(resolve(repoRoot, 'Data/Archipelago/unit_matchup_archetypes.json'), 'utf8'));

const GENERAL_PREFIXES = [
  ['AirF_', { faction: 'USA', general: 'Air Force' }],
  ['Lazr_', { faction: 'USA', general: 'Laser' }],
  ['SupW_', { faction: 'USA', general: 'Superweapon' }],
  ['Tank_', { faction: 'China', general: 'Tank' }],
  ['Infa_', { faction: 'China', general: 'Infantry' }],
  ['Nuke_', { faction: 'China', general: 'Nuke' }],
  ['Demo_', { faction: 'GLA', general: 'Demolition' }],
  ['Slth_', { faction: 'GLA', general: 'Stealth' }],
  ['Chem_', { faction: 'GLA', general: 'Toxin' }],
  ['Toxin_', { faction: 'GLA', general: 'Toxin' }],
];

const TOXIN_REBEL_FAMILY_ID = 'Toxin_GLAInfantryRebel';
const TOXIN_REBEL_TEMPLATE_IDS = new Set(['Chem_GLAInfantryRebel', 'Toxin_GLAInfantryRebel']);
const NON_SPAWNABLE_UNIT_GROUP_IDS = new Set([
  'Shared_AngryMobMembers',
  'Shared_AutoUpgradeVariants',
  'Shared_DroneUnits',
  'Shared_MiscUnits',
]);

function parseIniGroups(text) {
  const groups = [];
  let current = null;

  function finishCurrent() {
    if (current) groups.push(current);
    current = null;
  }

  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith(';')) continue;

    if (line === 'AlwaysUnlocked') {
      finishCurrent();
      current = { id: 'AlwaysUnlocked', displayName: 'Always Unlocked', units: [] };
      continue;
    }

    const unlockMatch = line.match(/^UnlockGroup\s+(.+)$/);
    if (unlockMatch) {
      finishCurrent();
      const id = unlockMatch[1].trim();
      current = { id, displayName: id, units: [] };
      continue;
    }

    if (line === 'End') {
      finishCurrent();
      continue;
    }

    if (!current) continue;

    const displayMatch = line.match(/^DisplayName\s*=\s*"?(.*?)"?$/);
    if (displayMatch) {
      current.displayName = displayMatch[1].trim();
      continue;
    }

    const unitsMatch = line.match(/^Units\s*=\s*(.+)$/);
    if (unitsMatch) {
      current.units.push(...unitsMatch[1].trim().split(/\s+/).filter(Boolean));
    }
  }

  finishCurrent();
  return groups.filter(group => group.units.length > 0);
}

function prefixInfo(templateId) {
  for (const [prefix, info] of GENERAL_PREFIXES) {
    if (templateId.startsWith(prefix)) return { prefix, ...info };
  }
  return null;
}

function stripGeneralPrefix(templateId) {
  const info = prefixInfo(templateId);
  return info ? templateId.slice(info.prefix.length) : templateId;
}

function factionFor(templateId) {
  const info = prefixInfo(templateId);
  if (info) return info.faction;
  const base = stripGeneralPrefix(templateId);
  if (base.startsWith('America')) return 'USA';
  if (base.startsWith('China')) return 'China';
  if (base.startsWith('GLA')) return 'GLA';
  return 'USA';
}

function generalFor(templateId) {
  return prefixInfo(templateId)?.general;
}

function displayNameFor(templateId) {
  const info = prefixInfo(templateId);
  const base = stripGeneralPrefix(templateId);
  const baseName = templateNames[templateId] ?? templateNames[base] ?? readableFromTemplate(base);
  return info ? `${baseName} (${info.general})` : baseName;
}

function readableFromTemplate(templateId) {
  return templateId
    .replace(/^(America|China|GLA)/, '')
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/\s+/g, ' ')
    .trim() || templateId;
}

function testAny(templateId, patterns) {
  const base = stripGeneralPrefix(templateId);
  return (patterns ?? []).some(pattern => {
    const regex = new RegExp(pattern);
    return regex.test(templateId) || regex.test(base);
  });
}

function classify(templateId) {
  const base = stripGeneralPrefix(templateId);
  const explicit = archetypeConfig.explicit_template_archetypes ?? {};
  if (explicit[templateId]) return explicit[templateId];
  if (explicit[base]) return explicit[base];
  for (const rule of archetypeConfig.pattern_rules ?? []) {
    const regex = new RegExp(rule.regex);
    if (regex.test(templateId) || regex.test(base)) return rule.archetype;
  }
  return archetypeConfig.default_archetype ?? 'support';
}

function isUpgrade(templateId) {
  return templateId.startsWith('Upgrade_');
}

function isNonCombat(templateId) {
  const base = stripGeneralPrefix(templateId);
  return (archetypeConfig.non_combat_templates ?? []).includes(templateId)
    || (archetypeConfig.non_combat_templates ?? []).includes(base)
    || testAny(templateId, archetypeConfig.non_combat_regexes);
}

function isClusterExcluded(templateId) {
  const base = stripGeneralPrefix(templateId);
  return (archetypeConfig.defender_cluster_exclude_templates ?? []).includes(templateId)
    || (archetypeConfig.defender_cluster_exclude_templates ?? []).includes(base)
    || testAny(templateId, archetypeConfig.defender_cluster_exclude_regexes)
    || testAny(templateId, archetypeConfig.stealth_reliant_regexes)
    || testAny(templateId, archetypeConfig.defender_base_defense_medium_only_regexes)
    || isNonCombat(templateId);
}

function sourceGroupsExcludeClusterSpawn(sourceGroupIds) {
  return sourceGroupIds.length > 0 && sourceGroupIds.every(groupId => NON_SPAWNABLE_UNIT_GROUP_IDS.has(groupId));
}

function sourceGroupsExcludePlayerUnit(sourceGroupIds) {
  const unlockGroupIds = sourceGroupIds.filter(groupId => groupId !== 'AlwaysUnlocked');
  return unlockGroupIds.length > 0 && unlockGroupIds.every(groupId => NON_SPAWNABLE_UNIT_GROUP_IDS.has(groupId));
}

function weaknessForArchetype(archetype) {
  if (archetype === 'infantry_rifle') return 'anti_rifle_infantry';
  if (archetype === 'infantry_rocket') return 'anti_rocket_infantry';
  if (archetype === 'infantry_elite') return 'anti_elite';
  if (archetype === 'tank_medium') return 'anti_tank';
  if (archetype === 'tank_heavy') return 'anti_elite';
  if (archetype === 'vehicle_light') return 'anti_light_vehicle';
  if (archetype === 'vehicle_anti_air') return 'anti_light_vehicle';
  if (archetype === 'artillery') return 'anti_light_vehicle';
  if (archetype === 'suicide') return 'anti_light_vehicle';
  if (archetype === 'air_helicopter') return 'anti_air';
  if (archetype === 'air_plane') return 'anti_air';
  return undefined;
}

function spawnPoolsFor(templateId, archetype) {
  const pools = new Set();
  if (testAny(templateId, archetypeConfig.defender_cluster_tier_easy_regexes)) pools.add('easy');
  if (testAny(templateId, archetypeConfig.defender_cluster_tier_medium_regexes)) pools.add('medium');
  if (testAny(templateId, archetypeConfig.defender_cluster_tier_hard_regexes)) pools.add('hard');

  const base = stripGeneralPrefix(templateId);
  if ((archetypeConfig.defender_cluster_tier_hard_include_templates ?? []).includes(templateId)
    || (archetypeConfig.defender_cluster_tier_hard_include_templates ?? []).includes(base)) {
    pools.add('hard');
  }

  if (pools.size > 0) return [...pools];

  if (archetype === 'infantry_rifle' || archetype === 'infantry_rocket' || archetype === 'vehicle_light' || archetype === 'suicide') {
    return ['easy', 'medium'];
  }
  if (archetype === 'tank_medium' || archetype === 'vehicle_anti_air' || archetype === 'artillery') {
    return ['medium', 'hard'];
  }
  if (archetype === 'tank_heavy' || archetype === 'infantry_elite' || archetype === 'air_helicopter' || archetype === 'air_plane') {
    return ['hard'];
  }
  return [];
}

function defaultRoleFor(archetype) {
  if (archetype === 'tank_heavy' || archetype === 'infantry_elite') return 'boss';
  if (archetype === 'air_helicopter' || archetype === 'air_plane') return 'support';
  return 'core';
}

function playerKindFor(templateId, archetype) {
  if (isNonCombat(templateId) || archetype === 'support') return 'other';
  if (archetype === 'air_helicopter' || archetype === 'air_plane') return 'aircraft';
  if (stripGeneralPrefix(templateId).includes('Infantry') || archetype.startsWith('infantry_')) return 'infantry';
  if (stripGeneralPrefix(templateId).includes('Tank') || stripGeneralPrefix(templateId).includes('Vehicle') || archetype.includes('vehicle') || archetype.startsWith('tank_')) {
    return 'vehicle';
  }
  return 'other';
}

function playerCategoryFor(templateId, archetype, sourceUnlockGroupIds) {
  const groups = new Set(sourceUnlockGroupIds);
  if (groups.has('Shared_RifleInfantry')) return 'rifle_infantry';
  if (groups.has('Shared_RocketInfantry')) return 'rocket_infantry';
  if (groups.has('Shared_InfantryVehicles')) return 'light_vehicle';
  if (groups.has('Shared_Tanks')) return 'tank';
  if (groups.has('Shared_MachineGunVehicles')) return 'anti_air_vehicle';
  if (groups.has('Shared_Artillery')) return 'artillery';
  if (groups.has('Shared_PlaneTypeAircraft') || groups.has('Shared_ComanchesHelixes')) return 'aircraft';
  if (groups.has('Shared_MiscVehicles')) return 'misc_vehicle';
  if (groups.has('Shared_MiscInfantry')) return 'misc_infantry';

  if (archetype === 'infantry_rifle') return 'rifle_infantry';
  if (archetype === 'infantry_rocket') return 'rocket_infantry';
  if (archetype === 'infantry_elite') return 'misc_infantry';
  if (archetype === 'vehicle_light') return 'light_vehicle';
  if (archetype === 'vehicle_anti_air') return 'anti_air_vehicle';
  if (archetype === 'tank_medium' || archetype === 'tank_heavy') return 'tank';
  if (archetype === 'artillery') return 'artillery';
  if (archetype === 'air_helicopter' || archetype === 'air_plane') return 'aircraft';
  return 'misc_vehicle';
}

function productionFacilityIdsFor(templateId, kind) {
  const faction = factionFor(templateId);
  if (kind === 'other') return [];
  if (kind === 'infantry') {
    if (faction === 'USA') return ['usa_barracks'];
    if (faction === 'China') return ['china_barracks'];
    return ['gla_barracks'];
  }
  if (kind === 'aircraft') {
    if (faction === 'USA') return ['usa_airfield'];
    if (faction === 'China') return ['china_airfield'];
    return ['gla_arms_dealer'];
  }
  if (faction === 'USA') return ['usa_war_factory'];
  if (faction === 'China') return ['china_war_factory'];
  return ['gla_arms_dealer'];
}

function canonicalEnemyFamilyId(templateId) {
  if (TOXIN_REBEL_TEMPLATE_IDS.has(templateId)) return TOXIN_REBEL_FAMILY_ID;
  return stripGeneralPrefix(templateId);
}

function unitIdForTemplate(templateId) {
  return `unit_${templateId}`;
}

function enemySpawnableIdForTemplate(templateId) {
  return `spawn_${canonicalEnemyFamilyId(templateId)}`;
}

const groups = parseIniGroups(archipelagoIni);
const sourceGroupsByTemplate = new Map();
for (const group of groups) {
  for (const unit of group.units) {
    if (isUpgrade(unit)) continue;
    const existing = sourceGroupsByTemplate.get(unit) ?? new Set();
    existing.add(group.id);
    sourceGroupsByTemplate.set(unit, existing);
  }
}

const allUnitTemplates = [...sourceGroupsByTemplate.keys()].sort();
const playerUnitTemplates = allUnitTemplates.filter(templateId => {
  const sourceUnlockGroupIds = [...(sourceGroupsByTemplate.get(templateId) ?? [])];
  return !sourceGroupsExcludePlayerUnit(sourceUnlockGroupIds);
});

const categoryOrder = [
  'rifle_infantry',
  'rocket_infantry',
  'misc_infantry',
  'light_vehicle',
  'tank',
  'anti_air_vehicle',
  'artillery',
  'aircraft',
  'misc_vehicle',
];

const generatedPlayerUnits = playerUnitTemplates.map(templateId => {
  const archetype = classify(templateId);
  const kind = playerKindFor(templateId, archetype);
  const sourceUnlockGroupIds = [...sourceGroupsByTemplate.get(templateId)].sort();
  return {
    id: unitIdForTemplate(templateId),
    displayName: displayNameFor(templateId),
    faction: factionFor(templateId),
    ...(generalFor(templateId) ? { general: generalFor(templateId) } : {}),
    kind,
    category: playerCategoryFor(templateId, archetype, sourceUnlockGroupIds),
    gameCodeLabels: [templateId],
    sourceUnlockGroupIds,
    productionFacilityIds: productionFacilityIdsFor(templateId, kind),
    requiredItemIds: sourceUnlockGroupIds.filter(id => id !== 'AlwaysUnlocked'),
    unitGroupIds: [],
    designNotes: `Generated from Data/INI/Archipelago.ini. Archetype: ${archetype}.`,
    sourceRefs: ['Data/INI/Archipelago.ini'],
    schemaVersion: 2,
  };
}).sort((a, b) => {
  const categoryDelta = categoryOrder.indexOf(a.category) - categoryOrder.indexOf(b.category);
  if (categoryDelta !== 0) return categoryDelta;
  return a.displayName.localeCompare(b.displayName) || a.gameCodeLabels[0].localeCompare(b.gameCodeLabels[0]);
});

const enemyFamilies = new Map();
for (const templateId of allUnitTemplates) {
  const archetype = classify(templateId);
  const weakness = weaknessForArchetype(archetype);
  if (!weakness || isClusterExcluded(templateId)) continue;
  const sourceGroupIds = [...(sourceGroupsByTemplate.get(templateId) ?? [])];
  if (sourceGroupsExcludeClusterSpawn(sourceGroupIds)) continue;

  const familyId = canonicalEnemyFamilyId(templateId);
  const existing = enemyFamilies.get(familyId) ?? {
    familyId,
    engineTemplateIds: [],
    archetypes: new Set(),
    weaknessIds: new Set(),
    spawnPools: new Set(),
    sourceGroupIds: new Set(),
    roles: new Set(),
  };

  existing.engineTemplateIds.push(templateId);
  existing.archetypes.add(archetype);
  existing.weaknessIds.add(weakness);
  for (const pool of spawnPoolsFor(templateId, archetype)) existing.spawnPools.add(pool);
  for (const groupId of sourceGroupIds) existing.sourceGroupIds.add(groupId);
  existing.roles.add(defaultRoleFor(archetype));
  enemyFamilies.set(familyId, existing);
}

const tierOrder = ['easy', 'medium', 'hard'];
const roleOrder = ['boss', 'core', 'support', 'special', 'utility'];

const generatedEnemySpawnables = [...enemyFamilies.values()]
  .map(family => {
    const exemplar = family.engineTemplateIds.includes(family.familyId) ? family.familyId : family.engineTemplateIds[0];
    const isException = family.familyId === TOXIN_REBEL_FAMILY_ID;
    const variantPolicy = isException
      ? 'exception_variant'
      : family.engineTemplateIds.length > 1 ? 'all_equivalent_variants' : 'base_only';

    return {
      id: enemySpawnableIdForTemplate(exemplar),
      label: displayNameFor(family.familyId),
      faction: factionFor(exemplar),
      ...(variantPolicy === 'exception_variant' && generalFor(exemplar) ? { general: generalFor(exemplar) } : {}),
      sourceMetadata: 'Generated from Archipelago UnlockGroup Units in Data/INI/Archipelago.ini.',
      engineTemplateIds: family.engineTemplateIds.sort(),
      variantPolicy,
      variantNotes: variantPolicy === 'all_equivalent_variants'
        ? 'General-prefixed templates are grouped here because the current repo data does not mark them as gameplay-distinct.'
        : variantPolicy === 'exception_variant'
          ? 'Unique enemy-spawnable exception for the Toxin General Rebel. All toxin engine labels remain in this row.'
          : 'Single engine template currently represented for this spawnable.',
      spawnPools: [...family.spawnPools].sort((a, b) => tierOrder.indexOf(a) - tierOrder.indexOf(b)),
      defaultRole: [...family.roles].sort((a, b) => roleOrder.indexOf(a) - roleOrder.indexOf(b))[0],
      clusterWeaknessTagIds: [...family.weaknessIds].sort(),
      traits: [...family.archetypes].sort(),
      designNotes: 'Foundry ID is an authoring key. Spawn/export code must use engineTemplateIds.',
      sourceRefs: ['Data/INI/Archipelago.ini', 'Data/Archipelago/unit_matchup_archetypes.json'],
      schemaVersion: 2,
    };
  })
  .sort((a, b) => a.label.localeCompare(b.label) || a.id.localeCompare(b.id));

const body = `import type { EnemySpawnableUnit, IndividualPlayerUnit } from './types';

const TOXIN_REBEL_FAMILY_ID = 'Toxin_GLAInfantryRebel';
const TOXIN_REBEL_TEMPLATE_IDS = new Set(${JSON.stringify([...TOXIN_REBEL_TEMPLATE_IDS].sort(), null, 2)});
const GENERAL_PREFIXES = ${JSON.stringify(GENERAL_PREFIXES.map(([prefix]) => prefix), null, 2)};

export const generatedArchipelagoCatalogMetadata = {
  generatorVersion: 'archipelago-catalog-v1',
  generatedFrom: [
    'Data/INI/Archipelago.ini',
    'Data/Archipelago/groups.json',
    'Data/Archipelago/template_ingame_names.json',
    'Data/Archipelago/unit_matchup_archetypes.json',
  ],
  playerUnitCount: ${generatedPlayerUnits.length},
  removedNonSpawnablePlayerUnitCount: ${allUnitTemplates.length - playerUnitTemplates.length},
  enemySpawnableCount: ${generatedEnemySpawnables.length},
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
  return \`unit_\${templateId}\`;
}

export function enemySpawnableIdForTemplate(templateId: string): string {
  return \`spawn_\${canonicalEnemyFamilyId(templateId)}\`;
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

export const generatedEnemySpawnables: EnemySpawnableUnit[] = ${JSON.stringify(generatedEnemySpawnables, null, 2)};

export const generatedPlayerUnits: IndividualPlayerUnit[] = ${JSON.stringify(generatedPlayerUnits, null, 2)};
`;

writeFileSync(outFile, body);
console.log(`Generated ${generatedEnemySpawnables.length} enemy spawnables and ${generatedPlayerUnits.length} player units.`);
