import type { ComponentPropsWithRef } from 'react'
import { cn } from '@/shared/lib/cn'
import { textInputStyles } from './textInput.styles'

export function TextInput({ className, type = 'text', ...props }: ComponentPropsWithRef<'input'>) {
  return <input type={type} className={cn(textInputStyles, className)} {...props} />
}
