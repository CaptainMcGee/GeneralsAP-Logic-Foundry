import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const defaultSourcePath = resolve(
  fileURLToPath(new URL('.', import.meta.url)),
  '../../../Data/Archipelago/logic_foundry_ap_world_import.json',
);

function fail(message) {
  throw new Error(message);
}

function expectArray(value, label) {
  if (!Array.isArray(value)) fail(`${label} must be an array.`);
  return value;
}

function expectString(value, label) {
  if (typeof value !== 'string' || value.length === 0) fail(`${label} must be a non-empty string.`);
  return value;
}

export function validateAuthoredSourceShape(source, sourcePath = defaultSourcePath) {
  if (!source || typeof source !== 'object') fail('Source must be a JSON object.');
  if (source.kind !== 'generalsap_logic_foundry_ap_world_import') fail('kind must be generalsap_logic_foundry_ap_world_import.');
  if (source.generatedBy !== 'tools/logic-foundry') fail('generatedBy must be tools/logic-foundry.');
  if (source.importSemantics?.sourceOfTruth !== 'clusters[].authoredRequirements.requiredWeaknessTagIds') {
    fail('importSemantics.sourceOfTruth must point at authored cluster requirements.');
  }
  if (!source.importSemantics?.routePolicy?.includes('CollectionState')) fail('routePolicy must name CollectionState.');
  if (!source.importSemantics?.productionPolicy?.includes('allRequiredItemIds')) fail('productionPolicy must name allRequiredItemIds.');
  if (source.validationSummary?.blocker !== 0) fail('validationSummary.blocker must be 0 for committed source.');

  const routeModes = expectArray(source.routeModes, 'routeModes').map(mode => mode.id);
  for (const mode of ['faction_shared', 'general_specific', 'abstract_shared']) {
    if (!routeModes.includes(mode)) fail(`routeModes must include ${mode}.`);
  }

  const clusters = expectArray(source.clusterAccessRules, 'clusterAccessRules');
  if (clusters.length === 0) fail('clusterAccessRules must not be empty.');
  for (const cluster of clusters) {
    expectString(cluster.clusterId, 'clusterAccessRules[].clusterId');
    if (cluster.sourceOfTruth !== 'authored') fail(`${cluster.clusterId} must use authored sourceOfTruth.`);
    expectArray(cluster.authoredWeaknessTagIds, `${cluster.clusterId}.authoredWeaknessTagIds`);
    if (cluster.apRule?.derivedWeaknessesAreMetadataOnly !== true) {
      fail(`${cluster.clusterId} must mark derived weaknesses as metadata only.`);
    }
  }

  const unitRules = expectArray(source.unitBuildRules, 'unitBuildRules');
  if (unitRules.length === 0) fail('unitBuildRules must not be empty.');
  for (const rule of unitRules) {
    expectString(rule.unitId, 'unitBuildRules[].unitId');
    const requiredItemIds = expectArray(rule.requiredItemIds, `${rule.unitId}.requiredItemIds`);
    const allRequiredItemIds = expectArray(rule.allRequiredItemIds, `${rule.unitId}.allRequiredItemIds`);
    if (requiredItemIds.length === 0) fail(`${rule.unitId} must have at least one AP unit item.`);
    for (const itemId of requiredItemIds) {
      if (!allRequiredItemIds.includes(itemId)) fail(`${rule.unitId} allRequiredItemIds must include ${itemId}.`);
    }
  }

  const facilities = expectArray(source.productionFacilities, 'productionFacilities');
  for (const facility of facilities) {
    expectString(facility.id, 'productionFacilities[].id');
    if (!Array.isArray(facility.requiredItemIds) || facility.requiredItemIds.length === 0) {
      fail(`${facility.id} must have requiredItemIds.`);
    }
  }

  const mainMissions = expectArray(source.missions, 'missions').filter(mission => !mission.isBoss);
  const bossMission = source.missions.find(mission => mission.isBoss);
  if (mainMissions.length !== 7) fail('Exactly seven non-boss challenge missions are required.');
  if (!bossMission || bossMission.id !== 'boss') fail('Boss mission must be present with id boss.');
  if (bossMission.victoryMedalItemName !== undefined) fail('Boss mission must not have a medal item.');
  if (source.worldGoal?.bossMissionId !== 'boss') fail('worldGoal.bossMissionId must be boss.');
  if (source.worldGoal?.finalVictoryEventName !== 'Victory') fail('worldGoal.finalVictoryEventName must be Victory.');
  if (!Array.isArray(source.worldGoal?.requiredMedalItemNames) || source.worldGoal.requiredMedalItemNames.length !== 7) {
    fail('worldGoal must require seven General Medal items.');
  }

  return {
    sourcePath,
    clusters: clusters.length,
    unitBuildRules: unitRules.length,
    missions: source.missions.length,
  };
}

export function readAndValidateAuthoredSource(sourcePath = defaultSourcePath) {
  const text = readFileSync(sourcePath, 'utf8');
  const parsed = JSON.parse(text);
  return {
    parsed,
    summary: validateAuthoredSourceShape(parsed, sourcePath),
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const sourcePath = resolve(process.argv[2] ?? defaultSourcePath);
  const { summary } = readAndValidateAuthoredSource(sourcePath);
  console.log(`valid ${summary.sourcePath}`);
  console.log(`clusters=${summary.clusters} unitBuildRules=${summary.unitBuildRules} missions=${summary.missions}`);
}
