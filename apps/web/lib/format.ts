const monthYear = new Intl.DateTimeFormat("id-ID", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
})

/**
 * "2024-03-14" -> "Maret 2024". A plain ISO date is read as UTC, so the
 * server's time zone can never shift it to another day or month.
 */
export function formatMonthYear(isoDate: string) {
  return monthYear.format(new Date(`${isoDate}T00:00:00Z`))
}

const fullDate = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
})

/**
 * "2024-03-14" -> "14 Maret 2024". Same UTC reasoning as `formatMonthYear`.
 */
export function formatDate(isoDate: string) {
  return fullDate.format(new Date(`${isoDate}T00:00:00Z`))
}

const rupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
})

/** 0 -> "Gratis", otherwise e.g. 45000 -> "Rp45.000". */
export function formatFee(fee: number) {
  if (fee === 0) return "Gratis"
  return rupiah.format(fee)
}
