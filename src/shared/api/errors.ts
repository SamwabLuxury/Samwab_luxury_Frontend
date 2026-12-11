/** One field's problem, as the API reports it under `errors`. */
export interface FieldError {
  field: string
  code: string
  message: string
}

/** The API's error body (application/problem+json). */
export interface ProblemDetails {
  status: number
  code: string
  detail: string
  request_id?: string | undefined
  errors?: FieldError[]
}

export const FALLBACK_DETAIL = 'Something went wrong on our side. Please try again in a moment.'
const NETWORK_DETAIL = 'We couldn’t reach Samwab. Check your connection and try again.'

/**
 * Every failed API call throws this. Screens decide what to do from `code` (see the API
 * reference, section 12); `detail` and field messages are written for shoppers and can be shown.
 */
export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly requestId: string | undefined
  /** Messages by field name, for showing under form inputs. */
  readonly fieldErrors: Readonly<Record<string, string>>

  constructor(problem: ProblemDetails) {
    super(problem.detail)
    this.name = 'ApiError'
    this.status = problem.status
    this.code = problem.code
    this.requestId = problem.request_id
    this.fieldErrors = Object.fromEntries(
      (problem.errors ?? []).map((error) => [error.field, error.message]),
    )
  }

  /** Builds the error from a failed response, whatever its body. */
  static async fromResponse(response: Response): Promise<ApiError> {
    const body: unknown = await response.json().catch(() => null)
    if (isProblem(body)) return new ApiError(body)
    if (isAllauthError(body)) return fromAllauth(body)
    return new ApiError({
      status: response.status,
      code: response.status === 404 ? 'not_found' : 'server_error',
      detail: FALLBACK_DETAIL,
      request_id: response.headers.get('X-Request-ID') ?? undefined,
    })
  }

  static network(): ApiError {
    return new ApiError({ status: 0, code: 'network_error', detail: NETWORK_DETAIL })
  }
}

function isProblem(body: unknown): body is ProblemDetails {
  return (
    typeof body === 'object' &&
    body !== null &&
    typeof (body as ProblemDetails).code === 'string' &&
    typeof (body as ProblemDetails).detail === 'string'
  )
}

/** Sign-up and login (django-allauth) report errors their own way: a list with `param`. */
interface AllauthError {
  status: number
  errors: { message: string; code: string; param?: string }[]
}

function isAllauthError(body: unknown): body is AllauthError {
  return (
    typeof body === 'object' &&
    body !== null &&
    Array.isArray((body as AllauthError).errors) &&
    (body as AllauthError).errors.length > 0
  )
}

/** The first error decides the code; every error with a field becomes a field message. */
function fromAllauth(body: AllauthError): ApiError {
  const [first] = body.errors
  return new ApiError({
    status: body.status,
    code: first?.code ?? 'invalid',
    detail: first?.message ?? FALLBACK_DETAIL,
    errors: body.errors
      .filter((error) => error.param)
      .map((error) => ({ field: error.param ?? '', code: error.code, message: error.message })),
  })
}

export function isApiError(error: unknown, code?: string): error is ApiError {
  return error instanceof ApiError && (code === undefined || error.code === code)
}
