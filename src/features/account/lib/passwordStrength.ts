export const MIN_PASSWORD_LENGTH = 8

export interface PasswordRule {
  id: 'length' | 'mix' | 'not-email'
  label: string
  met: boolean
}

export type StrengthLevel = 'empty' | 'too-short' | 'weak' | 'fair' | 'strong'

export interface PasswordStrength {
  level: StrengthLevel
  /** How many of the four meter segments to fill. */
  score: 0 | 1 | 2 | 3 | 4
  label: string
  rules: readonly PasswordRule[]
  /** Every rule met: the password can be saved. */
  acceptable: boolean
}

const labels: Record<StrengthLevel, string> = {
  empty: '',
  'too-short': 'Too short',
  weak: 'Weak',
  fair: 'Fair',
  strong: 'Strong',
}

/**
 * The checks shown under a new password. They mirror what the API refuses (too short, too
 * simple, like the email), so a password that passes here isn't turned down after sending.
 */
export function checkPassword(password: string, email = ''): PasswordStrength {
  const localPart = email.split('@')[0]?.toLowerCase() ?? ''
  const rules: PasswordRule[] = [
    {
      id: 'length',
      label: `At least ${MIN_PASSWORD_LENGTH} characters`,
      met: password.length >= MIN_PASSWORD_LENGTH,
    },
    {
      id: 'mix',
      label: 'A letter and a number',
      met: /[a-z]/i.test(password) && /\d/.test(password),
    },
    {
      id: 'not-email',
      label: 'Not the same as your email',
      met:
        password.length > 0 &&
        password.toLowerCase() !== email.toLowerCase() &&
        (localPart.length < 4 || !password.toLowerCase().includes(localPart)),
    },
  ]
  const acceptable = rules.every((rule) => rule.met)

  let level: StrengthLevel
  if (!password) level = 'empty'
  else if (password.length < MIN_PASSWORD_LENGTH) level = 'too-short'
  else if (!acceptable) level = 'weak'
  else if (password.length >= 12 || /[^a-z0-9]/i.test(password)) level = 'strong'
  else level = 'fair'

  const score = ({ empty: 0, 'too-short': 1, weak: 1, fair: 3, strong: 4 } as const)[level]
  return { level, score, label: labels[level], rules, acceptable }
}
