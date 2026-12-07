import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import { Link } from '@/shared/router'
import { ArrowRightIcon } from './icons'
import { textLinkStyles, type TextLinkSize } from './textLink.styles'

interface CommonProps {
  size?: TextLinkSize
  /** Adds a trailing arrow, for links that lead somewhere. */
  arrow?: boolean
  className?: string
  children: ReactNode
}

type TextLinkProps = CommonProps &
  ({ to: string; href?: never } | { href: string; to?: never }) &
  Omit<ComponentPropsWithoutRef<'a'>, 'href' | 'className' | 'children'>

/** In-app links use `to` (client-side routing); anchors and external links use `href`. */
export function TextLink({ size, arrow, className, children, to, href, ...props }: TextLinkProps) {
  const content = (
    <>
      {children}
      {arrow && <ArrowRightIcon className="size-3" />}
    </>
  )
  const classes = textLinkStyles(size, className)

  return to !== undefined ? (
    <Link to={to} className={classes} {...props}>
      {content}
    </Link>
  ) : (
    <a href={href} className={classes} {...props}>
      {content}
    </a>
  )
}

type TextButtonProps = CommonProps &
  Omit<ComponentPropsWithoutRef<'button'>, 'className' | 'children'>

export function TextButton({
  size,
  arrow,
  className,
  children,
  type = 'button',
  ...props
}: TextButtonProps) {
  return (
    <button type={type} className={textLinkStyles(size, className)} {...props}>
      {children}
      {arrow && <ArrowRightIcon className="size-3" />}
    </button>
  )
}
