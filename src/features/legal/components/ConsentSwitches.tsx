import { useState } from 'react'
import { useSession } from '@/features/account'
import { isApiError, useQuery } from '@/shared/api'
import { Checkbox, Eyebrow } from '@/shared/ui'
import type { ConsentKind } from '../api/legalApi'
import { legal, useLegalDocuments } from '../model/legal'

const labels: Record<ConsentKind, string> = {
  marketing: 'Email me about drops and new pieces.',
  training_images: 'Use photos of my pieces to train Samwab’s authentication model.',
}

/**
 * Her consent switches. Hidden until a privacy policy is published: consents are recorded under
 * it, and the API refuses them before (409 privacy_policy_not_published).
 */
export function ConsentSwitches() {
  const { user } = useSession()
  const documents = useLegalDocuments()
  const hasPrivacyPolicy = documents.data?.some((document) => document.kind === 'privacy_policy')
  const consents = useQuery(user && hasPrivacyPolicy ? `consents:${user.email}` : null, (signal) =>
    legal.consents(signal),
  )
  const [saving, setSaving] = useState<ConsentKind>()
  const [problem, setProblem] = useState<string>()

  if (!user || !hasPrivacyPolicy) return null

  async function toggle(kind: ConsentKind, granted: boolean) {
    setSaving(kind)
    setProblem(undefined)
    try {
      await legal.setConsent(kind, granted)
      consents.retry()
    } catch (error) {
      setProblem(isApiError(error) ? error.message : 'Something went wrong. Please try again.')
    } finally {
      setSaving(undefined)
    }
  }

  const kinds = Object.keys(labels) as ConsentKind[]
  return (
    <section aria-labelledby="consents-heading" className="mt-10">
      <Eyebrow as="h2" id="consents-heading" tone="ink">
        Your choices
      </Eyebrow>
      <ul className="mt-3 space-y-3">
        {kinds.map((kind) => {
          const granted = consents.data?.find((consent) => consent.kind === kind)?.granted ?? false
          return (
            <li key={kind}>
              <Checkbox
                checked={granted}
                disabled={!consents.data || saving !== undefined}
                onChange={(event) => void toggle(kind, event.target.checked)}
              >
                {labels[kind]}
              </Checkbox>
            </li>
          )
        })}
      </ul>
      {problem && (
        <p role="alert" className="mt-2 text-[11px] text-danger">
          {problem}
        </p>
      )}
    </section>
  )
}
