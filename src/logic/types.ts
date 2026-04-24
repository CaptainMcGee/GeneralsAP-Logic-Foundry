export type SchemaVersion = 1;

export type LogicScopeKind =
  | 'global'
  | 'shared'
  | 'faction'
  | 'general'
  | 'route'
  | 'yaml_mode_dependent';

export interface LogicScope {
  kind: LogicScopeKind;
  factions?: string[];
  generals?: string[];
  yamlModes?: string[];
  routeNotes?: string;
}

export type WeaknessCategory =
  | 'combat'
  | 'detection'
  | 'special'
  | 'experimental'
  | 'deprecated';

export interface WeaknessTag {
  id: string;
  label: string;
  shortLabel: string;
  description: string;
  category: WeaknessCategory;
  icon: string;
  color: string;
  examples: string[];
  antiExamples: string[];
  designNotes: string;
  schemaVersion: SchemaVersion;
}

export interface ProductionFacility {
  id: string;
  label: string;
  scope: LogicScope;
  parentFacilityIds: string[];
  requiredItemIds: string[];
  unlocksUnitItemIds: string[];
  designNotes: string;
  sourceRefs: string[];
  schemaVersion: SchemaVersion;
}

export type PlayerUnitKind =
  | 'unit'
  | 'production_facility'
  | 'upgrade'
  | 'general_power'
  | 'economy'
  | 'buff'
  | 'special'
  | 'mission_unlock';

export type WeaknessStrength =
  | 'primary'
  | 'secondary'
  | 'conditional'
  | 'support_only';

export interface SatisfiedWeakness {
  tagId: string;
  strength: WeaknessStrength;
  requiredFacilityIds: string[];
  requiredUpgradeItemIds: string[];
  conditionText?: string;
  notes?: string;
}

export interface PlayerUnitItem {
  id: string;
  label: string;
  kind: PlayerUnitKind;
  scope: LogicScope;
  requiredFacilityIds: string[];
  requiredItemIds: string[];
  requiredUpgradeItemIds: string[];
  satisfiesWeaknesses: SatisfiedWeakness[];
  economyValue?: string;
  buffValue?: string;
  routeConstraints: string[];
  designNotes: string;
  sourceRefs: string[];
  schemaVersion: SchemaVersion;
}

export type EnemyDefaultRole =
  | 'core'
  | 'support'
  | 'special'
  | 'boss'
  | 'utility';

export type DefaultRoleWeight =
  | 'primary'
  | 'secondary'
  | 'rare'
  | 'contextual';

export interface DefaultWeaknessProfileEntry {
  tagId: string;
  defaultRoleWeight: DefaultRoleWeight;
  deriveFromCore: boolean;
  deriveFromSupport: boolean;
  notes: string;
}

export interface EnemySpawnableUnit {
  id: string;
  label: string;
  faction: string;
  general?: string;
  sourceMetadata: string;
  defaultRole: EnemyDefaultRole;
  defaultWeaknessProfile: DefaultWeaknessProfileEntry[];
  hasStealth: boolean;
  requiresDetectionTagExplicitly: boolean;
  traits: string[];
  designNotes: string;
  sourceRefs: string[];
  schemaVersion: SchemaVersion;
}

export type ClusterTier = 'easy' | 'medium' | 'hard';
export type ClusterGate =
  | 'none'
  | 'mission_hold'
  | 'mission_win'
  | 'mission_defeat'
  | 'special';

export interface ClusterEnemyUnit {
  enemyUnitId: string;
  count: number;
  role: EnemyDefaultRole;
  notes: string;
}

export type DerivedWeaknessSource = 'mechanical_cluster_derivation';
export type DerivedConfidence = 'high' | 'medium' | 'low';
export type DerivedRecommendation =
  | 'suggest_require'
  | 'suggest_warn_only'
  | 'suggest_ignore';

export interface DerivedWeakness {
  tagId: string;
  source: DerivedWeaknessSource;
  derivedFromEnemyUnitIds: string[];
  sourceRoles: EnemyDefaultRole[];
  confidence: DerivedConfidence;
  recommendation: DerivedRecommendation;
  reason: string;
  generatorVersion: string;
}

export type OverrideAction =
  | 'accept_derived'
  | 'add_manual'
  | 'remove_derived'
  | 'replace_derived'
  | 'group_requirements'
  | 'mark_warn_only';

export interface AuthoredWeaknessOverride {
  action: OverrideAction;
  tagIds: string[];
  replacesTagIds: string[];
  rationale: string;
  author: string;
  updatedAt: string;
}

export interface AuthoredClusterRequirements {
  requiredWeaknessTagIds: string[];
  sourceOfTruth: 'authored';
  overrideHistory: AuthoredWeaknessOverride[];
  rationale: string;
}

export interface ClusterDefinition {
  id: string;
  label: string;
  missionId: string;
  mapId: string;
  regionId?: string;
  tier: ClusterTier;
  gate: ClusterGate;
  enemyUnits: ClusterEnemyUnit[];
  derivedWeaknesses: DerivedWeakness[];
  authoredRequirements: AuthoredClusterRequirements;
  missionRequirementIds: string[];
  reviewState: 'draft' | 'needs_review' | 'reviewed' | 'locked';
  designNotes: string;
  schemaVersion: SchemaVersion;
}

export type MissionSpecialKind =
  | 'hold'
  | 'win'
  | 'defeat'
  | 'detection'
  | 'economy_floor'
  | 'production_floor'
  | 'general_power'
  | 'specific_item'
  | 'manual_exception'
  | 'route_exception';

export interface MissionSpecialRequirement {
  id: string;
  missionId: string;
  label: string;
  kind: MissionSpecialKind;
  appliesTo: LogicScope;
  requiredItemIds: string[];
  requiredFacilityIds: string[];
  requiredWeaknessTagIds: string[];
  requiredGeneralPowerIds: string[];
  economyFloor?: 'none' | 'low' | 'medium' | 'high';
  rationale: string;
  designNotes: string;
  schemaVersion: SchemaVersion;
}

export type ValidationSeverity = 'blocker' | 'warning' | 'info';

export interface ValidationWarning {
  id: string;
  severity: ValidationSeverity;
  entityType:
    | 'weakness_tag'
    | 'production_facility'
    | 'player_item'
    | 'enemy_spawnable'
    | 'cluster'
    | 'mission_requirement';
  entityId: string;
  ruleId: string;
  message: string;
  explanation: string;
  suggestedFixes: string[];
  relatedEntityIds: string[];
  reviewed: boolean;
  reviewNotes?: string;
}

export interface LogicDataSet {
  schemaVersion: SchemaVersion;
  weaknessTags: WeaknessTag[];
  productionFacilities: ProductionFacility[];
  playerUnitItems: PlayerUnitItem[];
  enemySpawnableUnits: EnemySpawnableUnit[];
  clusters: ClusterDefinition[];
  missionSpecialRequirements: MissionSpecialRequirement[];
}
