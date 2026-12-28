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
  'Cam_P04_Puerta',
  'Cam_P04_R180_Pergola',
  'Cam_P05_Zaguan_Int',
  'Cam_P05_Recepcion',
  'Cam_P05_Zaguan_Mar',
  'Cam_P06_Despacho',
  'Cam_P06_Ventana_Mar',
] as const

// Visitor-friendly labels (no technical camera codes or degree bearings).
const viewLabelRows: Record<ActiveAncloraLocale, string> = {
  es: 'Olivos y bancales|Camino principal|Murete y mar|Fachada y olivo|Avance|Vistas al mar|Fachada y arco|Llegada a la terraza|Pérgola y mar|Mirando atrás|Arco de entrada|Hacia la pérgola|Interior del zaguán|Recepción|Hacia el mar|Mesa del despacho|Ventana al mar',
  ca: 'Oliveres i bancals|Camí principal|Muret i mar|Façana i olivera|Avanç|Vistes al mar|Façana i arc|Arribada a la terrassa|Pèrgola i mar|Mirant enrere|Arc d’entrada|Cap a la pèrgola|Interior del vestíbul|Recepció|Cap al mar|Taula del despatx|Finestra al mar',
  en: 'Olives & terraces|Main path|Stone wall & sea|Façade & olive tree|Forward view|Sea views|Façade & arch|Terrace arrival|Pergola & sea|Looking back|Entrance arch|Toward pergola|Inside vestibule|Reception|Toward the sea|Agent desk|Window to the sea',
  de: 'Oliven & Terrassen|Hauptweg|Mauer & Meer|Fassade & Olivenbaum|Vorwärtsblick|Meerblick|Fassade & Bogen|Terrassenzugang|Pergola & Meer|Blick zurück|Eingangsbogen|Zur Pergola|Im Vestibül|Empfang|Zum Meer|Schreibtisch|Fenster zum Meer',
  fr: 'Oliviers & restanques|Allée principale|Muret & mer|Façade & olivier|Vue avant|Vue sur la mer|Façade & arche|Arrivée terrasse|Pergola & mer|Vue arrière|Arche d’entrée|Vers la pergola|Intérieur du hall|Réception|Vers la mer|Bureau|Fenêtre sur la mer',
  it: 'Ulivi e terrazze|Sentiero principale|Muretto e mare|Facciata e ulivo|Vista avanti|Vista mare|Facciata e arco|Arrivo in terrazza|Pergola e mare|Sguardo indietro|Arco d’ingresso|Verso la pergola|Interno atrio|Reception|Verso il mare|Scrivania|Finestra sul mare',
  sv: 'Olivträd & terrasser|Huvudstig|Mur & hav|Fasad & olivträd|Vy framåt|Havsutsikt|Fasad & valv|Ankomst terrass|Pergola & hav|Blick tillbaka|Entrévalv|Mot pergolan|Inne i hallen|Reception|Mot havet|Skrivbord|Fönster mot havet',
  da: 'Oliventræer & terrasser|Hovedsti|Mur & hav|Facade & oliventræ|Udsigt fremad|Havudsigt|Facade & bue|Ankomst terrasse|Pergola & hav|Blik tilbage|Indgangsbue|Mod pergolaen|Inde i forhallen|Reception|Mod havet|Skrivebord|Vindue mod havet',
  nl: 'Olijfbomen & terrassen|Hoofdpad|Muur & zee|Gevel & olijfboom|Blik vooruit|Zeezicht|Gevel & boog|Aankomst terras|Pergola & zee|Blik terug|Entreeboog|Naar de pergola|In de vestibule|Receptie|Naar de zee|Bureau|Raam naar zee',
  no: 'Oliventrær & terrasser|Hovedsti|Mur & hav|Fasade & oliventre|Utsikt fremover|Havutsikt|Fasade & bue|Ankomst terrasse|Pergola & hav|Blikk tilbake|Inngangsbue|Mot pergolaen|Inne i foajeen|Resepsjon|Mot havet|Skrivebord|Vindu mot havet',
  pt: 'Oliveiras e socalcos|Caminho principal|Muro e mar|Fachada e oliveira|Vista em frente|Vistas de mar|Fachada e arco|Chegada ao terraço|Pérgola e mar|Olhar para trás|Arco de entrada|Para a pérgola|Interior do átrio|Receção|Para o mar|Secretária|Janela para o mar',
}

export function tourViewLabel(viewId: string, language: string) {
  const locale = normalizeActiveLocale(language) ?? 'es'
  const index = viewOrder.indexOf(viewId as typeof viewOrder[number])
  if (index === -1) return viewId
  return viewLabelRows[locale].split('|')[index] ?? viewId
}

