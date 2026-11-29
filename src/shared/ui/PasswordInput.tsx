import { useState, type ComponentPropsWithRef } from 'react'
import { cn } from '@/shared/lib/cn'
import { textInputStyles } from './textInput.styles'

type PasswordInputProps = Omit<ComponentPropsWithRef<'input'>, 'type'>

/** Password box with a Show/Hide switch, so long passphrases can be checked before sending. */
export function PasswordInput({ className, ...props }: PasswordInputProps) {
  const [visible, setVisible] = useState(false)
  return (
    <div className="relative">
      <input
        type={visible ? 'text' : 'password'}
        className={cn(textInputStyles, 'pr-14', className)}
        {...props}
      />
      <button
        type="button"
        onClick={() => setVisible((shown) => !shown)}
        aria-label={visible ? 'Hide password' : 'Show password'}
        className="absolute inset-y-0 right-0 px-3 text-[10px] text-muted hover:text-ink"
      >
        {visible ? 'Hide' : 'Show'}
      </button>
    </div>
  )
}
