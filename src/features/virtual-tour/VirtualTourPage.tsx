import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ChevronLeft, ChevronRight, Crosshair, Minus, Plus, RotateCcw, MessageSquare, DoorOpen } from 'lucide-react'
import { normalizeActiveLocale } from '../../lib/ancloraLanguageToggle'
import { GlobalPreferencesTrigger } from '../../components/GlobalPreferencesTrigger'
import { PrivateEstatesLogo } from '../../components/PrivateEstatesLogo'
import { headerCopy } from './header-copy'
import { ensureLanguageResources } from '../../i18n'
import { TOUR_STOPS, clampPan, nextView } from './tour'
import { tourLocation, tourDirection } from './localization'
import { tourCopy } from './copy'
import { TourContactDialog } from './TourContactDialog'
import './virtual-tour.css'

export function VirtualTourPage() {
  const { i18n } = useTranslation()
  const language = normalizeActiveLocale(i18n.resolvedLanguage ?? i18n.language) ?? 'es'
  const copy = tourCopy(language)
  const stopNames = [copy.start, copy.middle, copy.terrace]
  const [stopIndex, setStopIndex] = useState(0)
  const [viewIndex, setViewIndex] = useState(TOUR_STOPS[0].defaultView)
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [contactOpen, setContactOpen] = useState(false)
  const [imageError, setImageError] = useState(false)
  const [imageVersion, setImageVersion] = useState(0)
  const stage = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLElement | null>(null)
  const gesture = useRef<{ id: number; x: number; y: number; panX: number; panY: number } | null>(null)
  const stop = TOUR_STOPS[stopIndex]
  const view = stop.views[viewIndex]

  async function changeLanguage(languageCode: string) {
    const locale = await ensureLanguageResources(languageCode)
    await i18n.changeLanguage(locale)
    window.localStorage.setItem('i18nextLng', locale)
  }

  useEffect(() => {
    const next = stop.views[viewIndex + 1] ?? TOUR_STOPS[stopIndex + 1]?.views[TOUR_STOPS[stopIndex + 1]?.defaultView]
    if (next) { const image = new Image(); image.src = next.src }
  }, [stop, stopIndex, viewIndex])

  function resetLook() { setZoom(1); setPan({ x: 0, y: 0 }); gesture.current = null }
  function selectStop(index: number) {
    if (index < 0 || index >= TOUR_STOPS.length) return
    setStopIndex(index); setViewIndex(TOUR_STOPS[index].defaultView)
    setImageError(false); resetLook()
  }
  function selectView(index: number) {
    setViewIndex(nextView(index, 0, stop.views.length)); setImageError(false); resetLook()
  }
  function changeZoom(value: number) {
    const next = Math.max(1, Math.min(2.4, value))
    setZoom(next); setPan(current => clampPan(current, next))
  }
  function openContact(element: HTMLElement) { trigger.current = element; setContactOpen(true) }
  function closeContact() {
    setContactOpen(false)
    requestAnimationFrame(() => trigger.current?.focus())
  }
  function onKey(event: KeyboardEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget) return
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault(); selectView(nextView(viewIndex, event.key === 'ArrowLeft' ? -1 : 1, stop.views.length))
    } else if (event.key === '+' || event.key === '=') { event.preventDefault(); changeZoom(zoom + 0.4) }
    else if (event.key === '-') { event.preventDefault(); changeZoom(zoom - 0.4) }
    else if (event.key === '0') { event.preventDefault(); resetLook() }
  }
  function pointerDown(event: PointerEvent<HTMLDivElement>) {
    if ((event.target as HTMLElement).closest('button') || event.button !== 0) return
    gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY, panX: pan.x, panY: pan.y }
    event.currentTarget.setPointerCapture(event.pointerId)
  }
  function pointerMove(event: PointerEvent<HTMLDivElement>) {
    const start = gesture.current
    if (!start || start.id !== event.pointerId || zoom <= 1 || !stage.current) return
    const rect = stage.current.getBoundingClientRect()
    setPan(clampPan({ x: start.panX + (event.clientX - start.x) / rect.width * 100,
      y: start.panY + (event.clientY - start.y) / rect.height * 100 }, zoom))
  }
  function pointerUp(event: PointerEvent<HTMLDivElement>) {
    const start = gesture.current
    if (!start || start.id !== event.pointerId) return
    const dx = event.clientX - start.x
    if (zoom === 1 && Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(event.clientY - start.y)) {
      selectView(nextView(viewIndex, dx < 0 ? 1 : -1, stop.views.length))
    }
    gesture.current = null
  }

  return (
    <main className="vt-page">
      <header className="site-header site-header--scrolled vt-header">
        <div className="vt-header-left">
          <Link to="/" className="btn-anclora-premium vt-exit"><DoorOpen aria-hidden="true" />{headerCopy(language).exit}</Link>
        </div>
        <Link to="/" className="logo-container-premium group vt-header-brand" aria-label="Anclora Private Estates">
          <PrivateEstatesLogo className="vt-header-logo group-hover:scale-[1.05]" />
        </Link>
        <div className="vt-header-right">
          <div className="hidden md:flex">
            <GlobalPreferencesTrigger currentLanguage={language} onLanguageChange={changeLanguage} />
          </div>
          <div className="md:hidden">
            <GlobalPreferencesTrigger currentLanguage={language} onLanguageChange={changeLanguage} compact />
          </div>
        </div>
      </header>
      <div className="vt-content">
        <section id="tour-hero" className="vt-intro">
          <div><p className="vt-kicker">{copy.eyebrow} · {tourLocation(language)}</p><h1>{copy.title}</h1><p className="vt-subtitle">{copy.subtitle}</p></div>
          <button type="button" className="btn-anclora-premium vt-consult" onClick={e => openContact(e.currentTarget)}><MessageSquare size={18} />{copy.consult}</button>
        </section>
        <div className="vt-layout">
          <aside className="vt-stops" aria-label={copy.stops}>
            <p className="vt-kicker">{copy.stops}</p>
            <div className="vt-stop-list">{TOUR_STOPS.map((item, index) => (
              <button key={item.id} aria-current={index === stopIndex ? 'step' : undefined} onClick={() => selectStop(index)}>
                <span>{item.id}</span>{stopNames[index]}
              </button>
            ))}</div>
          </aside>
          <section id="tour-viewer" className="vt-viewer" aria-label={copy.views}>
            <p className="vt-indicator" aria-live="polite"><Crosshair size={16} /> {stop.id} · {stopNames[stopIndex]} · {tourDirection(view.direction, language)}</p>
            <div className="vt-stage-wrap">
              <button
                type="button"
                className="btn-scroll vt-nav-arrow vt-nav-arrow--prev"
                disabled={viewIndex === 0}
                aria-label={copy.previous}
                title={copy.previous}
                onClick={() => selectView(viewIndex - 1)}
              >
                <ChevronLeft size={18} strokeWidth={2.5} />
              </button>
              <div ref={stage} className={'vt-stage' + (zoom > 1 ? ' vt-stage-zoomed' : '')} tabIndex={0}
                role="region" aria-label={stopNames[stopIndex] + ' · ' + tourDirection(view.direction, language)}
                onKeyDown={onKey} onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerUp}
                onPointerCancel={() => { gesture.current = null }}
                onDoubleClick={e => { if (!(e.target as HTMLElement).closest('button')) changeZoom(zoom === 1 ? 1.6 : 1) }}>
                <div className="vt-image-layer" style={{ transform: `translate(${pan.x}%, ${pan.y}%) scale(${zoom})` }}>
                  {!imageError && <img key={view.src + imageVersion} src={view.src} alt={stopNames[stopIndex] + ' · ' + tourDirection(view.direction, language)}
                    draggable={false} onError={() => setImageError(true)} />}
                  {!imageError && view.consultation && (
                    <button type="button" className="vt-hotspot" style={{ left: view.consultation.x + '%', top: view.consultation.y + '%' }}
                      aria-label={copy.consult} onClick={e => openContact(e.currentTarget)}>
                      <span><MessageSquare size={19} /></span>
                    </button>
                  )}
                </div>
                {imageError && <div className="vt-image-error" role="alert"><p>{copy.imageError}</p>
                  <button onClick={() => { setImageError(false); setImageVersion(v => v + 1) }}>{copy.reset}</button></div>}
                <div className="vt-stage-index" aria-hidden="true">{stop.id} <span> / 03</span></div>
                <div className="vt-zoom-controls">
                  <button aria-label={copy.zoomOut} disabled={zoom <= 1} onClick={() => changeZoom(zoom - 0.4)}><Minus size={18} /></button>
                  <span>{Math.round(zoom * 100)}%</span>
                  <button aria-label={copy.zoomIn} disabled={zoom >= 2.4} onClick={() => changeZoom(zoom + 0.4)}><Plus size={18} /></button>
                  <button aria-label={copy.reset} onClick={resetLook}><RotateCcw size={16} /></button>
                </div>
              </div>
              <button
                type="button"
                className="btn-scroll vt-nav-arrow vt-nav-arrow--next"
                disabled={viewIndex === stop.views.length - 1}
                aria-label={copy.next}
                title={copy.next}
                onClick={() => selectView(viewIndex + 1)}
              >
                <ChevronRight size={18} strokeWidth={2.5} />
              </button>
            </div>
          </section>
          <aside className="vt-views" aria-label={copy.views}>
            <p className="vt-kicker">{copy.views}</p>
            <div className="vt-view-list">{stop.views.map((item, index) => (
              <button key={item.id} aria-pressed={index === viewIndex} onClick={() => selectView(index)}>{tourDirection(item.direction, language)}</button>
            ))}</div>
          </aside>
        </div>
      </div>
      {contactOpen && <TourContactDialog language={language} stop={stop.id} view={view.id} onClose={closeContact} />}
    </main>
  )
}
