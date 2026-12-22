/**
 * Build F20: the live Samwab camera (backend E54; the Figma's S3.2, S4.1, S4.2, S4 mobile).
 * The browser camera is a stand-in here: jsdom has no camera, video frames or canvas.
 */
import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderAt } from '@/test/renderApp'
import {
  PLACEHOLDER_NEW_POSE,
  PLACEHOLDER_POSES,
  placeholderCamera,
  placeholderSell,
  placeholderSession,
  resetPlaceholderSell,
} from './api/placeholderSell'
import { CameraUnavailable } from './lib/camera'
import { openSignedIn, photo } from './sellTestkit'

const fake = vi.hoisted(() => ({
  level: 120 as number | null,
  open: null as null | (() => Promise<MediaStream>),
  opened: 0,
  phone: false,
}))

vi.mock('./lib/camera', async (actual) => {
  const real = await actual<typeof import('./lib/camera')>()
  return {
    ...real,
    openCamera: () => {
      fake.opened += 1
      return fake.open
        ? fake.open()
        : Promise.resolve({ getTracks: () => [] } as unknown as MediaStream)
    },
    stopCamera: () => undefined,
    takeFrame: (_video: HTMLVideoElement, name: string) =>
      Promise.resolve(new File(['x'.repeat(2048)], name, { type: 'image/jpeg' })),
    brightness: () => fake.level,
    looksLikePhone: () => fake.phone,
  }
})

beforeEach(() => {
  resetPlaceholderSell(0)
  sessionStorage.clear()
  fake.level = 120
  fake.open = null
  fake.opened = 0
  fake.phone = false
  Object.defineProperty(HTMLMediaElement.prototype, 'play', {
    configurable: true,
    value: () => Promise.resolve(),
  })
})

afterEach(() => vi.useRealTimers())

async function newDraft() {
  return (await placeholderSell.start('bags', 'chanel')).id
}

// ---------- her computer ----------

describe('her computer (S3.2, S4.1, S4.2)', () => {
  it('shows the QR code until her phone opens the camera, then the monitor', async () => {
    const id = await newDraft()
    await openSignedIn(`/sell/bags/${id}/camera`)

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Your phone is the camera.' }),
    ).toBeInTheDocument()
    expect(await screen.findByText('Waiting for your phone · 0 of 11 photos')).toBeInTheDocument()
    expect(screen.getByText(/only on the first phone that opens it/)).toBeInTheDocument()
    expect(screen.getByText(/No smartphone\? The concierge can arrange/)).toBeInTheDocument()

    const session = placeholderSession(id)!
    const phone = await placeholderCamera.pair(session.token)
    await placeholderCamera.shoot(phone.camera_key, 'front', photo())

    expect(
      await screen.findByRole(
        'heading',
        { level: 1, name: 'Shooting on your phone.' },
        { timeout: 4_000 },
      ),
    ).toBeInTheDocument()
    expect(screen.getByText('iPhone connected')).toBeInTheDocument()
    expect(screen.getByText(/^Session 7K4R · \d+ [A-Z]{3} · \d+ min left$/)).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Latest photo: Front' })).toBeInTheDocument()
    expect(screen.getByText(/SAMWAB CAMERA$/)).toBeInTheDocument()
    expect(
      await screen.findByText(/Now shooting 02 · Back on your phone/, {}, { timeout: 4_000 }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Continue to the checklist' })).toBeInTheDocument()
  })

  it('says when her phone went to sleep, and lets her end the session', async () => {
    const id = await newDraft()
    await placeholderCamera.start(id)
    const session = placeholderSession(id)!
    await placeholderCamera.pair(session.token)
    session.lastSeen = Date.now() - 31_000
    await openSignedIn(`/sell/bags/${id}/camera`)

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Your phone went to sleep.' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Phone not connected')).toBeInTheDocument()
    expect(screen.getByText(/tap “Reconnect my phone” and scan the new code/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Reconnect my phone' })).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'End the session' }))

    expect(
      await screen.findByRole('heading', { level: 1, name: 'The session has ended.' }),
    ).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Start a new session' }))
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Your phone is the camera.' }),
    ).toBeInTheDocument()
  })
})

