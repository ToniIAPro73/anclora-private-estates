export const HOME_SECTIONS = [
  'hero', 'properties', 'philosophy', 'invest', 'neighborhood',
  'valuation', 'insights', 'about', 'contact', 'footer',
] as const

export const TOUR_SECTIONS = ['tour-hero', 'tour-viewer', 'tour-controls'] as const

type PinRange = { start: number; end: number }
type PinLookup = (element: HTMLElement) => PinRange | undefined

export function currentSectionIndex(positions: readonly number[], scrollY: number) {
  let index = 0
  for (let i = 1; i < positions.length; i++) {
    if (positions[i] <= scrollY + 12) index = i
  }
  return index
}

export function sectionPosition(element: HTMLElement, pinLookup?: PinLookup) {
  if (element.id === 'hero' || element.id === 'tour-hero') return 0
  const pin = pinLookup?.(element)
  if (pin) return pin.start + (pin.end - pin.start) * 0.42
  const headerHeight = window.matchMedia('(max-width: 768px)').matches ? 72 : 70
  const top = window.scrollY + element.getBoundingClientRect().top - headerHeight - 8
  const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
  return Math.max(0, Math.min(top, max))
}

export async function loadPinLookup(): Promise<PinLookup> {
  const { ScrollTrigger } = await import('gsap/ScrollTrigger')
  return element => ScrollTrigger.getAll().find(trigger => trigger.vars.trigger === element && trigger.pin)
}

export function scrollToPosition(top: number) {
  window.scrollTo({
    top,
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
  })
}

export async function navigateToSection(id: string, usePins = false) {
  let element = document.getElementById(id)
  if (!element) {
    window.dispatchEvent(new Event('anclora:reveal-deferred-sections'))
    for (let attempt = 0; attempt < 160 && !element; attempt++) {
      await new Promise(resolve => window.setTimeout(resolve, 50))
      element = document.getElementById(id)
    }
  }
  if (!element) return
  const lookup = usePins ? await loadPinLookup() : undefined
  // Allow newly mounted sections and their pin spacers to settle.
  await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))
  scrollToPosition(sectionPosition(element, lookup))
}
