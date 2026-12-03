import type { VerificationStep } from '../types'

/** What happens to a partner-held piece between purchase and delivery. */
export const verificationSteps: readonly VerificationStep[] = [
  {
    id: 'travel',
    title: 'It travels to Vault 1, sealed',
    body: 'Our partner sends it to us with a tamper-evident seal.',
  },
  {
    id: 'open',
    title: 'Opened on camera',
    body: 'The seal number is checked and the opening filmed.',
  },
  {
    id: 'check',
    title: 'Checked by LegitApp',
    body: 'Independent verification, with a certificate for the passport.',
  },
  {
    id: 'grade',
    title: 'Graded and photographed',
    body: 'Every mark mapped, so you see it before it ships.',
  },
  {
    id: 'refund',
    title: 'If it fails, a full refund',
    body: 'You pay nothing for a piece that is not genuine.',
  },
]
