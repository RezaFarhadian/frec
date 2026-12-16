"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildRebalancePlan = buildRebalancePlan;
function buildRebalancePlan(targets, positions) {
    const targetTotal = targets.reduce((sum, t) => sum + t.targetWeight, 0);
    if (targetTotal <= 0)
        throw new Error("Targets must sum to a positive value");
    const totalValue = positions.reduce((sum, p) => sum + p.value, 0);
    const bySymbol = new Map(positions.map(p => [p.symbol, p.value]));
    const plan = [];
    for (const target of targets) {
        const current = bySymbol.get(target.symbol) ?? 0;
        const desired = totalValue * (target.targetWeight / targetTotal);
        const drift = desired - current;
        if (Math.abs(drift) < 1e-9)
            continue;
        plan.push({
            symbol: target.symbol,
            action: drift > 0 ? "buy" : "sell",
            value: Math.abs(drift),
            drift
        });
    }
    return plan.sort((a, b) => Math.abs(b.drift) - Math.abs(a.drift));
}
