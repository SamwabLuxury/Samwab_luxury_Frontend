'use client'

import { useMemo } from 'react'
import { useNavigation } from './context'
import type { Location, NavigateOptions } from './types'

export function useLocation(): Location {
  return useNavigation().location
}

export function useParams<
  T extends Record<string, string | undefined> = Record<string, string | undefined>,
>(): Partial<T> {
  return useNavigation().params as Partial<T>
}

export function useNavigate(): (to: string, options?: NavigateOptions) => void {
  return useNavigation().navigate
}

type SearchInit =
  URLSearchParams | Record<string, string | readonly string[]> | string | [string, string][]

function toSearchParams(init: SearchInit): URLSearchParams {
  if (init instanceof URLSearchParams) return new URLSearchParams(init)
  if (typeof init === 'string' || Array.isArray(init)) return new URLSearchParams(init)
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(init)) {
    if (typeof value === 'string') params.append(key, value)
    else for (const item of value) params.append(key, item)
  }
  return params
}

export type SetSearchParams = (
  next: SearchInit | ((current: URLSearchParams) => SearchInit),
  options?: NavigateOptions,
) => void

/** The query string, and a setter that adds a history entry (or replaces it, if asked). */
export function useSearchParams(): [URLSearchParams, SetSearchParams] {
  const { location, navigate } = useNavigation()
  const params = useMemo(() => new URLSearchParams(location.search), [location.search])
  const setParams: SetSearchParams = (next, options) => {
    const value = toSearchParams(
      typeof next === 'function' ? next(new URLSearchParams(params)) : next,
    )
    const query = value.toString()
    navigate(`${location.pathname}${query ? `?${query}` : ''}`, options)
  }
  return [params, setParams]
}
