import { expect, type Page, test } from '@playwright/test';
import { readFileSync } from 'node:fs';

type BrowserFailure = { type: string; text: string };

async function openFoundry(page: Page): Promise<BrowserFailure[]> {
  const failures: BrowserFailure[] = [];
  page.on('pageerror', error => failures.push({ type: 'pageerror', text: error.message }));
  page.on('console', message => {
    const text = message.text();
    if (message.type() === 'error' && !text.includes('Failed to load resource: the server responded with a status of 404')) {
      failures.push({ type: 'console.error', text });
    }
  });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Logic Foundry' })).toBeVisible();
  await expect(page.getByRole('button', { name: /Dashboard/ })).toBeVisible();
  return failures;
}

async function expectNoBrowserFailures(failures: BrowserFailure[]): Promise<void> {
  expect(failures, failures.map(failure => `${failure.type}: ${failure.text}`).join('\n')).toEqual([]);
}

async function openView(page: Page, name: string): Promise<void> {
  const viewIds: Record<string, string> = {
    Dashboard: 'dashboard',
    'Logic Map': 'logic-map',
    'Enemy Cluster Spawns': 'enemy-spawns',
    'Player Unit Groups': 'player-groups',
    'Individual Player Units': 'player-units',
    'Route Check': 'route-check',
    'Cluster Workshop': 'clusters',
    'Mission Conditions': 'mission',
    'Save Logic': 'export',
    Problems: 'validation',
  };
  const viewId = viewIds[name];
  if (!viewId) throw new Error(`Unknown view: ${name}`);
  await page.locator(`.foundry-nav [data-action="set-view"][data-view="${viewId}"]`).click();
}

async function readApWorldImport(page: Page): Promise<any> {
  return page.evaluate(() => (window as any).__logicFoundry.exportCurrentApWorldImport());
}

async function readFoundryData(page: Page): Promise<any> {
  return page.evaluate(() => (window as any).__logicFoundry.data);
}

async function routeOwnedCount(page: Page): Promise<number> {
  const text = await page.locator('.route-controls .selection-line').innerText();
  const match = text.match(/^(\d+) owned items/);
  expect(match).toBeTruthy();
  return Number(match![1]);
}

