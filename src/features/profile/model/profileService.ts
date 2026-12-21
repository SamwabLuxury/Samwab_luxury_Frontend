/**
 * Where profile and security data come from: the Samwab API, or placeholder data that lets every
 * state in the design be tried (the code 000000 is always wrong, any password of 8+ characters is
 * right, and taken@example.com belongs to someone else).
 */
import { listBrands } from '@/features/catalog'
import { ApiError } from '@/shared/api'
import * as api from '../api/profileApi'
import type {
  ActivityEntry,
  CodeSent,
  House,
  ProfileData,
  NewSignIn,
  ProfilePatch,
  SignedInDevice,
  TwoStepSetup,
  TwoStepStatus,
} from './types'

export { ReauthenticationRequired } from '../api/profileApi'

export interface ProfileService {
  getProfile: (signal?: AbortSignal) => Promise<ProfileData>
  saveProfile: (patch: ProfilePatch) => Promise<ProfileData>
  startEmailChange: (email: string) => Promise<CodeSent>
  confirmEmailChange: (code: string) => Promise<ProfileData>
  listHouses: (signal?: AbortSignal) => Promise<House[]>
  listActivity: (signal?: AbortSignal) => Promise<ActivityEntry[]>
  listDevices: (signal?: AbortSignal) => Promise<SignedInDevice[]>
  signOutDevices: (ids: readonly number[]) => Promise<void>
  /** E61: the new-device sign-in she hasn't answered yet, or null. */
  getNewSignIn: (signal?: AbortSignal) => Promise<NewSignIn | null>
  confirmNewSignIn: () => Promise<void>
  getTwoStep: (signal?: AbortSignal) => Promise<TwoStepStatus>
  startTwoStep: () => Promise<TwoStepSetup>
  /** Throws ReauthenticationRequired when her password is needed first. */
  confirmTwoStep: (code: string) => Promise<void>
  turnOffTwoStep: () => Promise<void>
  recoveryCodes: () => Promise<string[]>
  newRecoveryCodes: () => Promise<string[]>
  confirmPassword: (password: string) => Promise<void>
  changePassword: (current: string, next: string) => Promise<void>
}

// --- The Samwab API -----------------------------------------------------------------------------

const iso = (seconds: number) => new Date(seconds * 1000).toISOString()

function toProfile(dto: api.ProfileDto): ProfileData {
  return {
    firstName: dto.first_name,
    lastName: dto.last_name,
    email: dto.email,
    emailVerified: dto.email_verified,
    whatsapp: dto.whatsapp_number,
    receiptName: dto.receipt_name,
    billingAddressId: dto.billing_address,
    followedHouses: dto.followed_houses,
    twoStepOn: dto.mfa_enabled,
    joinedAt: dto.date_joined ?? null,
  }
}

function toPatchDto(patch: ProfilePatch): api.ProfilePatchDto {
  return {
    ...(patch.firstName !== undefined ? { first_name: patch.firstName } : {}),
    ...(patch.lastName !== undefined ? { last_name: patch.lastName } : {}),
    ...(patch.whatsapp !== undefined ? { whatsapp_number: patch.whatsapp } : {}),
    ...(patch.receiptName !== undefined ? { receipt_name: patch.receiptName } : {}),
    ...(patch.billingAddressId !== undefined ? { billing_address: patch.billingAddressId } : {}),
    ...(patch.followedHouses !== undefined ? { followed_houses: [...patch.followedHouses] } : {}),
  }
}

