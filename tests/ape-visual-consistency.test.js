import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
const read = p => readFileSync(p, 'utf8')

test('shared header and responsive tour introduction', () => {
  assert.match(read('src/components/Navbar.tsx'), /site-header--scrolled/)
  assert.match(read('src/features/virtual-tour/VirtualTourPage.tsx'), /site-header--scrolled/)
  assert.match(read('src/features/virtual-tour/virtual-tour.css'), /\.vt-intro/)
  assert.match(read('src/index.css'), /\.site-header--scrolled/)
})

test('brand resources resolve and insight action is translated', () => {
  assert.doesNotMatch(read('src/components/Navbar.tsx'), /src="\/anclora-private-estates-texto.png"/)
  assert.doesNotMatch(read('src/components/Footer.tsx'), /src="\/anclora-group.png"/)
  assert.ok(existsSync('public/logos/anclora-private-estates.webp'))
  assert.match(read('src/sections/InsightsSection.tsx'), /t\('insights.readMore'\)/)
  for (const locale of ['es','en','ca','de','fr','it','sv','da','nl','no','pt']) {
    assert.ok(JSON.parse(read('src/i18n/locales/' + locale + '.json')).insights.readMore)
  }
})

test('tour labels and directions cover every active locale', async () => {
  const { ACTIVE_LOCALES } = await import('../src/lib/ancloraLanguageToggle.ts')
  const { tourLocation, tourDirection } = await import('../src/features/virtual-tour/localization.ts')
  const { headerCopy } = await import('../src/features/virtual-tour/header-copy.ts')
  const { tourCopy } = await import('../src/features/virtual-tour/copy.ts')
  for (const locale of ACTIVE_LOCALES) {
    assert.ok(tourLocation(locale))
    assert.ok(headerCopy(locale).exit)
    assert.ok(tourCopy(locale).consult)
    for (const direction of ['0° N', '−45° NO', '+45° NE', '+90° E', '180° S']) {
      assert.match(tourDirection(direction, locale), /° /)
    }
  }
  assert.equal(tourDirection('−45° NO', 'en'), '−45° NW')
  assert.equal(tourLocation('fr'), 'Majorque')
})
