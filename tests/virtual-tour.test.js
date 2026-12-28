import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { TOUR_STOPS, clampPan, nextView } from '../src/features/virtual-tour/tour.ts';
import { buildInquiryPayload } from '../src/features/virtual-tour/intake.ts';

test('the virtual tour contains all 6 stops and 17 approved images', () => {
  assert.deepEqual(TOUR_STOPS.map(stop => stop.id), ['P01', 'P02', 'P03', 'P04', 'P05', 'P06']);
  assert.equal(TOUR_STOPS.flatMap(stop => stop.views).length, 17);
  for (const stop of TOUR_STOPS) {
    for (const view of stop.views) assert.ok(existsSync('public' + view.src), view.src);
  }
});

test('view navigation and pan stay within bounds', () => {
  assert.equal(nextView(0, -1, 3), 0);
  assert.equal(nextView(2, 1, 3), 2);
  assert.equal(nextView(1, 1, 3), 2);
  assert.deepEqual(clampPan({ x: 90, y: -90 }, 2), { x: 50, y: -50 });
  assert.deepEqual(clampPan({ x: 90, y: -90 }, 1), { x: 0, y: 0 });
});

test('commercial intents map to the existing Nexus contract', () => {
  const base = { name: 'Test User', email: 'test@example.com', consent: true, message: 'A private consultation', language: 'es',
    stop: 'P03', view: 'Cam_P03_Terraza', token: 'test-token', orgId: 'test-org',
    idempotencyKey: 'test-key', pageUrl: 'https://example.com/visita-virtual' };
  const expected = { buy: ['buyer_lead', 'buyers'], sell: ['seller_lead', 'leads'],
    invest: ['buyer_lead', 'buyers'], valuation: ['seller_valuation_request', 'valuations'] };
  for (const [intent, [type, domain]] of Object.entries(expected)) {
    const payload = buildInquiryPayload({ ...base, intent });
    assert.equal(payload.request_type, type);
    assert.equal(payload.routing_target_domain, domain);
    assert.equal(payload.gdpr_consent, true);
    assert.equal(payload.captcha_token, 'test-token');
    assert.equal(payload.source_system, 'cta_web');
  }
  assert.equal(buildInquiryPayload({ ...base, intent: 'partner' }).product, 'synergi');
});

test('all supported languages provide complete tour copy', async () => {
  const { tourCopy } = await import('../src/features/virtual-tour/copy.ts');
  const { ACTIVE_LOCALES } = await import('../src/lib/ancloraLanguageToggle.ts');
  const expected = Object.keys(tourCopy('es')).sort();
  for (const locale of ACTIVE_LOCALES) {
    const copy = tourCopy(locale);
    assert.deepEqual(Object.keys(copy).sort(), expected);
    for (const value of Object.values(copy)) assert.ok(typeof value === 'string' && value.trim(), locale);
  }
  assert.equal(tourCopy('unknown').title, tourCopy('es').title);
});
