export type TransferStatus = "draft" | "review" | "submitted" | "processing" | "completed" | "failed";

const allowedTransitions: Record<TransferStatus, TransferStatus[]> = {
  draft: ["review"],
  review: ["submitted", "failed"],
  submitted: ["processing", "failed"],
  processing: ["completed", "failed"],
  completed: [],
  failed: []
};

export interface TransferState {
  id: string;
  status: TransferStatus;
  history: TransferStatus[];
}

export function transitionTransfer(state: TransferState, next: TransferStatus): TransferState {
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
