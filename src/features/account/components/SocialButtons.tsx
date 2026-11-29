import { AppleLogo, Button, GoogleLogo } from '@/shared/ui'

/** "or" rule, then Continue with Apple / Google. */
export function SocialButtons({
  onChoose,
  className,
}: {
  onChoose: (provider: 'apple' | 'google') => void
  className?: string
}) {
  return (
    <div className={className}>
      <div className="my-4 flex items-center gap-3 text-[10px] text-muted">
        <span className="h-px flex-1 bg-line" />
        or
        <span className="h-px flex-1 bg-line" />
      </div>
      <div className="space-y-2">
        <Button variant="outline" className="h-10 w-full gap-2.5" onClick={() => onChoose('apple')}>
          <AppleLogo />
          Continue with Apple
        </Button>
        <Button
          variant="outline"
          className="h-10 w-full gap-2.5"
          onClick={() => onChoose('google')}
        >
          <GoogleLogo />
          Continue with Google
        </Button>
      </div>
    </div>
  )
}
