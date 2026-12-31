const MAX_TIME = 8.64e15;

export const clipTime = (time: number) =>
  Number.isFinite(time) && Math.abs(time) <= MAX_TIME ? Math.trunc(time) + 0 : Number.NaN;

const MOST_NATIVE_SHIFT = 1_000_000n;

export const isNativeShift = (amount: bigint) =>
  amount >= -MOST_NATIVE_SHIFT && amount <= MOST_NATIVE_SHIFT;
