import { describe, expect, it } from 'vitest'
import { checkPassword } from './passwordStrength'

const email = 'amara.bello@example.com'

describe('checkPassword', () => {
  it('calls anything under eight characters too short', () => {
    expect(checkPassword('gold1', email)).toMatchObject({ level: 'too-short', acceptable: false })
  })

  it('needs a letter and a number', () => {
    const result = checkPassword('quietgoldlantern', email)
    expect(result.level).toBe('weak')
    expect(result.rules.find((rule) => rule.id === 'mix')?.met).toBe(false)
  })

  it('refuses passwords built from the email', () => {
    expect(checkPassword('amara.bello2026', email).acceptable).toBe(false)
  })

  it('rates long or varied passwords strong', () => {
    expect(checkPassword('gold2lantern', email)).toMatchObject({ level: 'strong', score: 4 })
    expect(checkPassword('gold2lan', email)).toMatchObject({ level: 'fair', acceptable: true })
  })
})
