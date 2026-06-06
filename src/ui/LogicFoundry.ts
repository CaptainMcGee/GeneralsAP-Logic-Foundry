import { cloneFoundryFixtureData } from '../logic/fixtures';
import { enemySpawnableIdForTemplate } from '../logic/generatedArchipelagoCatalog';
import { refreshDerivedWeaknesses } from '../logic/derivation';
import { buildApWorldImport } from '../logic/exportContract';
import {
  AP_LOCATION_NAMESPACE_BASE,
  AP_LOGIC_MODEL,
  AP_MAP_SLOTS,
  AP_SLOT_DATA_VERSION,
  missionDefinitions,
  routeModeDefinitions,
  worldGoalDefinition,
} from '../logic/apContract';
import {
  countIssuesBySeverity,
  coverageStateForTag,
  unitsForGroup,
  validateLogicData,
} from '../logic/validation';
import {
  clusterRouteCheck,
  groupRouteCheck,
  routeOwnedItemsForEverything,
  routeOwnedItemsForFacilities,
  unitRouteCheck,
  weaknessRouteCheck,
} from '../logic/routeCheck';
import type {
  ClusterDefinition,
  ClusterGate,
  ClusterTier,
  ClusterWeaknessTag,
  EnemyClusterRole,
  EnemySpawnableUnit,
  Faction,
  IndividualPlayerUnit,
  LogicDataSet,
  PlayerUnitCategory,
  PlayerUnitGroup,
  ProductionFacility,
  RouteScope,
  RouteYamlMode,
  ValidationSeverity,
  ValidationWarning,
} from '../logic/types';

type FoundryView =
  | 'dashboard'
  | 'logic-map'
  | 'enemy-spawns'
  | 'player-groups'
  | 'player-units'
  | 'route-check'
  | 'clusters'
  | 'mission'
  | 'export'
  | 'validation';

type EnemySpawnPanel = 'approved' | 'potential';
type LogicMapPanel = 'clusters' | 'mission-goal';

interface PotentialEnemySpawnable {
  id: string;
  label: string;
  faction: IndividualPlayerUnit['faction'];
  general?: string;
  category: PlayerUnitCategory;
  kind: IndividualPlayerUnit['kind'];
  engineTemplateIds: string[];
  sourceUnitIds: string[];
  sourceUnlockGroupIds: string[];
  defaultRole: EnemyClusterRole;
  clusterWeaknessTagIds: string[];
  traits: string[];
  sourceRefs: string[];
}

const VIEW_LABELS: Record<FoundryView, string> = {
  dashboard: 'Dashboard',
  'logic-map': 'Logic Map',
  'enemy-spawns': 'Enemy Cluster Spawns',
  'player-groups': 'Player Unit Groups',
  'player-units': 'Individual Player Units',
  'route-check': 'Route Check',
  clusters: 'Cluster Workshop',
  mission: 'Mission Conditions',
  export: 'Save Logic',
  validation: 'Problems',
};

const SEVERITY_ORDER: Record<ValidationSeverity, number> = {
  blocker: 0,
  warning: 1,
  info: 2,
};

