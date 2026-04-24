import { cloneFoundryFixtureData } from '../logic/fixtures';
import { refreshDerivedWeaknesses } from '../logic/derivation';
import { countIssuesBySeverity, validateLogicData } from '../logic/validation';
import type {
  ClusterDefinition,
  ClusterGate,
  ClusterTier,
  EnemyDefaultRole,
  EnemySpawnableUnit,
  LogicDataSet,
  PlayerUnitItem,
  ProductionFacility,
  SatisfiedWeakness,
  ValidationSeverity,
  ValidationWarning,
  WeaknessTag,
} from '../logic/types';

type FoundryView =
  | 'dashboard'
  | 'lexicon'
  | 'arsenal'
  | 'enemies'
  | 'clusters'
  | 'validation';

const VIEW_LABELS: Record<FoundryView, string> = {
  dashboard: 'Dashboard',
  lexicon: 'Weakness Lexicon',
  arsenal: 'Player Arsenal',
  enemies: 'Enemy Spawnables',
  clusters: 'Cluster Workshop',
  validation: 'Validation',
};

const SEVERITY_ORDER: Record<ValidationSeverity, number> = {
  blocker: 0,
  warning: 1,
  info: 2,
};

const TIER_OPTIONS: ClusterTier[] = ['easy', 'medium', 'hard'];
const GATE_OPTIONS: ClusterGate[] = ['none', 'mission_hold', 'mission_win', 'mission_defeat', 'special'];
const ROLE_ORDER: EnemyDefaultRole[] = ['core', 'boss', 'support', 'special', 'utility'];

export interface LogicFoundryOptions {
  showLauncher?: boolean;
  allowClose?: boolean;
}

export class LogicFoundry {
  private launcher: HTMLButtonElement | null = null;
  private root: HTMLDivElement;
  private data: LogicDataSet;
  private issues: ValidationWarning[] = [];
  private activeView: FoundryView = 'dashboard';
  private selectedClusterId = '';
  private allowClose = true;
  private readonly storageKey = 'ap_logic_foundry_fixture_v1';

