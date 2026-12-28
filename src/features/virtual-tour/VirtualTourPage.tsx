import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ChevronLeft, ChevronRight, Crosshair, Minus, Plus, RotateCcw, MessageSquare, DoorOpen, Play } from 'lucide-react'
import { normalizeActiveLocale } from '../../lib/ancloraLanguageToggle'
import { GlobalPreferencesTrigger } from '../../components/GlobalPreferencesTrigger'
import { PrivateEstatesLogo } from '../../components/PrivateEstatesLogo'
import { headerCopy } from './header-copy'
import { ensureLanguageResources } from '../../i18n'
import { TOUR_STOPS, clampPan, nextView } from './tour'
import { tourInteriorStops, tourLocation, tourViewLabel, tourWalkCopy } from './localization'
import { tourCopy } from './copy'
import { TourContactDialog } from './TourContactDialog'
import './virtual-tour.css'

const WALK_SEGMENTS: Record<number, { src: string; poster: string; target: number }> = {
  0: {
    src: '/virtual-tour/recorrido-01/p01-to-p02.mp4',
    poster: '/virtual-tour/recorrido-01/R01_P01_C_000_blender_ia.jpg',
    target: 1,
  },
  1: {
    src: '/virtual-tour/recorrido-01/p02-to-p03.mp4',
    poster: '/virtual-tour/recorrido-01/R01_P02_C_000_blender_ia.jpg',
    target: 2,
  },
  3: {
    src: '/virtual-tour/recorrido-02/p04-to-p05.mp4',
    poster: '/virtual-tour/recorrido-02/R02_P04_C_000_blender_ia.jpg',
    target: 4,
  },
  4: {
    src: '/virtual-tour/recorrido-02/p05-to-p06.mp4',
    poster: '/virtual-tour/recorrido-02/R02_P05_Zaguan_Int_blender_ia.jpg',
    target: 5,
  },
}

