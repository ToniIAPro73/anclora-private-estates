import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const dialog = readFileSync('src/features/virtual-tour/TourContactDialog.tsx', 'utf8')
const styles = readFileSync('src/features/virtual-tour/virtual-tour.css', 'utf8')

test('tour contact uses APE form and surface styles', () => {
  assert.match(dialog, /input-anclora/)
  assert.match(dialog, /btn-anclora-premium/)
  assert.match(styles, /border-radius: var\(--radius-modal\)/)
  assert.match(styles, /grid-template-columns: repeat\(2, minmax\(0, 1fr\)\)/)
})

test('compact dialog validates details and retains reachable actions', () => {
  assert.match(dialog, /reportValidity\(\)/)
  assert.match(dialog, /matchMedia/)
  assert.match(dialog, /copy\.previous/)
  assert.match(dialog, /copy\.next/)
  assert.match(styles, /overflow-y: auto/)
  assert.match(styles, /overflow-x: hidden/)
  assert.match(dialog, /captchaToken/)
})
