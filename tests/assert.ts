export function assert(condition: unknown, message: string): void {
  if (!condition) throw new Error(message);
}

export function assertEqual<T>(actual: T, expected: T, message: string): void {
  if (actual !== expected) {
    throw new Error(`${message} | expected=${String(expected)} actual=${String(actual)}`);
  }
}

export function assertApprox(actual: number, expected: number, epsilon: number, message: string): void {
  if (Math.abs(actual - expected) > epsilon) {
    throw new Error(`${message} | expected≈${expected} actual=${actual}`);
  }
}