describe('reconnecting (E54b, F20d)', () => {
  it('gives her computer a new code for the same session when the phone went to sleep', async () => {
    const id = await newDraft()
    await placeholderCamera.start(id)
    const session = placeholderSession(id)!
    const oldToken = session.token
    const { camera_key: oldKey } = await placeholderCamera.pair(oldToken)
    session.lastSeen = Date.now() - 31_000
    await openSignedIn(`/sell/bags/${id}/camera`)

    await userEvent.click(await screen.findByRole('button', { name: 'Reconnect my phone' }))

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Your phone is the camera.' }),
    ).toBeInTheDocument()
    expect(await screen.findByAltText(/QR code/)).toBeInTheDocument()
    expect(placeholderSession(id)!.token).not.toBe(oldToken)
    expect(placeholderSession(id)!.code).toBe(session.code) // the same session goes on
    await expect(placeholderCamera.phone(oldKey)).rejects.toMatchObject({ status: 403 })
  })

  it('takes her phone straight back into the camera when a session is open', async () => {
    fake.phone = true
    const id = await newDraft()
    await placeholderCamera.start(id)
    const session = placeholderSession(id)!
    await placeholderCamera.pair(session.token)
    session.lastSeen = Date.now() - 31_000
    const router = await openSignedIn(`/sell/bags/${id}/camera`)
    await waitFor(() => expect(router.state.location.pathname).toMatch(/^\/sell\/camera\//), {
      timeout: 5_000,
    })
    expect(await screen.findByLabelText('Camera view')).toBeInTheDocument()
    expect(screen.queryByText('Your phone went to sleep.')).not.toBeInTheDocument()
    await waitFor(() => expect(placeholderSession(id)!.key).not.toBeNull()) // the camera again
  })
})

// ---------- her phone ----------

async function openPhone(id: string, slot?: string) {
  const started = await placeholderCamera.start(id)
  const router = renderAt(`/sell/camera/${started.pair_token}${slot ? `?slot=${slot}` : ''}`)
  return { router, token: started.pair_token }
}

describe('the session code (F22)', () => {
  it('uses only the characters our server’s codes use', async () => {
    const id = await newDraft()
    await placeholderCamera.start(id)
    // The ML team, 18 Dec: the design's example "7K4Q" has a Q, which our codes never do.
    expect(placeholderSession(id)!.code).toMatch(/^[ACDEFHJKMNPRTUVWXY3479]{4}$/)
  })
})

