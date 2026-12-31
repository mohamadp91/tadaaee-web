import { siteConfig } from '@/config/site'

const jalali = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: siteConfig.timeZone,
})
const gregorian = new Intl.DateTimeFormat('fa-IR-u-ca-gregory', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: siteConfig.timeZone,
})
const jalaliYear = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
  year: 'numeric',
  timeZone: siteConfig.timeZone,
})

export const formatJalali = (iso: string): string => jalali.format(new Date(iso))

export const formatDate = formatJalali

export const formatGregorian = (iso: string): string => gregorian.format(new Date(iso))

export const currentJalaliYear = (now: Date = new Date()): string => jalaliYear.format(now)
