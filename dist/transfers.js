"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.transitionTransfer = transitionTransfer;
const allowedTransitions = {
    draft: ["review"],
    review: ["submitted", "failed"],
    submitted: ["processing", "failed"],
    processing: ["completed", "failed"],
    completed: [],
    failed: []
};
function transitionTransfer(state, next) {
    const allowed = allowedTransitions[state.status];
    if (!allowed.includes(next)) {
        throw new Error(`Invalid transition from ${state.status} to ${next}`);
    }
    return {
        id: state.id,
        status: next,
        history: [...state.history, next]
    };
}
