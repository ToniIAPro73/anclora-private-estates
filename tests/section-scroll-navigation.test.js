import test from 'node:test'
import assert from 'node:assert/strict'
import { currentSectionIndex } from '../src/lib/sectionNavigation.ts'

test('section selection follows adjacent section positions', () => {
  const positions = [0, 900, 2200, 3000]
  assert.equal(currentSectionIndex(positions, 0), 0)
  assert.equal(currentSectionIndex(positions, 910), 1)
  assert.equal(currentSectionIndex(positions, 2300), 2)
  assert.equal(currentSectionIndex(positions, 4000), 3)
  assert.equal(currentSectionIndex([], 0), 0)
})

test('long sections remain active until the next section starts', () => {
  assert.equal(currentSectionIndex([0, 900, 2200], 1900), 1)
  assert.equal(currentSectionIndex([0, 900, 2200], 2190), 2)
})

import { framedSectionPosition } from '../src/lib/sectionNavigation.ts'

test('pinned targets use the settled portion of the trigger', () => {
  assert.equal(framedSectionPosition({ top: 100, header: 70, gap: 24, max: 5000, pin: { start: 1000, end: 2400 } }), 1588)
})

test('flowing targets clear the header and remain within the document', () => {
  assert.equal(framedSectionPosition({ top: 1200, header: 70, gap: 24, max: 5000 }), 1106)
  assert.equal(framedSectionPosition({ top: 40, header: 70, gap: 24, max: 5000 }), 0)
  assert.equal(framedSectionPosition({ top: 5100, header: 70, gap: 24, max: 4500 }), 4500)
})

test('all navigation entry points use the shared section navigator', async () => {
  const { readFile } = await import('node:fs/promises')
  const navbar = await readFile(new URL('../src/components/Navbar.tsx', import.meta.url), 'utf8')
  const hero = await readFile(new URL('../src/sections/HeroSection.tsx', import.meta.url), 'utf8')
  assert.match(navbar, /navigateToSection\(href\.replace/)
  assert.doesNotMatch(navbar, /targetTop|jumpTo\(/)
  assert.doesNotMatch(hero, /scrollIntoView/)
})

test('navigation frames do not move after initial restoration or global snapping', async () => {
  const { readFile } = await import('node:fs/promises')
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8')
  assert.doesNotMatch(app, /setupGlobalSnap/)
  assert.match(app, /if \(wasLangSwitching\) \{\s*restoreSection/)
})
