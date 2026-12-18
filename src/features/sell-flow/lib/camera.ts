/**
 * The browser camera for the live Samwab camera (S4 mobile). Kept apart from React so tests
 * can stand in for it: jsdom has no camera, no video frames and no canvas.
 *
 * Photos are frames from the live video at the camera's full size, never files from her
 * gallery: there is no file picker anywhere in the camera.
 */

export type CameraProblem = 'blocked' | 'none' | 'unsupported' | 'insecure'

export class CameraUnavailable extends Error {
  readonly problem: CameraProblem

  constructor(problem: CameraProblem) {
    super(problem)
    this.problem = problem
  }
}

/** The back camera, as large as it goes (the backend wants about 1,500 px on the long edge). */
export async function openCamera(): Promise<MediaStream> {
  if (typeof window !== 'undefined' && !window.isSecureContext) {
    throw new CameraUnavailable('insecure')
  }
  if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
    throw new CameraUnavailable('unsupported')
  }
  try {
    return await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: {
        facingMode: { ideal: 'environment' },
        width: { ideal: 3840 },
        height: { ideal: 2160 },
      },
    })
  } catch (error) {
    const name = error instanceof DOMException ? error.name : ''
    if (name === 'NotAllowedError' || name === 'SecurityError') {
      throw new CameraUnavailable('blocked')
    }
    if (name === 'NotFoundError' || name === 'OverconstrainedError') {
      throw new CameraUnavailable('none')
    }
    throw new CameraUnavailable('unsupported')
  }
}

export function stopCamera(stream: MediaStream | null) {
  for (const track of stream?.getTracks() ?? []) track.stop()
}

/** The frame on screen now, as a JPEG file at the video's full size. */
export async function takeFrame(video: HTMLVideoElement, name: string): Promise<File> {
  const canvas = document.createElement('canvas')
  canvas.width = video.videoWidth
  canvas.height = video.videoHeight
  const context = canvas.getContext('2d')
  if (!context || canvas.width === 0) throw new CameraUnavailable('none')
  context.drawImage(video, 0, 0, canvas.width, canvas.height)
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/jpeg', 0.92))
  if (!blob) throw new CameraUnavailable('unsupported')
  return new File([blob], name, { type: 'image/jpeg' })
}

/** How bright the picture is, 0 (black) to 255, from a small copy of the frame; null if unknown. */
export function brightness(video: HTMLVideoElement): number | null {
  if (!video.videoWidth) return null
  const canvas = document.createElement('canvas')
  canvas.width = 32
  canvas.height = 24
  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (!context) return null
  context.drawImage(video, 0, 0, canvas.width, canvas.height)
  const { data } = context.getImageData(0, 0, canvas.width, canvas.height)
  let sum = 0
  for (let index = 0; index < data.length; index += 4) {
    sum += 0.2126 * data[index]! + 0.7152 * data[index + 1]! + 0.0722 * data[index + 2]!
  }
  return sum / (data.length / 4)
}

/** Below this, her phone says "Too dark. Move nearer a window." (the Figma's live hint). */
export const TOO_DARK = 55
/** Above this, "Too bright. Step out of direct sun." */
export const TOO_BRIGHT = 235

/** Whether this looks like a phone (the camera opens here) rather than a computer (QR code). */
export function looksLikePhone(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false
  return window.matchMedia('(pointer: coarse) and (max-width: 900px)').matches
}
