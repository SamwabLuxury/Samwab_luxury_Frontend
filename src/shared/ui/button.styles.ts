import { cn } from '@/shared/lib/cn'

export type ButtonVariant = 'primary' | 'light' | 'outline' | 'outline-light' | 'link'
export type ButtonSize = 'sm' | 'md' | 'lg'

const base =
  'inline-flex items-center justify-center gap-2 rounded-[2px] font-sans font-medium whitespace-nowrap ' +
  'transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ' +
  'disabled:pointer-events-none disabled:opacity-50'

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-espresso text-cream hover:bg-ink',
  light: 'bg-white text-ink hover:bg-cream',
  outline: 'border border-ink/80 text-ink hover:bg-ink hover:text-cream',
  'outline-light': 'border border-white/70 text-white hover:bg-white hover:text-ink',
  link: 'h-auto px-0 text-ink underline underline-offset-4 decoration-ink/30 hover:decoration-ink',
}

const sizes: Record<ButtonSize, string> = {
  sm: 'h-8 px-4 text-[11px]',
  md: 'h-10 px-5 text-xs',
  /** The full-width buttons of the phone screens (Figma · mobile): 48 px tall, 15 px text. */
  lg: 'h-12 px-6 text-[15px] font-normal',
}

export interface ButtonStyleOptions {
  variant?: ButtonVariant | undefined
  size?: ButtonSize | undefined
  className?: string | undefined
}

/** Button classes, reusable on any element (e.g. router links styled as buttons). */
export function buttonStyles({
  variant = 'primary',
  size = 'md',
  className,
}: ButtonStyleOptions = {}): string {
  return cn(base, variants[variant], variant !== 'link' && sizes[size], className)
}
