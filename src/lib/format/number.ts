const plain = new Intl.NumberFormat('fa-IR')
const oneDecimal = new Intl.NumberFormat('fa-IR', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
})
const twoDigits = new Intl.NumberFormat('fa-IR', { minimumIntegerDigits: 2, useGrouping: false })

export const formatNumber = (value: number): string => plain.format(value)

export const formatRating = (value: number): string => oneDecimal.format(value)

export const formatDecimal = (value: number): string => oneDecimal.format(value)

export function formatClock(totalSeconds: number): string {
  const whole = Math.max(0, Math.floor(totalSeconds))
  return `${twoDigits.format(Math.floor(whole / 60))}:${twoDigits.format(whole % 60)}`
}

export const bytesToMegabytes = (bytes: number): number => bytes / (1024 * 1024)
