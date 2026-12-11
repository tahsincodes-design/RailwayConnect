const DHAKA_DATE_FORMATTER = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Dhaka",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
})

/**
 * The API validates journey dates against the Bangladesh service day, so the
 * form must too. Returns an ISO calendar date (`YYYY-MM-DD`), not an instant.
 */
export function getDhakaISODate(now: Date = new Date()): string {
  const parts = DHAKA_DATE_FORMATTER.formatToParts(now)
  const year = parts.find((part) => part.type === "year")?.value
  const month = parts.find((part) => part.type === "month")?.value
  const day = parts.find((part) => part.type === "day")?.value

  if (!year || !month || !day) {
    throw new Error("Unable to resolve the current service date.")
  }

  return `${year}-${month}-${day}`
}

export function addDaysToISODate(isoDate: string, days: number): string {
  const date = new Date(`${isoDate}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}
