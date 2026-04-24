import type {
  ClusterDefinition,
  DerivedConfidence,
  DerivedRecommendation,
  DerivedWeakness,
  EnemyDefaultRole,
  EnemySpawnableUnit,
} from './types';

const GENERATOR_VERSION = 'logic-foundry-derivation-v0';

function recommendationFor(role: EnemyDefaultRole, deriveFromCore: boolean, deriveFromSupport: boolean): DerivedRecommendation {
  if (role === 'core' || role === 'boss') return deriveFromCore ? 'suggest_require' : 'suggest_ignore';
  if (role === 'support' || role === 'utility' || role === 'special') {
    return deriveFromSupport ? 'suggest_warn_only' : 'suggest_ignore';
  }
  return 'suggest_ignore';
}

function confidenceFor(sourceCount: number, roles: Set<EnemyDefaultRole>): DerivedConfidence {
  if (roles.has('core') || roles.has('boss')) return sourceCount > 1 ? 'high' : 'medium';
  return sourceCount > 1 ? 'medium' : 'low';
}

export function deriveClusterWeaknesses(
  cluster: ClusterDefinition,
  enemies: EnemySpawnableUnit[],
): DerivedWeakness[] {
  const enemyById = new Map(enemies.map(enemy => [enemy.id, enemy]));
  const buckets = new Map<string, {
    enemyIds: Set<string>;
    roles: Set<EnemyDefaultRole>;
    recommendations: Set<DerivedRecommendation>;
    reasons: string[];
  }>();

  for (const unitRef of cluster.enemyUnits) {
    const enemy = enemyById.get(unitRef.enemyUnitId);
    if (!enemy) continue;

    for (const weakness of enemy.defaultWeaknessProfile) {
      const recommendation = recommendationFor(
        unitRef.role,
        weakness.deriveFromCore,
        weakness.deriveFromSupport,
      );
      if (recommendation === 'suggest_ignore') continue;

      const existing = buckets.get(weakness.tagId) ?? {
        enemyIds: new Set<string>(),
        roles: new Set<EnemyDefaultRole>(),
        recommendations: new Set<DerivedRecommendation>(),
        reasons: [],
      };
      existing.enemyIds.add(enemy.id);
      existing.roles.add(unitRef.role);
      existing.recommendations.add(recommendation);
      existing.reasons.push(`${enemy.label}: ${weakness.notes}`);
      buckets.set(weakness.tagId, existing);
    }

    if (enemy.hasStealth || enemy.requiresDetectionTagExplicitly) {
      const existing = buckets.get('detection') ?? {
        enemyIds: new Set<string>(),
        roles: new Set<EnemyDefaultRole>(),
        recommendations: new Set<DerivedRecommendation>(),
        reasons: [],
      };
      existing.enemyIds.add(enemy.id);
      existing.roles.add(unitRef.role);
      existing.recommendations.add(unitRef.role === 'core' ? 'suggest_require' : 'suggest_warn_only');
      existing.reasons.push(`${enemy.label}: stealth implication must be explicitly reviewed.`);
      buckets.set('detection', existing);
    }
  }

  return [...buckets.entries()]
    .map<DerivedWeakness>(([tagId, bucket]) => {
      const sourceRoles = [...bucket.roles];
      const sourceCount = bucket.enemyIds.size;
      const recommendation: DerivedRecommendation = bucket.recommendations.has('suggest_require')
        ? 'suggest_require'
        : 'suggest_warn_only';
      return {
        tagId,
        source: 'mechanical_cluster_derivation',
        derivedFromEnemyUnitIds: [...bucket.enemyIds],
        sourceRoles,
        confidence: confidenceFor(sourceCount, bucket.roles),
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