export function VirtualTourPage() {
  const { i18n } = useTranslation()
  const language = normalizeActiveLocale(i18n.resolvedLanguage ?? i18n.language) ?? 'es'
  const copy = tourCopy(language)
  const walkCopy = tourWalkCopy(language)
  const stopNames = [copy.start, copy.middle, copy.terrace, ...tourInteriorStops(language)]
  const [stopIndex, setStopIndex] = useState(0)
  const [viewIndex, setViewIndex] = useState(TOUR_STOPS[0].defaultView)
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [walkTarget, setWalkTarget] = useState<number | null>(null)
  const isWalking = walkTarget !== null
  const activeWalk = stopIndex in WALK_SEGMENTS ? WALK_SEGMENTS[stopIndex] : null
  const walkLabel = stopIndex === 0
    ? walkCopy.walkForward
    : stopIndex === 1
      ? walkCopy.walkToTerrace
      : stopIndex === 3
        ? walkCopy.enterVestibule
        : walkCopy.enterOffice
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
  function finishWalk() {
    const nextStop = walkTarget ?? activeWalk?.target ?? 1
    setWalkTarget(null)
    setStopIndex(nextStop)
    setViewIndex(TOUR_STOPS[nextStop].defaultView)
    setImageError(false)
    resetLook()
  }
  function startWalk() {
    if (!activeWalk) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setStopIndex(activeWalk.target)
      setViewIndex(TOUR_STOPS[activeWalk.target].defaultView)
      setImageError(false)
      resetLook()
      return
    }
    resetLook()
    setWalkTarget(activeWalk.target)
  }
  function selectStop(index: number) {
    if (index < 0 || index >= TOUR_STOPS.length) return
    setWalkTarget(null)
    setStopIndex(index); setViewIndex(TOUR_STOPS[index].defaultView)
    setImageError(false); resetLook()
  }
  function selectView(index: number) {
    setWalkTarget(null)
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
    if (event.key === 'Escape' && isWalking) { event.preventDefault(); finishWalk(); return }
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
                {stopNames[index]}
              </button>
            ))}</div>
          </aside>
          <section id="tour-viewer" className="vt-viewer" aria-label={copy.views}>
            <p className="vt-indicator" aria-live="polite"><Crosshair size={16} /> {stopNames[stopIndex]} · {tourViewLabel(view.id, language)}</p>
            <div className="vt-stage-wrap">
              <button
                type="button"
                className="btn-scroll vt-nav-arrow vt-nav-arrow--prev"
                disabled={isWalking || viewIndex === 0}
                aria-label={copy.previous}
                title={copy.previous}
                onClick={() => selectView(viewIndex - 1)}
              >
                <ChevronLeft size={18} strokeWidth={2.5} />
              </button>
              <div ref={stage} className={'vt-stage' + (zoom > 1 && !isWalking ? ' vt-stage-zoomed' : '')} tabIndex={0}
                role="region" aria-label={stopNames[stopIndex] + ' · ' + tourViewLabel(view.id, language)}
                onKeyDown={onKey} onPointerDown={isWalking ? undefined : pointerDown} onPointerMove={isWalking ? undefined : pointerMove} onPointerUp={isWalking ? undefined : pointerUp}
                onPointerCancel={() => { gesture.current = null }}
                onDoubleClick={e => { if (!isWalking && !(e.target as HTMLElement).closest('button')) changeZoom(zoom === 1 ? 1.6 : 1) }}>
                {isWalking && activeWalk ? (
                  <>
                    <video
                      key={activeWalk.src}
                      className="vt-walk-video"
                      src={activeWalk.src}
                      poster={activeWalk.poster}
                      autoPlay
                      muted
                      playsInline
                      preload="auto"
                      onEnded={finishWalk}
                      onError={finishWalk}
                    />
                    <button type="button" className="vt-walk-skip" onClick={finishWalk}>
                      {walkCopy.skip}
                    </button>
                  </>
                ) : (
                  <>
                    <div className="vt-image-layer" style={{ transform: `translate(${pan.x}%, ${pan.y}%) scale(${zoom})` }}>
                      {!imageError && <img key={view.src + imageVersion} src={view.src} alt={stopNames[stopIndex] + ' · ' + tourViewLabel(view.id, language)}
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
                    <div className="vt-stage-index" aria-hidden="true">{stopIndex + 1} <span> / {TOUR_STOPS.length}</span></div>
                    {activeWalk ? (
                      <button type="button" className="vt-walk-trigger" onClick={startWalk}>
                        <Play size={14} fill="currentColor" aria-hidden="true" />
                        <span>{walkLabel}</span>
                      </button>
                    ) : stopIndex === 2 ? (
                      <button type="button" className="vt-walk-trigger" onClick={() => selectStop(3)}>
                        <span>{walkCopy.goToEntrance}</span>
                        <ChevronRight size={15} strokeWidth={2.5} aria-hidden="true" />
                      </button>
                    ) : null}
                    <div className="vt-zoom-controls">
                      <button aria-label={copy.zoomOut} disabled={zoom <= 1} onClick={() => changeZoom(zoom - 0.4)}><Minus size={18} /></button>
                      <span>{Math.round(zoom * 100)}%</span>
                      <button aria-label={copy.zoomIn} disabled={zoom >= 2.4} onClick={() => changeZoom(zoom + 0.4)}><Plus size={18} /></button>
                      <button aria-label={copy.reset} onClick={resetLook}><RotateCcw size={16} /></button>
                    </div>
                  </>
                )}
              </div>
              <button
                type="button"
                className="btn-scroll vt-nav-arrow vt-nav-arrow--next"
                disabled={isWalking || viewIndex === stop.views.length - 1}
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
              <button key={item.id} aria-pressed={index === viewIndex} onClick={() => selectView(index)}>{tourViewLabel(item.id, language)}</button>
            ))}</div>
          </aside>
        </div>
      </div>
      {contactOpen && <TourContactDialog language={language} stop={stop.id} view={view.id} onClose={closeContact} />}
    </main>
  )
}
