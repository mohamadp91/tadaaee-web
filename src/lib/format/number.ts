const formatters = new Map<number, Intl.NumberFormat>()

/** Persian digits (contract 6.1). */
export function formatNumber(value: number, fractionDigits = 0): string {
  let formatter = formatters.get(fractionDigits)
  if (formatter === undefined) {
    formatter = new Intl.NumberFormat('fa-IR', {
      minimumFractionDigits: fractionDigits,
      maximumFractionDigits: fractionDigits,
    })
    formatters.set(fractionDigits, formatter)
  }
  return formatter.format(value)
}

const oneDecimal = new Intl.NumberFormat('fa-IR', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
})
const twoDigits = new Intl.NumberFormat('fa-IR', { minimumIntegerDigits: 2, useGrouping: false })
export const formatRating = (value: number): string => oneDecimal.format(value)
export const formatDecimal = (value: number): string => oneDecimal.format(value)
export function formatClock(totalSeconds: number): string {
  const whole = Math.max(0, Math.floor(totalSeconds))
  return `${twoDigits.format(Math.floor(whole / 60))}:${twoDigits.format(whole % 60)}`
}
export const bytesToMegabytes = (bytes: number): number => bytes / (1024 * 1024)
