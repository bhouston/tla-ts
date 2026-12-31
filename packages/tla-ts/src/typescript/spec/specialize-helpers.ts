/**
 * @requires !Number.isNaN(start) && !Number.isNaN(end)
 * @requires positions.length <= 1000000 && positions.every((position) => Number.isInteger(position))
 * @requires positions.every((position, index) => index === 0 || positions[index - 1] <= position)
 * @ensures found: implies(result, positions.some((position) => start <= position && position < end))
 */
export const hasPositionInRange = (
  positions: readonly number[],
  start: number,
  end: number,
): boolean => {
  let low = 0;
  let high = positions.length;
  /**
   * @invariant Number.isInteger(low) && Number.isInteger(high) && 0 <= low && low <= high && high <= positions.length
   * @invariant low === 0 || positions[low - 1] < start
   * @invariant high === positions.length || positions[high] >= start
   * @decreases high - low
   */
  while (low < high) {
    const mid = (low + high) >>> 1;
    if (positions[mid] < start) low = mid + 1;
    else high = mid;
  }
  return low < positions.length && positions[low] < end;
};
