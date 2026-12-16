export interface ExperimentConfig {
  name: string;
  variants: Array<{ id: string; weight: number }>;
}

export function validateExperiment(config: ExperimentConfig): void {
  if (!config.name.trim()) throw new Error("Experiment name is required");
  if (config.variants.length < 2) throw new Error("At least two variants are required");
  const total = config.variants.reduce((sum, v) => sum + v.weight, 0);
  if (total <= 0) throw new Error("Variant weights must sum to a positive value");
  for (const variant of config.variants) {
    if (!variant.id.trim()) throw new Error("Variant id is required");
    if (variant.weight < 0) throw new Error("Variant weights cannot be negative");
  }
}

function hashString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function assignVariant(config: ExperimentConfig, subjectId: string): string {
  validateExperiment(config);
  const total = config.variants.reduce((sum, v) => sum + v.weight, 0);
  let bucket = hashString(`${config.name}:${subjectId}`) % total;
  for (const variant of config.variants) {
    if (bucket < variant.weight) return variant.id;
    bucket -= variant.weight;
  }
  return config.variants[config.variants.length - 1].id;
}

export interface VariantStats {
  exposures: number;
  conversions: number;
}

export function calculateLift(stats: Record<string, VariantStats>): Record<string, { rate: number; liftVsBaseline: number }> {
  const entries = Object.entries(stats);
  if (entries.length === 0) throw new Error("No stats supplied");
  const baseline = entries[0][1];
  const baselineRate = baseline.exposures === 0 ? 0 : baseline.conversions / baseline.exposures;
  const out: Record<string, { rate: number; liftVsBaseline: number }> = {};
  for (const [variant, s] of entries) {
    const rate = s.exposures === 0 ? 0 : s.conversions / s.exposures;
    out[variant] = { rate, liftVsBaseline: rate - baselineRate };
  }
  return out;
}
