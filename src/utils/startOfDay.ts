/**
 * The local start of a date's day, as a new `Date`. That is midnight, or 01:00 on a day whose
 * clocks skip midnight.
 */
export const startOfDay = (date: Date): Date => {
  const start = new Date(date)
  start.setHours(0, 0, 0, 0)

  return start
}
