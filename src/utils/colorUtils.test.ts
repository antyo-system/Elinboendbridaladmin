import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { getColorNameSuggestion, normalizeHexColor } from './colorUtils.ts'

describe('color utilities', () => {
  it('normalizes three- and six-digit HEX codes', () => {
    assert.equal(normalizeHexColor('000'), '#000000')
    assert.equal(normalizeHexColor('#a7c7e7'), '#A7C7E7')
    assert.equal(normalizeHexColor('invalid'), null)
  })

  it('uses preset names for exact HEX matches and broad suggestions for custom colors', () => {
    assert.equal(getColorNameSuggestion('#14213D'), 'Midnight Navy')
    assert.equal(getColorNameSuggestion('#000'), 'Black')
    assert.equal(getColorNameSuggestion('#354569'), 'Custom · Dark Blue')
    assert.equal(getColorNameSuggestion('#C421B7'), 'Custom · Magenta')
    assert.equal(getColorNameSuggestion('#12'), null)
  })
})