const interiorStopRows: Record<ActiveAncloraLocale, [string, string, string]> = {
  es: ['Puerta principal', 'Zaguán y recepción', 'Despacho'],
  ca: ['Porta principal', 'Vestíbul i recepció', 'Despatx'],
  en: ['Main entrance', 'Vestibule & reception', 'Private office'],
  de: ['Haupteingang', 'Vestibül & Empfang', 'Büro'],
  fr: ['Entrée principale', 'Hall & réception', 'Bureau privé'],
  it: ['Ingresso principale', 'Atrio e reception', 'Ufficio privato'],
  sv: ['Huvudentré', 'Hall & reception', 'Privat kontor'],
  da: ['Hovedindgang', 'Forhal & reception', 'Privat kontor'],
  nl: ['Hoofdingang', 'Vestibule & receptie', 'Kantoor'],
  no: ['Hovedinngang', 'Foajé & resepsjon', 'Privat kontor'],
  pt: ['Entrada principal', 'Átrio e receção', 'Escritório'],
}

export function tourInteriorStops(language: string) {
  return interiorStopRows[normalizeActiveLocale(language) ?? 'es']
}

const walkActions: Record<ActiveAncloraLocale, {
  walkForward: string; walkToTerrace: string; goToEntrance: string; enterVestibule: string; enterOffice: string; skip: string
}> = {
  es: { walkForward: 'Avanzar por el camino', walkToTerrace: 'Avanzar a la terraza', goToEntrance: 'Ir a la entrada', enterVestibule: 'Entrar al zaguán', enterOffice: 'Pasar al despacho', skip: 'Saltar' },
  ca: { walkForward: 'Avançar pel camí', walkToTerrace: 'Avançar a la terrassa', goToEntrance: 'Anar a l’entrada', enterVestibule: 'Entrar al vestíbul', enterOffice: 'Passar al despatx', skip: 'Saltar' },
  en: { walkForward: 'Walk along the path', walkToTerrace: 'Walk to the terrace', goToEntrance: 'Go to the entrance', enterVestibule: 'Enter vestibule', enterOffice: 'Enter office', skip: 'Skip' },
  de: { walkForward: 'Den Weg entlanggehen', walkToTerrace: 'Zur Terrasse gehen', goToEntrance: 'Zum Eingang', enterVestibule: 'Ins Vestibül', enterOffice: 'Ins Büro', skip: 'Überspringen' },
  fr: { walkForward: 'Avancer sur le chemin', walkToTerrace: 'Avancer vers la terrasse', goToEntrance: 'Aller à l’entrée', enterVestibule: 'Entrer dans le hall', enterOffice: 'Entrer au bureau', skip: 'Passer' },
  it: { walkForward: 'Avanza lungo il sentiero', walkToTerrace: 'Avanza verso la terrazza', goToEntrance: 'Vai all’ingresso', enterVestibule: 'Entra nell’atrio', enterOffice: 'Entra in ufficio', skip: 'Salta' },
  sv: { walkForward: 'Gå längs stigen', walkToTerrace: 'Gå till terrassen', goToEntrance: 'Gå till entrén', enterVestibule: 'Gå in i hallen', enterOffice: 'Gå till kontoret', skip: 'Hoppa över' },
  da: { walkForward: 'Gå ad stien', walkToTerrace: 'Gå til terrassen', goToEntrance: 'Gå til indgangen', enterVestibule: 'Gå ind i forhallen', enterOffice: 'Gå til kontoret', skip: 'Spring over' },
  nl: { walkForward: 'Loop over het pad', walkToTerrace: 'Loop naar het terras', goToEntrance: 'Naar de ingang', enterVestibule: 'De vestibule in', enterOffice: 'Naar het kantoor', skip: 'Overslaan' },
  no: { walkForward: 'Gå langs stien', walkToTerrace: 'Gå til terrassen', goToEntrance: 'Gå til inngangen', enterVestibule: 'Gå inn i foajeen', enterOffice: 'Gå til kontoret', skip: 'Hopp over' },
  pt: { walkForward: 'Avançar pelo caminho', walkToTerrace: 'Avançar para o terraço', goToEntrance: 'Ir para a entrada', enterVestibule: 'Entrar no átrio', enterOffice: 'Ir para o escritório', skip: 'Saltar' },
}

export function tourWalkCopy(language: string) {
  return walkActions[normalizeActiveLocale(language) ?? 'es']
}
