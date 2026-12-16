export interface Lot {
  id: string;
  shares: number;
  costBasisPerShare: number;
  marketPricePerShare: number;
  acquiredDaysAgo: number;
}

export interface SalePlan {
  lotId: string;
  shares: number;
  proceeds: number;
  costBasis: number;
  realizedGain: number;
  rationale: string;
}

export function planTaxAwareSales(lots: Lot[], sharesToSell: number): SalePlan[] {
  if (sharesToSell <= 0) throw new Error("sharesToSell must be positive");
  const available = lots.reduce((sum, lot) => sum + lot.shares, 0);
  if (sharesToSell > available) throw new Error("Cannot sell more shares than are available");
  const ordered = [...lots].sort((a, b) => {
    const gainA = a.marketPricePerShare - a.costBasisPerShare;
    const gainB = b.marketPricePerShare - b.costBasisPerShare;
    if (gainA !== gainB) return gainA - gainB;
    if (a.acquiredDaysAgo !== b.acquiredDaysAgo) return b.acquiredDaysAgo - a.acquiredDaysAgo;
    return b.shares - a.shares;
  });

  const plans: SalePlan[] = [];
  let remaining = sharesToSell;
  for (const lot of ordered) {
    if (remaining === 0) break;
    const sold = Math.min(remaining, lot.shares);
    const proceeds = sold * lot.marketPricePerShare;
    const costBasis = sold * lot.costBasisPerShare;
    const realizedGain = proceeds - costBasis;
    plans.push({
      lotId: lot.id,
      shares: sold,
      proceeds,
      costBasis,
      realizedGain,
      rationale: realizedGain < 0 ? "prefer loss harvesting" : "prefer lower gain"
    });
    remaining -= sold;
  }
  return plans;
}

export function summarizeSalePlan(plans: SalePlan[]): { totalShares: number; totalProceeds: number; totalGain: number } {
  return plans.reduce(
    (acc, plan) => {
      acc.totalShares += plan.shares;
      acc.totalProceeds += plan.proceeds;
      acc.totalGain += plan.realizedGain;
      return acc;
    },
    { totalShares: 0, totalProceeds: 0, totalGain: 0 }
  );
}
