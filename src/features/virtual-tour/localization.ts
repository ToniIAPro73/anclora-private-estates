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

const viewOrder = [
  'Cam_P01_L45',
  'Cam_P01_Inicio',
  'Cam_P01_R45',
  'Cam_P02_L45',
  'Cam_P02_Intermedio',
  'Cam_P02_R90',
  'Cam_P03_L45',
  'Cam_P03_Terraza',
  'Cam_P03_R45',
  'Cam_P03_B180',
] as const

// Visitor-friendly labels (no technical camera codes or degree bearings).
const viewLabelRows: Record<ActiveAncloraLocale, string> = {
  es: 'Olivos y bancales|Camino principal|Murete y mar|Fachada y olivo|Avance|Vistas al mar|Fachada y arco|Llegada a la terraza|Pérgola y mar|Mirando atrás',
  ca: 'Oliveres i bancals|Camí principal|Muret i mar|Façana i olivera|Avanç|Vistes al mar|Façana i arc|Arribada a la terrassa|Pèrgola i mar|Mirant enrere',
  en: 'Olives & terraces|Main path|Stone wall & sea|Façade & olive tree|Forward view|Sea views|Façade & arch|Terrace arrival|Pergola & sea|Looking back',
  de: 'Oliven & Terrassen|Hauptweg|Mauer & Meer|Fassade & Olivenbaum|Vorwärtsblick|Meerblick|Fassade & Bogen|Terrassenzugang|Pergola & Meer|Blick zurück',
  fr: 'Oliviers & restanques|Allée principale|Muret & mer|Façade & olivier|Vue avant|Vue sur la mer|Façade & arche|Arrivée terrasse|Pergola & mer|Vue arrière',
  it: 'Ulivi e terrazze|Sentiero principale|Muretto e mare|Facciata e ulivo|Vista avanti|Vista mare|Facciata e arco|Arrivo in terrazza|Pergola e mare|Sguardo indietro',
  sv: 'Olivträd & terrasser|Huvudstig|Mur & hav|Fasad & olivträd|Vy framåt|Havsutsikt|Fasad & valv|Ankomst terrass|Pergola & hav|Blick tillbaka',
  da: 'Oliventræer & terrasser|Hovedsti|Mur & hav|Facade & oliventræ|Udsigt fremad|Havudsigt|Facade & bue|Ankomst terrasse|Pergola & hav|Blik tilbage',
  nl: 'Olijfbomen & terrassen|Hoofdpad|Muur & zee|Gevel & olijfboom|Blik vooruit|Zeezicht|Gevel & boog|Aankomst terras|Pergola & zee|Blik terug',
  no: 'Oliventrær & terrasser|Hovedsti|Mur & hav|Fasade & oliventre|Utsikt fremover|Havutsikt|Fasade & bue|Ankomst terrasse|Pergola & hav|Blikk tilbake',
  pt: 'Oliveiras e socalcos|Caminho principal|Muro e mar|Fachada e oliveira|Vista em frente|Vistas de mar|Fachada e arco|Chegada ao terraço|Pérgola e mar|Olhar para trás',
}

export function tourViewLabel(viewId: string, language: string) {
  const locale = normalizeActiveLocale(language) ?? 'es'
  const index = viewOrder.indexOf(viewId as typeof viewOrder[number])
  if (index === -1) return viewId
  return viewLabelRows[locale].split('|')[index] ?? viewId
}

const walkActions: Record<ActiveAncloraLocale, { walkForward: string; skip: string }> = {
  es: { walkForward: 'Avanzar por el camino', skip: 'Saltar' },
  ca: { walkForward: 'Avançar pel camí', skip: 'Saltar' },
  en: { walkForward: 'Walk along the path', skip: 'Skip' },
  de: { walkForward: 'Den Weg entlanggehen', skip: 'Überspringen' },
  fr: { walkForward: 'Avancer sur le chemin', skip: 'Passer' },
  it: { walkForward: 'Avanza lungo il sentiero', skip: 'Salta' },
  sv: { walkForward: 'Gå längs stigen', skip: 'Hoppa över' },
  da: { walkForward: 'Gå ad stien', skip: 'Spring over' },
  nl: { walkForward: 'Loop over het pad', skip: 'Overslaan' },
  no: { walkForward: 'Gå langs stien', skip: 'Hopp over' },
  pt: { walkForward: 'Avançar pelo caminho', skip: 'Saltar' },
}

export function tourWalkCopy(language: string) {
  return walkActions[normalizeActiveLocale(language) ?? 'es']
}
