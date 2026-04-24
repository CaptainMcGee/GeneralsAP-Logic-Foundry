import type {
  ClusterDefinition,
  EnemyDefaultRole,
  LogicDataSet,
  PlayerUnitItem,
  SatisfiedWeakness,
  ValidationSeverity,
  ValidationWarning,
  WeaknessCategory,
} from './types';

function warning(
  severity: ValidationSeverity,
  entityType: ValidationWarning['entityType'],
  entityId: string,
  ruleId: string,
  message: string,
  explanation: string,
  suggestedFixes: string[],
  relatedEntityIds: string[] = [],
): ValidationWarning {
  return {
    id: `${ruleId}:${entityId}:${message.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
    severity,
    entityType,
    entityId,
    ruleId,
    message,
    explanation,
    suggestedFixes,
    relatedEntityIds,
    reviewed: false,
  };
}

function unique<T>(values: T[]): T[] {
  return [...new Set(values)];
}

function tagCategories(data: LogicDataSet): Map<string, WeaknessCategory> {
  return new Map(data.weaknessTags.map(tag => [tag.id, tag.category]));
}

function getUsableSatisfiers(data: LogicDataSet, tagId: string): Array<{ item: PlayerUnitItem; weakness: SatisfiedWeakness }> {
  const facilityIds = new Set(data.productionFacilities.map(facility => facility.id));
  const result: Array<{ item: PlayerUnitItem; weakness: SatisfiedWeakness }> = [];

  for (const item of data.playerUnitItems) {
    if (item.kind === 'economy' || item.kind === 'buff') continue;

    for (const weakness of item.satisfiesWeaknesses) {
      if (weakness.tagId !== tagId) continue;
      if (weakness.strength === 'support_only' || weakness.strength === 'conditional') continue;

      const requiredFacilities = unique([
        ...item.requiredFacilityIds,
        ...weakness.requiredFacilityIds,
      ]);
      if (requiredFacilities.length === 0 && item.kind === 'unit') continue;
      if (requiredFacilities.every(id => facilityIds.has(id))) {
        result.push({ item, weakness });
      }
    }
  }

  return result;
}

function coreUnits(cluster: ClusterDefinition): Array<{ enemyUnitId: string; role: EnemyDefaultRole }> {
  return cluster.enemyUnits
    .filter(unit => unit.role === 'core' || unit.role === 'boss')
    .map(unit => ({ enemyUnitId: unit.enemyUnitId, role: unit.role }));
}

function validateClusterTier(data: LogicDataSet, cluster: ClusterDefinition): ValidationWarning[] {
  const issues: ValidationWarning[] = [];
  const authored = cluster.authoredRequirements.requiredWeaknessTagIds;
  const derivedRequired = cluster.derivedWeaknesses.filter(d => d.recommendation === 'suggest_require');
  const supportDerived = cluster.derivedWeaknesses.filter(d => d.recommendation === 'suggest_warn_only');

  if (cluster.tier === 'easy') {
    if (authored.length !== 1) {
      issues.push(warning(
        'blocker',
        'cluster',
        cluster.id,
        'cluster.easy.exactly_one_authored_weakness',
        'Easy cluster must have exactly one authored weakness.',
        `This easy cluster has ${authored.length} authored weaknesses. Easy clusters are intended to prove one clear answer.`,
        ['Remove extra authored weaknesses or change the tier to medium/hard.'],
        authored,
      ));
    }
    if (cluster.gate !== 'none') {
      issues.push(warning(
        'blocker',
        'cluster',
        cluster.id,
        'cluster.easy.no_gate',
        'Easy cluster cannot require a mission gate.',
        `Easy clusters must not require Hold, Win, Defeat, or special gates. Current gate is ${cluster.gate}.`,
        ['Set the gate to none or raise the cluster tier.'],
      ));
    }

    const [onlyAuthored] = authored;
    if (onlyAuthored) {
      const core = coreUnits(cluster);
      const missingCore = core
        .filter(unit => {
          const enemy = data.enemySpawnableUnits.find(candidate => candidate.id === unit.enemyUnitId);
          return !enemy?.defaultWeaknessProfile.some(profile => profile.tagId === onlyAuthored && profile.deriveFromCore);
        })
        .map(unit => unit.enemyUnitId);
      if (missingCore.length > 0) {
        issues.push(warning(
          'warning',
          'cluster',
          cluster.id,
          'cluster.easy.core_consistency',
          'Easy weakness is not consistent across all core units.',
          'At least one core enemy does not mechanically derive the authored easy weakness.',
          ['Change the authored weakness, split the cluster, or change the cluster tier.'],
          missingCore,
        ));
      }
    }
  }

  if (cluster.tier === 'medium') {
    if (cluster.gate !== 'mission_hold') {
      issues.push(warning(
        'blocker',
        'cluster',
        cluster.id,
        'cluster.medium.requires_hold',
        'Medium cluster must require mission Hold.',
        `Medium clusters are replay-safe and should be gated by Hold. Current gate is ${cluster.gate}.`,
        ['Set the gate to mission_hold.'],
      ));
    }
    if (authored.length < 1 || authored.length > 2) {
      issues.push(warning(
        'blocker',
        'cluster',
        cluster.id,
        'cluster.medium.one_or_two_weaknesses',
        'Medium cluster must have one or two authored weaknesses.',
        `This medium cluster has ${authored.length} authored weaknesses.`,
        ['Author one or two required weaknesses.'],
        authored,
      ));
    }
  }

  if (cluster.tier === 'hard') {
    if (cluster.gate !== 'mission_win' && cluster.gate !== 'mission_defeat') {
      issues.push(warning(
        'blocker',
        'cluster',
        cluster.id,
        'cluster.hard.requires_win_or_defeat',
        'Hard cluster must require mission Win or Defeat.',
        `Hard clusters require a full-clear gate. Current gate is ${cluster.gate}.`,
        ['Set the gate to mission_win or mission_defeat.'],
      ));
    }
    if (authored.length !== 2) {
      issues.push(warning(
        'blocker',
        'cluster',
        cluster.id,
        'cluster.hard.exactly_two_weaknesses',
        'Hard cluster must have exactly two authored weaknesses.',
        `This hard cluster has ${authored.length} authored weaknesses.`,
        ['Author exactly two required weaknesses.'],
        authored,
      ));
    }
  }

  for (const support of supportDerived) {
    if (!authored.includes(support.tagId)) {
      issues.push(warning(
        'info',
        'cluster',
        cluster.id,
        'cluster.support.warn_only',
        'Support unit generated a review-only weakness.',
        `${support.tagId} came from support or utility units. It is visible as context and is not a hidden requirement.`,
        ['Accept it manually if it should become source-of-truth, or leave it as reviewer context.'],
        support.derivedFromEnemyUnitIds,
      ));
    }
  }

  const removedMajor = derivedRequired.filter(derived => !authored.includes(derived.tagId));
  if (removedMajor.length > 0 && cluster.authoredRequirements.rationale.trim().length === 0) {
    issues.push(warning(
      'warning',
      'cluster',
      cluster.id,
      'cluster.derived_removed_without_rationale',
      'Major derived weakness was removed without rationale.',
      `Authored requirements omit ${removedMajor.map(d => d.tagId).join(', ')} from core-derived suggestions.`,
      ['Add rationale explaining the override, or accept the derived weakness.'],
      removedMajor.flatMap(d => d.derivedFromEnemyUnitIds),
    ));
  }

  const edited = cluster.authoredRequirements.overrideHistory.some(history => history.action !== 'accept_derived');
  if (edited && cluster.authoredRequirements.rationale.trim().length === 0) {
    issues.push(warning(
      'warning',
      'cluster',
      cluster.id,
      'cluster.override_requires_rationale',
      'Manual authored override needs rationale.',
      'The authored requirements differ from pure derived acceptance, but the cluster-level rationale is empty.',
      ['Add a short rationale so later derivation runs do not hide the intent.'],
    ));
  }

  return issues;
}

function validateCapabilityCoverage(data: LogicDataSet): ValidationWarning[] {
  const issues: ValidationWarning[] = [];
  const facilityIds = new Set(data.productionFacilities.map(facility => facility.id));
  const categories = tagCategories(data);
  const requiredClusterTags = unique(
    data.clusters.flatMap(cluster => cluster.authoredRequirements.requiredWeaknessTagIds),
  );

  for (const item of data.playerUnitItems) {
    for (const facilityId of item.requiredFacilityIds) {
      if (!facilityIds.has(facilityId)) {
        issues.push(warning(
          'blocker',
          'player_item',
          item.id,
          'capability.unknown_required_facility',
          'Player item references an unknown production facility.',
          `${item.label} requires ${facilityId}, but that facility is not defined.`,
          ['Define the facility or update the item requirement.'],
          [facilityId],
        ));
      }
    }

    for (const satisfied of item.satisfiesWeaknesses) {
      const category = categories.get(satisfied.tagId);
      if (!category) {
        issues.push(warning(
          'blocker',
          'player_item',
          item.id,
          'capability.unknown_weakness_tag',
          'Player item satisfies an unknown weakness tag.',
          `${item.label} references ${satisfied.tagId}, but no WeaknessTag defines it.`,
          ['Define the tag or remove the mapping.'],
          [satisfied.tagId],
        ));
        continue;
      }

      if ((item.kind === 'economy' || item.kind === 'buff') && category === 'combat') {
        issues.push(warning(
          'blocker',
          'player_item',
          item.id,
          'economy.no_combat_replacement',
          'Economy or buff item cannot satisfy a combat weakness.',
          `${item.label} is ${item.kind}, but it is mapped to ${satisfied.tagId}.`,
          ['Move this to mission Hold/Win floors or remove the combat weakness mapping.'],
          [satisfied.tagId],
        ));
      }

      const requiredFacilities = unique([...item.requiredFacilityIds, ...satisfied.requiredFacilityIds]);
      if (item.kind === 'unit' && requiredFacilities.length === 0) {
        issues.push(warning(
          'warning',
          'player_item',
          item.id,
          'capability.unit_requires_facility',
          'Unit weakness mapping has no production facility requirement.',
          `${item.label} can satisfy ${satisfied.tagId}, but no required facility is listed.`,
          ['Add the facility needed before this unit can count.'],
          [satisfied.tagId],
        ));
      }

      for (const facilityId of requiredFacilities) {
        if (!facilityIds.has(facilityId)) {
          issues.push(warning(
            'blocker',
            'player_item',
            item.id,
            'capability.unknown_satisfaction_facility',
            'Weakness satisfaction references an unknown facility.',
            `${item.label} maps to ${satisfied.tagId} through missing facility ${facilityId}.`,
            ['Define the facility or update the weakness mapping.'],
            [facilityId, satisfied.tagId],
          ));
        }
      }

      if (requiredClusterTags.includes(satisfied.tagId) && satisfied.strength === 'secondary') {
        issues.push(warning(
          'info',
          'player_item',
          item.id,
          'capability.secondary_not_primary',
          'Secondary satisfaction should not silently count as primary.',
          `${item.label} provides secondary ${satisfied.tagId}; validation keeps this visible for author review.`,
          ['Promote it to primary only if it is intended to satisfy formal cluster requirements.'],
          [satisfied.tagId],
        ));
      }
    }
  }

  for (const tagId of requiredClusterTags) {
    const satisfiers = getUsableSatisfiers(data, tagId);
    if (satisfiers.length === 0) {
      issues.push(warning(
        'blocker',
        'weakness_tag',
        tagId,
        'capability.required_weakness_has_no_obtainable_item',
        'Required weakness has no obtainable primary/secondary item with production prerequisites.',
        `${tagId} is authored on at least one cluster, but no usable player item currently satisfies it.`,
        ['Add a concrete unit/item satisfier with production requirements, or remove the requirement.'],
      ));
    } else if (satisfiers.length === 1 && requiredClusterTags.includes(tagId)) {
      issues.push(warning(
        'info',
        'weakness_tag',
        tagId,
        'capability.single_satisfier_review',
        'Required weakness has only one current satisfier.',
        `${tagId} is obtainable through ${satisfiers[0].item.label}; this may be intended but is worth reviewing for seed brittleness.`,
        ['Add another route-aware satisfier if the tag feels too brittle.'],
        [satisfiers[0].item.id],
      ));
    }
  }

  return issues;
}

function validateEnemyProfiles(data: LogicDataSet): ValidationWarning[] {
  const issues: ValidationWarning[] = [];
  const tagIds = new Set(data.weaknessTags.map(tag => tag.id));

  for (const enemy of data.enemySpawnableUnits) {
    for (const profile of enemy.defaultWeaknessProfile) {
      if (!tagIds.has(profile.tagId)) {
        issues.push(warning(
          'blocker',
          'enemy_spawnable',
          enemy.id,
          'enemy.unknown_weakness_tag',
          'Enemy profile references an unknown weakness tag.',
          `${enemy.label} derives ${profile.tagId}, but the tag is not defined.`,
          ['Define the tag or remove the default profile entry.'],
          [profile.tagId],
        ));
      }
    }

    if ((enemy.hasStealth || enemy.requiresDetectionTagExplicitly)
      && !enemy.defaultWeaknessProfile.some(profile => profile.tagId === 'detection')) {
      issues.push(warning(
        'warning',
        'enemy_spawnable',
        enemy.id,
        'enemy.stealth_requires_detection_review',
        'Stealth-capable enemy lacks an explicit detection profile.',
        `${enemy.label} has stealth traits, but detection is not in its default weakness profile.`,
        ['Add detection to the profile or document why the cluster/mission should dismiss it.'],
        ['detection'],
      ));
    }
  }

  return issues;
}

export function validateLogicData(data: LogicDataSet): ValidationWarning[] {
  const issues: ValidationWarning[] = [];

  issues.push(...validateEnemyProfiles(data));
  issues.push(...validateCapabilityCoverage(data));

  for (const cluster of data.clusters) {
    issues.push(...validateClusterTier(data, cluster));
  }

  return issues;
}

export function countIssuesBySeverity(issues: ValidationWarning[]): Record<ValidationSeverity, number> {
  return issues.reduce<Record<ValidationSeverity, number>>((acc, issue) => {
    acc[issue.severity]++;
    return acc;
  }, { blocker: 0, warning: 0, info: 0 });
}