test('navigation and logic-map tabs explain both flows', async ({ page }) => {
  const failures = await openFoundry(page);

  await openView(page, 'Dashboard');
  await expect(page.getByRole('heading', { name: 'Enemy clusters and player counters' })).toBeVisible();

  await openView(page, 'Logic Map');
  await expect(page.getByRole('heading', { name: 'How the randomizer keeps the game fair' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Can this player route clear this enemy cluster?' })).toBeVisible();
  await page.getByRole('button', { name: 'Missions And Victory' }).click();
  await expect(page.getByRole('heading', { name: 'Can the player hold, win, unlock Boss, and finish the world?' })).toBeVisible();
  await page.getByRole('button', { name: 'Enemy Clusters' }).click();
  await expect(page.getByText('units you can make')).toBeVisible();

  for (const view of [
    ['Enemy Cluster Spawns', 'Enemy Cluster Spawns'],
    ['Player Unit Groups', 'Player Unit Groups'],
    ['Individual Player Units', 'Individual Player Units'],
    ['Route Check', 'Route Check'],
    ['Cluster Workshop', 'Cluster Workshop'],
    ['Mission Conditions', 'Mission Conditions'],
    ['Save Logic', 'Save Logic'],
    ['Problems', 'Problems'],
  ]) {
    await openView(page, view[0]);
    await expect(page.getByRole('heading', { name: view[1] })).toBeVisible();
  }

  await expectNoBrowserFailures(failures);
});

test('enemy spawnable direct buttons change saved logic', async ({ page }) => {
  const failures = await openFoundry(page);

  await openView(page, 'Enemy Cluster Spawns');
  const firstEnemyId = await page.locator('[data-action="toggle-enemy-select"]').first().getAttribute('data-enemy-id');
  expect(firstEnemyId).toBeTruthy();

  const weaknessButton = page.locator(`[data-action="toggle-enemy-weakness"][data-enemy-id="${firstEnemyId}"]`).first();
  const tagId = await weaknessButton.getAttribute('data-tag-id');
  expect(tagId).toBeTruthy();

  const beforeWeakness = await readApWorldImport(page);
  const beforeEnemy = beforeWeakness.enemySpawnableUnits.find((enemy: any) => enemy.id === firstEnemyId);
  const hadTag = beforeEnemy.clusterWeaknessTagIds.includes(tagId);
  await weaknessButton.click();
  const afterWeakness = await readApWorldImport(page);
  expect(afterWeakness.enemySpawnableUnits.find((enemy: any) => enemy.id === firstEnemyId).clusterWeaknessTagIds.includes(tagId)).toBe(!hadTag);

  const hardButton = page.locator(`[data-action="toggle-enemy-pool"][data-enemy-id="${firstEnemyId}"][data-tier="hard"]`);
  const beforePoolEnemy = afterWeakness.enemySpawnableUnits.find((enemy: any) => enemy.id === firstEnemyId);
  const hadHard = beforePoolEnemy.spawnPools.includes('hard');
  await hardButton.click();
  const afterPool = await readApWorldImport(page);
  expect(afterPool.enemySpawnableUnits.find((enemy: any) => enemy.id === firstEnemyId).spawnPools.includes('hard')).toBe(!hadHard);

  await expectNoBrowserFailures(failures);
});

test('enemy spawnable tabs support select, batch edit, approve, and remove', async ({ page }) => {
  const failures = await openFoundry(page);

  await openView(page, 'Enemy Cluster Spawns');
  const firstEnemySelect = page.locator('[data-action="toggle-enemy-select"]').first();
  const selectedEnemyId = await firstEnemySelect.getAttribute('data-enemy-id');
  const selectedWeaknessId = await page.locator('[data-action="batch-enemy-weakness"]').first().getAttribute('data-tag-id');
  await firstEnemySelect.click();
  await expect(page.getByText('1 enemy units selected')).toBeVisible();
  await page.locator('[data-action="batch-enemy-weakness"]').first().click();
  await page.locator('[data-action="batch-enemy-pool"][data-tier="hard"]').click();
  const editedImport = await readApWorldImport(page);
  const editedEnemy = editedImport.enemySpawnableUnits.find((enemy: any) => enemy.id === selectedEnemyId);
  expect(editedEnemy.spawnPools).toContain('hard');
  expect(editedEnemy.clusterWeaknessTagIds).toContain(selectedWeaknessId);

  await openView(page, 'Enemy Cluster Spawns');
  await page.locator('[data-action="clear-enemy-selection"]').click();
  await expect(page.getByText('0 enemy units selected')).toBeVisible();

  await page.getByRole('button', { name: /Other Game Units/ }).click();
  await expect(page.locator('[data-action="toggle-potential-enemy-select"]').first()).toBeVisible();
  const firstPotential = page.locator('[data-action="toggle-potential-enemy-select"]').first();
  const potentialEnemyId = await firstPotential.getAttribute('data-enemy-id');
  await firstPotential.click();
  await expect(page.getByText('1 game units selected')).toBeVisible();
  await page.locator('[data-action="approve-selected-potential-enemies"][data-tier="easy"]').click();
  const afterApprove = await readApWorldImport(page);
  expect(afterApprove.enemySpawnableUnits.find((enemy: any) => enemy.id === potentialEnemyId)?.spawnPools).toContain('easy');
  await page.getByRole('button', { name: /Approved Units/ }).click();
  const approvedRemove = page.locator(`[data-action="remove-enemy-spawnable"][data-enemy-id="${potentialEnemyId}"]`);
  await expect(approvedRemove).toBeVisible();
  await approvedRemove.click();
  const afterRemove = await readApWorldImport(page);
  expect(afterRemove.enemySpawnableUnits.some((enemy: any) => enemy.id === potentialEnemyId)).toBe(false);

  await expectNoBrowserFailures(failures);
});

test('enemy spawnable select-all and remove-selected update saved logic', async ({ page }) => {
  const failures = await openFoundry(page);

  await openView(page, 'Enemy Cluster Spawns');
  const beforeRemove = await readApWorldImport(page);
  expect(beforeRemove.enemySpawnableUnits.length).toBeGreaterThan(0);

  await page.locator('[data-action="select-filtered-enemies"]').click();
  await expect(page.locator('.selection-line').first()).toContainText(`${beforeRemove.enemySpawnableUnits.length} enemy units selected`);
  await page.locator('[data-action="remove-selected-enemies"]').click();

  const afterRemove = await readApWorldImport(page);
  expect(afterRemove.enemySpawnableUnits).toHaveLength(0);
  await expect(page.locator('.selection-line').first()).toContainText('0 enemy units selected');

  await expectNoBrowserFailures(failures);
});

test('potential enemy pool supports select-filtered, clear, and one-click approval', async ({ page }) => {
  const failures = await openFoundry(page);

  await openView(page, 'Enemy Cluster Spawns');
  await page.getByRole('button', { name: /Other Game Units/ }).click();

  await page.locator('[data-action="select-filtered-potential-enemies"]').click();
  await expect(page.locator('.selection-line').first()).not.toContainText('0 game units selected');
  await page.locator('[data-action="clear-potential-enemy-selection"]').click();
  await expect(page.locator('.selection-line').first()).toContainText('0 game units selected');

  const potentialId = await page.locator('[data-action="approve-potential-enemy"][data-tier="medium"]').first().getAttribute('data-enemy-id');
  expect(potentialId).toBeTruthy();
  await page.locator('[data-action="approve-potential-enemy"][data-tier="medium"]').first().click();

  const afterApprove = await readApWorldImport(page);
  const approvedEnemy = afterApprove.enemySpawnableUnits.find((enemy: any) => enemy.id === potentialId);
  expect(approvedEnemy.spawnPools).toContain('medium');
  expect(approvedEnemy.engineTemplateIds.length).toBeGreaterThan(0);

  await expectNoBrowserFailures(failures);
});

test('player unit groups and individual units mutate through visible controls', async ({ page }) => {
  const failures = await openFoundry(page);

  await openView(page, 'Player Unit Groups');
  await page.locator('[data-action="set-selected-group"]').nth(1).click();
  const groupId = await page.locator('[data-action="set-selected-group"]').nth(1).getAttribute('data-group-id');
  const tagId = await page.locator('[data-action="toggle-group-weakness"]').first().getAttribute('data-tag-id');
  await page.locator('[data-action="toggle-group-weakness"]').first().click();
  await expect(page.locator('.coverage-cell').first()).toBeVisible();

  await openView(page, 'Individual Player Units');
  await page.locator('input[data-filter="player-unit"]').fill('Ranger');
  await page.locator('[data-action="select-filtered-player-units"]').click();
  await expect(page.getByText(/player units selected/)).toBeVisible();
  await page.locator('[data-action="batch-assign-units"]').first().click();
  const exportAfterGroupEdit = await readApWorldImport(page);
  const editedGroup = exportAfterGroupEdit.playerUnitGroups.find((group: any) => group.id === groupId);
  expect(editedGroup.coveredWeaknessTagIds).toContain(tagId);
  expect(exportAfterGroupEdit.unitBuildRules.some((rule: any) => rule.allRequiredItemIds.length > 0)).toBe(true);

  await openView(page, 'Individual Player Units');
  await page.locator('[data-action="clear-player-unit-selection"]').click();
  await expect(page.getByText('0 player units selected')).toBeVisible();

  await expectNoBrowserFailures(failures);
});

test('individual player unit direct group toggle keeps both sides in saved logic', async ({ page }) => {
  const failures = await openFoundry(page);

  await openView(page, 'Individual Player Units');
  const unitSelect = page.locator('[data-action="toggle-player-unit-select"]').first();
  const unitId = await unitSelect.getAttribute('data-unit-id');
  expect(unitId).toBeTruthy();
  await unitSelect.click();
  await expect(page.locator('.selection-line').first()).toContainText('1 player units selected');

  const groupButton = page.locator(`[data-action="toggle-unit-group"][data-unit-id="${unitId}"]`).first();
  const groupId = await groupButton.getAttribute('data-group-id');
  expect(groupId).toBeTruthy();
  const beforeToggle = await readFoundryData(page);
  const hadGroup = beforeToggle.playerUnits.find((unit: any) => unit.id === unitId).unitGroupIds.includes(groupId);

  await groupButton.click();
  const afterToggle = await readFoundryData(page);
  const unitRule = afterToggle.playerUnits.find((unit: any) => unit.id === unitId);
  const groupRule = afterToggle.playerUnitGroups.find((group: any) => group.id === groupId);
  expect(unitRule.unitGroupIds.includes(groupId)).toBe(!hadGroup);
  expect(groupRule.unitIds.includes(unitId)).toBe(!hadGroup);

  await expectNoBrowserFailures(failures);
});

test('route check marks owned units and shows cluster readiness', async ({ page }) => {
  const failures = await openFoundry(page);

  await openView(page, 'Route Check');
  await expect(page.getByRole('heading', { name: 'Route Check' })).toBeVisible();
  await page.locator('[data-action="route-preset"][data-preset="everything"]').click();
  await expect(page.getByText(/owned items marked/)).toBeVisible();
  await expect(page.locator('.coverage-cell.covered').first()).toBeVisible();
  await expect(page.locator('[data-action="toggle-route-unit"]').first()).toBeVisible();
  await expect(page.locator('tbody .status-pill.info').first()).toBeVisible();
  await page.locator('[data-action="toggle-route-unit"]').first().click();
  await expect(page.locator('.foundry-main')).toBeVisible();
  await page.locator('[data-action="route-preset"][data-preset="none"]').click();
  await expect(page.getByText('0 owned items marked for USA Air Force')).toBeVisible();

  await expectNoBrowserFailures(failures);
});

test('route check army fields, building preset, and owned item chips stay wired', async ({ page }) => {
  const failures = await openFoundry(page);

  await openView(page, 'Route Check');
  await page.locator('select[data-route-field="faction"]').selectOption('GLA');
  await page.locator('select[data-route-field="mode"]').selectOption('general_specific');
  expect(await routeOwnedCount(page)).toBe(0);

  await page.locator('[data-action="route-preset"][data-preset="buildings"]').click();
  const buildingCount = await routeOwnedCount(page);
  expect(buildingCount).toBeGreaterThan(0);
  await expect(page.locator('[data-action="toggle-route-item"]').first()).toBeVisible();

  await page.locator('[data-action="toggle-route-item"]').first().click();
  expect(await routeOwnedCount(page)).toBe(buildingCount - 1);

  await expectNoBrowserFailures(failures);
});

test('cluster workshop supports enemy assignment, tier gates, requirements, rationale, and removal', async ({ page }) => {
  const failures = await openFoundry(page);

  await openView(page, 'Enemy Cluster Spawns');
  await page.locator('[data-action="toggle-enemy-select"]').first().click();
  await openView(page, 'Cluster Workshop');
  const clusterId = await page.locator('[data-action="batch-add-enemies-to-cluster"][data-role="core"]').first().getAttribute('data-cluster-id');

  await page.locator('[data-action="batch-add-enemies-to-cluster"][data-role="core"]').first().click();
  await expect(page.locator('[data-action="remove-cluster-unit"]').first()).toBeVisible();

  await page.locator('select[data-cluster-field="tier"]').selectOption('medium');
  await page.locator('select[data-cluster-field="gate"]').selectOption('mission_hold');
  await page.locator('[data-action="toggle-cluster-tag"]').first().click();
  await page.locator('textarea[data-cluster-rationale]').fill('Automated smoke rationale.');
  await expect(page.locator('textarea[data-cluster-rationale]')).toHaveValue('Automated smoke rationale.');
  const exportAfterClusterEdit = await readApWorldImport(page);
  const editedClusterRule = exportAfterClusterEdit.clusterAccessRules.find((rule: any) => rule.clusterId === clusterId);
  const editedCluster = exportAfterClusterEdit.clusters.find((cluster: any) => cluster.id === clusterId);
  expect(editedClusterRule.gate).toBe('mission_hold');
  expect(editedClusterRule.tier).toBe('medium');
  expect(editedCluster.authoredRequirements.rationale).toBe('Automated smoke rationale.');

  await openView(page, 'Cluster Workshop');
  await page.locator('[data-action="remove-cluster-unit"]').first().click();

  await expectNoBrowserFailures(failures);
});

test('problem focus, save preview, and reset remain wired', async ({ page }) => {
  const failures = await openFoundry(page);

  await openView(page, 'Save Logic');
  const exportText = await page.locator('textarea.export-preview').inputValue();
  const exportJson = JSON.parse(exportText);
  expect(exportJson.kind).toBe('generalsap_logic_foundry_ap_world_import');
  expect(exportJson.importSemantics.sourceOfTruth).toBe('clusters[].authoredRequirements.requiredWeaknessTagIds');
  expect(exportJson.clusterAccessRules[0].sourceOfTruth).toBe('authored');
  expect(exportJson.unitBuildRules[0].allRequiredItemIds.length).toBeGreaterThan(0);
  expect(exportJson.apWorldImplementationChecklist).toEqual(expect.arrayContaining([
    expect.stringContaining('allRequiredItemIds'),
  ]));
  expect(exportJson.validationSummary).toBeTruthy();

  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.locator('[data-action="download-export"]').click(),
  ]);
  expect(download.suggestedFilename()).toBe('generalsap-logic-foundry-ap-world-import.json');
  const downloadPath = await download.path();
  expect(downloadPath).toBeTruthy();
  const downloadedJson = JSON.parse(readFileSync(downloadPath!, 'utf8'));
  expect(downloadedJson.kind).toBe(exportJson.kind);
  expect(downloadedJson.importSemantics.sourceOfTruth).toBe(exportJson.importSemantics.sourceOfTruth);

  await openView(page, 'Problems');
  const issueRows = page.locator('[data-action="focus-issue"]');
  if (await issueRows.count()) {
    await issueRows.first().click();
    await expect(page.locator('.foundry-main')).toBeVisible();
  }

  await page.locator('[data-action="reset-fixtures"]').click();
  await expect(page.locator('.foundry-main')).toBeVisible();

  await expectNoBrowserFailures(failures);
});

test('known data-action handlers stay represented in rendered UI', async ({ page }) => {
  const failures = await openFoundry(page);
  const seen = new Set<string>();
  async function collectActions(): Promise<void> {
    const actions = await page.locator('[data-action]').evaluateAll(elements => (
      [...new Set(elements.map(element => (element as HTMLElement).dataset.action).filter(Boolean))] as string[]
    ));
    for (const action of actions) seen.add(action);
  }

  for (const view of [
    'Dashboard',
    'Logic Map',
    'Enemy Cluster Spawns',
    'Player Unit Groups',
    'Individual Player Units',
    'Route Check',
    'Cluster Workshop',
    'Mission Conditions',
    'Save Logic',
    'Problems',
  ]) {
    await openView(page, view);
    await collectActions();
    if (view === 'Logic Map') {
      await page.getByRole('button', { name: 'Missions And Victory' }).click();
      await collectActions();
      await page.getByRole('button', { name: 'Enemy Clusters' }).click();
      await collectActions();
    }
    if (view === 'Enemy Cluster Spawns') {
      await page.getByRole('button', { name: /Other Game Units/ }).click();
      await collectActions();
      await page.getByRole('button', { name: /Approved Units/ }).click();
      await collectActions();
    }
    if (view === 'Route Check') {
      await page.locator('[data-action="route-preset"][data-preset="everything"]').click();
      await collectActions();
    }
  }

  expect([...seen].sort()).toEqual(expect.arrayContaining([
    'approve-potential-enemy',
    'approve-selected-potential-enemies',
    'batch-add-enemies-to-cluster',
    'batch-assign-units',
    'batch-enemy-pool',
    'batch-enemy-weakness',
    'clear-enemy-selection',
    'clear-player-unit-selection',
    'clear-potential-enemy-selection',
    'download-export',
    'remove-cluster-unit',
    'remove-enemy-spawnable',
    'remove-selected-enemies',
    'reset-fixtures',
    'route-preset',
    'select-cluster',
    'select-filtered-enemies',
    'select-filtered-player-units',
    'select-filtered-potential-enemies',
    'set-enemy-spawn-panel',
    'set-logic-map-panel',
    'set-selected-group',
    'set-view',
    'toggle-cluster-tag',
    'toggle-enemy-pool',
    'toggle-enemy-select',
    'toggle-enemy-weakness',
    'toggle-group-weakness',
    'toggle-player-unit-select',
    'toggle-potential-enemy-select',
    'toggle-route-item',
    'toggle-route-unit',
    'toggle-unit-group',
  ]));

  await expectNoBrowserFailures(failures);
});
