const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
] as const

function pad(n: number): string {
  return n < 10 ? `0${n}` : `${n}`
}

function formatHour12(d: Date): { hour: number; ampm: string } {
  const h = d.getHours()
  return {
    hour: h === 0 ? 12 : h > 12 ? h - 12 : h,
    ampm: h >= 12 ? "PM" : "AM",
  }
}

export interface ArticleDate {
  display: string
  iso: string
}

export function formatArticleDate(dateStr: string): ArticleDate {
  const d = new Date(dateStr)

  const day = d.getDate()
  const month = MONTHS[d.getMonth()]
  const year = d.getFullYear()

  const hasTime =
    dateStr.includes("T") || dateStr.includes(" ") && /\d{2}:\d{2}/.test(dateStr)

  const { hour, ampm } = formatHour12(d)
  const minutes = pad(d.getMinutes())

  const display = hasTime
    ? `${day} ${month} ${year} · ${hour}:${minutes} ${ampm}`
    : `${day} ${month} ${year}`

  const iso = hasTime
    ? dateStr
    : `${year}-${pad(d.getMonth() + 1)}-${pad(day)}`

  return { display, iso }
}
