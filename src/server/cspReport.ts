/**
 * Receives what the Content Security Policy would have blocked (F39), from browsers, and writes a
 * short line for each to the Worker's logs (Cloudflare dashboard → Workers → Logs), so we can see
 * whether the policy is ready to enforce.
 *
 * Browsers send two shapes: the older `{"csp-report": {...}}` (report-uri) and the Reporting API's
 * list `[{type: "csp-violation", body: {...}}]` (report-to). Both are read.
 *
 * Nothing private reaches the logs: addresses keep only their origin and path, and any long part
 * of a path (a camera link's token, an order's id) becomes ":id". Large bodies are refused, and
 * at most 20 reports are read from one request. The answer is always 204.
 */

const MAX_BYTES = 16 * 1024
const MAX_REPORTS = 20

export interface CspViolation {
  page: string
  directive: string
  blocked: string
}

/** An address as it may be logged: origin and path, long path parts as ":id", no query. */
export function redactUrl(value: unknown): string {
  if (typeof value !== 'string' || value === '') return ''
  if (!value.includes('/')) return value.slice(0, 40) // 'inline', 'eval', 'data', 'blob'
  try {
    const url = new URL(value)
    if (url.protocol === 'data:' || url.protocol === 'blob:') return url.protocol.slice(0, -1)
    const path = url.pathname
      .split('/')
      .map((part) => (part.length >= 16 || /\d{4,}/.test(part) ? ':id' : part))
      .join('/')
    return `${url.origin}${path}`.slice(0, 200)
  } catch {
    return ''
  }
}

function violation(body: Record<string, unknown>): CspViolation | null {
  const directive =
    body['effective-directive'] ?? body.effectiveDirective ?? body['violated-directive'] ?? ''
  const page = body['document-uri'] ?? body.documentURL ?? ''
  const blocked = body['blocked-uri'] ?? body.blockedURL ?? ''
  if (typeof directive !== 'string' || !directive) return null
  return {
    page: redactUrl(page),
    directive: directive.split(' ')[0]!.slice(0, 40),
    blocked: redactUrl(blocked),
  }
}

export function readViolations(data: unknown): CspViolation[] {
  const bodies: unknown[] = Array.isArray(data)
    ? data
        .filter(
          (item) =>
            item &&
            typeof item === 'object' &&
            (item as { type?: unknown }).type === 'csp-violation',
        )
        .map((item) => (item as { body?: unknown }).body)
    : [
        data && typeof data === 'object'
          ? (data as Record<string, unknown>)['csp-report']
          : undefined,
      ]
  return bodies
    .filter((body): body is Record<string, unknown> => !!body && typeof body === 'object')
    .slice(0, MAX_REPORTS)
    .map(violation)
    .filter((found): found is CspViolation => found !== null)
}

export async function receiveCspReport(
  request: Request,
  log: (line: string) => void = console.warn,
): Promise<Response> {
  const declared = Number(request.headers.get('content-length') ?? '0')
  if (declared > MAX_BYTES) return new Response(null, { status: 413 })
  let data: unknown
  try {
    const text = await request.text()
    if (text.length > MAX_BYTES) return new Response(null, { status: 413 })
    data = JSON.parse(text)
  } catch {
    return new Response(null, { status: 204 })
  }
  for (const found of readViolations(data)) {
    log(`csp-report ${JSON.stringify(found)}`)
  }
  return new Response(null, { status: 204 })
}
