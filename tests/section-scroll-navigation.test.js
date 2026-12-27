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
