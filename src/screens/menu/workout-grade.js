// @ts-check
/** @param {number} percent Hit percentage, not multiplied points. */
export function workoutGrade(percent) {
  return percent >= 97 ? 'S' : percent >= 90 ? 'A' : percent >= 80 ? 'B'
    : percent >= 70 ? 'C' : percent >= 60 ? 'D' : 'E';
}
