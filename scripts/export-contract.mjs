import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import ts from 'typescript';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FIXTURE_PATH = path.join(ROOT, 'src', 'logic', 'fixtures.ts');

const missionIdToMapKey = {
  usa_air_force: 'air_force',
  usa_laser: 'laser',
  usa_superweapon: 'superweapon',
  china_tank: 'tank',
  china_nuke: 'nuke',
  gla_stealth: 'stealth',
  gla_toxin: 'toxin',
  china_boss: 'boss',
};

function parseArgs(argv) {
  const args = { out: null };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--out') {
      if (!argv[index + 1]) {
        throw new Error('--out requires a path');
      }
      args.out = argv[index + 1];
      index += 1;
      continue;
    }
    throw new Error(`Unknown argument: ${arg}`);
  }
  return args;
}

async function loadFixtureData() {
  const source = fs.readFileSync(FIXTURE_PATH, 'utf8');
  const compiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.ES2020,
      target: ts.ScriptTarget.ES2020,
      importsNotUsedAsValues: ts.ImportsNotUsedAsValues.Remove,
    },
    fileName: FIXTURE_PATH,
  }).outputText;

  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'generalsap-logic-foundry-export-'));
  const modulePath = path.join(tempDir, 'fixtures.mjs');
  fs.writeFileSync(modulePath, compiled, 'utf8');
  const module = await import(pathToFileURL(modulePath).href);
  fs.rmSync(tempDir, { recursive: true, force: true });
  return module.foundryFixtureData;
}

function factionScope(scope) {
  if (scope.kind === 'global') {
    return { mode: 'global', faction: null, general: null };
  }
  if (scope.kind === 'shared') {
    return { mode: 'shared', faction: null, general: null };
  }
  if (scope.kind === 'faction') {
    return { mode: 'faction', faction: String(scope.factions?.[0] ?? '').toLowerCase(), general: null };
  }
  if (scope.kind === 'general') {
    return {
      mode: 'general',
      faction: String(scope.factions?.[0] ?? '').toLowerCase(),
      general: String(scope.generals?.[0] ?? ''),
    };
  }
  return { mode: 'shared', faction: null, general: null };
}

function clusterIsDraftOnly(cluster) {
  return cluster.reviewState === 'draft';
}

function mapKeyForMission(missionId, context) {
  const mapKey = missionIdToMapKey[missionId];
  if (!mapKey) {
    throw new Error(`${context}: no AP map key mapping for missionId ${missionId}`);
  }
  return mapKey;
}

function exportPayload(data) {
  const excludedClusters = [];
  const clusters = [];

  for (const cluster of data.clusters) {
    if (clusterIsDraftOnly(cluster)) {
      excludedClusters.push({
        id: cluster.id,
        reason: 'draft_cluster_not_exported',
      });
      continue;
    }
    clusters.push({
      id: cluster.id,
      mapKey: mapKeyForMission(cluster.missionId, cluster.id),
      tier: cluster.tier,
      gate: cluster.gate,
      enemyUnitIds: cluster.enemyUnits.map(unit => unit.enemyUnitId),
      authoredRequirements: {
        requiredWeaknessTagIds: [...cluster.authoredRequirements.requiredWeaknessTagIds],
        rationale: cluster.authoredRequirements.rationale,
      },
    });
  }

  return {
    status: 'dry_run_only',
    scope: 'logic_foundry_dry_run_only',
    schemaName: 'generalszh_logic_foundry_export_v0',
    requirementTags: data.weaknessTags.map(tag => ({
      id: tag.id,
      label: tag.label,
      category: tag.category,
      authorStatus: tag.category === 'experimental' ? 'review_only' : tag.category === 'special' ? 'mission_only' : 'draft',
    })),
    productionFacilities: data.productionFacilities.map(facility => ({
      id: facility.id,
      label: facility.label,
      requiredItemIds: [...facility.requiredItemIds],
      parentFacilityIds: [...facility.parentFacilityIds],
    })),
    playerItems: data.playerUnitItems.map(item => ({
      id: item.id,
      label: item.label,
      kind: item.kind,
      factionScope: factionScope(item.scope),
      requiredFacilityIds: [...item.requiredFacilityIds],
      satisfiesWeaknesses: item.satisfiesWeaknesses.map(weakness => ({
        tagId: weakness.tagId,
        strength: weakness.strength,
        requiredFacilityIds: [...weakness.requiredFacilityIds],
        notes: weakness.notes ?? weakness.conditionText ?? '',
      })),
      missionFloorEffects: item.economyValue
        ? [{ floorKey: 'starting_money', notes: item.economyValue }]
        : item.buffValue
          ? [{ floorKey: 'production', notes: item.buffValue }]
          : [],
    })),
    enemySpawnables: data.enemySpawnableUnits.map(enemy => ({
      id: enemy.id,
      label: enemy.label,
      defaultWeaknessProfile: enemy.defaultWeaknessProfile.map(profile => ({
        tagId: profile.tagId,
        role: profile.defaultRoleWeight,
      })),
      stealth: enemy.hasStealth || enemy.requiresDetectionTagExplicitly,
    })),
    clusters,
    missionSpecialRequirements: data.missionSpecialRequirements.map(requirement => ({
      id: requirement.id,
      mapKey: mapKeyForMission(requirement.missionId, requirement.id),
      stage: requirement.kind === 'defeat' ? 'win' : requirement.kind,
      requiredItemIds: [...requirement.requiredItemIds, ...requirement.requiredGeneralPowerIds],
      requiredWeaknessTagIds: [...requirement.requiredWeaknessTagIds],
      startingMoneyFloor: requirement.economyFloor ?? 'none',
      productionFloor: 'none',
      notes: requirement.rationale,
    })),
    exportNotes: {
      source: 'tools/logic-foundry/src/logic/fixtures.ts',
      excludedClusters,
    },
  };
}

const args = parseArgs(process.argv.slice(2));
const payload = exportPayload(await loadFixtureData());
const json = `${JSON.stringify(payload, null, 2)}\n`;

if (args.out) {
  const outPath = path.resolve(process.cwd(), args.out);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, json, 'utf8');
} else {
  process.stdout.write(json);
}
