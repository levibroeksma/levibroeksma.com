/**
 * Whole years of experience shown on the site: the current year minus the
 * start year, minus one for the year in progress.
 */
export function yearsOfExperience(startYear: number, now: Date = new Date()): number {
  return Math.max(0, now.getFullYear() - startYear - 1);
}
