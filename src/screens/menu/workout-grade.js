// @ts-check
export const thresholds = [0, 60, 70, 80, 90, 95, 97];
const ranks = ['E', 'D', 'C', 'B', 'A', 'A+', 'S'];

/** @param {number} percent Exact average of song hit percentages. */
export function workoutGrade(percent, allFever = false) {
  const index = thresholds.findLastIndex(min => percent >= min);
  return ranks[Math.min(index, allFever === true ? 6 : 5)];
}
