import type {
  ClusterDefinition,
  DerivedConfidence,
  DerivedRecommendation,
  DerivedWeakness,
  EnemyClusterRole,
  EnemySpawnableUnit,
} from './types';

const GENERATOR_VERSION = 'logic-foundry-unit-weakness-v1';

function recommendationFor(role: EnemyClusterRole): DerivedRecommendation {
  return role === 'core' || role === 'boss' ? 'suggest_require' : 'suggest_warn_only';
}

function confidenceFor(sourceCount: number, roles: Set<EnemyClusterRole>): DerivedConfidence {
  if (roles.has('boss')) return 'high';
  if (roles.has('core')) return sourceCount > 1 ? 'high' : 'medium';
  return sourceCount > 1 ? 'medium' : 'low';
}

export function deriveClusterWeaknesses(
  cluster: ClusterDefinition,
  enemies: EnemySpawnableUnit[],
): DerivedWeakness[] {
  const enemyById = new Map(enemies.map(enemy => [enemy.id, enemy]));
  const buckets = new Map<string, {
    enemyIds: Set<string>;
    roles: Set<EnemyClusterRole>;
    recommendations: Set<DerivedRecommendation>;
    reasons: string[];
  }>();

  for (const unitRef of cluster.enemyUnits) {
    const enemy = enemyById.get(unitRef.enemyUnitId);
    if (!enemy) continue;

    for (const tagId of enemy.clusterWeaknessTagIds) {
      const recommendation = recommendationFor(unitRef.role);
      const existing = buckets.get(tagId) ?? {
        enemyIds: new Set<string>(),
        roles: new Set<EnemyClusterRole>(),
        recommendations: new Set<DerivedRecommendation>(),
        reasons: [],
      };
      existing.enemyIds.add(enemy.id);
      existing.roles.add(unitRef.role);
      existing.recommendations.add(recommendation);
      existing.reasons.push(`${enemy.label}: ${tagId} from unit weakness assignment.`);
      buckets.set(tagId, existing);
    }
  }

  return [...buckets.entries()]
    .map<DerivedWeakness>(([tagId, bucket]) => {
      const recommendation: DerivedRecommendation = bucket.recommendations.has('suggest_require')
        ? 'suggest_require'
        : 'suggest_warn_only';
      return {
        tagId,
        source: 'enemy_unit_cluster_weakness',
        derivedFromEnemyUnitIds: [...bucket.enemyIds],
        sourceRoles: [...bucket.roles],
        confidence: confidenceFor(bucket.enemyIds.size, bucket.roles),
        recommendation,
        reason: bucket.reasons.join(' '),
        generatorVersion: GENERATOR_VERSION,
      };
    })
    .sort((a, b) => {
      if (a.recommendation !== b.recommendation) {
        return a.recommendation === 'suggest_require' ? -1 : 1;
      }
      return a.tagId.localeCompare(b.tagId);
    });
}

export function refreshDerivedWeaknesses(
  clusters: ClusterDefinition[],
  enemies: EnemySpawnableUnit[],
): ClusterDefinition[] {
  return clusters.map(cluster => ({
    ...cluster,
    derivedWeaknesses: deriveClusterWeaknesses(cluster, enemies),
  }));
}
