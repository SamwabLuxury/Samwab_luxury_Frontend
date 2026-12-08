/** "Chrome on Mac" from a browser's user agent; never her location or IP address. */
export interface DeviceName {
  label: string
  kind: 'phone' | 'computer'
}

const BROWSERS: readonly [RegExp, string][] = [
  [/Edg\//, 'Edge'],
  [/SamsungBrowser\//, 'Samsung Internet'],
  [/(OPR|Opera)\//, 'Opera'],
  [/Firefox\/|FxiOS\//, 'Firefox'],
  [/Chrome\/|CriOS\//, 'Chrome'],
  [/Safari\//, 'Safari'],
]

const SYSTEMS: readonly [RegExp, string, DeviceName['kind']][] = [
  [/iPhone/, 'iPhone', 'phone'],
  [/iPad/, 'iPad', 'phone'],
  [/Android/, 'Android', 'phone'],
  [/Mac OS X|Macintosh/, 'Mac', 'computer'],
  [/Windows/, 'Windows', 'computer'],
  [/CrOS/, 'Chromebook', 'computer'],
  [/Linux/, 'Linux', 'computer'],
]

export function describeDevice(userAgent: string): DeviceName {
  const browser = BROWSERS.find(([pattern]) => pattern.test(userAgent))?.[1]
  const system = SYSTEMS.find(([pattern]) => pattern.test(userAgent))
  if (!browser && !system) return { label: 'Unknown browser', kind: 'computer' }
  if (!system) return { label: browser as string, kind: 'computer' }
  return {
    label: browser ? `${browser} on ${system[1]}` : system[1],
    kind: system[2],
  }
}