export function createApiProfileService(): ProfileService {
  return {
    getProfile: async (signal) => toProfile(await api.getProfile(signal)),
    saveProfile: async (patch) => toProfile(await api.patchProfile(toPatchDto(patch))),
    startEmailChange: async (email) => {
      const sent = await api.startEmailChange(email)
      return { sentTo: sent.sent_to, resendAfterSeconds: sent.resend_after_seconds }
    },
    confirmEmailChange: async (code) => toProfile(await api.confirmEmailChange(code)),
    listHouses: async (signal) =>
      (await listBrands(signal)).items.map((brand) => ({ slug: brand.slug, name: brand.name })),
    listActivity: async (signal) =>
      (await api.listActivity(signal)).map((entry) => ({
        kind: entry.kind,
        at: entry.at,
        userAgent: entry.device,
      })),
    listDevices: async (signal) =>
      (await api.listSessions(signal)).map((session) => ({
        id: session.id,
        userAgent: session.user_agent,
        since: iso(session.created_at),
        current: session.is_current,
      })),
    signOutDevices: (ids) => api.endSessions(ids),
    getNewSignIn: async (signal) => {
      const found = await api.getNewSignIn(signal)
      return found.device && found.at ? { device: found.device, at: found.at } : null
    },
    confirmNewSignIn: () => api.confirmNewSignIn(),
    getTwoStep: async (signal) => {
      const authenticators = await api.listAuthenticators(signal)
      const totp = authenticators.find((item) => item.type === 'totp')
      const codes = authenticators.find((item) => item.type === 'recovery_codes')
      return {
        on: totp !== undefined,
        addedAt: totp ? iso(totp.created_at) : null,
        recoveryCodes:
          codes?.type === 'recovery_codes'
            ? { total: codes.total_code_count, unused: codes.unused_code_count }
            : null,
      }
    },
    startTwoStep: () => api.getTotpSetup(),
    confirmTwoStep: async (code) => {
      await api.activateTotp(code)
    },
    turnOffTwoStep: async () => {
      await api.deactivateTotp()
    },
    recoveryCodes: () => api.getRecoveryCodes(),
    newRecoveryCodes: () => api.regenerateRecoveryCodes(),
    confirmPassword: (password) => api.reauthenticate(password),
    changePassword: (current, next) => api.changePassword(current, next),
  }
}

// --- Placeholder data ---------------------------------------------------------------------------

const MOCK_AGENTS = {
  mac: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36',
  iphone:
    'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1',
}

const mockHouses: House[] = [
  { slug: 'bottega-veneta', name: 'Bottega Veneta' },
  { slug: 'cartier', name: 'Cartier' },
  { slug: 'chanel', name: 'Chanel' },
  { slug: 'dior', name: 'Dior' },
  { slug: 'hermes', name: 'Hermès' },
  { slug: 'louis-vuitton', name: 'Louis Vuitton' },
  { slug: 'patek-philippe', name: 'Patek Philippe' },
  { slug: 'prada', name: 'Prada' },
  { slug: 'rolex', name: 'Rolex' },
]

const invalid = (field: string, message: string, code = 'invalid') =>
  new ApiError({ status: 400, code, detail: message, errors: [{ field, code, message }] })

const WHATSAPP = /^\+[1-9]\d{6,14}$/
const MOCK_RECOVERY = ['25606087', '70326272', '31285038', '54660456', '83701684']

