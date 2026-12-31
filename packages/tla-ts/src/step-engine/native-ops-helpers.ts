const MAX_TIME = 8.64e15;

/**
 * @ensures clipped: Number.isNaN(result) || (Number.isInteger(result) && Math.abs(result) <= 8.64e15)
 * @ensures zero: !Object.is(result, -0)
 * @ensures kept: implies(Number.isInteger(time) && Math.abs(time) <= 8.64e15, result === time)
 */
export const clipTime = (time: number) =>
  Number.isFinite(time) && Math.abs(time) <= MAX_TIME ? Math.trunc(time) + 0 : Number.NaN;

const MOST_NATIVE_SHIFT = 1_000_000n;

/**
 * @ensures sign: implies(amount >= 0n, result === (amount <= MOST_NATIVE_SHIFT))
 */
export const isNativeShift = (amount: bigint) =>
  amount >= -MOST_NATIVE_SHIFT && amount <= MOST_NATIVE_SHIFT;