  constructor(options: LogicFoundryOptions = {}) {
    const showLauncher = options.showLauncher ?? true;
    this.allowClose = options.allowClose ?? true;
    this.data = this.loadData();
    this.refreshDerivedAndIssues();
    this.selectedClusterId = this.data.clusters[0]?.id ?? '';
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
        return JSON.parse(saved) as LogicDataSet;
      } catch {
        localStorage.removeItem(this.storageKey);
      }
    }
    return cloneFoundryFixtureData();
  }

  private persist(): void {
    localStorage.setItem(this.storageKey, JSON.stringify(this.data));
  }

  private resetFixtures(): void {
    this.data = cloneFoundryFixtureData();
    this.selectedClusterId = this.data.clusters[0]?.id ?? '';
    this.persist();
    this.refreshDerivedAndIssues();
    this.render();
  }

  private refreshDerivedAndIssues(): void {
    this.data.clusters = refreshDerivedWeaknesses(this.data.clusters, this.data.enemySpawnableUnits);
    this.issues = validateLogicData(this.data).sort((a, b) => {
      const severity = SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity];
      if (severity !== 0) return severity;
      return a.entityId.localeCompare(b.entityId);
    });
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
      if (action === 'close') {
        this.close();
        return;
      }
      if (action === 'reset-fixtures') {
        this.resetFixtures();
        return;
      }
      if (action === 'set-view') {
        this.activeView = actionEl.dataset.view as FoundryView;
        this.render();
        return;
      }
      if (action === 'select-cluster') {
        this.selectedClusterId = actionEl.dataset.clusterId ?? this.selectedClusterId;
        this.activeView = 'clusters';
        this.render();
        return;
      }
      if (action === 'toggle-cluster-tag') {
        this.toggleClusterTag(actionEl.dataset.clusterId ?? '', actionEl.dataset.tagId ?? '');
        return;
      }
      if (action === 'toggle-player-tag') {
        this.togglePlayerTag(actionEl.dataset.itemId ?? '', actionEl.dataset.tagId ?? '');
        return;
      }
      if (action === 'toggle-player-facility') {
        this.togglePlayerFacility(actionEl.dataset.itemId ?? '', actionEl.dataset.facilityId ?? '');
        return;
      }
      if (action === 'toggle-enemy-tag') {
        this.toggleEnemyTag(actionEl.dataset.enemyId ?? '', actionEl.dataset.tagId ?? '');
        return;
      }
      if (action === 'focus-issue') {
        this.focusIssue(actionEl.dataset.issueId ?? '');
      }
    };

    this.root.onchange = (event) => {
      const target = event.target as HTMLElement;
      if (target instanceof HTMLSelectElement && target.dataset.clusterField) {
        this.updateClusterField(
          target.dataset.clusterId ?? '',
          target.dataset.clusterField,
          target.value,
        );
      }
      if (target instanceof HTMLTextAreaElement && target.dataset.clusterRationale) {
        this.updateClusterRationale(target.dataset.clusterId ?? '', target.value);
      }
    };
  }

  private focusIssue(issueId: string): void {
    const issue = this.issues.find(candidate => candidate.id === issueId);
    if (!issue) return;
    if (issue.entityType === 'cluster') {
      this.selectedClusterId = issue.entityId;
      this.activeView = 'clusters';
    } else if (issue.entityType === 'player_item' || issue.entityType === 'production_facility') {
      this.activeView = 'arsenal';
    } else if (issue.entityType === 'enemy_spawnable') {
      this.activeView = 'enemies';
    } else if (issue.entityType === 'weakness_tag') {
      this.activeView = 'lexicon';
    } else {
      this.activeView = 'validation';
    }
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

  private togglePlayerTag(itemId: string, tagId: string): void {
    const item = this.data.playerUnitItems.find(candidate => candidate.id === itemId);
    const tag = this.tagById(tagId);
    if (!item || !tag) return;
    if ((item.kind === 'economy' || item.kind === 'buff') && tag.category === 'combat') return;

    const idx = item.satisfiesWeaknesses.findIndex(weakness => weakness.tagId === tagId);
    if (idx >= 0) {
      item.satisfiesWeaknesses.splice(idx, 1);
    } else {
      item.satisfiesWeaknesses.push({
        tagId,
        strength: tag.category === 'combat' || tag.category === 'detection' ? 'primary' : 'conditional',
        requiredFacilityIds: [...item.requiredFacilityIds],
        requiredUpgradeItemIds: [],
        notes: 'Locally authored in Logic Foundry fixture mode.',
      });
    }
    this.persist();
    this.render();
  }

  private togglePlayerFacility(itemId: string, facilityId: string): void {
    const item = this.data.playerUnitItems.find(candidate => candidate.id === itemId);
    if (!item || !facilityId || item.kind !== 'unit') return;
    const idx = item.requiredFacilityIds.indexOf(facilityId);
    if (idx >= 0) {
      item.requiredFacilityIds.splice(idx, 1);
    } else {
      item.requiredFacilityIds.push(facilityId);
    }
    for (const weakness of item.satisfiesWeaknesses) {
      weakness.requiredFacilityIds = [...item.requiredFacilityIds];
    }
    this.persist();
    this.render();
  }

  private toggleEnemyTag(enemyId: string, tagId: string): void {
    const enemy = this.data.enemySpawnableUnits.find(candidate => candidate.id === enemyId);
    if (!enemy || !tagId) return;
    const idx = enemy.defaultWeaknessProfile.findIndex(profile => profile.tagId === tagId);
    if (idx >= 0) {
      enemy.defaultWeaknessProfile.splice(idx, 1);
    } else {
      enemy.defaultWeaknessProfile.push({
        tagId,
        defaultRoleWeight: 'primary',
        deriveFromCore: true,
        deriveFromSupport: true,
        notes: 'Locally authored default profile entry.',
      });
    }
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

  private updateClusterRationale(clusterId: string, value: string): void {
    const cluster = this.data.clusters.find(candidate => candidate.id === clusterId);
    if (!cluster) return;
    cluster.authoredRequirements.rationale = value;
    this.persist();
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

  private renderNavBadge(view: FoundryView): string {
    if (view === 'validation') return `<span class="nav-badge">${this.issues.length}</span>`;
    if (view === 'clusters') return `<span class="nav-badge">${this.data.clusters.length}</span>`;
    if (view === 'arsenal') return `<span class="nav-badge">${this.data.playerUnitItems.length}</span>`;
    if (view === 'enemies') return `<span class="nav-badge">${this.data.enemySpawnableUnits.length}</span>`;
    if (view === 'lexicon') return `<span class="nav-badge">${this.data.weaknessTags.length}</span>`;
    return '';
  }

  private renderActiveView(): string {
    if (this.activeView === 'dashboard') return this.renderDashboard();
    if (this.activeView === 'lexicon') return this.renderLexicon();
    if (this.activeView === 'arsenal') return this.renderArsenal();
    if (this.activeView === 'enemies') return this.renderEnemies();
    if (this.activeView === 'clusters') return this.renderClusters();
    return this.renderValidationView();
  }

  private renderDashboard(): string {
    const counts = countIssuesBySeverity(this.issues);
    const clusterTierCounts = TIER_OPTIONS.map(tier => ({
      tier,
      total: this.data.clusters.filter(cluster => cluster.tier === tier).length,
      invalid: this.data.clusters.filter(cluster => (
        cluster.tier === tier
        && this.issues.some(issue => issue.entityType === 'cluster' && issue.entityId === cluster.id && issue.severity === 'blocker')
      )).length,
    }));
    const authoredTags = new Set(this.data.clusters.flatMap(cluster => cluster.authoredRequirements.requiredWeaknessTagIds));

    return `
      <section class="view-head">
        <div>
          <div class="foundry-kicker">Health overview</div>
          <h2>RTS capability authoring status</h2>
        </div>
        <p>Authored cluster requirements are the source of truth. Derived weaknesses are review suggestions.</p>
      </section>
      <section class="metric-grid">
        ${this.metric('Weakness Tags', this.data.weaknessTags.length, `${authoredTags.size} used by authored clusters`)}
        ${this.metric('Player Items', this.data.playerUnitItems.length, `${this.data.productionFacilities.length} production facilities`)}
        ${this.metric('Enemy Spawnables', this.data.enemySpawnableUnits.length, 'Default profiles drive derivation')}
        ${this.metric('Clusters', this.data.clusters.length, `${this.data.clusters.filter(c => c.reviewState !== 'reviewed').length} need review`)}
        ${this.metric('Blockers', counts.blocker, 'Must clear before clean export', 'blocker')}
        ${this.metric('Warnings', counts.warning, 'Needs reviewer rationale', 'warning')}
      </section>
      <section class="band">
        <h3>Tier Rules</h3>
        <div class="tier-strip">
          ${clusterTierCounts.map(entry => `
            <button type="button" class="tier-summary" data-action="set-view" data-view="clusters">
              <span class="tier-name ${entry.tier}">${entry.tier}</span>
              <strong>${entry.total}</strong>
              <span>${entry.invalid} blocked</span>
            </button>
          `).join('')}
        </div>
      </section>
      <section class="band two-col">
        <div>
          <h3>Authoring Flow</h3>
          <ol class="flow-list">
            <li>Map enemy spawnables to default weakness profiles.</li>
            <li>Mechanically derive cluster suggestions from core/support lanes.</li>
            <li>Accept, reject, or replace suggestions as authored source-of-truth requirements.</li>
            <li>Validate tier gates, production prerequisites, route scope, and rationale.</li>
          </ol>
        </div>
        <div>
          <h3>Guardrails Active</h3>
          <ul class="plain-list">
            <li>Economy and buffs do not satisfy combat weaknesses.</li>
            <li>Units only count through concrete production facilities.</li>
            <li>Support units produce warnings, not hidden requirements.</li>
            <li>Mission Hold/Win placeholders stay separate from cluster requirements.</li>
          </ul>
        </div>
      </section>
    `;
  }

  private renderLexicon(): string {
    return `
      <section class="view-head">
        <div>
          <div class="foundry-kicker">Tag dictionary</div>
          <h2>Weakness Lexicon</h2>
        </div>
        <p>Keep the tag list small enough to review, but expressive enough to preserve RTS identity.</p>
      </section>
      <section class="card-grid">
        ${this.data.weaknessTags.map(tag => this.renderWeaknessCard(tag)).join('')}
      </section>
    `;
  }

  private renderWeaknessCard(tag: WeaknessTag): string {
    const usage = {
      player: this.data.playerUnitItems.filter(item => item.satisfiesWeaknesses.some(w => w.tagId === tag.id)).length,
      enemy: this.data.enemySpawnableUnits.filter(enemy => enemy.defaultWeaknessProfile.some(w => w.tagId === tag.id)).length,
      cluster: this.data.clusters.filter(cluster => cluster.authoredRequirements.requiredWeaknessTagIds.includes(tag.id)).length,
    };
    const issueCount = this.issues.filter(issue => issue.relatedEntityIds.includes(tag.id) || issue.entityId === tag.id).length;
    return `
      <article class="logic-card weakness-card" style="--tag-color:${this.escape(tag.color)}">
        <div class="card-row">
          <span class="tag-icon">${this.escape(tag.icon)}</span>
          <div>
            <h3>${this.escape(tag.label)}</h3>
            <div class="muted">${this.escape(tag.category)} / ${this.escape(tag.id)}</div>
          </div>
        </div>
        <p>${this.escape(tag.description)}</p>
        <div class="usage-row">
          <span>${usage.player} player</span>
          <span>${usage.enemy} enemy</span>
          <span>${usage.cluster} authored</span>
          <span>${issueCount} issues</span>
        </div>
        <div class="mini-columns">
          <div>
            <strong>Examples</strong>
            ${this.renderMiniList(tag.examples)}
          </div>
          <div>
            <strong>Anti-examples</strong>
            ${this.renderMiniList(tag.antiExamples)}
          </div>
        </div>
        <div class="design-note">${this.escape(tag.designNotes)}</div>
      </article>
    `;
  }

  private renderArsenal(): string {
    const groups = this.groupItemsByKind();
    return `
      <section class="view-head">
        <div>
          <div class="foundry-kicker">Concrete capability sources</div>
          <h2>Player Arsenal</h2>
        </div>
        <p>Weakness coverage is earned by item plus production prerequisite, not by owning an abstract tag.</p>
      </section>
      ${Object.entries(groups).map(([kind, items]) => `
        <section class="band">
          <h3>${this.escape(this.titleCase(kind))}</h3>
          <div class="card-grid">
            ${items.map(item => this.renderPlayerItemCard(item)).join('')}
          </div>
        </section>
      `).join('')}
    `;
  }

  private renderPlayerItemCard(item: PlayerUnitItem): string {
    const canEditFacilities = item.kind === 'unit';
    const canMapWeaknesses = item.kind !== 'production_facility';
    return `
      <article class="logic-card">
        <div class="card-row">
          <div>
            <h3>${this.escape(item.label)}</h3>
            <div class="muted">${this.escape(item.kind)} / ${this.escape(this.formatScope(item.scope))}</div>
          </div>
          <span class="source-badge">${this.escape(item.id)}</span>
        </div>
        <div class="chip-section">
          <strong>Required production</strong>
          <div class="toggle-wrap">
            ${this.data.productionFacilities.map(facility => this.renderFacilityToggle(item, facility, canEditFacilities)).join('')}
          </div>
        </div>
        <div class="chip-section">
          <strong>Satisfies weaknesses</strong>
          <div class="toggle-wrap">
            ${this.data.weaknessTags.map(tag => this.renderPlayerTagToggle(item, tag, canMapWeaknesses)).join('')}
          </div>
        </div>
        ${item.satisfiesWeaknesses.length > 0 ? `
          <div class="satisfaction-list">
            ${item.satisfiesWeaknesses.map(weakness => this.renderSatisfaction(item, weakness)).join('')}
          </div>
        ` : '<div class="empty-note">No combat weakness satisfaction. Mission-only or support dimension.</div>'}
        <div class="design-note">${this.escape(item.designNotes)}</div>
      </article>
    `;
  }

  private renderFacilityToggle(item: PlayerUnitItem, facility: ProductionFacility, canEdit: boolean): string {
    const active = item.requiredFacilityIds.includes(facility.id);
    return `
      <button
        type="button"
        class="toggle-chip ${active ? 'active' : ''}"
        data-action="toggle-player-facility"
        data-item-id="${this.escape(item.id)}"
        data-facility-id="${this.escape(facility.id)}"
        ${canEdit ? '' : 'disabled'}
      >${this.escape(facility.label)}</button>
    `;
  }

  private renderPlayerTagToggle(item: PlayerUnitItem, tag: WeaknessTag, canMapWeaknesses: boolean): string {
    const active = item.satisfiesWeaknesses.some(weakness => weakness.tagId === tag.id);
    const blockedCombat = (item.kind === 'economy' || item.kind === 'buff') && tag.category === 'combat';
    const disabled = !canMapWeaknesses || blockedCombat;
    return `
      <button
        type="button"
        class="toggle-chip tag-toggle ${active ? 'active' : ''}"
        style="--tag-color:${this.escape(tag.color)}"
        data-action="toggle-player-tag"
        data-item-id="${this.escape(item.id)}"
        data-tag-id="${this.escape(tag.id)}"
        ${disabled ? 'disabled' : ''}
        title="${blockedCombat ? 'Economy and buffs cannot replace combat weaknesses.' : this.escape(tag.label)}"
      >${this.escape(tag.shortLabel)}</button>
    `;
  }

  private renderSatisfaction(item: PlayerUnitItem, weakness: SatisfiedWeakness): string {
    const tag = this.tagById(weakness.tagId);
    const facilities = weakness.requiredFacilityIds.length > 0
      ? weakness.requiredFacilityIds.map(id => this.facilityById(id)?.label ?? id).join(', ')
      : 'No production facility listed';
    return `
      <div class="satisfaction-row">
        ${this.renderTagChip(weakness.tagId)}
        <span>${this.escape(weakness.strength)}</span>
        <span>${this.escape(facilities)}</span>
        ${item.kind === 'economy' || item.kind === 'buff'
          ? '<span class="warn-text">mission dimension only</span>'
          : ''}
        ${tag?.category === 'special' ? '<span class="warn-text">mission-specific</span>' : ''}
      </div>
    `;
  }

  private renderEnemies(): string {
    return `
      <section class="view-head">
        <div>
          <div class="foundry-kicker">Derivation inputs</div>
          <h2>Enemy Spawnable Bestiary</h2>
        </div>
        <p>Default enemy profiles mechanically suggest cluster weaknesses. They are not final AP requirements.</p>
      </section>
      <section class="card-grid">
        ${this.data.enemySpawnableUnits.map(enemy => this.renderEnemyCard(enemy)).join('')}
      </section>
    `;
  }

  private renderEnemyCard(enemy: EnemySpawnableUnit): string {
    return `
      <article class="logic-card">
        <div class="card-row">
          <div>
            <h3>${this.escape(enemy.label)}</h3>
            <div class="muted">${this.escape(enemy.faction)} / ${this.escape(enemy.defaultRole)} / ${this.escape(enemy.id)}</div>
          </div>
          ${enemy.hasStealth ? '<span class="status-pill warning">stealth</span>' : ''}
        </div>
        <div class="trait-row">
          ${enemy.traits.map(trait => `<span>${this.escape(trait)}</span>`).join('')}
        </div>
        <div class="chip-section">
          <strong>Default weakness profile</strong>
          <div class="toggle-wrap">
            ${this.data.weaknessTags.map(tag => this.renderEnemyTagToggle(enemy, tag)).join('')}
          </div>
        </div>
        <div class="profile-list">
          ${enemy.defaultWeaknessProfile.map(profile => `
            <div class="profile-row">
              ${this.renderTagChip(profile.tagId)}
              <span>${this.escape(profile.defaultRoleWeight)}</span>
              <span>${profile.deriveFromCore ? 'core' : 'no-core'} / ${profile.deriveFromSupport ? 'support' : 'no-support'}</span>
            </div>
          `).join('')}
        </div>
        <div class="design-note">${this.escape(enemy.designNotes)}</div>
      </article>
    `;
  }

  private renderEnemyTagToggle(enemy: EnemySpawnableUnit, tag: WeaknessTag): string {
    const active = enemy.defaultWeaknessProfile.some(profile => profile.tagId === tag.id);
    return `
      <button
        type="button"
        class="toggle-chip tag-toggle ${active ? 'active' : ''}"
        style="--tag-color:${this.escape(tag.color)}"
        data-action="toggle-enemy-tag"
        data-enemy-id="${this.escape(enemy.id)}"
        data-tag-id="${this.escape(tag.id)}"
      >${this.escape(tag.shortLabel)}</button>
    `;
  }

  private renderClusters(): string {
    const selected = this.selectedCluster();
    if (!selected) return '<section class="empty-state">No cluster selected.</section>';
    return `
      <section class="view-head">
        <div>
          <div class="foundry-kicker">Source-of-truth authoring</div>
          <h2>Cluster Workshop</h2>
        </div>
        <p>Core lanes drive derived suggestions. Authored requirements are what AP logic should consume.</p>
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
        <span class="status-pill ${this.escape(worst)}">${clusterIssues.length} issues</span>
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
      <div class="lane-grid">
        ${ROLE_ORDER.map(role => this.renderEnemyLane(cluster, role)).join('')}
      </div>
      <div class="split-panel">
        <section class="band">
          <h3>Derived Suggestions</h3>
          <div class="derived-list">
            ${cluster.derivedWeaknesses.map(derived => `
              <div class="derived-row ${derived.recommendation}">
                ${this.renderTagChip(derived.tagId)}
                <span>${this.escape(derived.recommendation.replace('suggest_', ''))}</span>
                <span>${this.escape(derived.confidence)}</span>
                <span>${this.escape(derived.derivedFromEnemyUnitIds.map(id => this.enemyById(id)?.label ?? id).join(', '))}</span>
              </div>
            `).join('') || '<div class="empty-note">No mechanical suggestions.</div>'}
          </div>
        </section>
        <section class="band authored-panel">
          <h3>Authored Requirements</h3>
          <div class="source-line">Source of truth: ${this.escape(cluster.authoredRequirements.sourceOfTruth)}</div>
          <div class="toggle-wrap">
            ${this.data.weaknessTags
              .filter(tag => tag.category !== 'deprecated')
              .map(tag => `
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
          <textarea data-cluster-rationale="true" data-cluster-id="${this.escape(cluster.id)}" placeholder="Override rationale">${this.escape(cluster.authoredRequirements.rationale)}</textarea>
        </section>
      </div>
      <section class="band">
        <h3>Derived vs Authored Diff</h3>
        <div class="diff-grid">
          ${this.renderClusterDiff(cluster)}
        </div>
      </section>
      <section class="band">
        <h3>Cluster Validation</h3>
        ${clusterIssues.length === 0
          ? '<div class="pass-line">No current validation issues for this cluster.</div>'
          : clusterIssues.map(issue => this.renderIssue(issue, true)).join('')}
      </section>
    `;
  }

  private renderEnemyLane(cluster: ClusterDefinition, role: EnemyDefaultRole): string {
    const units = cluster.enemyUnits.filter(unit => unit.role === role);
    return `
      <section class="enemy-lane">
        <h4>${this.escape(role)}</h4>
        ${units.length === 0 ? '<div class="empty-note">None</div>' : units.map(unit => {
          const enemy = this.enemyById(unit.enemyUnitId);
          return `
            <div class="lane-unit">
              <strong>${this.escape(enemy?.label ?? unit.enemyUnitId)} x${unit.count}</strong>
              <div>${enemy?.defaultWeaknessProfile.map(profile => this.renderTagChip(profile.tagId)).join('') ?? ''}</div>
              ${enemy?.hasStealth ? '<span class="warn-text">stealth review</span>' : ''}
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

    if (all.size === 0) return '<div class="empty-note">No authored or derived weaknesses.</div>';

    return [...all].map(tagId => {
      let state = 'manual';
      if (authored.has(tagId) && derivedRequired.has(tagId)) state = 'accepted';
      else if (!authored.has(tagId) && derivedRequired.has(tagId)) state = 'removed';
      else if (!authored.has(tagId) && derivedWarn.has(tagId)) state = 'context';
      return `
        <div class="diff-row ${state}">
          ${this.renderTagChip(tagId)}
          <span>${this.escape(state)}</span>
        </div>
      `;
    }).join('');
  }

  private renderValidationView(): string {
    return `
      <section class="view-head">
        <div>
          <div class="foundry-kicker">Reviewer mode</div>
          <h2>Validation</h2>
        </div>
        <p>Issues are grouped by severity. Blockers should prevent a clean export later.</p>
      </section>
      ${(['blocker', 'warning', 'info'] as ValidationSeverity[]).map(severity => {
        const group = this.issues.filter(issue => issue.severity === severity);
        return `
          <section class="band">
            <h3>${this.escape(this.titleCase(severity))} (${group.length})</h3>
            ${group.map(issue => this.renderIssue(issue, false)).join('') || '<div class="empty-note">None</div>'}
          </section>
        `;
      }).join('')}
    `;
  }

  private renderValidationSidebar(): string {
    const counts = countIssuesBySeverity(this.issues);
    return `
      <h2>Reviewer</h2>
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
        <span>${this.escape(issue.severity)}</span>
        <strong>${this.escape(issue.message)}</strong>
        <em>${this.escape(issue.entityType)}: ${this.escape(issue.entityId)}</em>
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

  private tagById(tagId: string): WeaknessTag | undefined {
    return this.data.weaknessTags.find(tag => tag.id === tagId);
  }

  private facilityById(facilityId: string): ProductionFacility | undefined {
    return this.data.productionFacilities.find(facility => facility.id === facilityId);
  }

  private enemyById(enemyId: string): EnemySpawnableUnit | undefined {
    return this.data.enemySpawnableUnits.find(enemy => enemy.id === enemyId);
  }

  private groupItemsByKind(): Record<string, PlayerUnitItem[]> {
    const result: Record<string, PlayerUnitItem[]> = {};
    for (const item of this.data.playerUnitItems) {
      if (!result[item.kind]) result[item.kind] = [];
      result[item.kind].push(item);
    }
    return result;
  }

  private formatScope(scope: PlayerUnitItem['scope']): string {
    const pieces: string[] = [scope.kind];
    if (scope.factions?.length) pieces.push(scope.factions.join('/'));
    if (scope.generals?.length) pieces.push(scope.generals.join('/'));
    if (scope.yamlModes?.length) pieces.push(scope.yamlModes.join('/'));
    return pieces.join(' ');
  }

  private titleCase(value: string): string {
    return value.replace(/_/g, ' ').replace(/\b\w/g, char => char.toUpperCase());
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
        grid-template-columns: 220px minmax(0, 1fr) 330px;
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
      .view-head p { max-width: 680px; margin: 0; color: #b6bcb7; line-height: 1.5; }
      .metric-grid { display: grid; grid-template-columns: repeat(3, minmax(160px, 1fr)); gap: 10px; margin-bottom: 12px; }
      .metric-card, .logic-card, .band {
        border: 1px solid #2d3833; background: #171c1a; border-radius: 8px; padding: 12px;
      }
      .metric-card strong { display: block; font-size: 28px; margin: 5px 0; }
      .metric-card span, .metric-card p, .muted, .empty-note, .source-line {
        color: #aeb7b1; font-size: 12px;
      }
      .metric-card p { margin: 0; }
      .metric-card.blocker { border-color: #884240; }
      .metric-card.warning { border-color: #8a6a2f; }
      .card-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 12px; }
      .logic-card { min-width: 0; }
      .logic-card p { color: #cdd2cc; line-height: 1.45; margin: 10px 0; }
      .card-row, .cluster-header-row {
        display: flex; align-items: flex-start; justify-content: space-between; gap: 12px;
      }
      .tag-icon {
        width: 38px; height: 38px; border-radius: 6px; border: 2px solid var(--tag-color);
        display: grid; place-items: center; color: #fff; font-weight: 800; background: rgba(255,255,255,0.04);
      }
      .usage-row, .trait-row, .toggle-wrap, .issue-counts, .tier-strip {
        display: flex; flex-wrap: wrap; gap: 7px;
      }
      .usage-row span, .trait-row span, .source-badge {
        border: 1px solid #36443e; background: #111513; color: #cbd3cd; border-radius: 999px;
        padding: 3px 8px; font-size: 11px;
      }
      .mini-columns { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
      .mini-list, .plain-list, .flow-list { margin: 7px 0 0; padding-left: 18px; color: #cdd2cc; line-height: 1.55; }
      .design-note { margin-top: 10px; color: #aeb7b1; font-size: 12px; border-top: 1px solid #2b3430; padding-top: 8px; }
      .band { margin-bottom: 12px; }
      .band h3 { color: #f0f1ec; font-size: 15px; margin-bottom: 9px; }
      .two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }
      .tier-summary {
        flex: 1; min-width: 170px; border: 1px solid #36443e; border-radius: 7px;
        background: #111513; color: #dbe0da; padding: 10px; cursor: pointer; text-align: left;
      }
      .tier-summary strong { display: block; font-size: 24px; margin: 4px 0; }
      .tier-name { text-transform: uppercase; font-weight: 800; font-size: 11px; }
      .tier-name.easy { color: #70c985; }
      .tier-name.medium { color: #e2a647; }
      .tier-name.hard { color: #b37adb; }
      .toggle-chip {
        border: 1px solid #43514b; background: #111513; color: #d8ded8; border-radius: 999px;
        padding: 5px 9px; cursor: pointer; font-size: 12px;
      }
      .toggle-chip:hover:not(:disabled) { border-color: #7ea08f; }
      .toggle-chip.active { background: #26352e; border-color: #88b09f; color: #fff; }
      .toggle-chip.tag-toggle { border-color: var(--tag-color); }
      .toggle-chip.tag-toggle.active { box-shadow: inset 0 0 0 1px var(--tag-color); }
      .toggle-chip:disabled { opacity: 0.42; cursor: not-allowed; }
      .chip-section { margin-top: 10px; }
      .chip-section strong { display: block; margin-bottom: 6px; font-size: 12px; color: #edf0eb; }
      .tag-chip {
        display: inline-flex; align-items: center; min-height: 23px; margin: 2px 4px 2px 0;
        border: 1px solid var(--tag-color); color: #f4f5f0; background: rgba(255,255,255,0.04);
        border-radius: 999px; padding: 2px 8px; font-size: 11px; font-weight: 800;
      }
      .tag-chip.missing { border-color: #944; }
      .satisfaction-list, .profile-list, .derived-list { margin-top: 10px; display: grid; gap: 6px; }
      .satisfaction-row, .profile-row, .derived-row, .diff-row {
        display: grid; grid-template-columns: minmax(80px, max-content) 90px minmax(0, 1fr) max-content;
        align-items: center; gap: 8px; padding: 6px; background: #111513; border: 1px solid #2d3833; border-radius: 6px;
        color: #cfd5cf; font-size: 12px;
      }
      .derived-row { grid-template-columns: minmax(80px, max-content) 90px 70px minmax(0, 1fr); }
      .diff-row { grid-template-columns: minmax(80px, max-content) 1fr; }
      .derived-row.suggest_require { border-color: #6c8f78; }
      .derived-row.suggest_warn_only { border-color: #8a6a2f; }
      .diff-row.accepted { border-color: #5f9b70; }
      .diff-row.removed { border-color: #884240; }
      .diff-row.manual { border-color: #4c7396; }
      .diff-row.context { border-color: #8a6a2f; }
      .warn-text { color: #dfb85f; font-size: 11px; }
      .cluster-workshop { display: grid; grid-template-columns: 260px minmax(0, 1fr); gap: 12px; }
      .cluster-list-panel { display: grid; align-content: start; gap: 8px; }
      .cluster-select {
        border: 1px solid #2d3833; background: #171c1a; color: #dbe0da; border-radius: 8px;
        padding: 10px; text-align: left; display: grid; gap: 5px; cursor: pointer;
      }
      .cluster-select.active { border-color: #88b09f; background: #202822; }
      .cluster-detail-panel { min-width: 0; }
      .field-row { display: flex; gap: 8px; }
      .field-row label { color: #aeb7b1; font-size: 12px; display: grid; gap: 4px; }
      .field-row select, textarea {
        background: #111513; color: #e8ede7; border: 1px solid #44524c; border-radius: 6px; padding: 7px;
      }
      textarea { width: 100%; min-height: 76px; resize: vertical; margin-top: 10px; font-family: inherit; }
      .lane-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; margin: 12px 0; }
      .enemy-lane { border: 1px solid #2d3833; border-radius: 8px; background: #151917; padding: 9px; min-width: 0; }
      .enemy-lane h4 { margin: 0 0 7px; color: #dbe0da; text-transform: uppercase; font-size: 11px; }
      .lane-unit { border-top: 1px solid #2b3430; padding-top: 7px; margin-top: 7px; font-size: 12px; }
      .split-panel { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
      .authored-panel { border-color: #5c7468; }
      .diff-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 7px; }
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
      .pass-line {
        border: 1px solid #3d684b; background: #132017; color: #bfe6c8; border-radius: 7px; padding: 9px;
      }
      .empty-state, .empty-note { padding: 9px; border: 1px dashed #3a4540; border-radius: 7px; }
      @media (max-width: 1180px) {
        .foundry-shell { grid-template-columns: 180px minmax(0, 1fr); }
        .foundry-review { display: none; }
        .metric-grid, .split-panel, .two-col { grid-template-columns: 1fr; }
        .lane-grid { grid-template-columns: repeat(2, 1fr); }
      }
    `;
    document.head.appendChild(style);
  }
}
