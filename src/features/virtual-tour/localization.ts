import { normalizeActiveLocale } from '../../lib/ancloraLanguageToggle.ts'
import type { ActiveAncloraLocale } from '../../lib/ancloraLanguageToggle.ts'

const places: Record<ActiveAncloraLocale, string> = {
  es: 'Mallorca', ca: 'Mallorca', en: 'Mallorca', de: 'Mallorca', fr: 'Majorque',
  it: 'Maiorca', sv: 'Mallorca', da: 'Mallorca', nl: 'Mallorca', no: 'Mallorca', pt: 'Maiorca',
}

const compass: Record<ActiveAncloraLocale, Record<string, string>> = {
  es: { N: 'N', NO: 'NO', NE: 'NE', E: 'E', S: 'S' },
  ca: { N: 'N', NO: 'NO', NE: 'NE', E: 'E', S: 'S' },
  en: { N: 'N', NO: 'NW', NE: 'NE', E: 'E', S: 'S' },
  de: { N: 'N', NO: 'NW', NE: 'NO', E: 'O', S: 'S' },
  fr: { N: 'N', NO: 'NO', NE: 'NE', E: 'E', S: 'S' },
  it: { N: 'N', NO: 'NO', NE: 'NE', E: 'E', S: 'S' },
  sv: { N: 'N', NO: 'NV', NE: 'NO', E: 'Ö', S: 'S' },
  da: { N: 'N', NO: 'NV', NE: 'NØ', E: 'Ø', S: 'S' },
  nl: { N: 'N', NO: 'NW', NE: 'NO', E: 'O', S: 'Z' },
  no: { N: 'N', NO: 'NV', NE: 'NØ', E: 'Ø', S: 'S' },
  pt: { N: 'N', NO: 'NO', NE: 'NE', E: 'E', S: 'S' },
}

export function tourLocation(language: string) {
  return places[normalizeActiveLocale(language) ?? 'es']
}

export function tourDirection(direction: string, language: string) {
  const locale = normalizeActiveLocale(language) ?? 'es'
  const [angle, cardinal] = direction.split(' ')
  return angle + ' ' + (compass[locale][cardinal] ?? cardinal)
}
