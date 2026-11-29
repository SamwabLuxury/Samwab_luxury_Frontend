import type { ComponentPropsWithoutRef, ElementType } from 'react'
import { cn } from '@/shared/lib/cn'

export type CardTone = 'white' | 'paper' | 'sand'

const tones: Record<CardTone, string> = {
  white: 'bg-white border-line',
  paper: 'bg-paper border-line-gold',
  sand: 'bg-sand/60 border-line',
}

type CardProps = ComponentPropsWithoutRef<'div'> & {
  tone?: CardTone
  as?: ElementType
}

/** Bordered surface for grouped content: summaries, documents, records. */
export function Card({ tone = 'white', as: Component = 'div', className, ...props }: CardProps) {
  return <Component className={cn('rounded-[3px] border', tones[tone], className)} {...props} />
}