const TIER_OPTIONS: ClusterTier[] = ['easy', 'medium', 'hard'];
const GATE_OPTIONS: ClusterGate[] = ['none', 'mission_hold', 'mission_win', 'mission_defeat', 'special'];
const ROLE_ORDER: EnemyClusterRole[] = ['core', 'boss', 'support', 'special', 'utility'];
const PLAYER_UNIT_CATEGORY_ORDER: PlayerUnitCategory[] = [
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
const PLAYER_UNIT_CATEGORY_LABELS: Record<PlayerUnitCategory, string> = {
  rifle_infantry: 'Rifle Infantry',
  rocket_infantry: 'Rocket Infantry',
  misc_infantry: 'Misc. Infantry',
  light_vehicle: 'Light Vehicles',
  tank: 'Tanks',
  anti_air_vehicle: 'Machine Gun / AA Vehicles',
  artillery: 'Artillery',
  aircraft: 'Air Units',
  misc_vehicle: 'Misc. Vehicles',
};

export interface LogicFoundryOptions {
  showLauncher?: boolean;
  allowClose?: boolean;
}

interface LogicFoundryWindow extends Window {
  __logicFoundry?: LogicFoundry;
}

export class LogicFoundry {
  private launcher: HTMLButtonElement | null = null;
  private root: HTMLDivElement;
  private data: LogicDataSet;
  private issues: ValidationWarning[] = [];
  private activeView: FoundryView = 'dashboard';
  private selectedClusterId = '';
  private selectedGroupId = '';
  private selectedEnemyIds = new Set<string>();
  private selectedPotentialEnemyIds = new Set<string>();
  private selectedPlayerUnitIds = new Set<string>();
  private enemyFilter = '';
  private playerUnitFilter = '';
  private enemySpawnPanel: EnemySpawnPanel = 'approved';
  private logicMapPanel: LogicMapPanel = 'clusters';
  private routeFaction: Faction = 'USA';
  private routeGeneral = '';
  private routeMode: RouteYamlMode = 'general_specific';
  private routeOwnedItemIds = new Set<string>();
  private allowClose = true;
  private readonly storageKey = 'ap_logic_foundry_fixture_v3_ap_contract';

  constructor(options: LogicFoundryOptions = {}) {
    const showLauncher = options.showLauncher ?? true;
    this.allowClose = options.allowClose ?? true;
    this.data = this.loadData();
    this.refreshDerivedAndIssues();
    this.selectedClusterId = this.data.clusters[0]?.id ?? '';
    this.selectedGroupId = this.data.playerUnitGroups[0]?.id ?? '';
    this.routeGeneral = this.generalsForFaction(this.routeFaction)[0] ?? '';
    this.injectStyles();

    if (showLauncher) {
      this.launcher = document.createElement('button');
      this.launcher.id = 'logic-foundry-launcher';
      this.launcher.type = 'button';
      this.launcher.textContent = 'Logic Foundry';
      this.launcher.addEventListener('click', () => this.open());
      document.body.appendChild(this.launcher);
    }

    this.root = document.createElement('div');
    this.root.id = 'logic-foundry';
    this.root.className = 'hidden';
    document.body.appendChild(this.root);
    (window as LogicFoundryWindow).__logicFoundry = this;
  }

  open(): void {
    this.root.classList.remove('hidden');
    this.render();
  }

  close(): void {
    this.root.classList.add('hidden');
  }

  private loadData(): LogicDataSet {
    const saved = localStorage.getItem(this.storageKey);
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as LogicDataSet;
        if (parsed.schemaVersion === 2 && Array.isArray(parsed.clusterWeaknessTags)) {
          return this.withApContractDefaults(parsed);
        }
      } catch {
        localStorage.removeItem(this.storageKey);
      }
    }
    return this.withApContractDefaults(cloneFoundryFixtureData());
  }

  private withApContractDefaults(data: LogicDataSet): LogicDataSet {
    return {
      ...data,
      routeModes: Array.isArray(data.routeModes) && data.routeModes.length > 0 ? data.routeModes : routeModeDefinitions(),
      missions: Array.isArray(data.missions) && data.missions.length > 0 ? data.missions : missionDefinitions(),
      worldGoal: data.worldGoal ?? worldGoalDefinition(),
    };
  }

  private apWorldImportShape(): ReturnType<typeof buildApWorldImport> {
    return buildApWorldImport(this.data, this.issues);
  }

  exportCurrentApWorldImport(): ReturnType<typeof buildApWorldImport> {
    this.refreshDerivedAndIssues();
    return this.apWorldImportShape();
  }

  private downloadExport(): void {
    const blob = new Blob([JSON.stringify(this.apWorldImportShape(), null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'generalsap-logic-foundry-ap-world-import.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  private persist(): void {
    localStorage.setItem(this.storageKey, JSON.stringify(this.data));
  }

  private resetFixtures(): void {
    this.data = cloneFoundryFixtureData();
    this.selectedEnemyIds.clear();
    this.selectedPlayerUnitIds.clear();
    this.routeOwnedItemIds.clear();
    this.selectedClusterId = this.data.clusters[0]?.id ?? '';
    this.selectedGroupId = this.data.playerUnitGroups[0]?.id ?? '';
    this.routeGeneral = this.generalsForFaction(this.routeFaction)[0] ?? '';
    this.persist();
    this.refreshDerivedAndIssues();
    this.render();
  }

  private refreshDerivedAndIssues(): void {
    this.data.clusters = refreshDerivedWeaknesses(this.data.clusters, this.data.enemySpawnableUnits);
    this.syncGroupMembership();
    this.issues = validateLogicData(this.data).sort((a, b) => {
      const severity = SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity];
      if (severity !== 0) return severity;
      return a.entityId.localeCompare(b.entityId);
    });
  }

  private syncGroupMembership(): void {
    for (const group of this.data.playerUnitGroups) {
      group.unitIds = [...new Set(group.unitIds)];
    }
    for (const unit of this.data.playerUnits) {
      unit.unitGroupIds = [...new Set(unit.unitGroupIds)];
      for (const groupId of unit.unitGroupIds) {
        const group = this.groupById(groupId);
        if (group && !group.unitIds.includes(unit.id)) group.unitIds.push(unit.id);
      }
    }
    for (const group of this.data.playerUnitGroups) {
      for (const unitId of group.unitIds) {
        const unit = this.unitById(unitId);
        if (unit && !unit.unitGroupIds.includes(group.id)) unit.unitGroupIds.push(group.id);
      }
    }
  }

  private render(): void {
    this.refreshDerivedAndIssues();
    const counts = countIssuesBySeverity(this.issues);
    this.root.innerHTML = `
      <div class="foundry-shell">
        <header class="foundry-header">
          <div>
            <div class="foundry-kicker">GeneralsAP</div>
            <h1>Logic Foundry</h1>
          </div>
          <div class="foundry-header-meta">
            <span class="status-pill blocker">${counts.blocker} blocker</span>
            <span class="status-pill warning">${counts.warning} warning</span>
            <span class="status-pill info">${counts.info} info</span>
            <button type="button" class="foundry-secondary" data-action="reset-fixtures">Reset Fixture</button>
            ${this.allowClose ? '<button type="button" class="foundry-close" data-action="close">Close</button>' : ''}
          </div>
        </header>
        <aside class="foundry-nav">
          ${this.renderNav()}
        </aside>
        <main class="foundry-main">
          ${this.renderActiveView()}
        </main>
        <aside class="foundry-review">
          ${this.renderValidationSidebar()}
        </aside>
      </div>
    `;
    this.bindEvents();
  }

  private bindEvents(): void {
    this.root.onclick = (event) => {
      const target = event.target as HTMLElement;
      const actionEl = target.closest<HTMLElement>('[data-action]');
      if (!actionEl) return;

      const action = actionEl.dataset.action;
      if (action === 'close') return this.close();
      if (action === 'reset-fixtures') return this.resetFixtures();
      if (action === 'download-export') return this.downloadExport();
      if (action === 'set-view') return this.setView(actionEl.dataset.view as FoundryView);
      if (action === 'focus-issue') return this.focusIssue(actionEl.dataset.issueId ?? '');
      if (action === 'set-logic-map-panel') return this.setLogicMapPanel(actionEl.dataset.panel as LogicMapPanel);

      if (action === 'set-enemy-spawn-panel') return this.setEnemySpawnPanel(actionEl.dataset.panel as EnemySpawnPanel);
      if (action === 'toggle-enemy-select') return this.toggleEnemySelection(actionEl.dataset.enemyId ?? '');
      if (action === 'select-filtered-enemies') return this.selectFilteredEnemies();
      if (action === 'clear-enemy-selection') return this.clearEnemySelection();
      if (action === 'toggle-enemy-weakness') return this.toggleEnemyWeakness(actionEl.dataset.enemyId ?? '', actionEl.dataset.tagId ?? '');
      if (action === 'toggle-enemy-pool') return this.toggleEnemyPool(actionEl.dataset.enemyId ?? '', actionEl.dataset.tier as ClusterTier);
      if (action === 'batch-enemy-weakness') return this.batchEnemyWeakness(actionEl.dataset.tagId ?? '');
      if (action === 'batch-enemy-pool') return this.batchEnemyPool(actionEl.dataset.tier as ClusterTier);
      if (action === 'remove-enemy-spawnable') return this.removeEnemySpawnable(actionEl.dataset.enemyId ?? '');
      if (action === 'remove-selected-enemies') return this.removeSelectedEnemies();
      if (action === 'toggle-potential-enemy-select') return this.togglePotentialEnemySelection(actionEl.dataset.enemyId ?? '');
      if (action === 'select-filtered-potential-enemies') return this.selectFilteredPotentialEnemies();
      if (action === 'clear-potential-enemy-selection') return this.clearPotentialEnemySelection();
      if (action === 'approve-potential-enemy') return this.approvePotentialEnemy(actionEl.dataset.enemyId ?? '', actionEl.dataset.tier as ClusterTier);
      if (action === 'approve-selected-potential-enemies') return this.approveSelectedPotentialEnemies(actionEl.dataset.tier as ClusterTier);

      if (action === 'set-selected-group') return this.setSelectedGroup(actionEl.dataset.groupId ?? '');
      if (action === 'toggle-group-weakness') return this.toggleGroupWeakness(actionEl.dataset.groupId ?? '', actionEl.dataset.tagId ?? '');
      if (action === 'toggle-player-unit-select') return this.togglePlayerUnitSelection(actionEl.dataset.unitId ?? '');
      if (action === 'select-filtered-player-units') return this.selectFilteredPlayerUnits();
      if (action === 'clear-player-unit-selection') return this.clearPlayerUnitSelection();
      if (action === 'toggle-unit-group') return this.toggleUnitGroup(actionEl.dataset.unitId ?? '', actionEl.dataset.groupId ?? '');
      if (action === 'batch-assign-units') return this.batchAssignUnits(actionEl.dataset.groupId ?? '');
      if (action === 'route-preset') return this.applyRoutePreset(actionEl.dataset.preset ?? '');
      if (action === 'toggle-route-unit') return this.toggleRouteUnitItems(actionEl.dataset.unitId ?? '');
      if (action === 'toggle-route-item') return this.toggleRouteItem(actionEl.dataset.itemId ?? '');

      if (action === 'select-cluster') return this.selectCluster(actionEl.dataset.clusterId ?? '');
      if (action === 'toggle-cluster-tag') return this.toggleClusterTag(actionEl.dataset.clusterId ?? '', actionEl.dataset.tagId ?? '');
      if (action === 'batch-add-enemies-to-cluster') {
        return this.batchAddEnemiesToCluster(actionEl.dataset.clusterId ?? '', actionEl.dataset.role as EnemyClusterRole);
      }
      if (action === 'remove-cluster-unit') {
        return this.removeClusterUnit(actionEl.dataset.clusterId ?? '', actionEl.dataset.enemyId ?? '', actionEl.dataset.role as EnemyClusterRole);
      }
    };

    this.root.oninput = (event) => {
      const target = event.target as HTMLElement;
      if (target instanceof HTMLInputElement && target.dataset.filter === 'enemy') {
        this.enemyFilter = target.value;
        this.render();
        this.restoreFilterFocus('enemy', this.enemyFilter.length);
      }
      if (target instanceof HTMLInputElement && target.dataset.filter === 'player-unit') {
        this.playerUnitFilter = target.value;
        this.render();
        this.restoreFilterFocus('player-unit', this.playerUnitFilter.length);
      }
      if (target instanceof HTMLTextAreaElement && target.dataset.clusterRationale) {
        this.updateClusterRationale(target.dataset.clusterId ?? '', target.value, false);
      }
    };

    this.root.onchange = (event) => {
      const target = event.target as HTMLElement;
      if (target instanceof HTMLSelectElement && target.dataset.clusterField) {
        this.updateClusterField(target.dataset.clusterId ?? '', target.dataset.clusterField, target.value);
      }
      if (target instanceof HTMLSelectElement && target.dataset.routeField) {
        this.updateRouteField(target.dataset.routeField, target.value);
      }
      if (target instanceof HTMLTextAreaElement && target.dataset.clusterRationale) {
        this.updateClusterRationale(target.dataset.clusterId ?? '', target.value);
      }
    };
  }

  private setView(view: FoundryView): void {
    this.activeView = view;
    this.render();
  }

  private setLogicMapPanel(panel: LogicMapPanel): void {
    if (panel !== 'clusters' && panel !== 'mission-goal') return;
    this.logicMapPanel = panel;
    this.render();
  }

  private focusIssue(issueId: string): void {
    const issue = this.issues.find(candidate => candidate.id === issueId);
    if (!issue) return;
    if (issue.entityType === 'cluster') {
      this.selectedClusterId = issue.entityId;
      this.activeView = 'clusters';
    } else if (issue.entityType === 'enemy_spawnable') {
      this.activeView = 'enemy-spawns';
    } else if (issue.entityType === 'player_unit_group' || issue.entityType === 'cluster_weakness') {
      if (issue.entityType === 'player_unit_group') this.selectedGroupId = issue.entityId;
      this.activeView = 'player-groups';
    } else if (issue.entityType === 'player_unit' || issue.entityType === 'production_facility') {
      this.activeView = 'player-units';
    } else if (issue.entityType === 'mission_condition' || issue.entityType === 'mission_logic') {
      this.activeView = 'mission';
    } else if (issue.entityType === 'mission' || issue.entityType === 'world_goal' || issue.entityType === 'ap_contract') {
      this.activeView = 'logic-map';
    } else {
      this.activeView = 'validation';
    }
    this.render();
  }

  private toggleEnemySelection(enemyId: string): void {
    if (!enemyId) return;
    if (this.selectedEnemyIds.has(enemyId)) this.selectedEnemyIds.delete(enemyId);
    else this.selectedEnemyIds.add(enemyId);
    this.render();
  }

  private selectFilteredEnemies(): void {
    for (const enemy of this.filteredEnemies()) this.selectedEnemyIds.add(enemy.id);
    this.render();
  }

  private clearEnemySelection(): void {
    this.selectedEnemyIds.clear();
    this.render();
  }

  private setEnemySpawnPanel(panel: EnemySpawnPanel): void {
    if (panel !== 'approved' && panel !== 'potential') return;
    this.enemySpawnPanel = panel;
    this.render();
  }

  private toggleEnemyWeakness(enemyId: string, tagId: string): void {
    const enemy = this.enemyById(enemyId);
    if (!enemy || !tagId) return;
    const idx = enemy.clusterWeaknessTagIds.indexOf(tagId);
    if (idx >= 0) enemy.clusterWeaknessTagIds.splice(idx, 1);
    else enemy.clusterWeaknessTagIds.push(tagId);
    this.persist();
    this.render();
  }

  private toggleEnemyPool(enemyId: string, tier: ClusterTier): void {
    const enemy = this.enemyById(enemyId);
    if (!enemy || !tier) return;
    const idx = enemy.spawnPools.indexOf(tier);
    if (idx >= 0) enemy.spawnPools.splice(idx, 1);
    else enemy.spawnPools.push(tier);
    enemy.spawnPools.sort((a, b) => TIER_OPTIONS.indexOf(a) - TIER_OPTIONS.indexOf(b));
    this.persist();
    this.render();
  }

  private batchEnemyWeakness(tagId: string): void {
    if (!tagId) return;
    for (const enemyId of this.selectedEnemyIds) {
      const enemy = this.enemyById(enemyId);
      if (enemy && !enemy.clusterWeaknessTagIds.includes(tagId)) enemy.clusterWeaknessTagIds.push(tagId);
    }
    this.persist();
    this.render();
  }

  private batchEnemyPool(tier: ClusterTier): void {
    if (!tier) return;
    for (const enemyId of this.selectedEnemyIds) {
      const enemy = this.enemyById(enemyId);
      if (enemy && !enemy.spawnPools.includes(tier)) enemy.spawnPools.push(tier);
      enemy?.spawnPools.sort((a, b) => TIER_OPTIONS.indexOf(a) - TIER_OPTIONS.indexOf(b));
    }
    this.persist();
    this.render();
  }

  private removeEnemySpawnable(enemyId: string): void {
    if (!enemyId) return;
    this.data.enemySpawnableUnits = this.data.enemySpawnableUnits.filter(enemy => enemy.id !== enemyId);
    this.selectedEnemyIds.delete(enemyId);
    this.persist();
    this.render();
  }

  private removeSelectedEnemies(): void {
    if (this.selectedEnemyIds.size === 0) return;
    const selected = new Set(this.selectedEnemyIds);
    this.data.enemySpawnableUnits = this.data.enemySpawnableUnits.filter(enemy => !selected.has(enemy.id));
    this.selectedEnemyIds.clear();
    this.persist();
    this.render();
  }

  private togglePotentialEnemySelection(enemyId: string): void {
    if (!enemyId) return;
    if (this.selectedPotentialEnemyIds.has(enemyId)) this.selectedPotentialEnemyIds.delete(enemyId);
    else this.selectedPotentialEnemyIds.add(enemyId);
    this.render();
  }

  private selectFilteredPotentialEnemies(): void {
    for (const enemy of this.filteredPotentialEnemies()) this.selectedPotentialEnemyIds.add(enemy.id);
    this.render();
  }

  private clearPotentialEnemySelection(): void {
    this.selectedPotentialEnemyIds.clear();
    this.render();
  }

  private approvePotentialEnemy(enemyId: string, tier: ClusterTier): void {
    const potential = this.potentialEnemyPool().find(enemy => enemy.id === enemyId);
    if (!potential || !tier) return;
    this.upsertApprovedEnemy(potential, tier);
    this.selectedEnemyIds = new Set([potential.id]);
    this.enemySpawnPanel = 'approved';
    this.persist();
    this.render();
  }

  private approveSelectedPotentialEnemies(tier: ClusterTier): void {
    if (!tier || this.selectedPotentialEnemyIds.size === 0) return;
    const selected = new Set(this.selectedPotentialEnemyIds);
    const approved = new Set<string>();
    for (const potential of this.potentialEnemyPool()) {
      if (!selected.has(potential.id)) continue;
      this.upsertApprovedEnemy(potential, tier);
      approved.add(potential.id);
    }
    this.selectedEnemyIds = approved;
    this.selectedPotentialEnemyIds.clear();
    this.enemySpawnPanel = 'approved';
    this.persist();
    this.render();
  }

  private upsertApprovedEnemy(potential: PotentialEnemySpawnable, tier: ClusterTier): void {
    const existing = this.enemyById(potential.id);
    if (existing) {
      existing.engineTemplateIds = [...new Set([...existing.engineTemplateIds, ...potential.engineTemplateIds])].sort();
      if (!existing.spawnPools.includes(tier)) existing.spawnPools.push(tier);
      existing.spawnPools.sort((a, b) => TIER_OPTIONS.indexOf(a) - TIER_OPTIONS.indexOf(b));
      if (existing.clusterWeaknessTagIds.length === 0) {
        existing.clusterWeaknessTagIds = [...potential.clusterWeaknessTagIds];
      }
      return;
    }

    const newEnemy: EnemySpawnableUnit = {
      id: potential.id,
      label: potential.label,
      faction: potential.faction,
      ...(potential.general ? { general: potential.general } : {}),
      sourceMetadata: 'Author-approved from the potential enemy spawn pool.',
      engineTemplateIds: [...potential.engineTemplateIds],
      variantPolicy: potential.id === 'spawn_Toxin_GLAInfantryRebel'
        ? 'exception_variant'
        : potential.engineTemplateIds.length > 1 ? 'all_equivalent_variants' : 'base_only',
      variantNotes: potential.id === 'spawn_Toxin_GLAInfantryRebel'
        ? 'Unique enemy-spawnable exception for the Toxin General Rebel.'
        : 'General-prefixed variants are combined; the challenge mission should choose the template matching the enemy general.',
      spawnPools: [tier],
      defaultRole: potential.defaultRole,
      clusterWeaknessTagIds: [...potential.clusterWeaknessTagIds],
      traits: [...potential.traits],
      designNotes: 'Approved as a potential enemy cluster spawnable from the player unit pool.',
      sourceRefs: [...potential.sourceRefs],
      schemaVersion: 2,
    };
    this.data.enemySpawnableUnits.push(newEnemy);
    this.data.enemySpawnableUnits.sort((a, b) => a.label.localeCompare(b.label) || a.id.localeCompare(b.id));
  }

  private setSelectedGroup(groupId: string): void {
    if (!this.groupById(groupId)) return;
    this.selectedGroupId = groupId;
    this.render();
  }

  private toggleGroupWeakness(groupId: string, tagId: string): void {
    const group = this.groupById(groupId);
    if (!group || !tagId) return;
    const idx = group.coveredWeaknessTagIds.indexOf(tagId);
    if (idx >= 0) group.coveredWeaknessTagIds.splice(idx, 1);
    else group.coveredWeaknessTagIds.push(tagId);
    this.persist();
    this.render();
  }

  private togglePlayerUnitSelection(unitId: string): void {
    if (!unitId) return;
    if (this.selectedPlayerUnitIds.has(unitId)) this.selectedPlayerUnitIds.delete(unitId);
    else this.selectedPlayerUnitIds.add(unitId);
    this.render();
  }

  private selectFilteredPlayerUnits(): void {
    for (const unit of this.filteredPlayerUnits()) this.selectedPlayerUnitIds.add(unit.id);
    this.render();
  }

  private clearPlayerUnitSelection(): void {
    this.selectedPlayerUnitIds.clear();
    this.render();
  }

  private toggleUnitGroup(unitId: string, groupId: string): void {
    const unit = this.unitById(unitId);
    const group = this.groupById(groupId);
    if (!unit || !group) return;
    const unitIdx = unit.unitGroupIds.indexOf(groupId);
    if (unitIdx >= 0) unit.unitGroupIds.splice(unitIdx, 1);
    else unit.unitGroupIds.push(groupId);

    const groupIdx = group.unitIds.indexOf(unitId);
    if (groupIdx >= 0 && unitIdx >= 0) group.unitIds.splice(groupIdx, 1);
    if (groupIdx < 0 && unitIdx < 0) group.unitIds.push(unitId);
    this.persist();
    this.render();
  }

  private batchAssignUnits(groupId: string): void {
    const group = this.groupById(groupId);
    if (!group) return;
    for (const unitId of this.selectedPlayerUnitIds) {
      const unit = this.unitById(unitId);
      if (!unit) continue;
      if (!unit.unitGroupIds.includes(group.id)) unit.unitGroupIds.push(group.id);
      if (!group.unitIds.includes(unit.id)) group.unitIds.push(unit.id);
    }
    this.persist();
    this.render();
  }

  private selectCluster(clusterId: string): void {
    this.selectedClusterId = clusterId;
    this.activeView = 'clusters';
    this.render();
  }

  private batchAddEnemiesToCluster(clusterId: string, role: EnemyClusterRole): void {
    const cluster = this.data.clusters.find(candidate => candidate.id === clusterId);
    if (!cluster || !role) return;
    for (const enemyId of this.selectedEnemyIds) {
      const existing = cluster.enemyUnits.find(unit => unit.enemyUnitId === enemyId && unit.role === role);
      if (existing) existing.count += 1;
      else cluster.enemyUnits.push({ enemyUnitId: enemyId, count: 1, role, notes: 'Added from selected enemy spawnables.' });
    }
    cluster.reviewState = 'needs_review';
    this.persist();
    this.render();
  }

  private removeClusterUnit(clusterId: string, enemyId: string, role: EnemyClusterRole): void {
    const cluster = this.data.clusters.find(candidate => candidate.id === clusterId);
    if (!cluster) return;
    const idx = cluster.enemyUnits.findIndex(unit => unit.enemyUnitId === enemyId && unit.role === role);
    if (idx >= 0) cluster.enemyUnits.splice(idx, 1);
    cluster.reviewState = 'needs_review';
    this.persist();
    this.render();
  }

  private toggleClusterTag(clusterId: string, tagId: string): void {
    const cluster = this.data.clusters.find(candidate => candidate.id === clusterId);
    if (!cluster || !tagId) return;
    const required = cluster.authoredRequirements.requiredWeaknessTagIds;
    const idx = required.indexOf(tagId);
    if (idx >= 0) {
      required.splice(idx, 1);
      cluster.authoredRequirements.overrideHistory.push({
        action: 'remove_derived',
        tagIds: [tagId],
        replacesTagIds: [],
        rationale: '',
        author: 'local-author',
        updatedAt: new Date().toISOString(),
      });
    } else {
      required.push(tagId);
      cluster.authoredRequirements.overrideHistory.push({
        action: cluster.derivedWeaknesses.some(derived => derived.tagId === tagId) ? 'accept_derived' : 'add_manual',
        tagIds: [tagId],
        replacesTagIds: [],
        rationale: '',
        author: 'local-author',
        updatedAt: new Date().toISOString(),
      });
    }
    cluster.reviewState = 'needs_review';
    this.persist();
    this.render();
  }

  private updateClusterField(clusterId: string, field: string, value: string): void {
    const cluster = this.data.clusters.find(candidate => candidate.id === clusterId);
    if (!cluster) return;
    if (field === 'tier' && TIER_OPTIONS.includes(value as ClusterTier)) cluster.tier = value as ClusterTier;
    if (field === 'gate' && GATE_OPTIONS.includes(value as ClusterGate)) cluster.gate = value as ClusterGate;
    cluster.reviewState = 'needs_review';
    this.persist();
    this.render();
  }

  private updateClusterRationale(clusterId: string, value: string, shouldRender = true): void {
    const cluster = this.data.clusters.find(candidate => candidate.id === clusterId);
    if (!cluster) return;
    cluster.authoredRequirements.rationale = value;
    this.persist();
    if (shouldRender) this.render();
  }

  private updateRouteField(field: string, value: string): void {
    if (field === 'faction' && this.isFaction(value)) {
      this.routeFaction = value;
      this.routeGeneral = this.generalsForFaction(value)[0] ?? '';
      this.routeOwnedItemIds.clear();
    }
    if (field === 'general') {
      this.routeGeneral = value;
      this.routeOwnedItemIds.clear();
    }
    if (field === 'mode' && this.isRouteMode(value)) {
      this.routeMode = value;
      this.routeOwnedItemIds.clear();
    }
    this.render();
  }

  private applyRoutePreset(preset: string): void {
    const route = this.selectedRouteScope();
    if (preset === 'none') {
      this.routeOwnedItemIds.clear();
    } else if (preset === 'buildings') {
      this.routeOwnedItemIds = new Set(routeOwnedItemsForFacilities(this.data, route));
    } else if (preset === 'everything') {
      this.routeOwnedItemIds = new Set(routeOwnedItemsForEverything(this.data, route));
    }
    this.render();
  }

  private toggleRouteItem(itemId: string): void {
    if (!itemId) return;
    if (this.routeOwnedItemIds.has(itemId)) this.routeOwnedItemIds.delete(itemId);
    else this.routeOwnedItemIds.add(itemId);
    this.render();
  }

  private toggleRouteUnitItems(unitId: string): void {
    const unit = this.unitById(unitId);
    if (!unit) return;
    const check = unitRouteCheck(this.data, unit, this.selectedRouteScope(), this.routeOwnedItemIds);
    const ownsAll = check.allRequiredItemIds.length > 0
      && check.allRequiredItemIds.every(itemId => this.routeOwnedItemIds.has(itemId));
    for (const itemId of check.allRequiredItemIds) {
      if (ownsAll) this.routeOwnedItemIds.delete(itemId);
      else this.routeOwnedItemIds.add(itemId);
    }
    this.render();
  }

  private renderNav(): string {
    return (Object.keys(VIEW_LABELS) as FoundryView[]).map(view => `
      <button type="button" class="nav-item ${this.activeView === view ? 'active' : ''}" data-action="set-view" data-view="${view}">
        <span>${this.escape(VIEW_LABELS[view])}</span>
        ${this.renderNavBadge(view)}
      </button>
    `).join('');
  }

  private restoreFilterFocus(filter: string, caret: number): void {
    const input = this.root.querySelector<HTMLInputElement>(`input[data-filter="${filter}"]`);
    if (!input) return;
    input.focus();
    input.setSelectionRange(caret, caret);
  }

  private renderNavBadge(view: FoundryView): string {
    if (view === 'validation') return `<span class="nav-badge">${this.issues.length}</span>`;
    if (view === 'logic-map') return `<span class="nav-badge">${this.data.worldGoal.requiredMedalItemNames.length}</span>`;
    if (view === 'clusters') return `<span class="nav-badge">${this.data.clusters.length}</span>`;
    if (view === 'player-groups') return `<span class="nav-badge">${this.data.playerUnitGroups.length}</span>`;
    if (view === 'player-units') return `<span class="nav-badge">${this.data.playerUnits.length}</span>`;
    if (view === 'route-check') return `<span class="nav-badge">${this.routeOwnedItemIds.size}</span>`;
    if (view === 'enemy-spawns') return `<span class="nav-badge">${this.data.enemySpawnableUnits.length}</span>`;
    return '';
  }

  private renderActiveView(): string {
    if (this.activeView === 'dashboard') return this.renderDashboard();
    if (this.activeView === 'logic-map') return this.renderLogicMap();
    if (this.activeView === 'enemy-spawns') return this.renderEnemySpawns();
    if (this.activeView === 'player-groups') return this.renderPlayerGroups();
    if (this.activeView === 'player-units') return this.renderPlayerUnits();
    if (this.activeView === 'route-check') return this.renderRouteCheck();
    if (this.activeView === 'clusters') return this.renderClusters();
    if (this.activeView === 'mission') return this.renderMissionConditions();
    if (this.activeView === 'export') return this.renderExportPreview();
    return this.renderValidationView();
  }

  private renderDashboard(): string {
    const counts = countIssuesBySeverity(this.issues);
    const authoredTags = new Set(this.data.clusters.flatMap(cluster => cluster.authoredRequirements.requiredWeaknessTagIds));
    return `
      <section class="view-head">
        <div>
          <div class="foundry-kicker">Build order</div>
          <h2>Enemy clusters and player counters</h2>
        </div>
        <p>First pick enemy units. Then pick what counters them. Then pick which player units count for each counter.</p>
      </section>
      <section class="metric-grid">
        ${this.metric('Cluster Weaknesses', this.data.clusterWeaknessTags.length, `${authoredTags.size} used by final cluster rules`)}
        ${this.metric('Enemy Spawnables', this.data.enemySpawnableUnits.length, `${this.selectedEnemyIds.size} selected for batch edits`)}
        ${this.metric('Player Groups', this.data.playerUnitGroups.length, 'Groups answer cluster weaknesses')}
        ${this.metric('Player Units', this.data.playerUnits.length, 'Faction and general units')}
        ${this.metric('Mission Conditions', this.data.missionConditionTags.length, 'Siege and Area Control live here')}
        ${this.metric('Must Fix', counts.blocker, 'Fix before saving final logic', counts.blocker ? 'blocker' : undefined)}
      </section>
      <section class="flow-board">
        <button type="button" data-action="set-view" data-view="enemy-spawns">
          <span>1</span>
          <strong>Enemy Cluster Spawns</strong>
          <em>Pick enemy units, difficulty, and what beats them.</em>
        </button>
        <button type="button" data-action="set-view" data-view="player-groups">
          <span>2</span>
          <strong>Player Unit Groups</strong>
          <em>Choose which groups answer each weakness.</em>
        </button>
        <button type="button" data-action="set-view" data-view="player-units">
          <span>3</span>
          <strong>Individual Player Units</strong>
          <em>Put each real unit into the right group.</em>
        </button>
        <button type="button" data-action="set-view" data-view="clusters">
          <span>4</span>
          <strong>Cluster Workshop</strong>
          <em>Choose final counter rules for each cluster.</em>
        </button>
        <button type="button" data-action="set-view" data-view="route-check">
          <span>5</span>
          <strong>Route Check</strong>
          <em>Test one general and see what is ready.</em>
        </button>
        <button type="button" data-action="set-view" data-view="logic-map">
          <span>6</span>
          <strong>Logic Map</strong>
          <em>See clusters, missions, medals, China Boss, and victory.</em>
        </button>
      </section>
      <section class="band two-col">
        <div>
          <h3>Current Cluster Weaknesses</h3>
          <div class="chip-cloud">${this.data.clusterWeaknessTags.map(tag => this.renderTagChip(tag.id)).join('')}</div>
        </div>
        <div>
          <h3>Mission-Only Conditions</h3>
          <div class="chip-cloud">${this.data.missionConditionTags.map(condition => `<span class="condition-chip">${this.escape(condition.label)}</span>`).join('')}</div>
          <p class="muted-block">Detection and general powers do not belong in cluster weaknesses. Siege and Area Control belong to Hold/Win.</p>
        </div>
      </section>
    `;
  }

  private renderLogicMap(): string {
    const counts = countIssuesBySeverity(this.issues);
    const contractIssues = this.issues.filter(issue => (
      issue.entityType === 'ap_contract'
      || issue.entityType === 'mission'
      || issue.entityType === 'world_goal'
      || issue.ruleId.includes('mission_condition')
      || issue.ruleId.includes('map_id')
    ));

    return `
      <section class="view-head">
        <div>
          <div class="foundry-kicker">Big picture</div>
          <h2>How the randomizer keeps the game fair</h2>
        </div>
        <p>Enemy cluster rules stay separate from mission Hold and Win rules.</p>
      </section>

      <section class="subtabs logic-map-subtabs">
        <button type="button" class="subtab ${this.logicMapPanel === 'clusters' ? 'active' : ''}" data-action="set-logic-map-panel" data-panel="clusters">
          Enemy Clusters
        </button>
        <button type="button" class="subtab ${this.logicMapPanel === 'mission-goal' ? 'active' : ''}" data-action="set-logic-map-panel" data-panel="mission-goal">
          Missions And Victory
        </button>
      </section>

      ${this.logicMapPanel === 'clusters' ? this.renderClusterLogicMap() : this.renderMissionGoalLogicMap()}

      <section class="band">
        <h3>Game Link Check</h3>
        <div class="compat-box simple-compat">
          <span>${this.escape(AP_LOGIC_MODEL)} / slot data v${AP_SLOT_DATA_VERSION}</span>
          <span>Location base ${AP_LOCATION_NAMESPACE_BASE}</span>
          <span>Map keys: ${this.escape(Object.keys(AP_MAP_SLOTS).join(', '))}</span>
          <span>Problems: ${counts.blocker} must fix / ${counts.warning} check / ${counts.info} note</span>
        </div>
        ${contractIssues.length === 0
          ? '<div class="pass-line">No map or reward mismatch found.</div>'
          : contractIssues.slice(0, 5).map(issue => this.renderIssue(issue, true)).join('')}
      </section>
    `;
  }

  private renderClusterLogicMap(): string {
    return `
      <section class="logic-question cluster-lane">
        <div>
          <div class="foundry-kicker">Enemy clusters</div>
          <h3>Can this player route clear this enemy cluster?</h3>
        </div>
        <div class="logic-decision">
          <span>units you can make</span>
          <strong>match</strong>
          <span>what the enemies need</span>
          <strong>=</strong>
          <span>cluster can hold progression</span>
        </div>
      </section>
      <section class="logic-story">
        <article class="story-step route-lane">
          <span class="step-number">1</span>
          <div>
            <h3>You unlock units</h3>
            <p>The game checks whether this general can use the unlocked unit.</p>
            <div class="story-chips">
              <span>unit type</span>
              <span>specific unit</span>
              <span>needed building</span>
              <span>your general</span>
            </div>
          </div>
        </article>
        <div class="story-arrow">counts only if</div>
        <article class="story-step route-lane">
          <span class="step-number">2</span>
          <div>
            <h3>You can actually make it</h3>
            <p>A Toxin player cannot use a USA unit. A tank does not help before you have the building that makes tanks.</p>
            <div class="story-formula">
              <strong>unit counts</strong>
              <span>=</span>
              <span>right army</span>
              <span>+</span>
              <span>unit unlocked</span>
              <span>+</span>
              <span>building unlocked</span>
            </div>
          </div>
        </article>
        <div class="story-arrow">gives you answers to</div>
        <article class="story-step cluster-lane">
          <span class="step-number">3</span>
          <div>
            <h3>Enemy problems</h3>
            <p>Each enemy unit creates a simple problem: infantry, tanks, light vehicles, aircraft, or elite/frontline threats.</p>
            <div class="story-chips">
              ${this.data.clusterWeaknessTags.map(tag => this.renderTagChip(tag.id)).join('')}
            </div>
            <div class="logic-chain">
              <button type="button" data-action="set-view" data-view="player-groups">Player unit groups</button>
              <span>show what answers each problem</span>
            </div>
          </div>
        </article>
        <div class="story-arrow">enemy list creates</div>
        <article class="story-step cluster-lane">
          <span class="step-number">4</span>
          <div>
            <h3>Suggested counters</h3>
            <p>When you add enemies to a cluster, the tool suggests the counters that should be required.</p>
            <div class="logic-chain">
              <button type="button" data-action="set-view" data-view="enemy-spawns">Enemy cluster spawns</button>
              <span>suggest</span>
              <strong>needed counters</strong>
            </div>
          </div>
        </article>
        <div class="story-arrow">you approve the final rule</div>
        <article class="story-step cluster-lane">
          <span class="step-number">5</span>
          <div>
            <h3>You choose what the cluster really requires</h3>
            <p>Suggestions are not final. You accept, remove, or replace them.</p>
            <div class="logic-chain">
              <strong>suggested</strong>
              <span>+</span>
              <strong>reviewed</strong>
              <span>=</span>
              <button type="button" data-action="set-view" data-view="clusters">cluster rule</button>
            </div>
            <div class="story-rules">
              <span>Easy: exactly 1 weakness</span>
              <span>Medium: 1-2 weaknesses</span>
              <span>Hard: exactly 2 weaknesses</span>
            </div>
          </div>
        </article>
        <div class="story-arrow">unlocks</div>
        <article class="story-step cluster-lane">
          <span class="step-number">6</span>
          <div>
            <h3>The cluster becomes safe for progression</h3>
            <p>If the player can make units that answer every required enemy problem, this cluster can hold important rewards.</p>
            <div class="story-formula">
              <strong>reachable</strong>
              <span>=</span>
              <span>all required counters available</span>
            </div>
          </div>
        </article>
      </section>

      <section class="logic-summary-grid">
        <article class="summary-card">
          <h3>What this tab skips</h3>
          <p>It does not score army strength.</p>
          <strong>It checks clear enemy answers.</strong>
        </article>
        <article class="summary-card">
          <h3>Why review matters</h3>
          <p>Suggestions can be wrong or too strict.</p>
          <strong>Your final cluster rule is what counts.</strong>
        </article>
        <article class="summary-card">
          <h3>Why army choice matters</h3>
          <p>Unlocked units only help armies that can use them.</p>
          <strong>No borrowing from another faction.</strong>
        </article>
      </section>
    `;
  }

  private renderMissionGoalLogicMap(): string {
    const mainMissions = this.data.missions.filter(mission => !mission.isBoss);
    const bossMission = this.data.missions.find(mission => mission.isBoss);

    return `
      <section class="logic-question mission-lane">
        <div>
          <div class="foundry-kicker">Question answered by this tab</div>
          <h3>Can the player hold, win, unlock Boss, and finish the world?</h3>
        </div>
        <div class="logic-decision">
          <span>map requirements</span>
          <strong>open</strong>
          <span>survive / defeat gates</span>
          <strong>then</strong>
          <span>medals unlock China Boss</span>
        </div>
      </section>
      <section class="logic-story">
        <article class="story-step mission-lane">
          <span class="step-number">1</span>
          <div>
            <h3>Missions care about the whole map</h3>
            <p>This is where economy, map control, base pressure, and special mission rules belong.</p>
            <div class="story-chips">
              ${this.data.missionConditionTags.map(condition => `<span class="condition-chip">${this.escape(condition.label)}</span>`).join('')}
            </div>
          </div>
        </article>
        <div class="story-arrow">creates two gates</div>
        <div class="story-split">
          <article class="story-step mission-lane">
            <span class="step-number">2A</span>
            <div>
              <h3>Survive long enough</h3>
              <p>The player has enough tools to stabilize the map and start pushing outward.</p>
              <div class="story-formula">
                <strong>Hold</strong>
                <span>=</span>
                <span>can survive the mission</span>
              </div>
              <div class="story-rules">
                <span>Medium clusters require Hold</span>
                <span>Easy clusters do not</span>
              </div>
            </div>
          </article>
          <article class="story-step mission-lane">
            <span class="step-number">2B</span>
            <div>
              <h3>Defeat the enemy general</h3>
              <p>The player has enough tools to finish the challenge mission.</p>
              <div class="story-formula">
                <strong>Win</strong>
                <span>=</span>
                <span>can beat the mission</span>
              </div>
              <div class="story-rules">
                <span>Hard clusters require Win / Defeat</span>
                <span>Victory check fires here</span>
              </div>
            </div>
          </article>
        </div>
        <div class="story-arrow">victories can award</div>
        <article class="story-step medal-lane">
          <span class="step-number">3</span>
          <div>
            <h3>Each defeated general awards progress toward Boss</h3>
            <p>The seven medals are shuffled items. You may earn them from any location in the AP world.</p>
            <div class="mission-medal-grid">
              ${mainMissions.map(mission => `
                <div>
                  <strong>${this.escape(mission.displayName)}</strong>
                  <span>${this.escape(mission.missionVictoryRuntimeKey)}</span>
                  <span>${this.escape(mission.victoryMedalItemName ?? 'missing medal')}</span>
                </div>
              `).join('')}
            </div>
          </div>
        </article>
        <div class="story-arrow">all seven medals unlock</div>
        <article class="story-step boss-lane">
          <span class="step-number">4</span>
          <div>
            <h3>China Boss becomes available</h3>
            <p>All seven medals are required before the final mission can be entered.</p>
            <div class="story-formula">
              <strong>boss access</strong>
              <span>=</span>
              <span>all General Medals</span>
            </div>
          </div>
        </article>
        <div class="story-arrow">boss victory sends</div>
        <article class="story-step boss-lane">
          <span class="step-number">5</span>
          <div>
            <h3>Defeating China Boss finishes the world</h3>
            <div class="logic-chain">
              <strong>${this.escape(bossMission?.missionVictoryRuntimeKey ?? 'mission.boss.victory')}</strong>
              <span>-></span>
              <strong>${this.escape(this.data.worldGoal.finalVictoryEventName)}</strong>
            </div>
          </div>
        </article>
      </section>

      <section class="logic-summary-grid">
        <article class="summary-card">
          <h3>What this tab controls</h3>
          <p>Hold, Win, medals, Boss access, and final victory.</p>
          <strong>Not unit counter checks.</strong>
        </article>
        <article class="summary-card">
          <h3>Why medals matter</h3>
          <p>The Boss mission waits for all seven shuffled medals.</p>
          <strong>All seven medals unlock Boss.</strong>
        </article>
        <article class="summary-card">
          <h3>How the game ends</h3>
          <p>Boss victory sends the Archipelago Victory event.</p>
          <strong>Boss victory sends Victory.</strong>
        </article>
      </section>
    `;
  }

  private renderEnemySpawns(): string {
    const enemies = this.filteredEnemies();
    const potentialEnemies = this.filteredPotentialEnemies();
    return `
      <section class="view-head">
        <div>
          <div class="foundry-kicker">Step 1</div>
          <h2>Enemy Cluster Spawns</h2>
        </div>
        <p>Pick which enemy units can appear in clusters, which difficulty uses them, and what beats them.</p>
      </section>
      <section class="subtabs">
        <button type="button" class="subtab ${this.enemySpawnPanel === 'approved' ? 'active' : ''}" data-action="set-enemy-spawn-panel" data-panel="approved">
          Approved Units <span>${enemies.length}</span>
        </button>
        <button type="button" class="subtab ${this.enemySpawnPanel === 'potential' ? 'active' : ''}" data-action="set-enemy-spawn-panel" data-panel="potential">
          Other Game Units <span>${potentialEnemies.length}</span>
        </button>
      </section>
      ${this.enemySpawnPanel === 'approved' ? this.renderApprovedEnemySpawns(enemies) : this.renderPotentialEnemyPool(potentialEnemies)}
    `;
  }

  private renderApprovedEnemySpawns(enemies: EnemySpawnableUnit[]): string {
    return `
      <section class="toolbar band">
        <label class="search-box">Search
          <input value="${this.escape(this.enemyFilter)}" data-filter="enemy" placeholder="Faction, unit, trait, engine template, weakness" />
        </label>
        <div class="toolbar-actions">
          <button type="button" class="foundry-secondary" data-action="select-filtered-enemies">Select filtered (${enemies.length})</button>
          <button type="button" class="foundry-secondary" data-action="clear-enemy-selection">Clear selection</button>
          <button type="button" class="foundry-secondary danger" data-action="remove-selected-enemies">Remove selected</button>
        </div>
        <div class="selection-line">${this.selectedEnemyIds.size} enemy units selected</div>
        <div class="batch-row">
          <strong>Add counter to selected</strong>
          ${this.data.clusterWeaknessTags.map(tag => `
            <button type="button" class="toggle-chip tag-toggle" style="--tag-color:${this.escape(tag.color)}" data-action="batch-enemy-weakness" data-tag-id="${this.escape(tag.id)}">${this.escape(tag.shortLabel)}</button>
          `).join('')}
        </div>
        <div class="batch-row">
          <strong>Add difficulty to selected</strong>
          ${TIER_OPTIONS.map(tier => `<button type="button" class="toggle-chip" data-action="batch-enemy-pool" data-tier="${tier}">${tier}</button>`).join('')}
        </div>
      </section>
      <section class="data-table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Select</th>
              <th>Enemy Unit</th>
              <th>Difficulty</th>
              <th>Counter Needed</th>
              <th>Traits / Engine Templates</th>
              <th>Remove</th>
            </tr>
          </thead>
          <tbody>
            ${enemies.map(enemy => this.renderEnemyRow(enemy)).join('')}
          </tbody>
        </table>
      </section>
    `;
  }

  private renderPotentialEnemyPool(potentialEnemies: PotentialEnemySpawnable[]): string {
    return `
      <section class="toolbar band">
        <label class="search-box">Search
          <input value="${this.escape(this.enemyFilter)}" data-filter="enemy" placeholder="Faction, unit, category, engine template" />
        </label>
        <div class="toolbar-actions">
          <button type="button" class="foundry-secondary" data-action="select-filtered-potential-enemies">Select filtered (${potentialEnemies.length})</button>
          <button type="button" class="foundry-secondary" data-action="clear-potential-enemy-selection">Clear selection</button>
        </div>
        <div class="selection-line">${this.selectedPotentialEnemyIds.size} game units selected</div>
        <div class="batch-row">
          <strong>Add selected to difficulty</strong>
          ${TIER_OPTIONS.map(tier => `<button type="button" class="toggle-chip" data-action="approve-selected-potential-enemies" data-tier="${tier}">${tier}</button>`).join('')}
        </div>
      </section>
      <section class="data-table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Select</th>
              <th>Game Unit</th>
              <th>Status</th>
              <th>Likely Counter</th>
              <th>Engine Templates</th>
              <th>Add</th>
            </tr>
          </thead>
          <tbody>
            ${potentialEnemies.map(enemy => this.renderPotentialEnemyRow(enemy)).join('')}
          </tbody>
        </table>
      </section>
    `;
  }

  private renderPotentialEnemyRow(enemy: PotentialEnemySpawnable): string {
    const approved = this.enemyById(enemy.id);
    return `
      <tr>
        <td>
          <button type="button" class="select-box ${this.selectedPotentialEnemyIds.has(enemy.id) ? 'active' : ''}" data-action="toggle-potential-enemy-select" data-enemy-id="${this.escape(enemy.id)}">${this.selectedPotentialEnemyIds.has(enemy.id) ? 'Selected' : 'Select'}</button>
        </td>
        <td>
          <strong>${this.escape(enemy.label)}</strong>
          <span class="muted">${this.escape(enemy.faction)}${enemy.general ? ` / ${this.escape(enemy.general)}` : ''} / ${this.escape(PLAYER_UNIT_CATEGORY_LABELS[enemy.category])}</span>
          <code>${this.escape(enemy.id)}</code>
        </td>
        <td>
          ${approved ? `<span class="source-badge">approved</span><div>${approved.spawnPools.map(pool => `<span class="tag-chip">${this.escape(pool)}</span>`).join('')}</div>` : '<span class="empty-note">Not used yet</span>'}
        </td>
        <td>${enemy.clusterWeaknessTagIds.map(tagId => this.renderTagChip(tagId)).join('')}</td>
        <td><code>${this.escape(enemy.engineTemplateIds.join(', '))}</code></td>
        <td>
          <div class="toggle-wrap">
            ${TIER_OPTIONS.map(tier => `<button type="button" class="toggle-chip ${approved?.spawnPools.includes(tier) ? 'active' : ''}" data-action="approve-potential-enemy" data-enemy-id="${this.escape(enemy.id)}" data-tier="${tier}">${tier}</button>`).join('')}
          </div>
        </td>
      </tr>
    `;
  }

  private renderEnemyRow(enemy: EnemySpawnableUnit): string {
    return `
      <tr>
        <td>
          <button type="button" class="select-box ${this.selectedEnemyIds.has(enemy.id) ? 'active' : ''}" data-action="toggle-enemy-select" data-enemy-id="${this.escape(enemy.id)}">${this.selectedEnemyIds.has(enemy.id) ? 'Selected' : 'Select'}</button>
        </td>
        <td>
          <strong>${this.escape(enemy.label)}</strong>
          <span class="muted">${this.escape(enemy.faction)}${enemy.general ? ` / ${this.escape(enemy.general)}` : ''}</span>
          <code>${this.escape(enemy.id)}</code>
        </td>
        <td>
          <div class="toggle-wrap">${TIER_OPTIONS.map(tier => `
            <button type="button" class="toggle-chip ${enemy.spawnPools.includes(tier) ? 'active' : ''}" data-action="toggle-enemy-pool" data-enemy-id="${this.escape(enemy.id)}" data-tier="${tier}">${tier}</button>
          `).join('')}</div>
        </td>
        <td>
          <div class="toggle-wrap">${this.data.clusterWeaknessTags.map(tag => `
            <button type="button" class="toggle-chip tag-toggle ${enemy.clusterWeaknessTagIds.includes(tag.id) ? 'active' : ''}" style="--tag-color:${this.escape(tag.color)}" data-action="toggle-enemy-weakness" data-enemy-id="${this.escape(enemy.id)}" data-tag-id="${this.escape(tag.id)}">${this.escape(tag.shortLabel)}</button>
          `).join('')}</div>
        </td>
        <td>
          <div class="mini-lines">
            <span>${this.escape(enemy.traits.join(', '))}</span>
            <span class="muted">${this.escape(enemy.variantPolicy.replace(/_/g, ' '))}</span>
            <code>${this.escape(enemy.engineTemplateIds.join(', '))}</code>
          </div>
        </td>
        <td>
          <button type="button" class="toggle-chip danger" data-action="remove-enemy-spawnable" data-enemy-id="${this.escape(enemy.id)}">Remove</button>
        </td>
      </tr>
    `;
  }

  private renderPlayerGroups(): string {
    const selected = this.groupById(this.selectedGroupId) ?? this.data.playerUnitGroups[0];
    return `
      <section class="view-head">
        <div>
          <div class="foundry-kicker">Step 2</div>
          <h2>Player Unit Groups</h2>
        </div>
        <p>Choose which player unit groups answer each enemy weakness. Add real units to these groups next.</p>
      </section>
      <section class="coverage-grid">
        <div class="group-list-panel">
          ${this.data.playerUnitGroups.map(group => this.renderGroupListButton(group)).join('')}
        </div>
        <div class="group-detail-panel">
          ${selected ? this.renderGroupDetail(selected) : '<div class="empty-state">No group selected.</div>'}
        </div>
      </section>
      <section class="band">
        <h3>Counter Check</h3>
        <div class="coverage-matrix">
          ${this.data.clusterWeaknessTags.map(tag => this.renderCoverageCell(tag)).join('')}
        </div>
      </section>
    `;
  }

  private renderGroupListButton(group: PlayerUnitGroup): string {
    return `
      <button type="button" class="group-select ${group.id === this.selectedGroupId ? 'active' : ''}" data-action="set-selected-group" data-group-id="${this.escape(group.id)}">
        <strong>${this.escape(group.label)}</strong>
        <span>${group.unitIds.length} units</span>
        <span>${group.coveredWeaknessTagIds.map(tagId => this.tagById(tagId)?.shortLabel ?? tagId).join(', ') || 'No counter set'}</span>
      </button>
    `;
  }

  private renderGroupDetail(group: PlayerUnitGroup): string {
    const members = unitsForGroup(this.data, group);
    return `
      <section class="band">
        <div class="card-row">
          <div>
            <h3>${this.escape(group.label)}</h3>
            <p>${this.escape(group.description)}</p>
          </div>
          <span class="source-badge">${this.escape(group.id)}</span>
        </div>
        <div class="chip-section">
          <strong>Counters</strong>
          <div class="toggle-wrap">
            ${this.data.clusterWeaknessTags.map(tag => `
              <button type="button" class="toggle-chip tag-toggle ${group.coveredWeaknessTagIds.includes(tag.id) ? 'active' : ''}" style="--tag-color:${this.escape(tag.color)}" data-action="toggle-group-weakness" data-group-id="${this.escape(group.id)}" data-tag-id="${this.escape(tag.id)}">${this.escape(tag.shortLabel)}</button>
            `).join('')}
          </div>
        </div>
        <div class="chip-section">
          <strong>Add selected player units</strong>
          <button type="button" class="foundry-secondary" data-action="batch-assign-units" data-group-id="${this.escape(group.id)}">Add ${this.selectedPlayerUnitIds.size} selected units to this group</button>
        </div>
        <div class="member-grid">
          ${members.map(unit => `
            <div class="member-row">
              <strong>${this.escape(unit.displayName)}</strong>
              <span>${this.escape(unit.faction)}${unit.general ? ` / ${this.escape(unit.general)}` : ''}</span>
              <code>${this.escape(unit.gameCodeLabels.join(', '))}</code>
            </div>
          `).join('') || '<div class="empty-note">No individual units assigned.</div>'}
        </div>
        <div class="design-note">${this.escape(group.designNotes)}</div>
      </section>
    `;
  }

  private renderCoverageCell(tag: ClusterWeaknessTag): string {
    const state = coverageStateForTag(this.data, tag.id);
    return `
      <article class="coverage-cell ${state.covered ? 'covered' : 'blocked'}">
        <div>${this.renderTagChip(tag.id)}</div>
        <strong>${state.covered ? 'Ready' : 'Missing'}</strong>
        <span>${state.directGroups.length} groups</span>
        ${tag.comboRule ? `<em>Combo: ${state.comboRequiredTagIds.map(id => this.tagById(id)?.shortLabel ?? id).join(' + ')}</em>` : ''}
      </article>
    `;
  }

  private renderPlayerUnits(): string {
    const units = this.filteredPlayerUnits();
    const categorizedUnits = this.categorizedPlayerUnits(units);
    return `
      <section class="view-head">
        <div>
          <div class="foundry-kicker">Step 3</div>
          <h2>Individual Player Units</h2>
        </div>
        <p>Put each normal buildable unit into the right player group. General names stay at the end so variants sit together.</p>
      </section>
      <section class="toolbar band">
        <label class="search-box">Search
          <input value="${this.escape(this.playerUnitFilter)}" data-filter="player-unit" placeholder="Faction, general, unit, engine template, group" />
        </label>
        <div class="toolbar-actions">
          <button type="button" class="foundry-secondary" data-action="select-filtered-player-units">Select filtered (${units.length})</button>
          <button type="button" class="foundry-secondary" data-action="clear-player-unit-selection">Clear selection</button>
        </div>
        <div class="selection-line">${this.selectedPlayerUnitIds.size} player units selected</div>
        <div class="batch-row">
          <strong>Add selected units to group</strong>
          ${this.data.playerUnitGroups.map(group => `
            <button type="button" class="toggle-chip" data-action="batch-assign-units" data-group-id="${this.escape(group.id)}">${this.escape(group.label)}</button>
          `).join('')}
        </div>
      </section>
      <div class="category-stack">
        ${categorizedUnits.map(([category, categoryUnits]) => `
          <section class="band category-section">
            <div class="category-head">
              <h3>${this.escape(PLAYER_UNIT_CATEGORY_LABELS[category])}</h3>
              <span class="source-badge">${categoryUnits.length} units</span>
            </div>
            <div class="data-table-wrap compact-table">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Select</th>
                    <th>Unit</th>
                    <th>Built From</th>
                    <th>Groups</th>
                    <th>Engine Templates</th>
                  </tr>
                </thead>
                <tbody>
                  ${categoryUnits.map(unit => this.renderPlayerUnitRow(unit)).join('')}
                </tbody>
              </table>
            </div>
          </section>
        `).join('') || '<section class="empty-state">No player units match the current filter.</section>'}
      </div>
    `;
  }

  private renderPlayerUnitRow(unit: IndividualPlayerUnit): string {
    return `
      <tr>
        <td>
          <button type="button" class="select-box ${this.selectedPlayerUnitIds.has(unit.id) ? 'active' : ''}" data-action="toggle-player-unit-select" data-unit-id="${this.escape(unit.id)}">${this.selectedPlayerUnitIds.has(unit.id) ? 'Selected' : 'Select'}</button>
        </td>
        <td>
          <strong>${this.escape(unit.displayName)}</strong>
          <span class="muted">${this.escape(unit.faction)}${unit.general ? ` / ${this.escape(unit.general)}` : ''} / ${this.escape(PLAYER_UNIT_CATEGORY_LABELS[unit.category])}</span>
        </td>
        <td>${unit.productionFacilityIds.map(id => `<span class="source-badge">${this.escape(this.facilityById(id)?.label ?? id)}</span>`).join('')}</td>
        <td>
          <div class="toggle-wrap compact-wrap">
            ${this.data.playerUnitGroups.map(group => `
              <button type="button" class="toggle-chip ${unit.unitGroupIds.includes(group.id) ? 'active' : ''}" data-action="toggle-unit-group" data-unit-id="${this.escape(unit.id)}" data-group-id="${this.escape(group.id)}">${this.escape(group.label)}</button>
            `).join('')}
          </div>
        </td>
        <td>
          <div class="mini-lines">
            <code>${this.escape(unit.gameCodeLabels.join(', '))}</code>
            <span class="muted">Unlock group: ${this.escape(unit.sourceUnlockGroupIds.join(', ') || 'none')}</span>
          </div>
        </td>
      </tr>
    `;
  }

  private renderRouteCheck(): string {
    const route = this.selectedRouteScope();
    const weaknessChecks = this.data.clusterWeaknessTags.map(tag => weaknessRouteCheck(
      this.data,
      tag.id,
      route,
      this.routeOwnedItemIds,
    ));
    const clusterChecks = this.data.clusters.map(cluster => clusterRouteCheck(
      this.data,
      cluster,
      route,
      this.routeOwnedItemIds,
    ));
    const readyClusters = clusterChecks.filter(check => check.countersReady);
    const gatedClusters = readyClusters.filter(check => check.cluster.gate !== 'none');
    const routeUnitChecks = this.data.playerUnits
      .map(unit => unitRouteCheck(this.data, unit, route, this.routeOwnedItemIds))
      .filter(check => check.routeLegal);

    return `
      <section class="view-head">
        <div>
          <div class="foundry-kicker">Test a player army</div>
          <h2>Route Check</h2>
        </div>
        <p>Pick an army, mark owned units and buildings, then see which counters and clusters are ready.</p>
      </section>
      <section class="band route-controls">
        <div class="field-row">
          <label>Army
            <select data-route-field="faction">
              ${(['USA', 'China', 'GLA'] as Faction[]).map(faction => `<option value="${faction}" ${this.routeFaction === faction ? 'selected' : ''}>${faction}</option>`).join('')}
            </select>
          </label>
          <label>General
            <select data-route-field="general">
              ${this.generalsForFaction(this.routeFaction).map(general => `<option value="${this.escape(general)}" ${this.routeGeneral === general ? 'selected' : ''}>${this.escape(general)}</option>`).join('')}
            </select>
          </label>
          <label>Item names
            <select data-route-field="mode">
              ${this.routeModeOptions().map(option => `<option value="${option.id}" ${this.routeMode === option.id ? 'selected' : ''}>${this.escape(option.label)}</option>`).join('')}
            </select>
          </label>
        </div>
        <div class="toolbar-actions">
          <button type="button" class="foundry-secondary" data-action="route-preset" data-preset="none">Clear items</button>
          <button type="button" class="foundry-secondary" data-action="route-preset" data-preset="buildings">Give buildings</button>
          <button type="button" class="foundry-secondary" data-action="route-preset" data-preset="everything">Give this army everything</button>
        </div>
        <div class="selection-line">${this.routeOwnedItemIds.size} owned items marked for ${this.escape(route.label)}</div>
      </section>

      <section class="metric-grid">
        ${this.metric('Ready Counters', weaknessChecks.filter(check => check.covered).length, `${weaknessChecks.length} total counters`)}
        ${this.metric('Ready Clusters', readyClusters.length, `${this.data.clusters.length} clusters have every counter`)}
        ${this.metric('Need Hold/Win', gatedClusters.length, 'Counters ready, mission gate separate')}
      </section>

      <section class="band">
        <h3>Counters</h3>
        <div class="coverage-matrix route-coverage">
          ${weaknessChecks.map(check => this.renderRouteWeaknessCard(check)).join('')}
        </div>
      </section>

      <section class="band">
        <h3>Player Unit Groups</h3>
        <div class="route-group-grid">
          ${this.data.playerUnitGroups.map(group => this.renderRouteGroupCard(group, route)).join('')}
        </div>
      </section>

      <section class="band">
        <h3>Clusters</h3>
        <div class="data-table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Cluster</th>
                <th>Needs</th>
                <th>Result</th>
                <th>Missing</th>
              </tr>
            </thead>
            <tbody>
              ${clusterChecks.map(check => this.renderRouteClusterRow(check)).join('')}
            </tbody>
          </table>
        </div>
      </section>

      <section class="band">
        <h3>Owned Items</h3>
        <div class="chip-cloud item-chip-cloud">
          ${this.routeOwnedItemIds.size === 0
            ? '<span class="empty-note">No items marked.</span>'
            : [...this.routeOwnedItemIds].sort().map(itemId => `
              <button type="button" class="toggle-chip active" data-action="toggle-route-item" data-item-id="${this.escape(itemId)}">${this.escape(itemId)}</button>
            `).join('')}
        </div>
        <p class="muted-block">${routeUnitChecks.length} units fit this army/general before item checks.</p>
      </section>
    `;
  }

  private renderRouteWeaknessCard(check: ReturnType<typeof weaknessRouteCheck>): string {
    const readyGroups = check.directGroups.filter(group => group.covers);
    const buildableUnits = readyGroups.flatMap(group => group.buildableUnits).slice(0, 3);
    return `
      <article class="coverage-cell ${check.covered ? 'covered' : 'blocked'}">
        <div>${this.renderTagChip(check.tag.id)}</div>
        <strong>${check.covered ? 'Ready' : 'Missing'}</strong>
        ${buildableUnits.length > 0
          ? `<span>${this.escape(buildableUnits.map(unit => unit.unit.displayName).join(', '))}</span>`
          : `<span>${this.escape(this.shortItemList(check.missingItemIds)) || 'No ready unit group'}</span>`}
        ${check.comboRequiredTagIds.length > 0 ? `<em>Can also use ${this.escape(check.comboRequiredTagIds.map(id => this.tagById(id)?.shortLabel ?? id).join(' + '))}</em>` : ''}
      </article>
    `;
  }

  private renderRouteGroupCard(group: PlayerUnitGroup, route: RouteScope): string {
    const check = groupRouteCheck(this.data, group, route, this.routeOwnedItemIds);
    const shownUnits = check.routeLegalUnits.slice(0, 5);
    return `
      <article class="summary-card route-group-card ${check.covers ? 'covered' : 'blocked'}">
        <div class="card-row">
          <h3>${this.escape(group.label)}</h3>
          <span class="status-pill ${check.covers ? 'info' : 'warning'}">${check.covers ? 'ready' : 'missing'}</span>
        </div>
        <div class="chip-cloud">${group.coveredWeaknessTagIds.map(tagId => this.renderTagChip(tagId)).join('')}</div>
        <div class="member-grid route-member-grid">
          ${shownUnits.map(unitCheck => this.renderRouteUnitButton(unitCheck)).join('') || '<div class="empty-note">No units for this army.</div>'}
        </div>
        ${check.routeLegalUnits.length > shownUnits.length ? `<p class="muted">${check.routeLegalUnits.length - shownUnits.length} more units fit this army.</p>` : ''}
      </article>
    `;
  }

  private renderRouteUnitButton(check: ReturnType<typeof unitRouteCheck>): string {
    return `
      <button type="button" class="member-row route-unit-button ${check.buildable ? 'ready' : ''}" data-action="toggle-route-unit" data-unit-id="${this.escape(check.unit.id)}">
        <strong>${this.escape(check.unit.displayName)}</strong>
        <span>${check.buildable ? 'Ready' : this.escape(this.shortItemList(check.missingItemIds))}</span>
        <code>${this.escape(check.allRequiredItemIds.join(', '))}</code>
      </button>
    `;
  }

  private renderRouteClusterRow(check: ReturnType<typeof clusterRouteCheck>): string {
    const gateText = check.cluster.gate === 'none'
      ? 'Ready'
      : check.cluster.gate === 'mission_hold'
        ? 'Counters ready; needs Hold'
        : check.cluster.gate === 'mission_win' || check.cluster.gate === 'mission_defeat'
          ? 'Counters ready; needs Win'
          : 'Counters ready; needs mission rule';
    const result = check.countersReady ? gateText : 'Blocked';
    return `
      <tr>
        <td>
          <strong>${this.escape(check.cluster.label)}</strong>
          <span class="muted">${this.escape(check.cluster.tier)} / ${this.escape(check.cluster.missionId)}</span>
        </td>
        <td>${check.cluster.authoredRequirements.requiredWeaknessTagIds.map(tagId => this.renderTagChip(tagId)).join('')}</td>
        <td><span class="status-pill ${check.countersReady ? 'info' : 'blocker'}">${this.escape(result)}</span></td>
        <td>${check.missingWeaknessTagIds.length > 0
          ? check.missingWeaknessTagIds.map(tagId => this.renderTagChip(tagId)).join('')
          : this.escape(this.shortItemList(check.missingItemIds))}</td>
      </tr>
    `;
  }

  private renderClusters(): string {
    const selected = this.selectedCluster();
    if (!selected) return '<section class="empty-state">No cluster selected.</section>';
    return `
      <section class="view-head">
        <div>
          <div class="foundry-kicker">Step 4</div>
          <h2>Cluster Workshop</h2>
        </div>
        <p>Enemy units suggest counters. You choose final counters for each cluster.</p>
      </section>
      <section class="cluster-workshop">
        <div class="cluster-list-panel">
          ${this.data.clusters.map(cluster => this.renderClusterListButton(cluster)).join('')}
        </div>
        <div class="cluster-detail-panel">
          ${this.renderClusterDetail(selected)}
        </div>
      </section>
    `;
  }

  private renderClusterListButton(cluster: ClusterDefinition): string {
    const clusterIssues = this.issues.filter(issue => issue.entityType === 'cluster' && issue.entityId === cluster.id);
    const worst = clusterIssues[0]?.severity ?? 'info';
    return `
      <button type="button" class="cluster-select ${cluster.id === this.selectedClusterId ? 'active' : ''}" data-action="select-cluster" data-cluster-id="${this.escape(cluster.id)}">
        <span class="tier-name ${cluster.tier}">${this.escape(cluster.tier)}</span>
        <strong>${this.escape(cluster.label)}</strong>
        <span>${this.escape(cluster.mapId)} / ${this.escape(cluster.gate)}</span>
        <span class="status-pill ${this.escape(worst)}">${clusterIssues.length} problems</span>
      </button>
    `;
  }

  private renderClusterDetail(cluster: ClusterDefinition): string {
    const authored = new Set(cluster.authoredRequirements.requiredWeaknessTagIds);
    const clusterIssues = this.issues.filter(issue => issue.entityType === 'cluster' && issue.entityId === cluster.id);
    return `
      <div class="cluster-header-row">
        <div>
          <h3>${this.escape(cluster.label)}</h3>
          <div class="muted">${this.escape(cluster.id)} / ${this.escape(cluster.mapId)} / ${this.escape(cluster.regionId ?? 'unregioned')}</div>
        </div>
        <div class="field-row">
          <label>Tier
            <select data-cluster-field="tier" data-cluster-id="${this.escape(cluster.id)}">
              ${TIER_OPTIONS.map(tier => `<option value="${tier}" ${cluster.tier === tier ? 'selected' : ''}>${tier}</option>`).join('')}
            </select>
          </label>
          <label>Gate
            <select data-cluster-field="gate" data-cluster-id="${this.escape(cluster.id)}">
              ${GATE_OPTIONS.map(gate => `<option value="${gate}" ${cluster.gate === gate ? 'selected' : ''}>${gate}</option>`).join('')}
            </select>
          </label>
        </div>
      </div>
      <section class="band">
        <h3>Add selected enemy units</h3>
        <div class="batch-row">
          ${ROLE_ORDER.map(role => `<button type="button" class="toggle-chip" data-action="batch-add-enemies-to-cluster" data-cluster-id="${this.escape(cluster.id)}" data-role="${role}">Add ${this.selectedEnemyIds.size} as ${role}</button>`).join('')}
        </div>
      </section>
      <div class="lane-grid">
        ${ROLE_ORDER.map(role => this.renderEnemyLane(cluster, role)).join('')}
      </div>
      <div class="split-panel">
        <section class="band">
          <h3>Suggested Counters</h3>
          <div class="derived-list">
            ${cluster.derivedWeaknesses.map(derived => `
              <div class="derived-row ${derived.recommendation}">
                ${this.renderTagChip(derived.tagId)}
                <span>${derived.recommendation === 'suggest_require' ? 'needed' : 'check'}</span>
                <span>${this.escape(derived.confidence)}</span>
                <span>${this.escape(derived.derivedFromEnemyUnitIds.map(id => this.enemyById(id)?.label ?? id).join(', '))}</span>
              </div>
            `).join('') || '<div class="empty-note">No suggestions.</div>'}
          </div>
        </section>
        <section class="band authored-panel">
          <h3>Final Cluster Rule</h3>
          <div class="source-line">These are the counters that count.</div>
          <div class="toggle-wrap">
            ${this.data.clusterWeaknessTags.map(tag => `
              <button
                type="button"
                class="toggle-chip tag-toggle ${authored.has(tag.id) ? 'active' : ''}"
                style="--tag-color:${this.escape(tag.color)}"
                data-action="toggle-cluster-tag"
                data-cluster-id="${this.escape(cluster.id)}"
                data-tag-id="${this.escape(tag.id)}"
              >${this.escape(tag.shortLabel)}</button>
            `).join('')}
          </div>
          <textarea data-cluster-rationale="true" data-cluster-id="${this.escape(cluster.id)}" placeholder="Why this rule is right">${this.escape(cluster.authoredRequirements.rationale)}</textarea>
        </section>
      </div>
      <section class="band">
        <h3>Suggestion Check</h3>
        <div class="diff-grid">${this.renderClusterDiff(cluster)}</div>
      </section>
      <section class="band">
        <h3>Mission Rules Added Later</h3>
        <div class="chip-cloud">${cluster.missionConditionIds.map(id => `<span class="condition-chip">${this.escape(this.missionConditionLabel(id))}</span>`).join('') || '<span class="empty-note">None</span>'}</div>
      </section>
      <section class="band">
        <h3>Cluster Problems</h3>
        ${clusterIssues.length === 0
          ? '<div class="pass-line">No problems for this cluster.</div>'
          : clusterIssues.map(issue => this.renderIssue(issue, true)).join('')}
      </section>
    `;
  }

  private renderEnemyLane(cluster: ClusterDefinition, role: EnemyClusterRole): string {
    const units = cluster.enemyUnits.filter(unit => unit.role === role);
    return `
      <section class="enemy-lane">
        <h4>${this.escape(role)}</h4>
        ${units.length === 0 ? '<div class="empty-note">None</div>' : units.map(unit => {
          const enemy = this.enemyById(unit.enemyUnitId);
          return `
            <div class="lane-unit">
              <button type="button" class="remove-unit" data-action="remove-cluster-unit" data-cluster-id="${this.escape(cluster.id)}" data-enemy-id="${this.escape(unit.enemyUnitId)}" data-role="${this.escape(unit.role)}">x</button>
              <strong>${this.escape(enemy?.label ?? unit.enemyUnitId)} x${unit.count}</strong>
              <div>${enemy?.clusterWeaknessTagIds.map(tagId => this.renderTagChip(tagId)).join('') ?? ''}</div>
            </div>
          `;
        }).join('')}
      </section>
    `;
  }

  private renderClusterDiff(cluster: ClusterDefinition): string {
    const authored = new Set(cluster.authoredRequirements.requiredWeaknessTagIds);
    const derivedRequired = new Set(cluster.derivedWeaknesses
      .filter(derived => derived.recommendation === 'suggest_require')
      .map(derived => derived.tagId));
    const derivedWarn = new Set(cluster.derivedWeaknesses
      .filter(derived => derived.recommendation === 'suggest_warn_only')
      .map(derived => derived.tagId));
    const all = new Set([...authored, ...derivedRequired, ...derivedWarn]);

    if (all.size === 0) return '<div class="empty-note">No final or suggested counters.</div>';

    return [...all].map(tagId => {
      let state = 'manual';
      if (authored.has(tagId) && derivedRequired.has(tagId)) state = 'accepted';
      else if (!authored.has(tagId) && derivedRequired.has(tagId)) state = 'removed';
      else if (!authored.has(tagId) && derivedWarn.has(tagId)) state = 'context';
      return `
        <div class="diff-row ${state}">
          ${this.renderTagChip(tagId)}
          <span>${this.escape(this.diffLabel(state))}</span>
        </div>
      `;
    }).join('');
  }

  private renderMissionConditions(): string {
    return `
      <section class="view-head">
        <div>
          <div class="foundry-kicker">Separate from clusters</div>
          <h2>Mission Conditions</h2>
        </div>
        <p>Siege, Area Control, money, production, and special mission rules belong here, not in cluster counters.</p>
      </section>
      <section class="card-grid">
        ${this.data.missionConditionTags.map(condition => `
          <article class="logic-card">
            <h3>${this.escape(condition.label)}</h3>
            <div class="muted">${this.escape(condition.id)}</div>
            <p>${this.escape(condition.description)}</p>
            <strong>Examples</strong>
            ${this.renderMiniList(condition.examples)}
            <div class="design-note">${this.escape(condition.designNotes)}</div>
          </article>
        `).join('')}
      </section>
      <section class="band">
        <h3>Missions and Medals</h3>
        <div class="data-table-wrap compact-table">
          <table class="data-table">
            <thead><tr><th>Mission</th><th>Game Key</th><th>Medal</th><th>Role</th></tr></thead>
            <tbody>
              ${this.data.missions.map(mission => `
                <tr>
                  <td><strong>${this.escape(mission.displayName)}</strong><span class="muted">${this.escape(mission.mapKey)} / ${this.escape(mission.engineMapName)}</span></td>
                  <td><code>${this.escape(mission.missionVictoryRuntimeKey)}</code><span class="muted">${mission.missionVictoryLocationId}</span></td>
                  <td>${mission.victoryMedalItemName ? `<span class="source-badge">${this.escape(mission.victoryMedalItemName)}</span>` : '<span class="empty-note">No medal; final goal event</span>'}</td>
                  <td>${mission.isBoss ? '<span class="status-pill warning">China Boss</span>' : '<span class="status-pill info">Challenge</span>'}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </section>
      <section class="band">
        <h3>Hold and Win Notes</h3>
        <div class="data-table-wrap">
          <table class="data-table">
            <thead><tr><th>Mission</th><th>Hold</th><th>Win</th><th>Notes</th></tr></thead>
            <tbody>
              ${this.data.missionLogicStubs.map(stub => `
                <tr>
                  <td><strong>${this.escape(stub.label)}</strong><span class="muted">${this.escape(stub.missionId)}</span></td>
                  <td>${stub.holdConditionIds.map(id => `<span class="condition-chip">${this.escape(this.missionConditionLabel(id))}</span>`).join('')}</td>
                  <td>${stub.winConditionIds.map(id => `<span class="condition-chip">${this.escape(this.missionConditionLabel(id))}</span>`).join('')}</td>
                  <td>${this.escape(stub.notes)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </section>
    `;
  }

  private renderExportPreview(): string {
    const exportShape = this.apWorldImportShape();
    return `
      <section class="view-head">
        <div>
          <div class="foundry-kicker">Save work</div>
          <h2>Save Logic</h2>
        </div>
        <p>Download the current logic as a JSON file. This is the file a future AP world importer should read.</p>
      </section>
      <section class="band">
        <h3>Save Status</h3>
        ${countIssuesBySeverity(this.issues).blocker === 0
          ? '<div class="pass-line">No must-fix problems. This file is ready for review.</div>'
          : '<div class="block-line">Must-fix problems remain. Save only as a draft.</div>'}
        <div class="toolbar-actions export-actions">
          <button type="button" class="foundry-secondary" data-action="download-export">Download Logic File</button>
        </div>
      </section>
      <textarea class="export-preview" readonly>${this.escape(JSON.stringify(exportShape, null, 2))}</textarea>
    `;
  }

  private renderValidationView(): string {
    return `
      <section class="view-head">
        <div>
          <div class="foundry-kicker">Fix list</div>
          <h2>Problems</h2>
        </div>
        <p>Fix red problems before saving final logic. Yellow problems need a check.</p>
      </section>
      ${(['blocker', 'warning', 'info'] as ValidationSeverity[]).map(severity => {
        const group = this.issues.filter(issue => issue.severity === severity);
        return `
          <section class="band">
            <h3>${this.escape(this.severityLabel(severity))} (${group.length})</h3>
            ${group.map(issue => this.renderIssue(issue, false)).join('') || '<div class="empty-note">None</div>'}
          </section>
        `;
      }).join('')}
    `;
  }

  private renderValidationSidebar(): string {
    const counts = countIssuesBySeverity(this.issues);
    return `
      <h2>Fix List</h2>
      <div class="issue-counts">
        <span class="status-pill blocker">${counts.blocker}</span>
        <span class="status-pill warning">${counts.warning}</span>
        <span class="status-pill info">${counts.info}</span>
      </div>
      <div class="sidebar-issues">
        ${this.issues.slice(0, 18).map(issue => this.renderIssue(issue, false)).join('') || '<div class="pass-line">No issues.</div>'}
      </div>
    `;
  }

  private renderIssue(issue: ValidationWarning, compact: boolean): string {
    return `
      <button type="button" class="issue-row ${this.escape(issue.severity)} ${compact ? 'compact' : ''}" data-action="focus-issue" data-issue-id="${this.escape(issue.id)}">
        <span>${this.escape(this.severityLabel(issue.severity))}</span>
        <strong>${this.escape(issue.message)}</strong>
        <em>${this.escape(this.issuePlace(issue))}</em>
        ${compact ? `<p>${this.escape(issue.explanation)}</p>` : ''}
      </button>
    `;
  }

  private metric(label: string, value: number, note: string, severity?: ValidationSeverity): string {
    return `
      <article class="metric-card ${severity ?? ''}">
        <span>${this.escape(label)}</span>
        <strong>${value}</strong>
        <p>${this.escape(note)}</p>
      </article>
    `;
  }

  private renderTagChip(tagId: string): string {
    const tag = this.tagById(tagId);
    if (!tag) return `<span class="tag-chip missing">${this.escape(tagId)}</span>`;
    return `<span class="tag-chip" style="--tag-color:${this.escape(tag.color)}">${this.escape(tag.shortLabel)}</span>`;
  }

  private renderMiniList(items: string[]): string {
    return `<ul class="mini-list">${items.map(item => `<li>${this.escape(item)}</li>`).join('')}</ul>`;
  }

  private selectedCluster(): ClusterDefinition | undefined {
    return this.data.clusters.find(cluster => cluster.id === this.selectedClusterId) ?? this.data.clusters[0];
  }

  private selectedRouteScope(): RouteScope {
    const generals = this.generalsForFaction(this.routeFaction);
    const general = generals.includes(this.routeGeneral) ? this.routeGeneral : generals[0] ?? '';
    return {
      id: `${this.routeFaction.toLowerCase()}_${general.toLowerCase().replace(/[^a-z0-9]+/g, '_')}_${this.routeMode}`,
      label: `${this.routeFaction}${general ? ` ${general}` : ''}`,
      faction: this.routeFaction,
      ...(general ? { general } : {}),
      yamlMode: this.routeMode,
    };
  }

  private generalsForFaction(faction: Faction): string[] {
    return [...new Set(this.data.playerUnits
      .filter(unit => unit.faction === faction && unit.general)
      .map(unit => unit.general as string))]
      .sort();
  }

  private routeModeOptions(): Array<{ id: RouteYamlMode; label: string }> {
    return (this.data.routeModes ?? routeModeDefinitions())
      .filter(mode => mode.validationMode === 'static_authoring_check')
      .map(mode => ({
        id: mode.id,
        label: mode.id === 'faction_shared' ? 'Faction item names' : 'General item names',
      }));
  }

  private isFaction(value: string): value is Faction {
    return value === 'USA' || value === 'China' || value === 'GLA';
  }

  private isRouteMode(value: string): value is RouteYamlMode {
    return value === 'faction_shared' || value === 'general_specific' || value === 'abstract_shared';
  }

  private shortItemList(itemIds: string[], limit = 3): string {
    if (itemIds.length === 0) return '';
    const shown = itemIds.slice(0, limit).join(', ');
    const hidden = itemIds.length - limit;
    return hidden > 0 ? `${shown} +${hidden} more` : shown;
  }

  private tagById(tagId: string): ClusterWeaknessTag | undefined {
    return this.data.clusterWeaknessTags.find(tag => tag.id === tagId);
  }

  private groupById(groupId: string): PlayerUnitGroup | undefined {
    return this.data.playerUnitGroups.find(group => group.id === groupId);
  }

  private unitById(unitId: string): IndividualPlayerUnit | undefined {
    return this.data.playerUnits.find(unit => unit.id === unitId);
  }

  private facilityById(facilityId: string): ProductionFacility | undefined {
    return this.data.productionFacilities.find(facility => facility.id === facilityId);
  }

  private enemyById(enemyId: string): EnemySpawnableUnit | undefined {
    return this.data.enemySpawnableUnits.find(enemy => enemy.id === enemyId);
  }

  private enemyLabelFromPlayerUnit(unit: IndividualPlayerUnit, enemyId = ''): string {
    if (enemyId === 'spawn_Toxin_GLAInfantryRebel') return 'Rebel (Toxin)';
    return unit.displayName.replace(/\s+\([^)]+\)$/, '');
  }

  private potentialEnemyPool(): PotentialEnemySpawnable[] {
    const buckets = new Map<string, PotentialEnemySpawnable>();

    for (const unit of this.data.playerUnits) {
      const templateId = unit.gameCodeLabels[0];
      if (!templateId) continue;
      const enemyId = enemySpawnableIdForTemplate(templateId);
      const existing = buckets.get(enemyId);
      if (existing) {
        existing.engineTemplateIds.push(templateId);
        existing.sourceUnitIds.push(unit.id);
        existing.sourceUnlockGroupIds.push(...unit.sourceUnlockGroupIds);
        existing.sourceRefs.push(...unit.sourceRefs);
        continue;
      }

      buckets.set(enemyId, {
        id: enemyId,
        label: this.enemyLabelFromPlayerUnit(unit, enemyId),
        faction: unit.faction,
        ...(enemyId === 'spawn_Toxin_GLAInfantryRebel' ? { general: 'Toxin' } : {}),
        category: unit.category,
        kind: unit.kind,
        engineTemplateIds: [templateId],
        sourceUnitIds: [unit.id],
        sourceUnlockGroupIds: [...unit.sourceUnlockGroupIds],
        defaultRole: this.defaultEnemyRoleForPlayerUnit(unit),
        clusterWeaknessTagIds: this.defaultWeaknessesForPlayerUnit(unit),
        traits: [unit.category, unit.kind],
        sourceRefs: [...unit.sourceRefs],
      });
    }

    return [...buckets.values()]
      .map(enemy => ({
        ...enemy,
        engineTemplateIds: [...new Set(enemy.engineTemplateIds)].sort(),
        sourceUnitIds: [...new Set(enemy.sourceUnitIds)].sort(),
        sourceUnlockGroupIds: [...new Set(enemy.sourceUnlockGroupIds)].sort(),
        sourceRefs: [...new Set(enemy.sourceRefs)].sort(),
        traits: [...new Set(enemy.traits)].sort(),
      }))
      .sort((a, b) => {
        const categoryDelta = PLAYER_UNIT_CATEGORY_ORDER.indexOf(a.category) - PLAYER_UNIT_CATEGORY_ORDER.indexOf(b.category);
        if (categoryDelta !== 0) return categoryDelta;
        return a.label.localeCompare(b.label) || a.id.localeCompare(b.id);
      });
  }

  private defaultEnemyRoleForPlayerUnit(unit: IndividualPlayerUnit): EnemyClusterRole {
    if (unit.category === 'aircraft') return 'support';
    if (unit.category === 'tank' && this.defaultWeaknessesForPlayerUnit(unit).includes('anti_elite')) return 'boss';
    return 'core';
  }

  private defaultWeaknessesForPlayerUnit(unit: IndividualPlayerUnit): string[] {
    const haystack = `${unit.displayName} ${unit.gameCodeLabels.join(' ')}`.toLowerCase();
    if (unit.category === 'aircraft') return ['anti_air'];
    if (unit.category === 'rocket_infantry') return ['anti_rocket_infantry'];
    if (unit.category === 'rifle_infantry' || unit.category === 'misc_infantry') return ['anti_rifle_infantry'];
    if (unit.category === 'tank') {
      if (haystack.includes('overlord') || haystack.includes('paladin') || haystack.includes('marauder')) return ['anti_elite'];
      return ['anti_tank'];
    }
    if (unit.category === 'light_vehicle'
      || unit.category === 'anti_air_vehicle'
      || unit.category === 'artillery'
      || unit.category === 'misc_vehicle') {
      return ['anti_light_vehicle'];
    }
    return ['anti_rifle_infantry'];
  }

  private missionConditionLabel(conditionId: string): string {
    return this.data.missionConditionTags.find(condition => condition.id === conditionId)?.label ?? conditionId;
  }

  private filteredEnemies(): EnemySpawnableUnit[] {
    const term = this.enemyFilter.trim().toLowerCase();
    if (!term) return this.data.enemySpawnableUnits;
    return this.data.enemySpawnableUnits.filter(enemy => {
      const weaknessText = enemy.clusterWeaknessTagIds.map(id => this.tagById(id)?.label ?? id).join(' ');
      return [
        enemy.id,
        enemy.label,
        enemy.faction,
        enemy.general ?? '',
        enemy.traits.join(' '),
        enemy.engineTemplateIds.join(' '),
        enemy.variantPolicy,
        weaknessText,
        enemy.spawnPools.join(' '),
      ].join(' ').toLowerCase().includes(term);
    });
  }

  private filteredPotentialEnemies(): PotentialEnemySpawnable[] {
    const term = this.enemyFilter.trim().toLowerCase();
    const potential = this.potentialEnemyPool();
    if (!term) return potential;
    return potential.filter(enemy => [
      enemy.id,
      enemy.label,
      enemy.faction,
      enemy.general ?? '',
      enemy.category,
      PLAYER_UNIT_CATEGORY_LABELS[enemy.category],
      enemy.kind,
      enemy.engineTemplateIds.join(' '),
      enemy.clusterWeaknessTagIds.join(' '),
      enemy.sourceUnlockGroupIds.join(' '),
      this.enemyById(enemy.id)?.spawnPools.join(' ') ?? '',
    ].join(' ').toLowerCase().includes(term));
  }

  private filteredPlayerUnits(): IndividualPlayerUnit[] {
    const term = this.playerUnitFilter.trim().toLowerCase();
    if (!term) return this.data.playerUnits;
    return this.data.playerUnits.filter(unit => {
      const groupText = unit.unitGroupIds.map(id => this.groupById(id)?.label ?? id).join(' ');
      const productionText = unit.productionFacilityIds.map(id => this.facilityById(id)?.label ?? id).join(' ');
      return [
        unit.id,
        unit.displayName,
        unit.faction,
        unit.general ?? '',
        unit.kind,
        unit.category,
        PLAYER_UNIT_CATEGORY_LABELS[unit.category],
        unit.gameCodeLabels.join(' '),
        unit.sourceUnlockGroupIds.join(' '),
        groupText,
        productionText,
      ].join(' ').toLowerCase().includes(term);
    });
  }

  private categorizedPlayerUnits(units: IndividualPlayerUnit[]): Array<[PlayerUnitCategory, IndividualPlayerUnit[]]> {
    return PLAYER_UNIT_CATEGORY_ORDER
      .map(category => [category, units.filter(unit => unit.category === category)] as [PlayerUnitCategory, IndividualPlayerUnit[]])
      .filter(([, categoryUnits]) => categoryUnits.length > 0);
  }

  private severityLabel(severity: ValidationSeverity): string {
    if (severity === 'blocker') return 'Must Fix';
    if (severity === 'warning') return 'Check';
    return 'Note';
  }

  private diffLabel(state: string): string {
    if (state === 'accepted') return 'kept';
    if (state === 'removed') return 'left out';
    if (state === 'context') return 'note only';
    return 'added by hand';
  }

  private issuePlace(issue: ValidationWarning): string {
    const labels: Record<ValidationWarning['entityType'], string> = {
      cluster: 'Cluster',
      enemy_spawnable: 'Enemy unit',
      player_unit_group: 'Player group',
      player_unit: 'Player unit',
      production_facility: 'Building',
      cluster_weakness: 'Counter',
      mission_condition: 'Mission rule',
      mission_logic: 'Mission notes',
      mission: 'Mission',
      world_goal: 'Victory goal',
      ap_contract: 'Game link',
      route_scope: 'Army route',
    };
    return `${labels[issue.entityType]}: ${issue.entityId}`;
  }

  private escape(value: unknown): string {
    return String(value ?? '').replace(/[&<>"']/g, char => {
      if (char === '&') return '&amp;';
      if (char === '<') return '&lt;';
      if (char === '>') return '&gt;';
      if (char === '"') return '&quot;';
      return '&#39;';
    });
  }

  private injectStyles(): void {
    if (document.getElementById('logic-foundry-styles')) return;
    const style = document.createElement('style');
    style.id = 'logic-foundry-styles';
    style.textContent = `
      #logic-foundry-launcher {
        position: fixed; top: 42px; left: 12px; z-index: 40;
        border: 1px solid #5b6d66; background: #16211d; color: #e7f3ee;
        border-radius: 6px; padding: 7px 12px; cursor: pointer;
        font: 700 12px 'Segoe UI', system-ui, sans-serif;
        box-shadow: 0 8px 18px rgba(0,0,0,0.26);
      }
      #logic-foundry-launcher:hover { background: #203029; border-color: #88b09f; }
      #logic-foundry.hidden { display: none; }
      #logic-foundry {
        position: fixed; inset: 0; z-index: 200; background: #101312; color: #e7e8e3;
        font-family: 'Segoe UI', system-ui, sans-serif;
      }
      .foundry-shell {
        height: 100vh; display: grid;
        grid-template-columns: 230px minmax(0, 1fr) 330px;
        grid-template-rows: 72px minmax(0, 1fr);
      }
      .foundry-header {
        grid-column: 1 / -1; display: flex; align-items: center; justify-content: space-between;
        padding: 12px 18px; background: #161a19; border-bottom: 1px solid #2b3430;
      }
      .foundry-header h1, .view-head h2, .foundry-review h2, .band h3, .logic-card h3 {
        margin: 0; letter-spacing: 0; line-height: 1.2;
      }
      .foundry-header h1 { font-size: 22px; }
      .foundry-kicker {
        color: #9fb6aa; font-size: 11px; text-transform: uppercase; font-weight: 700;
      }
      .foundry-header-meta { display: flex; align-items: center; gap: 8px; }
      .foundry-secondary, .foundry-close {
        border: 1px solid #46544f; background: #202624; color: #f0f1ec;
        border-radius: 6px; padding: 7px 10px; cursor: pointer;
      }
      .foundry-close { background: #392322; border-color: #71413e; }
      .foundry-secondary.danger, .toggle-chip.danger {
        border-color: #71413e; color: #ffd7d4; background: #251615;
      }
      .foundry-nav {
        padding: 12px; background: #141816; border-right: 1px solid #2b3430;
        display: flex; flex-direction: column; gap: 7px; overflow-y: auto;
      }
      .nav-item {
        width: 100%; border: 1px solid transparent; border-radius: 6px; background: transparent;
        color: #cfd4ce; padding: 10px; text-align: left; display: flex; justify-content: space-between;
        align-items: center; cursor: pointer; font-weight: 650;
      }
      .nav-item:hover, .nav-item.active { background: #222a26; border-color: #4d655b; color: #fff; }
      .nav-badge {
        background: #314238; color: #dce8e2; min-width: 24px; text-align: center;
        border-radius: 999px; padding: 2px 7px; font-size: 11px;
      }
      .foundry-main { overflow-y: auto; padding: 18px; background: #101312; }
      .foundry-review {
        overflow-y: auto; background: #171918; border-left: 1px solid #2b3430; padding: 14px;
      }
      .view-head {
        display: flex; align-items: flex-end; justify-content: space-between; gap: 18px;
        margin-bottom: 14px; border-bottom: 1px solid #2b3430; padding-bottom: 12px;
      }
      .view-head h2 { font-size: 20px; }
      .view-head p { max-width: 760px; margin: 0; color: #b6bcb7; line-height: 1.5; }
      .subtabs { display: flex; gap: 8px; margin-bottom: 12px; }
      .subtab {
        border: 1px solid #33423c; background: #151a18; color: #dbe0da; border-radius: 7px;
        padding: 9px 11px; cursor: pointer; font-weight: 800; display: inline-flex; gap: 8px; align-items: center;
      }
      .subtab.active { background: #24322b; border-color: #88b09f; color: #fff; }
      .subtab span {
        border: 1px solid #46544f; border-radius: 999px; padding: 1px 7px; color: #dce8e2; font-size: 11px;
      }
      .metric-grid { display: grid; grid-template-columns: repeat(3, minmax(160px, 1fr)); gap: 10px; margin-bottom: 12px; }
      .metric-card, .logic-card, .band {
        border: 1px solid #2d3833; background: #171c1a; border-radius: 8px; padding: 12px;
      }
      .metric-card strong { display: block; font-size: 28px; margin: 5px 0; }
      .metric-card span, .metric-card p, .muted, .empty-note, .source-line, .muted-block {
        color: #aeb7b1; font-size: 12px;
      }
      .metric-card p { margin: 0; }
      .metric-card.blocker { border-color: #884240; }
      .flow-board { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 10px; margin-bottom: 12px; }
      .flow-board button {
        border: 1px solid #32413a; background: #151a18; color: #e5e9e3; border-radius: 8px;
        padding: 12px; text-align: left; cursor: pointer; display: grid; gap: 6px;
      }
      .flow-board button:hover { border-color: #88b09f; background: #1d2421; }
      .flow-board span {
        width: 28px; height: 28px; display: grid; place-items: center; border-radius: 999px;
        background: #2f4a3d; color: #eaf4ef; font-weight: 900;
      }
      .flow-board em { color: #aeb7b1; font-style: normal; font-size: 12px; line-height: 1.4; }
      .logic-map-grid { display: grid; grid-template-columns: repeat(6, minmax(220px, 1fr)); gap: 10px; align-items: stretch; }
      .logic-lane {
        border: 1px solid #2d3833; background: #171c1a; border-radius: 8px; padding: 12px;
        min-width: 0; display: grid; align-content: start; gap: 10px;
      }
      .logic-lane h3 { margin: 0; font-size: 15px; }
      .logic-lane p { margin: 0; color: #c5ccc6; font-size: 12px; line-height: 1.45; }
      .lane-title { color: #9fb6aa; font-size: 10px; font-weight: 900; text-transform: uppercase; }
      .route-lane { border-color: #4a6758; }
      .cluster-lane { border-color: #5d766a; }
      .mission-lane { border-color: #7f735a; }
      .medal-lane { border-color: #9a7b3f; }
      .boss-lane { border-color: #8d4845; }
      .export-lane { border-color: #466b83; }
      .logic-chain { display: flex; flex-wrap: wrap; gap: 7px; align-items: center; }
      .logic-chain button, .logic-chain strong, .logic-node-list span, .compat-box span {
        border: 1px solid #35433e; background: #111513; color: #e7ece6; border-radius: 6px;
        padding: 7px 8px; font-size: 12px;
      }
      .logic-chain button { cursor: pointer; font-weight: 800; }
      .logic-chain button:hover { border-color: #88b09f; }
      .logic-chain span { color: #9fb6aa; font-size: 11px; font-weight: 900; text-transform: uppercase; }
      .logic-node-list, .compat-box { display: grid; gap: 6px; }
      .medal-grid { display: grid; gap: 7px; }
      .medal-card {
        border: 1px solid #3d3528; background: #15130f; border-radius: 7px; padding: 8px; display: grid; gap: 4px;
      }
      .medal-card strong { color: #fff2c7; font-size: 12px; }
      .medal-card span, .medal-card em { color: #d8caa8; font-size: 11px; font-style: normal; }
      .logic-story { display: grid; gap: 10px; margin-bottom: 12px; }
      .logic-question {
        display: grid; grid-template-columns: minmax(260px, 0.9fr) minmax(0, 1.4fr); gap: 14px; align-items: center;
        border: 1px solid #2d3833; background: #171c1a; border-radius: 8px; padding: 14px; margin-bottom: 12px;
      }
      .logic-question h3 { margin: 3px 0 0; font-size: 18px; line-height: 1.25; }
      .logic-decision {
        display: flex; flex-wrap: wrap; gap: 8px; align-items: center; justify-content: flex-end;
      }
      .logic-decision span, .logic-decision strong {
        border: 1px solid #35433e; background: #111513; color: #e7ece6; border-radius: 999px;
        padding: 7px 10px; font-size: 12px; font-weight: 800;
      }
      .logic-decision strong {
        border-color: #88b09f; background: #21332a; color: #fff;
        text-transform: uppercase; font-size: 11px;
      }
      .story-step {
        display: grid; grid-template-columns: 42px minmax(0, 1fr); gap: 12px; align-items: start;
        border: 1px solid #2d3833; background: #171c1a; border-radius: 8px; padding: 14px;
      }
      .story-step h3 { margin: 0 0 5px; font-size: 16px; }
      .story-step p { margin: 0 0 10px; color: #c5ccc6; line-height: 1.45; font-size: 13px; }
      .step-number {
        width: 36px; height: 36px; border-radius: 999px; display: grid; place-items: center;
        background: #26352e; border: 1px solid #5d766a; color: #eef6f1; font-weight: 900;
      }
      .story-arrow {
        justify-self: start; margin-left: 19px; padding: 4px 10px; border-left: 2px solid #5d766a;
        color: #9fb6aa; font-size: 11px; font-weight: 900; text-transform: uppercase;
      }
      .story-split { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
      .story-chips, .story-formula, .story-rules {
        display: flex; flex-wrap: wrap; gap: 7px; align-items: center;
      }
      .story-chips > span, .story-formula > span, .story-formula > strong, .story-rules > span {
        border: 1px solid #35433e; background: #111513; color: #e7ece6; border-radius: 999px;
        padding: 5px 9px; font-size: 12px;
      }
      .story-formula > strong { border-color: #88b09f; color: #fff; }
      .story-rules > span { border-color: #7f735a; }
      .mission-medal-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 8px; }
      .mission-medal-grid > div {
        border: 1px solid #3d3528; background: #15130f; border-radius: 7px; padding: 8px; display: grid; gap: 4px;
      }
      .mission-medal-grid strong { color: #fff2c7; }
      .mission-medal-grid span { color: #d8caa8; font-size: 12px; }
      .logic-summary-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 12px; }
      .summary-card {
        border: 1px solid #2d3833; background: #151917; border-radius: 8px; padding: 12px; display: grid; gap: 7px;
      }
      .summary-card h3 { margin: 0; font-size: 14px; }
      .summary-card p { margin: 0; color: #c5ccc6; line-height: 1.45; font-size: 12px; }
      .summary-card strong { color: #f0f1ec; font-size: 12px; }
      .simple-compat { grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); margin-bottom: 10px; }
      .card-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 12px; }
      .logic-card p { color: #cdd2cc; line-height: 1.45; margin: 10px 0; }
      .card-row, .cluster-header-row {
        display: flex; align-items: flex-start; justify-content: space-between; gap: 12px;
      }
      .band { margin-bottom: 12px; }
      .band h3 { color: #f0f1ec; font-size: 15px; margin-bottom: 9px; }
      .two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }
      .toolbar { display: grid; gap: 10px; }
      .search-box { display: grid; gap: 5px; color: #aeb7b1; font-size: 12px; }
      .search-box input, .field-row select, textarea {
        background: #111513; color: #e8ede7; border: 1px solid #44524c; border-radius: 6px; padding: 8px;
      }
      .toolbar-actions, .batch-row, .toggle-wrap, .chip-cloud, .issue-counts {
        display: flex; flex-wrap: wrap; gap: 7px; align-items: center;
      }
      .batch-row strong { min-width: 165px; font-size: 12px; color: #edf0eb; }
      .selection-line { color: #cbd3cd; font-size: 12px; }
      .data-table-wrap {
        border: 1px solid #2d3833; background: #151917; border-radius: 8px;
        overflow: auto; max-height: calc(100vh - 270px);
      }
      .category-stack { display: grid; gap: 12px; }
      .category-section { padding: 0; overflow: hidden; }
      .category-head {
        display: flex; align-items: center; justify-content: space-between; gap: 10px;
        padding: 11px 12px; border-bottom: 1px solid #2b3430;
      }
      .category-head h3 { margin: 0; }
      .category-section .data-table-wrap { border: 0; border-radius: 0; max-height: none; }
      .data-table { width: 100%; border-collapse: collapse; min-width: 900px; }
      .data-table th, .data-table td {
        border-bottom: 1px solid #2b3430; padding: 9px; vertical-align: top; text-align: left;
        color: #dbe0da; font-size: 12px;
      }
      .data-table th {
        position: sticky; top: 0; z-index: 1; background: #1a201d; color: #eef2ed;
        font-size: 11px; text-transform: uppercase;
      }
      .data-table strong { display: block; color: #f1f3ef; }
      code {
        color: #c6dfd1; background: #0f1311; border: 1px solid #29332e; border-radius: 4px;
        padding: 2px 4px; white-space: normal;
      }
      .mini-lines { display: grid; gap: 5px; }
      .select-box {
        border: 1px solid #43514b; background: #111513; color: #d8ded8; border-radius: 6px;
        padding: 6px 9px; cursor: pointer; min-width: 74px;
      }
      .select-box.active { border-color: #88b09f; background: #26352e; color: #fff; }
      .toggle-chip {
        border: 1px solid #43514b; background: #111513; color: #d8ded8; border-radius: 999px;
        padding: 5px 9px; cursor: pointer; font-size: 12px;
      }
      .toggle-chip:hover:not(:disabled) { border-color: #7ea08f; }
      .toggle-chip.active { background: #26352e; border-color: #88b09f; color: #fff; }
      .toggle-chip.tag-toggle { border-color: var(--tag-color); }
      .toggle-chip.tag-toggle.active { box-shadow: inset 0 0 0 1px var(--tag-color); }
      .compact-wrap .toggle-chip { max-width: 190px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .tag-chip, .condition-chip, .source-badge {
        display: inline-flex; align-items: center; min-height: 23px; margin: 2px 4px 2px 0;
        border: 1px solid var(--tag-color, #46544f); color: #f4f5f0; background: rgba(255,255,255,0.04);
        border-radius: 999px; padding: 2px 8px; font-size: 11px; font-weight: 800;
      }
      .condition-chip { --tag-color: #7f735a; }
      .tag-chip.missing { border-color: #944; }
      .mini-list { margin: 7px 0 0; padding-left: 18px; color: #cdd2cc; line-height: 1.55; }
      .design-note { margin-top: 10px; color: #aeb7b1; font-size: 12px; border-top: 1px solid #2b3430; padding-top: 8px; }
      .coverage-grid { display: grid; grid-template-columns: 280px minmax(0, 1fr); gap: 12px; margin-bottom: 12px; }
      .group-list-panel { display: grid; align-content: start; gap: 8px; }
      .group-select, .cluster-select {
        border: 1px solid #2d3833; background: #171c1a; color: #dbe0da; border-radius: 8px;
        padding: 10px; text-align: left; display: grid; gap: 5px; cursor: pointer;
      }
      .group-select.active, .cluster-select.active { border-color: #88b09f; background: #202822; }
      .member-grid { display: grid; gap: 7px; margin-top: 10px; }
      .member-row {
        display: grid; grid-template-columns: 220px 140px minmax(0, 1fr); gap: 8px;
        align-items: center; padding: 7px; border: 1px solid #2d3833; background: #111513; border-radius: 6px;
        font-size: 12px;
      }
      .route-controls { display: grid; gap: 10px; }
      .route-group-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 10px; }
      .route-group-card.covered { border-color: #4f8a61; }
      .route-group-card.blocked { border-color: #884240; }
      .route-member-grid { margin-top: 4px; }
      .route-unit-button {
        width: 100%; color: #dbe0da; cursor: pointer; text-align: left;
      }
      .route-unit-button.ready { border-color: #4f8a61; background: #132017; }
      .route-unit-button code { max-height: 40px; overflow: hidden; }
      .item-chip-cloud .toggle-chip { max-width: 260px; overflow: hidden; text-overflow: ellipsis; }
      .coverage-matrix { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 8px; }
      .coverage-cell { border: 1px solid #2d3833; background: #111513; border-radius: 7px; padding: 9px; display: grid; gap: 5px; }
      .coverage-cell.covered { border-color: #4f8a61; }
      .coverage-cell.blocked { border-color: #884240; }
      .coverage-cell em { color: #b5c1b9; font-size: 11px; font-style: normal; }
      .cluster-workshop { display: grid; grid-template-columns: 260px minmax(0, 1fr); gap: 12px; }
      .cluster-list-panel { display: grid; align-content: start; gap: 8px; }
      .tier-name { text-transform: uppercase; font-weight: 800; font-size: 11px; }
      .tier-name.easy { color: #70c985; }
      .tier-name.medium { color: #e2a647; }
      .tier-name.hard { color: #b37adb; }
      .field-row { display: flex; gap: 8px; }
      .field-row label { color: #aeb7b1; font-size: 12px; display: grid; gap: 4px; }
      textarea { width: 100%; min-height: 76px; resize: vertical; margin-top: 10px; font-family: inherit; }
      .lane-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; margin: 12px 0; }
      .enemy-lane { border: 1px solid #2d3833; border-radius: 8px; background: #151917; padding: 9px; min-width: 0; }
      .enemy-lane h4 { margin: 0 0 7px; color: #dbe0da; text-transform: uppercase; font-size: 11px; }
      .lane-unit { position: relative; border-top: 1px solid #2b3430; padding-top: 7px; margin-top: 7px; font-size: 12px; }
      .remove-unit {
        position: absolute; right: 0; top: 5px; border: 1px solid #65423f; background: #251615;
        color: #ffd7d4; border-radius: 4px; cursor: pointer;
      }
      .split-panel { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
      .authored-panel { border-color: #5c7468; }
      .derived-list { margin-top: 10px; display: grid; gap: 6px; }
      .derived-row, .diff-row {
        display: grid; grid-template-columns: minmax(80px, max-content) 90px 70px minmax(0, 1fr);
        align-items: center; gap: 8px; padding: 6px; background: #111513; border: 1px solid #2d3833; border-radius: 6px;
        color: #cfd5cf; font-size: 12px;
      }
      .diff-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 7px; }
      .diff-row { grid-template-columns: minmax(80px, max-content) 1fr; }
      .derived-row.suggest_require { border-color: #6c8f78; }
      .derived-row.suggest_warn_only { border-color: #8a6a2f; }
      .diff-row.accepted { border-color: #5f9b70; }
      .diff-row.removed { border-color: #884240; }
      .diff-row.manual { border-color: #4c7396; }
      .diff-row.context { border-color: #8a6a2f; }
      .status-pill {
        border: 1px solid #46544f; border-radius: 999px; padding: 3px 8px; font-size: 11px;
        background: #111513; color: #dce1dc; font-weight: 800;
      }
      .status-pill.blocker, .issue-row.blocker { border-color: #8d4845; color: #ffd7d4; }
      .status-pill.warning, .issue-row.warning { border-color: #9a7635; color: #ffe3a6; }
      .status-pill.info, .issue-row.info { border-color: #466b83; color: #d6ecff; }
      .sidebar-issues { display: grid; gap: 8px; margin-top: 10px; }
      .issue-row {
        width: 100%; display: grid; gap: 4px; border: 1px solid #2d3833; background: #111513;
        color: #dbe0da; border-radius: 7px; padding: 9px; text-align: left; cursor: pointer;
      }
      .issue-row:hover { background: #1d2421; }
      .issue-row span { font-size: 10px; text-transform: uppercase; font-weight: 900; }
      .issue-row strong { font-size: 12px; line-height: 1.35; }
      .issue-row em { color: #aeb7b1; font-size: 11px; font-style: normal; }
      .issue-row p { margin: 2px 0 0; color: #c9d1cb; line-height: 1.45; font-size: 12px; }
      .pass-line, .block-line {
        border: 1px solid #3d684b; background: #132017; color: #bfe6c8; border-radius: 7px; padding: 9px;
      }
      .block-line { border-color: #884240; background: #211414; color: #ffd7d4; }
      .empty-state, .empty-note { padding: 9px; border: 1px dashed #3a4540; border-radius: 7px; }
      .export-preview { min-height: calc(100vh - 260px); font-family: Consolas, 'Courier New', monospace; font-size: 12px; }
      @media (max-width: 1260px) {
        .foundry-shell { grid-template-columns: 200px minmax(0, 1fr); }
        .foundry-review { display: none; }
        .metric-grid, .split-panel, .two-col, .flow-board, .logic-map-grid, .story-split, .logic-summary-grid, .logic-question { grid-template-columns: 1fr 1fr; }
        .lane-grid { grid-template-columns: repeat(2, 1fr); }
      }
      @media (max-width: 860px) {
        .foundry-shell { grid-template-columns: 1fr; grid-template-rows: auto auto minmax(0, 1fr); }
        .foundry-header { grid-column: 1; align-items: flex-start; flex-direction: column; gap: 10px; }
        .foundry-nav { grid-row: 2; flex-direction: row; overflow-x: auto; border-right: 0; border-bottom: 1px solid #2b3430; }
        .foundry-main { grid-row: 3; }
        .coverage-grid, .cluster-workshop, .metric-grid, .split-panel, .two-col, .flow-board, .logic-map-grid, .story-split, .logic-summary-grid, .logic-question { grid-template-columns: 1fr; }
        .logic-decision { justify-content: flex-start; }
        .lane-grid { grid-template-columns: 1fr; }
      }
    `;
    document.head.appendChild(style);
  }
}