export function createMockProfileService(): ProfileService {
  const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString()
  let profile: ProfileData = {
    firstName: 'Amara',
    lastName: 'Bello',
    email: 'amara.bello@example.com',
    emailVerified: true,
    whatsapp: '+19175550142',
    receiptName: '',
    billingAddressId: null,
    followedHouses: ['chanel', 'hermes', 'rolex'],
    twoStepOn: false,
    joinedAt: '2026-11-14T15:30:00Z',
  }
  let devices: SignedInDevice[] = [
    { id: 1, userAgent: MOCK_AGENTS.mac, since: daysAgo(0), current: true },
    { id: 2, userAgent: MOCK_AGENTS.iphone, since: daysAgo(2), current: false },
  ]
  const activity: ActivityEntry[] = [
    { kind: 'signed_in', at: daysAgo(0), userAgent: MOCK_AGENTS.mac },
    { kind: 'password_changed', at: daysAgo(5), userAgent: MOCK_AGENTS.mac },
    { kind: 'signed_in', at: daysAgo(9), userAgent: MOCK_AGENTS.iphone },
  ]
  let twoStep: TwoStepStatus = { on: false, addedAt: null, recoveryCodes: null }
  let newSignIn: NewSignIn | null = { device: 'Safari on iPhone', at: daysAgo(2) }
  let pendingEmail: string | null = null
  // The first change to two-step asks for her password again, as the API does after a while.
  let confirmed = false
  const record = (kind: ActivityEntry['kind']) =>
    activity.unshift({ kind, at: new Date().toISOString(), userAgent: MOCK_AGENTS.mac })
  const guard = () => {
    if (!confirmed) throw new api.ReauthenticationRequired()
  }
  const checkCode = (code: string) => {
    if (code === '000000')
      throw invalid('code', 'That code isn’t right. Please try again.', 'incorrect_code')
  }

  return {
    getProfile: async () => profile,
    saveProfile: async (patch) => {
      const whatsapp = patch.whatsapp
      if (whatsapp && !WHATSAPP.test(whatsapp)) {
        throw invalid('whatsapp_number', 'Use the international form, starting with +.')
      }
      profile = { ...profile, ...patch }
      return profile
    },
    startEmailChange: async (email) => {
      const wanted = email.trim().toLowerCase()
      if (wanted === profile.email)
        throw invalid('email', 'That is already your email.', 'same_email')
      if (wanted === 'taken@example.com') {
        throw invalid('email', 'Another account uses that email.', 'email_taken')
      }
      pendingEmail = wanted
      return { sentTo: wanted, resendAfterSeconds: 60 }
    },
    confirmEmailChange: async (code) => {
      checkCode(code)
      if (!pendingEmail) throw invalid('code', 'Ask for a new code first.')
      profile = { ...profile, email: pendingEmail, emailVerified: true }
      pendingEmail = null
      record('email_changed')
      return profile
    },
    listHouses: async () => mockHouses,
    listActivity: async () => [...activity],
    listDevices: async () => [...devices],
    // Placeholder: the iPhone signed in two days ago was new, until she answers.
    getNewSignIn: async () => (newSignIn ? { ...newSignIn } : null),
    confirmNewSignIn: async () => {
      newSignIn = null
    },
    signOutDevices: async (ids) => {
      devices = devices.filter((device) => device.current || !ids.includes(device.id))
    },
    getTwoStep: async () => twoStep,
    startTwoStep: async () => ({
      secret: 'JBSWY3DPEHPK3PXP',
      url: 'otpauth://totp/Samwab:amara.bello%40example.com?secret=JBSWY3DPEHPK3PXP&issuer=Samwab',
    }),
    confirmTwoStep: async (code) => {
      guard()
      checkCode(code)
      twoStep = {
        on: true,
        addedAt: new Date().toISOString(),
        recoveryCodes: { total: 10, unused: 10 },
      }
      profile = { ...profile, twoStepOn: true }
      record('two_step_on')
    },
    turnOffTwoStep: async () => {
      guard()
      twoStep = { on: false, addedAt: null, recoveryCodes: null }
      profile = { ...profile, twoStepOn: false }
      record('two_step_off')
    },
    recoveryCodes: async () => [
      ...MOCK_RECOVERY,
      ...MOCK_RECOVERY.map((code) => code.split('').reverse().join('')),
    ],
    newRecoveryCodes: async () => {
      guard()
      record('recovery_codes_made')
      return MOCK_RECOVERY.map((code) => `9${code.slice(1)}`).concat(MOCK_RECOVERY)
    },
    confirmPassword: async (password) => {
      if (password.length < 8) {
        throw invalid(
          'password',
          'That password isn’t right. Please try again.',
          'incorrect_password',
        )
      }
      confirmed = true
    },
    changePassword: async (current, next) => {
      if (current.length < 8) {
        throw invalid(
          'current_password',
          'That password isn’t right. Please try again.',
          'incorrect_password',
        )
      }
      if (next.length < 10) throw invalid('new_password', 'Use at least 10 characters.')
      record('password_changed')
    },
  }
}

let mock: ProfileService | null = null

/** The service the screens use. Tests call resetProfileService() for fresh placeholder data. */
export function profileService(): ProfileService {
  if (process.env.NEXT_PUBLIC_DATA_SOURCE === 'api') return apiService
  mock ??= createMockProfileService()
  return mock
}

const apiService = createApiProfileService()

export function resetProfileService(): void {
  mock = null
}
