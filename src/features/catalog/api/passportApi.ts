/**
 * A piece's public passport (GET /api/v1/passports/{public_code}/), mapped onto the passport and
 * custody records the passport card, custody card and Verify page draw. Shapes are copied from
 * the API's OpenAPI schema.
 */
// Direct imports (not '@/shared/api'): the server reads passports too (src/server/prefetch.ts).
import { apiRequest } from '@/shared/api/client'
import { isApiError } from '@/shared/api/errors'
import { formatShortDate } from '@/shared/lib/date'
import type { MediaAsset } from '@/shared/ui'
import type { CustodyEvent, PassportStamp, PieceRecord } from '../record/types'
import type { Grade, Product } from '../types'
import { checkedByOf, piecePhotos, toMediaAsset } from './mapListing'
import type { ConditionGrade, CustodyStatus, MediaDto, PieceDto } from './types'

export interface OwnershipEntryDto {
  sequence: number
  /** Why the passport changed hands, e.g. "Bought on samwabluxury.com". */
  reason: string
  at: string
  entry_hash: string
}

export interface ConditionReportDto {
  grade: ConditionGrade
  summary?: string
  flaws: { type: string; severity: string; where: string; note: string; photo: MediaDto | null }[]
  at: string
}

export interface PassportDto {
  passport_number: number
  /** As printed on the card, e.g. "0042 17". */
  printed_number: string
  /** The code in the QR link. */
  public_code: string
  issued_at: string
  piece: PieceDto
  /** "Samwab" for house stock, else a first name and initial, or "Private owner". */
  owner_display: string
  /** Empty until the ownership record is built. */
  ownership_history: OwnershipEntryDto[]
  /** Newest first. */
  condition_reports: ConditionReportDto[]
  restorations: { description: string; performed_by?: string; performed_on?: string | null }[]
  /** Empty until certificates are built. */
  certificates: { number: string; issued_at: string; url: string }[]
}

/**
 * The passport for a code, or null when there is none to show (unknown, hidden, or the piece
 * was later found not authentic; the API answers 404 for all three). Codes ignore case.
 */
export async function getPassport(code: string, signal?: AbortSignal): Promise<PassportDto | null> {
  try {
    return await apiRequest<PassportDto>(`/api/v1/passports/${encodeURIComponent(code.trim())}/`, {
      ...(signal ? { signal } : {}),
    })
  } catch (error) {
    if (isApiError(error, 'not_found')) return null
    throw error
  }
}

const grades: Record<ConditionGrade, Grade> = {
  new: 'New',
  excellent: 'Excellent',
  very_good: 'Very good',
  good: 'Good',
  fair: 'Fair',
}

const custodyWords: Record<CustodyStatus, string> = {
  in_vault: 'In our vault',
  at_intake: 'At intake',
  in_transit: 'In transit',
  with_owner: 'With its owner',
  with_buyer: 'With its buyer',
}

const dayMonth = (iso: string) => {
  const date = new Date(iso)
  return `${String(date.getDate()).padStart(2, '0')}.${String(date.getMonth() + 1).padStart(2, '0')}`
}

/** The passport's photographs (shop photos first, then condition ones), with their captions. */
export function passportPhotos(passport: PassportDto): { asset: MediaAsset; caption: string }[] {
  const shop = piecePhotos(passport.piece)
  const others = passport.piece.media.filter((media) => !shop.includes(media))
  return [...shop, ...others].map((media, index) => ({
    asset: toMediaAsset(media, 'medium'),
    caption: media.label || media.caption || `Photo ${index + 1}`,
  }))
}

/** The passport and its custody, as the cards draw them. */
export function toPieceRecord(passport: PassportDto): PieceRecord {
  const { piece } = passport
  const [report] = passport.condition_reports
  const [restoration] = passport.restorations
  const grade = report
    ? grades[report.grade]
    : piece.condition_grade
      ? grades[piece.condition_grade]
      : null
  const verified = piece.verification_status === 'verified'

  const stamps: PassportStamp[] = ['Received']
  if (grade) stamps.push('Graded')
  if (verified) stamps.push('Verified')
  if (piece.custody_status === 'in_vault') stamps.push('Vault')

  const events: CustodyEvent[] = passport.ownership_history.map((entry) => ({
    id: String(entry.sequence),
    from: '',
    to: '',
    stage: entry.reason,
    date: dayMonth(entry.at),
    timestamp: new Date(entry.at).toLocaleString('en-GB'),
    day: formatShortDate(new Date(entry.at)),
    title: entry.reason,
    note: `Record ${entry.entry_hash.slice(0, 8)}`,
    body: '',
    tags: [],
    proof: 'signature',
    category: 'move',
  }))

  return {
    passport: {
      description:
        [piece.product_model?.name, piece.size_label, piece.production_year]
          .filter(Boolean)
          .join(' · ') || piece.category.name,
      checkedBy: [checkedByOf(piece), piece.check_reference].filter(Boolean).join(' · '),
      condition: report
        ? [grades[report.grade], report.flaws.length ? `${report.flaws.length} marks` : 'no marks']
            .filter(Boolean)
            .join(' · ')
        : (grade ?? 'Being graded'),
      restoration: restoration
        ? [restoration.description, restoration.performed_by].filter(Boolean).join(' · ')
        : 'None',
      custody: piece.custody_place ?? custodyWords[piece.custody_status],
      verified,
      stamps,
    },
    custody: {
      summary: events.length
        ? `${events.length} recorded ${events.length === 1 ? 'hand-over' : 'hand-overs'}`
        : 'No hand-overs recorded yet',
      seals: 0,
      gaps: 0,
      events,
      upcoming: [],
      next: '',
    },
  }
}

/**
 * The piece behind a passport, as a product for headings and cards. A passport has no price;
 * the shop's listing has that, when the piece is for sale.
 */
export function passportToProduct(passport: PassportDto): Product {
  const { piece } = passport
  const [cover] = piecePhotos(piece).length ? piecePhotos(piece) : piece.media
  return {
    id: passport.public_code,
    passportNumber: passport.printed_number,
    passportCode: passport.public_code,
    name: piece.title,
    designer: piece.brand.name,
    grade: piece.condition_grade ? grades[piece.condition_grade] : 'Excellent',
    checkedBy: checkedByOf(piece),
    keeper: 'samwab',
    custody: piece.custody_place ?? '',
    year: piece.production_year ?? null,
    price: 0,
    currency: 'USD',
    fairPrice: { low: 0, high: 0 },
    provenance: passport.owner_display,
    category: piece.category.slug,
    inclusions: '',
    status: 'available',
    addedAt: passport.issued_at,
    image: cover ? toMediaAsset(cover, 'medium') : { src: '', alt: '', tone: 'stone' },
  }
}
