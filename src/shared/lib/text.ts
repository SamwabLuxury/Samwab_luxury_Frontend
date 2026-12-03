const smallNumbers = [
  'zero',
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
  'ten',
  'eleven',
  'twelve',
]

/** Spells small counts the way the brand writes them ("eight"); larger ones stay numeric. */
export function spellCount(count: number): string {
  return smallNumbers[count] ?? count.toLocaleString('en-US')
}

export function capitalise(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

/** "1 piece", "1,284 pieces". Pass `plural` for irregular words. */
export function pluralize(count: number, singular: string, plural = `${singular}s`): string {
  return `${count.toLocaleString('en-US')} ${count === 1 ? singular : plural}`
}

/** Hides most of an email for display to guests, e.g. "a•••@•••.com". */
export function maskEmail(email: string): string {
  const [user = '', domain = ''] = email.split('@')
  const tld = domain.slice(domain.lastIndexOf('.'))
  return `${user.charAt(0)}•••@•••${tld}`
}

/** Zero-pads a number, e.g. padNumber(3) → "03". */
export function padNumber(value: number, length = 2): string {
  return String(value).padStart(length, '0')
}

/** "Good evening, Amara" when the name is known, plain "Good evening" when it isn't yet. */
export function withName(phrase: string, name: string | null | undefined): string {
  return name?.trim() ? `${phrase}, ${name.trim()}` : phrase
}
