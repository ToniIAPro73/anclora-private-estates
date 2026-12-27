import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = path => readFileSync(path, 'utf8')

test('home and tour share the APE logo and premium actions', () => {
  const navbar = read('src/components/Navbar.tsx')
  const tour = read('src/features/virtual-tour/VirtualTourPage.tsx')
  const hero = read('src/sections/HeroSection.tsx')
  assert.match(navbar, /PrivateEstatesLogo/)
  assert.match(tour, /PrivateEstatesLogo/)
  assert.match(tour, /GlobalPreferencesTrigger/)
  assert.match(tour, /DoorOpen/)
  assert.match(hero, /btn-anclora-premium vt-home-link/)
  assert.match(tour, /btn-anclora-premium vt-consult/)
})
