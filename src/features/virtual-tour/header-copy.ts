import { normalizeActiveLocale } from '../../lib/ancloraLanguageToggle.ts'
import type { ActiveAncloraLocale } from '../../lib/ancloraLanguageToggle.ts'

const labels: Record<ActiveAncloraLocale, { entry: string; exit: string }> = {
  es: { entry: 'Visita virtual', exit: 'Salir de la visita' },
  ca: { entry: 'Visita virtual', exit: 'Sortir de la visita' },
  en: { entry: 'Virtual visit', exit: 'Exit the visit' },
  de: { entry: 'Virtueller Rundgang', exit: 'Rundgang verlassen' },
  fr: { entry: 'Visite virtuelle', exit: 'Quitter la visite' },
  it: { entry: 'Visita virtuale', exit: 'Esci dalla visita' },
  sv: { entry: 'Virtuellt besök', exit: 'Avsluta besöket' },
  da: { entry: 'Virtuelt besøg', exit: 'Afslut besøget' },
  nl: { entry: 'Virtueel bezoek', exit: 'Bezoek verlaten' },
  no: { entry: 'Virtuelt besøk', exit: 'Avslutt besøket' },
  pt: { entry: 'Visita virtual', exit: 'Sair da visita' },
}

export function headerCopy(language: string) {
  return labels[normalizeActiveLocale(language) ?? 'es']
}
