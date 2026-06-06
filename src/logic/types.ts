export type SchemaVersion = 2;

export type Faction = 'USA' | 'China' | 'GLA';
export type ClusterTier = 'easy' | 'medium' | 'hard';
export type ClusterGate = 'none' | 'mission_hold' | 'mission_win' | 'mission_defeat' | 'special';
export type EnemyClusterRole = 'core' | 'support' | 'special' | 'boss' | 'utility';
export type PlayerUnitKind = 'infantry' | 'vehicle' | 'aircraft' | 'structure' | 'upgrade' | 'power' | 'other';
export type PlayerUnitCategory =
  | 'rifle_infantry'
  | 'rocket_infantry'
  | 'misc_infantry'
  | 'light_vehicle'
  | 'tank'
  | 'anti_air_vehicle'
  | 'artillery'
  | 'aircraft'
  | 'misc_vehicle';
export type ValidationSeverity = 'blocker' | 'warning' | 'info';
export type RouteYamlMode = 'faction_shared' | 'general_specific' | 'abstract_shared';

export interface RouteScope {
  id: string;
  label: string;
  faction?: Faction;
  general?: string;
  yamlMode: RouteYamlMode;
}

export interface RouteModeDefinition {
  id: RouteYamlMode;
  label: string;
  description: string;
  apWorldOptionNames: string[];
  validationMode: 'static_authoring_check' | 'export_only';
  designNotes: string;
  schemaVersion: SchemaVersion;
}

export interface ClusterWeaknessTag {
  id: string;
  label: string;
  shortLabel: string;
  description: string;
  icon: string;
  color: string;
  examples: string[];
  antiExamples: string[];
  designNotes: string;
  comboRule?: {
    mode: 'direct_or_all';
    requiredWeaknessTagIds: string[];
    notes: string;
  };
  schemaVersion: SchemaVersion;
}

export interface MissionConditionTag {
  id: string;
  label: string;
  description: string;
  examples: string[];
  designNotes: string;
  schemaVersion: SchemaVersion;
}

export interface ProductionFacility {
  id: string;
  label: string;
  faction?: Faction;
  general?: string;
  parentFacilityIds: string[];
  requiredItemIds: string[];
  designNotes: string;
  sourceRefs: string[];
  schemaVersion: SchemaVersion;
}

export interface EnemySpawnableUnit {
  id: string;
  label: string;
  faction: Faction;
  general?: string;
  sourceMetadata: string;
  engineTemplateIds: string[];
  variantPolicy: 'all_equivalent_variants' | 'exception_variant' | 'base_only';
  variantNotes: string;
  spawnPools: ClusterTier[];
  defaultRole: EnemyClusterRole;
  clusterWeaknessTagIds: string[];
  traits: string[];
  designNotes: string;
  sourceRefs: string[];
  schemaVersion: SchemaVersion;
}

export interface PlayerUnitGroup {
  id: string;
  label: string;
  description: string;
  coveredWeaknessTagIds: string[];
  unitIds: string[];
  designNotes: string;
  sourceRefs: string[];
  schemaVersion: SchemaVersion;
}

export interface IndividualPlayerUnit {
  id: string;
  displayName: string;
  faction: Faction;
  general?: string;
  kind: PlayerUnitKind;
  category: PlayerUnitCategory;
  gameCodeLabels: string[];
  sourceUnlockGroupIds: string[];
  productionFacilityIds: string[];
  requiredItemIds: string[];
  unitGroupIds: string[];
  designNotes: string;
  sourceRefs: string[];
  schemaVersion: SchemaVersion;
}

export interface ClusterEnemyUnit {
  enemyUnitId: string;
  count: number;
  role: EnemyClusterRole;
  notes: string;
}

export type DerivedWeaknessSource = 'enemy_unit_cluster_weakness';
export type DerivedRecommendation = 'suggest_require' | 'suggest_warn_only';
export type DerivedConfidence = 'high' | 'medium' | 'low';

export interface DerivedWeakness {
  tagId: string;
  source: DerivedWeaknessSource;
  derivedFromEnemyUnitIds: string[];
  sourceRoles: EnemyClusterRole[];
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
  missionConditionIds: string[];
  reviewState: 'draft' | 'needs_review' | 'reviewed' | 'locked';
  designNotes: string;
  schemaVersion: SchemaVersion;
}

export interface MissionDefinition {
  id: string;
  mapKey: string;
  displayName: string;
  engineMapName: string;
  mapSlot: number;
  missionVictoryRuntimeKey: string;
  missionVictoryLocationId: number;
  victoryMedalItemName?: string;
  victoryMedalItemId?: number;
  isBoss: boolean;
  holdConditionIds: string[];
  winConditionIds: string[];
  designNotes: string;
  schemaVersion: SchemaVersion;
}

export interface MissionLogicStub {
  id: string;
  missionId: string;
  label: string;
  holdConditionIds: string[];
  winConditionIds: string[];
  notes: string;
  schemaVersion: SchemaVersion;
}

export interface WorldGoalDefinition {
  id: string;
  label: string;
  requiredMedalItemNames: string[];
  bossMissionId: string;
  finalVictoryEventName: string;
  designNotes: string;
  schemaVersion: SchemaVersion;
}

export interface ValidationWarning {
  id: string;
  severity: ValidationSeverity;
  entityType:
    | 'cluster_weakness'
    | 'mission_condition'
    | 'production_facility'
    | 'enemy_spawnable'
    | 'player_unit_group'
    | 'player_unit'
    | 'cluster'
    | 'mission_logic'
    | 'mission'
    | 'world_goal'
    | 'ap_contract'
    | 'route_scope';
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
  routeModes: RouteModeDefinition[];
  clusterWeaknessTags: ClusterWeaknessTag[];
  missionConditionTags: MissionConditionTag[];
  productionFacilities: ProductionFacility[];
  enemySpawnableUnits: EnemySpawnableUnit[];
  playerUnitGroups: PlayerUnitGroup[];
  playerUnits: IndividualPlayerUnit[];
  clusters: ClusterDefinition[];
  missions: MissionDefinition[];
  missionLogicStubs: MissionLogicStub[];
  worldGoal: WorldGoalDefinition;
}
