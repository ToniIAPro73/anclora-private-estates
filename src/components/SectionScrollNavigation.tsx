import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ChevronDown, ChevronUp } from 'lucide-react'
import { currentSectionIndex, loadPinLookup, navigateToSection, sectionPosition } from '../lib/sectionNavigation'

type Props = { sections: readonly string[]; usePins?: boolean }

export function SectionScrollNavigation({ sections, usePins = false }: Props) {
  const { t } = useTranslation()
  const [active, setActive] = useState(0)
  const pinLookup = useRef<Awaited<ReturnType<typeof loadPinLookup>>>(undefined)
  const pending = useRef<string | null>(null)

  useEffect(() => {
    let frame = 0
    let mounted = true
    let timeout = 0
    const update = () => {
      frame = 0
      const positions = sections.map(id => {
        const element = document.getElementById(id)
        return element ? sectionPosition(element, usePins ? pinLookup.current : undefined) : null
      })
      const available = positions.flatMap((position, index) => position === null ? [] : [{ position, index }])
      if (pending.current) {
        const index = sections.indexOf(pending.current)
        const target = positions[index]
        if (target !== null && target !== undefined && Math.abs(window.scrollY - target) < 12) {
          pending.current = null
        } else if (index >= 0) {
          setActive(index)
          return
        }
      }
      const selected = currentSectionIndex(available.map(item => item.position), window.scrollY)
      setActive(available[selected]?.index ?? 0)
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update) }
    const cancel = () => { pending.current = null; schedule() }
    if (usePins) void loadPinLookup().then(lookup => { if (mounted) { pinLookup.current = lookup; schedule() } })
    schedule()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    window.addEventListener('wheel', cancel, { passive: true })
    window.addEventListener('touchstart', cancel, { passive: true })
    const refresh = () => { window.clearTimeout(timeout); timeout = window.setTimeout(schedule, 300) }
    window.addEventListener('anclora:reveal-deferred-sections', refresh)
    return () => {
      mounted = false
      cancelAnimationFrame(frame)
      window.clearTimeout(timeout)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      window.removeEventListener('wheel', cancel)
      window.removeEventListener('touchstart', cancel)
      window.removeEventListener('anclora:reveal-deferred-sections', refresh)
    }
  }, [sections, usePins])

  function go(index: number) {
    const id = sections[index]
    if (!id) return
    pending.current = id
    setActive(index)
    void navigateToSection(id, usePins).finally(() => {
      // Release the navigation lock if a target was removed or scrolling was interrupted.
      window.setTimeout(() => { if (pending.current === id) pending.current = null }, 2000)
    })
  }

  return (
    <div className="scroll-navigation visible">
      {active > 0 && <button type="button" className="btn-scroll" onClick={() => go(active - 1)}
        title={t('scroll.up')} aria-label={t('scroll.up')}><ChevronUp size={18} strokeWidth={2.5} /></button>}
      {active < sections.length - 1 && <button type="button" className="btn-scroll" onClick={() => go(active + 1)}
        title={t('scroll.down')} aria-label={t('scroll.down')}><ChevronDown size={18} strokeWidth={2.5} /></button>}
    </div>
  )
}
