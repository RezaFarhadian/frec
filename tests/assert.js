"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.assert = assert;
exports.assertEqual = assertEqual;
exports.assertApprox = assertApprox;
function assert(condition, message) {
    if (!condition)
        throw new Error(message);
}
function assertEqual(actual, expected, message) {
    if (actual !== expected) {
        throw new Error(`${message} | expected=${String(expected)} actual=${String(actual)}`);
    }
}
function assertApprox(actual, expected, epsilon, message) {
    if (Math.abs(actual - expected) > epsilon) {
        throw new Error(`${message} | expected≈${expected} actual=${actual}`);
    }
}
