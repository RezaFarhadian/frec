import { assert, assertApprox, assertEqual } from "./assert";
import { assignVariant, calculateLift } from "../src/experiments";
import { planTaxAwareSales, summarizeSalePlan } from "../src/taxPlanner";
import { buildRebalancePlan } from "../src/rebalance";
import { buildGraphQLCacheKey } from "../src/graphqlCache";
import { transitionTransfer, type TransferState } from "../src/transfers";

type TestFn = () => void;

const tests: Array<[string, TestFn]> = [
  ["assigns users deterministically", () => {
    const config = { name: "signup", variants: [{ id: "control", weight: 1 }, { id: "treatment", weight: 1 }] };
    assertEqual(assignVariant(config, "user-1"), assignVariant(config, "user-1"), "variant should be stable");
  }],
  ["computes experiment lift", () => {
    const lift = calculateLift({
      control: { exposures: 100, conversions: 10 },
      treatment: { exposures: 100, conversions: 14 }
    });
    assertApprox(lift.control.rate, 0.10, 1e-9, "control rate");
    assertApprox(lift.treatment.liftVsBaseline, 0.04, 1e-9, "lift");
  }],
  ["plans tax-aware sales", () => {
    const plans = planTaxAwareSales([
      { id: "lot-1", shares: 10, costBasisPerShare: 100, marketPricePerShare: 90, acquiredDaysAgo: 400 },
      { id: "lot-2", shares: 10, costBasisPerShare: 50, marketPricePerShare: 100, acquiredDaysAgo: 100 }
    ], 12);
    assertEqual(plans[0].lotId, "lot-1", "loss lot should be chosen first");
    const summary = summarizeSalePlan(plans);
    assertEqual(summary.totalShares, 12, "total shares");
  }],
  ["builds rebalance plan", () => {
    const plan = buildRebalancePlan(
      [{ symbol: "A", targetWeight: 0.6 }, { symbol: "B", targetWeight: 0.4 }],
      [{ symbol: "A", value: 40 }, { symbol: "B", value: 60 }]
    );
    assert(plan.some(a => a.symbol === "A" && a.action === "buy"), "A should be buy");
    assert(plan.some(a => a.symbol === "B" && a.action === "sell"), "B should be sell");
  }],
  ["builds stable graphql cache keys", () => {
    const k1 = buildGraphQLCacheKey({ operationName: "GetUser", query: "query GetUser { user { id } }", variables: { b: 2, a: 1 } });
    const k2 = buildGraphQLCacheKey({ operationName: "GetUser", query: "query   GetUser { user { id } }", variables: { a: 1, b: 2 } });
    assertEqual(k1, k2, "keys should match");
  }],
  ["enforces transfer transitions", () => {
    let state: TransferState = { id: "x", status: "draft", history: ["draft"] };
    state = transitionTransfer(state, "review");
    state = transitionTransfer(state, "submitted");
    assertEqual(state.status, "submitted", "status");
  }]
];

let passed = 0;
for (const [name, fn] of tests) {
  try {
    fn();
    passed++;
    console.log(`✓ ${name}`);
  } catch (error) {
    console.error(`✗ ${name}`);
    throw error;
  }
}

console.log(`\n${passed}/${tests.length} tests passed`);
