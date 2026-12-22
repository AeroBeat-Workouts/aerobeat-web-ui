// @ts-check
// Letter bands E..A+; the last entry (100) only closes the A+ band for the ring.
// S is not a band: it needs a perfect run (100% accuracy, no misses, no bomb or
// wall hits). Anything less tops out at A+. Fever never changes the letter.
export const thresholds = [0, 60, 70, 80, 90, 95, 100];
const ranks = ['E', 'D', 'C', 'B', 'A', 'A+'];

/**
 * @param {number} percent Exact average of song hit percentages.
 * @param {boolean} [perfect] Host-verified perfect run: every song finished, no misses, no hazard hits.
 */
export function workoutGrade(percent, perfect = false) {
  if (perfect === true && percent >= 100) return 'S';
  return ranks[Math.min(5, Math.max(0, thresholds.findLastIndex(min => percent >= min)))];
}
