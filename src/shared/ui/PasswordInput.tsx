import { useState, type ComponentPropsWithRef } from 'react'
import { cn } from '@/shared/lib/cn'
import { EyeIcon, EyeOffIcon } from './icons'
import { textInputStyles } from './textInput.styles'

type PasswordInputProps = Omit<ComponentPropsWithRef<'input'>, 'type'>

/** Password box with an eye to show or hide it, so long passphrases can be checked. */
export function PasswordInput({ className, ...props }: PasswordInputProps) {
  const [visible, setVisible] = useState(false)
  const Icon = visible ? EyeOffIcon : EyeIcon
  return (
    <div className="relative">
      <input
        type={visible ? 'text' : 'password'}
        className={cn(textInputStyles, 'pr-11', className)}
        {...props}
      />
      <button
        type="button"
        onClick={() => setVisible((shown) => !shown)}
        aria-label={visible ? 'Hide password' : 'Show password'}
        aria-pressed={visible}
        className="absolute inset-y-0 right-0 flex items-center px-3 text-muted hover:text-ink"
      >
        <Icon className="size-4" />
      </button>
    </div>
  )
}
