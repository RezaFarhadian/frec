"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const assert_1 = require("./assert");
const experiments_1 = require("../src/experiments");
const taxPlanner_1 = require("../src/taxPlanner");
const rebalance_1 = require("../src/rebalance");
const graphqlCache_1 = require("../src/graphqlCache");
const transfers_1 = require("../src/transfers");
const tests = [
    ["assigns users deterministically", () => {
            const config = { name: "signup", variants: [{ id: "control", weight: 1 }, { id: "treatment", weight: 1 }] };
            (0, assert_1.assertEqual)((0, experiments_1.assignVariant)(config, "user-1"), (0, experiments_1.assignVariant)(config, "user-1"), "variant should be stable");
        }],
    ["computes experiment lift", () => {
            const lift = (0, experiments_1.calculateLift)({
                control: { exposures: 100, conversions: 10 },
                treatment: { exposures: 100, conversions: 14 }
            });
            (0, assert_1.assertApprox)(lift.control.rate, 0.10, 1e-9, "control rate");
            (0, assert_1.assertApprox)(lift.treatment.liftVsBaseline, 0.04, 1e-9, "lift");
        }],
    ["plans tax-aware sales", () => {
            const plans = (0, taxPlanner_1.planTaxAwareSales)([
                { id: "lot-1", shares: 10, costBasisPerShare: 100, marketPricePerShare: 90, acquiredDaysAgo: 400 },
                { id: "lot-2", shares: 10, costBasisPerShare: 50, marketPricePerShare: 100, acquiredDaysAgo: 100 }
            ], 12);
            (0, assert_1.assertEqual)(plans[0].lotId, "lot-1", "loss lot should be chosen first");
            const summary = (0, taxPlanner_1.summarizeSalePlan)(plans);
            (0, assert_1.assertEqual)(summary.totalShares, 12, "total shares");
        }],
    ["builds rebalance plan", () => {
            const plan = (0, rebalance_1.buildRebalancePlan)([{ symbol: "A", targetWeight: 0.6 }, { symbol: "B", targetWeight: 0.4 }], [{ symbol: "A", value: 40 }, { symbol: "B", value: 60 }]);
            (0, assert_1.assert)(plan.some(a => a.symbol === "A" && a.action === "buy"), "A should be buy");
            (0, assert_1.assert)(plan.some(a => a.symbol === "B" && a.action === "sell"), "B should be sell");
        }],
    ["builds stable graphql cache keys", () => {
            const k1 = (0, graphqlCache_1.buildGraphQLCacheKey)({ operationName: "GetUser", query: "query GetUser { user { id } }", variables: { b: 2, a: 1 } });
            const k2 = (0, graphqlCache_1.buildGraphQLCacheKey)({ operationName: "GetUser", query: "query   GetUser { user { id } }", variables: { a: 1, b: 2 } });
            (0, assert_1.assertEqual)(k1, k2, "keys should match");
        }],
    ["enforces transfer transitions", () => {
            let state = { id: "x", status: "draft", history: ["draft"] };
            state = (0, transfers_1.transitionTransfer)(state, "review");
            state = (0, transfers_1.transitionTransfer)(state, "submitted");
            (0, assert_1.assertEqual)(state.status, "submitted", "status");
        }]
];
let passed = 0;
for (const [name, fn] of tests) {
    try {
        fn();
        passed++;
        console.log(`✓ ${name}`);
    }
    catch (error) {
        console.error(`✗ ${name}`);
        throw error;
    }
}
console.log(`\n${passed}/${tests.length} tests passed`);
