import { cn } from '@/shared/lib/cn'
import { CheckIcon } from '@/shared/ui'
import type { PasswordStrength } from '../lib/passwordStrength'

const segmentTone: Record<PasswordStrength['level'], string> = {
  empty: 'bg-sand',
  'too-short': 'bg-danger',
  weak: 'bg-danger',
  fair: 'bg-gold',
  strong: 'bg-gold',
}

/** Four-segment strength bar, its word, and the rules ticked off as they're met. */
export function PasswordMeter({ strength }: { strength: PasswordStrength }) {
  return (
    <div aria-live="polite" className="mt-2">
      <div aria-hidden className="grid grid-cols-4 gap-1">
        {[1, 2, 3, 4].map((segment) => (
          <span
            key={segment}
            className={cn(
              'h-0.5 rounded-full',
              segment <= strength.score ? segmentTone[strength.level] : 'bg-sand',
            )}
          />
        ))}
      </div>
      {strength.label && (
        <p
          className={cn(
            'mt-2 font-mono text-[9px] tracking-[0.16em] uppercase',
            strength.level === 'too-short' || strength.level === 'weak'
              ? 'text-danger'
              : 'text-gold',
          )}
        >
          {strength.label}
        </p>
      )}
      <ul className="mt-1.5 space-y-0.5">
        {strength.rules.map((rule) => (
          <li
            key={rule.id}
            className={cn(
              'flex items-center gap-1.5 text-[10px]',
              rule.met ? 'text-ink' : 'text-muted',
            )}
          >
            {rule.met ? (
              <CheckIcon className="size-2.5 text-gold" />
            ) : (
              <span aria-hidden className="ml-px size-2 rounded-full border border-muted" />
            )}
            <span>
              {rule.label}
              <span className="sr-only">{rule.met ? ' (done)' : ' (not yet)'}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
