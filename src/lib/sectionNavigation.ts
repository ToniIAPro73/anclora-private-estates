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

export function framedSectionPosition({ top, header, gap, max, pin }: {
  top: number; header: number; gap: number; max: number; pin?: PinRange
}) {
  const target = pin ? pin.start + Math.max(0, pin.end - pin.start) * 0.42 : top - header - gap
  return Math.max(0, Math.min(target, Math.max(0, max)))
}

// Layout offsets exclude temporary GSAP transforms on headings.
function layoutTop(element: HTMLElement) {
  let top = 0
  let node: HTMLElement | null = element
  while (node) {
    top += node.offsetTop
    node = node.offsetParent as HTMLElement | null
  }
  return top
}

export function sectionPosition(element: HTMLElement, pinLookup?: PinLookup) {
  if (element.id === 'hero' || element.id === 'tour-hero') return 0
  const pin = pinLookup?.(element)
  const heading = element.querySelector<HTMLElement>('h2')
  const header = document.querySelector<HTMLElement>('.site-header, .vt-header')
  const isMobile = window.matchMedia('(max-width: 768px)').matches
  const headerHeight = isMobile ? 72 : Math.min(header?.offsetHeight ?? 70, 70)
  // On small screens the pinned sections become flowing layouts. Start at
  // the section so the introductory image and heading remain accessible.
  const isPinnedLayout = element.classList.contains('section-pinned')
  // Contact's heading sits inside a bottom-aligned image overlay. Its
  // section content starts above that overlay and must remain visible.
  const anchor = element.id === 'contact'
    ? (element.firstElementChild as HTMLElement | null) ?? element
    : !isPinnedLayout && heading ? heading.parentElement ?? heading : element
  const gap = element.id === 'footer' ? 0 : 24
  return framedSectionPosition({
    top: layoutTop(anchor),
    header: headerHeight,
    gap,
    max: document.documentElement.scrollHeight - window.innerHeight,
    pin,
  })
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
  const wasDeferred = !element
  if (!element) {
    window.dispatchEvent(new Event('anclora:reveal-deferred-sections'))
    for (let attempt = 0; attempt < 160 && !element; attempt++) {
      if (attempt % 5 === 0) window.dispatchEvent(new Event('anclora:reveal-deferred-sections'))
      await new Promise(resolve => window.setTimeout(resolve, 50))
      element = document.getElementById(id)
    }
  }
  if (!element) return
  if (wasDeferred) {
    // Wait for lazy sibling sections and their ScrollTrigger pin spacers to settle.
    await new Promise(resolve => window.setTimeout(resolve, 250))
  }
  const lookup = usePins ? await loadPinLookup() : undefined
  await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))
  const target = sectionPosition(element, lookup)
  scrollToPosition(target)
  if (wasDeferred) {
    window.setTimeout(() => {
      const current = document.getElementById(id)
      if (!current) return
      const settled = sectionPosition(current, lookup)
      if (Math.abs(settled - target) > 8) scrollToPosition(settled)
    }, 350)
  }
}
