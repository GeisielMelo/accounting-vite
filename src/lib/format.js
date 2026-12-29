const money = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const day = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })
const month = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' })

export const formatMoney = (cents) => (cents < 0 ? '−' : '') + money.format(Math.abs(cents) / 100)

export const formatDay = (date) => day.format(new Date(date))

export const formatPeriod = (lines) => {
  if (!lines.length) return ''
  const dates = lines.map((line) => line.date).sort()
  const [first, last] = [dates[0], dates.at(-1)].map((date) => month.format(new Date(date)))
  return first === last ? first : `${first} to ${last}`
}

export const countOf = (count, singular, plural = `${singular}s`) => `${count} ${count === 1 ? singular : plural}`
