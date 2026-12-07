import { useMemo } from 'react'
import { useQuery } from '@/shared/api'
import type { MediaAsset } from '@/shared/ui'
import { dropKeys, getDrop, listDrops, toDrop, type DropDto } from '../api/dropsApi'
import {
  currentDrop,
  nextDrop,
  nextDropPreview,
  recapPieces,
  teaserPieces,
} from '../data/drops.mock'
import type { Drop, DropPhase, TeaserPiece } from '../types'

/** Every drop the site talks about right now, by where it is in its life. */
export interface DropSchedule {
  /** On sale to everyone. */
  open: Drop | null
  /** Open to list members, a day before everyone else. */
  members: Drop | null
  /** Announced; not open to anyone yet. */
  upcoming: Drop | null
  /** The latest drop to close, with every lot (sold or not). */
  closed: Drop | null
  /** Blurred previews of the coming drop (placeholder art until the API sends some). */
  teaser: { pieces: readonly TeaserPiece[]; previews: readonly MediaAsset[] }
}

export interface DropsResult {
  status: 'loading' | 'ready' | 'error'
  schedule: DropSchedule
  retry: () => void
}

const noTeaser: DropSchedule['teaser'] = { pieces: [], previews: [] }

const mockSchedule: DropSchedule = {
  open: currentDrop,
  members: { ...nextDrop, phase: 'early-access' },
  upcoming: nextDrop,
  closed: { ...currentDrop, phase: 'recap', pieces: recapPieces },
  teaser: { pieces: teaserPieces, previews: nextDropPreview },
}

const mockResult: DropsResult = { status: 'ready', schedule: mockSchedule, retry: () => undefined }

function useMockDrops(): DropsResult {
  return mockResult
}

/**
 * GET /drops/ names the running and coming drops; /drops/?phase=closed the past ones (latest
 * first); /drops/{number}/ adds a drop's lots, which the home page and shop show.
 */
function useApiDrops(): DropsResult {
  const running = useQuery(dropKeys.running, (signal) => listDrops({}, signal))
  const past = useQuery(dropKeys.closed, (signal) => listDrops({ closed: true }, signal))

  const find = (phase: DropDto['phase']) =>
    running.data?.results.find((drop) => drop.phase === phase)
  const openSummary = find('open')
  const membersSummary = find('members')
  const upcomingSummary = find('upcoming')
  const closedSummary = past.data?.results[0]

  // Lots come with each drop's own page; an upcoming drop has none to show yet.
  const detail = (summary: DropDto | undefined) => ({
    key: summary ? dropKeys.detail(summary.number) : null,
    number: summary?.number ?? 0,
  })
  const openDetail = detail(openSummary)
  const membersDetail = detail(membersSummary)
  const closedDetail = detail(closedSummary)
  const open = useQuery(openDetail.key, (signal) => getDrop(openDetail.number, signal))
  const members = useQuery(membersDetail.key, (signal) => getDrop(membersDetail.number, signal))
  const closed = useQuery(closedDetail.key, (signal) => getDrop(closedDetail.number, signal))

  return useMemo<DropsResult>(() => {
    const pick = (page: typeof open, summary: DropDto | undefined) =>
      page.data ? toDrop(page.data) : summary ? toDrop(summary) : null
    // Only the drops that exist are fetched in detail, so only those are waited for.
    const waiting = (
      [
        [open, openSummary],
        [members, membersSummary],
        [closed, closedSummary],
      ] as const
    ).some(([page, summary]) => summary !== undefined && page.status === 'loading')
    const status =
      running.status === 'error'
        ? 'error'
        : running.status === 'loading' || (running.data && waiting)
          ? 'loading'
          : 'ready'
    const schedule: DropSchedule = {
      open: pick(open, openSummary),
      members: pick(members, membersSummary),
      upcoming: upcomingSummary ? toDrop(upcomingSummary) : null,
      closed: pick(closed, closedSummary),
      teaser: noTeaser,
    }
    return {
      status,
      schedule: withPlaceholderWhenEmpty(status, schedule),
      retry: () => {
        running.retry()
        past.retry()
      },
    }
  }, [
    running,
    past,
    open,
    members,
    closed,
    openSummary,
    membersSummary,
    upcomingSummary,
    closedSummary,
  ])
}

const isEmpty = (schedule: DropSchedule) =>
  !schedule.open && !schedule.members && !schedule.upcoming && !schedule.closed

/**
 * In development, while the API has no drops at all, the placeholder drops stand in so the home
 * page keeps its designed shape (Drop 03 hero, lots, "All eight pieces"). The first real drop
 * replaces them. A production build never shows placeholder pieces for sale.
 */
function withPlaceholderWhenEmpty(
  status: DropsResult['status'],
  schedule: DropSchedule,
): DropSchedule {
  return process.env.NODE_ENV === 'development' && status === 'ready' && isEmpty(schedule)
    ? mockSchedule
    : schedule
}

/** The drop schedule, from the placeholder drops or the Samwab API. */
export const useDrops = process.env.NEXT_PUBLIC_DATA_SOURCE === 'api' ? useApiDrops : useMockDrops

/** The API-backed hook, for tests. */
export const useApiDropsForTest = useApiDrops

/** The phase the home page shows when nothing asks for another: the liveliest one there is. */
export function defaultPhase(schedule: DropSchedule): DropPhase | null {
  if (schedule.open) return 'live'
  if (schedule.members) return 'early-access'
  if (schedule.upcoming) return 'teaser'
  if (schedule.closed) return 'recap'
  return null
}
