/**
 * What a camera does when the shutter is pressed: a click and, where the phone allows it, a
 * short buzz (F20d: in the first live test she couldn't tell a photo had been taken, and
 * kept pressing). iPhones don't let websites vibrate, so there it is the click and the flash.
 * Both are best effort: a phone that refuses either still takes the photo.
 */
let audio: AudioContext | null = null

export function shutterFeedback(): void {
  try {
    navigator.vibrate?.(35)
  } catch {
    // Not allowed here: the click and the flash still say it.
  }
  try {
    const Context =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Context) return
    audio ??= new Context()
    if (audio.state === 'suspended') void audio.resume()
    // A shutter's click: a burst of noise that dies away in about 60 ms.
    const length = Math.floor(audio.sampleRate * 0.06)
    const buffer = audio.createBuffer(1, length, audio.sampleRate)
    const samples = buffer.getChannelData(0)
    for (let index = 0; index < length; index += 1) {
      samples[index] = (Math.random() * 2 - 1) * (1 - index / length) ** 3
    }
    const source = audio.createBufferSource()
    const volume = audio.createGain()
    volume.gain.value = 0.35
    source.buffer = buffer
    source.connect(volume).connect(audio.destination)
    source.start()
  } catch {
    // No sound on this phone: the flash still shows it.
  }
}

/** The screen's white flash, unless she asked her phone for less motion. */
export function flash(element: HTMLElement | null): void {
  if (!element || typeof element.animate !== 'function') return
  const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
  element.animate(
    still ? [{ opacity: 0.35 }, { opacity: 0 }] : [{ opacity: 0.85 }, { opacity: 0 }],
    {
      duration: still ? 120 : 260,
      easing: 'ease-out',
    },
  )
}