describe('choosing the photo, and the code photo (F20e)', () => {
  it('asks before the first photo is sent, and sends nothing on "No"', async () => {
    const id = await newDraft()
    await openPhone(id)
    await userEvent.click(await screen.findByRole('button', { name: 'Take the front photo' }))
    await userEvent.click(await screen.findByRole('button', { name: 'No, take it again' }))

    expect(placeholderSession(id)!.photosTaken).toBe(0)
    expect(await screen.findByRole('button', { name: 'Take the front photo' })).toBeEnabled()
  })

  it('opens on the photo she chose to retake, once the code photo is in', async () => {
    const id = await newDraft()
    await openPhone(id, 'side')
    // A new session: the code photo first, whatever she chose.
    await userEvent.click(await screen.findByRole('button', { name: 'Take the front photo' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Yes, send it' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Next photo' }))

    expect(await screen.findByText('3 of 11 · Side')).toBeInTheDocument()
  })

  it('lets her choose any photo from the label at the top', async () => {
    const id = await newDraft()
    await openPhone(id)
    expect(screen.queryByRole('button', { name: /^Choose a photo/ })).not.toBeInTheDocument()
    await userEvent.click(await screen.findByRole('button', { name: 'Take the front photo' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Yes, send it' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Next photo' }))

    await userEvent.click(
      await screen.findByRole('button', { name: 'Choose a photo. Now: 2 of 11 · Back' }),
    )
    const sheet = screen.getByRole('dialog', { name: 'Choose a photo' })
    expect(within(sheet).getByRole('button', { name: /01 · Front/ })).toHaveTextContent(
      /Done|Checking/,
    )
    expect(within(sheet).getByRole('button', { name: /02 · Back/ })).toHaveTextContent('Now')
    expect(within(sheet).getByRole('button', { name: /11 · What came with it/ })).toHaveTextContent(
      'Optional',
    )
    await userEvent.click(within(sheet).getByRole('button', { name: /08 · Hardware/ }))

    expect(await screen.findByText('8 of 11 · Hardware')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Take the hardware photo' })).toBeEnabled()
  })
})

describe('her phone (S4 mobile)', () => {
  it('starts with the code photo, then stamps each photo and moves on', async () => {
    const id = await newDraft()
    await openPhone(id)

    expect(await screen.findByLabelText('Your session code')).toHaveTextContent('7K4R')
    expect(screen.getByText('1 of 11 · Front + code')).toBeInTheDocument()
    expect(screen.getByText(/Write it and today’s date on paper/)).toBeInTheDocument()
    expect(screen.getByText(/Live/)).toBeInTheDocument()
    expect(screen.getByText(/^\d+:\d\d left$/)).toBeInTheDocument()
    expect(document.querySelector('input[type="file"]')).toBeNull() // no gallery

    await userEvent.click(screen.getByRole('button', { name: 'Take the front photo' }))
    // F20e: the first photo waits for her yes that the code is in it.
    expect(
      await screen.findByRole('region', { name: 'Check your code is in the photo' }),
    ).toHaveTextContent('Can you see 7K4R on your paper in this photo?')
    await userEvent.click(await screen.findByRole('button', { name: 'Yes, send it' }))

    const taken = await screen.findByRole('region', { name: 'Photo taken' })
    expect(taken).toHaveTextContent(/Front: sent\./)
    expect(taken).toHaveTextContent(/7K4R · \d+ [A-Z]{3} \d\d:\d\d · SAMWAB CAMERA/)
    await userEvent.click(screen.getByRole('button', { name: 'Next photo' }))
    expect(await screen.findByText('2 of 11 · Back')).toBeInTheDocument()
    expect(screen.queryByLabelText('Your session code')).not.toBeInTheDocument()
  })

  it('never counts the random check above its 20 seconds, whatever the clock’s tick', async () => {
    const id = await newDraft()
    await openPhone(id)
    await userEvent.click(await screen.findByRole('button', { name: 'Take the front photo' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Yes, send it' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Next photo' }))
    // The check arrives 0.9 s after the page's clock last ticked (as on a slow phone).
    const real = Date.now.bind(Date)
    const ahead = vi.spyOn(Date, 'now').mockImplementation(() => real() + 900)
    await userEvent.click(await screen.findByRole('button', { name: 'Take the back photo' }))

    const check = await screen.findByRole('region', { name: 'Random check' })
    expect(check).toHaveTextContent(/0:(20|19)/)
    expect(check).not.toHaveTextContent(/0:2[1-9]/)
    ahead.mockRestore()
  })

  it('asks for a random check with its countdown, before the next photo', async () => {
    const id = await newDraft()
    await openPhone(id)
    await userEvent.click(await screen.findByRole('button', { name: 'Take the front photo' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Yes, send it' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Next photo' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Take the back photo' }))

    const check = await screen.findByRole('region', { name: 'Random check' })
    expect(check).toHaveTextContent('Random check · 1 of 2')
    expect(check).toHaveTextContent(PLACEHOLDER_POSES[0]!)
    expect(check).toHaveTextContent(/0:(20|19)/)
    expect(check).not.toHaveTextContent(/0:2[1-9]/)
    expect(check).toHaveTextContent(/photos can’t be prepared in advance/)

    await userEvent.click(screen.getByRole('button', { name: 'Take the random check' }))

    await waitFor(() =>
      expect(screen.queryByRole('region', { name: 'Random check' })).not.toBeInTheDocument(),
    )
    expect(screen.getByText('3 of 11 · Side')).toBeInTheDocument()
    expect(placeholderSession(id)!.checks[0]!.done).toBe(true)
    // F20d: she is told it went through.
    expect(screen.getByText('Random check 1 sent. Carry on with your photos.')).toBeInTheDocument()
  })

  it('says when the time is up, then gives a new pose with a fresh countdown (E54a)', async () => {
    const id = await newDraft()
    await openPhone(id)
    await userEvent.click(await screen.findByRole('button', { name: 'Take the front photo' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Yes, send it' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Next photo' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Take the back photo' }))
    const check = await screen.findByRole('region', { name: 'Random check' })
    expect(check).toHaveTextContent(PLACEHOLDER_POSES[0]!)

    const start = Date.now()
    const clock = vi.spyOn(Date, 'now').mockReturnValue(start + 21_000)
    await waitFor(() => expect(check).toHaveTextContent('Time’s up.'), { timeout: 2_000 })
    expect(check).toHaveTextContent('0:00')
    expect(check).not.toHaveTextContent(PLACEHOLDER_POSES[0]!)
    expect(screen.getByRole('button', { name: 'Take the random check' })).toBeDisabled()

    // Past our server's 30 seconds, the phone's next call brings a new pose.
    clock.mockReturnValue(start + 31_000)
    const fresh = await screen.findByText(PLACEHOLDER_NEW_POSE, {}, { timeout: 5_000 })
    const card = fresh.closest('section')!
    expect(card).toHaveTextContent(/0:(20|19)/)
    expect(card).not.toHaveTextContent('Time’s up.')
    expect(screen.getByRole('button', { name: 'Take the random check' })).toBeEnabled()
    clock.mockRestore()
  })

  it('opens the camera once, however often the phone hears from us (F20b)', async () => {
    const id = await newDraft()
    await openPhone(id)
    await screen.findByRole('button', { name: 'Take the front photo' })
    const atStart = fake.opened // React's development check mounts twice; the site once

    // Two check-ins (every 3 seconds) and two photos later: no camera opened again.
    await new Promise((resolve) => setTimeout(resolve, 6_500))
    await userEvent.click(screen.getByRole('button', { name: 'Take the front photo' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Yes, send it' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Next photo' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Take the back photo' }))
    await screen.findByRole('region', { name: 'Random check' })
    expect(fake.opened).toBe(atStart)
  }, 15_000)

  it('says when it is too dark', async () => {
    fake.level = 20
    await openPhone(await newDraft())
    await screen.findByLabelText('Your session code')

    expect(
      await screen.findByText('Too dark. Move nearer a window.', {}, { timeout: 2_000 }),
    ).toBeInTheDocument()
  })

  it('gives help for the close-ups', async () => {
    const id = await newDraft()
    await openPhone(id)
    await userEvent.click(await screen.findByRole('button', { name: 'Take the front photo' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Yes, send it' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Take it again' }))
    await userEvent.click(screen.getByRole('button', { name: 'Help' }))

    const help = screen.getByRole('dialog', { name: 'Help' })
    expect(help).toHaveTextContent('Front')
    expect(help).toHaveTextContent('Daylight')
    await userEvent.click(screen.getByRole('button', { name: 'Back to the camera' }))
    expect(screen.queryByRole('dialog', { name: 'Help' })).not.toBeInTheDocument()
  })

  it('closes the sample after each photo, so the camera is clear (F20b)', async () => {
    const id = await newDraft()
    await openPhone(id)
    await userEvent.click(await screen.findByRole('button', { name: 'Sample' }))
    expect(screen.getByRole('button', { name: 'Hide sample' })).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Take the front photo' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Yes, send it' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Next photo' }))

    expect(await screen.findByRole('button', { name: 'Sample' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Hide sample' })).not.toBeInTheDocument()
  })

  it('keeps working after a reload, with the key kept for the tab', async () => {
    const id = await newDraft()
    const { token } = await openPhone(id)
    await screen.findByLabelText('Your session code')
    document.body.innerHTML = ''

    renderAt(`/sell/camera/${token}`) // the token works once; the kept key opens it again

    expect(await screen.findByLabelText('Your session code')).toBeInTheDocument()
  })

  it.each([
    ['blocked', 'Allow the camera.'],
    ['none', 'We can’t find a camera.'],
    ['insecure', 'This page can’t use the camera.'],
  ] as const)('says what to do when the camera is %s', async (problem, title) => {
    fake.open = () => Promise.reject(new CameraUnavailable(problem))
    await openPhone(await newDraft())

    expect(await screen.findByRole('heading', { level: 1, name: title })).toBeInTheDocument()
  })

  it('refuses a link another phone already uses', async () => {
    const id = await newDraft()
    const started = await placeholderCamera.start(id)
    await placeholderCamera.pair(started.pair_token)

    renderAt(`/sell/camera/${started.pair_token}`)

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Another phone is the camera.' }),
    ).toBeInTheDocument()
  })

  it('says when the session has ended', async () => {
    const id = await newDraft()
    await openPhone(id)
    await screen.findByLabelText('Your session code')

    await act(async () => {
      await placeholderCamera.end(id)
    })

    expect(
      await screen.findByRole(
        'heading',
        { level: 1, name: 'This camera session has ended.' },
        { timeout: 5_000 },
      ),
    ).toBeInTheDocument()
  })

  it('refuses a link that isn’t valid', async () => {
    renderAt('/sell/camera/not-a-real-token')

    expect(
      await screen.findByRole('heading', { level: 1, name: 'This camera link isn’t valid.' }),
    ).toBeInTheDocument()
  })
})
