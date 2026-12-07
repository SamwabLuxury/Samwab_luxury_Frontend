export {
  Link,
  Navigate,
  NavigationProvider,
  NavLink,
  type LinkProps,
  type NavLinkProps,
} from './components'
export { useLocation, useNavigate, useParams, useSearchParams, type SetSearchParams } from './hooks'
export { isActivePath } from './links'
export type { Location, NavigateOptions, NavigationValue } from './types'

/** Shows the 404 page from inside a page ("this piece, order or article does not exist"). */
export { notFound } from 'next/navigation'
