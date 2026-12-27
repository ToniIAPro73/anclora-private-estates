import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { useTurnstile } from '../../hooks/useTurnstile'
import { buildInquiryPayload } from './intake'
import type { InquiryIntent } from './intake'
import { tourCopy } from './copy'

type Props = { language: string; stop: string; view: string; onClose: () => void }

export function TourContactDialog({ language, stop, view, onClose }: Props) {
  const copy = tourCopy(language)
  const dialog = useRef<HTMLDialogElement>(null)
  const requestId = useRef('')
  const [intent, setIntent] = useState<InquiryIntent>('buy')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [zone, setZone] = useState('')
  const [message, setMessage] = useState('')
  const [consent, setConsent] = useState(false)
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle')
  const siteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY ?? ''
  const orgId = import.meta.env.VITE_NEXUS_ORG_ID ?? ''
  const base = (import.meta.env.VITE_ANCLORA_NEXUS_BASE_URL ?? '').replace(/\/+$/, '')
  const leadUrl = import.meta.env.VITE_ANCLORA_NEXUS_PUBLIC_LEAD_URL || (base ? base + '/api/public/intake/commercial-leads' : '')
  const partnerUrl = base ? base + '/api/public/access-requests' : ''
  const configured = Boolean(siteKey && (intent === 'partner' ? partnerUrl : leadUrl && orgId))
  const { captchaToken, captchaContainerRef, resetCaptcha } = useTurnstile(siteKey, 'private_estates_virtual_tour')

  useEffect(() => {
    const element = dialog.current
    element?.showModal()
    return () => { if (element?.open) element.close() }
  }, [])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!configured || !captchaToken || !consent || status === 'sending') return
    setStatus('sending')
    try {
      if (!requestId.current) requestId.current = crypto.randomUUID()
      const payload = buildInquiryPayload({
        intent, name, email, phone, zone, message, consent, language: language.split('-')[0],
        stop, view, token: captchaToken, orgId, idempotencyKey: requestId.current,
        pageUrl: window.location.origin + window.location.pathname,
      })
      const response = await fetch(intent === 'partner' ? partnerUrl : leadUrl, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
        signal: AbortSignal.timeout(20000),
      })
      if (!response.ok) throw new Error('Request rejected')
      setStatus('success')
    } catch {
      setStatus('error')
      resetCaptcha()
    }
  }

  return (
    <dialog ref={dialog} className="vt-dialog" aria-labelledby="vt-dialog-title"
      onCancel={event => { event.preventDefault(); if (status !== 'sending') onClose() }}
      onClick={event => { if (event.target === event.currentTarget && status !== 'sending') onClose() }}>
      <div className="vt-dialog-inner">
        <button type="button" className="vt-close" onClick={onClose} aria-label={copy.close} disabled={status === 'sending'}>×</button>
        <p className="vt-kicker">Anclora Private Estates · {stop}</p>
        <h2 id="vt-dialog-title">{copy.contactTitle}</h2>
        {status === 'success' ? (
          <div role="status"><p>{copy.success}</p><button className="vt-primary" onClick={onClose}>{copy.close}</button></div>
        ) : (
          <form onSubmit={submit}>
            <p>{copy.contactIntro}</p>
            <div className="vt-intents" role="group" aria-label={copy.contactIntro}>
              {(['buy', 'sell', 'invest', 'valuation', 'partner'] as const).map(item => (
                <button key={item} type="button" aria-pressed={intent === item} disabled={status === 'sending'}
                  onClick={() => { setIntent(item); setZone(''); setStatus('idle'); requestId.current = '' }}>
                  {copy[item]}
                </button>
              ))}
            </div>
            {intent === 'partner' && <p className="vt-note">{copy.partnerNote}</p>}
            <label>{copy.name}<input required maxLength={150} autoComplete="name" value={name} onChange={e => setName(e.target.value)} /></label>
            <label>{copy.email}<input required type="email" maxLength={254} autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} /></label>
            <label>{copy.phone}<input type="tel" maxLength={40} autoComplete="tel" value={phone} onChange={e => setPhone(e.target.value)} /></label>
            {(intent === 'buy' || intent === 'sell' || intent === 'valuation') &&
              <label>{copy.zone}<input maxLength={200} value={zone} onChange={e => setZone(e.target.value)} /></label>}
            <label>{copy.message}<textarea required minLength={20} maxLength={3000} rows={3} value={message} onChange={e => setMessage(e.target.value)} /></label>
            <label className="vt-consent"><input required type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} />
              <span>{copy.consent} <a href="/legal/privacidad" target="_blank" rel="noreferrer">{copy.privacy}</a></span>
            </label>
            {siteKey && <div ref={captchaContainerRef} className="vt-captcha" />}
            {!configured && <p className="vt-note" role="status">{copy.unavailable}</p>}
            {status === 'error' && <p role="alert" className="vt-error">{copy.error}</p>}
            <button type="submit" className="vt-primary" disabled={!configured || !captchaToken || status === 'sending'}>
              {status === 'sending' ? copy.sending : copy.send}
            </button>
          </form>
        )}
      </div>
    </dialog>
  )
}
