import { useRef, type ClipboardEvent, type KeyboardEvent } from 'react'

interface CodeInputProps {
  length?: number
  value: string
  onChange: (value: string) => void
  label?: string
  /** Outlines every box in red, e.g. after a wrong code. */
  invalid?: boolean
}

/** One box per digit for one-time codes. Typing advances; Backspace steps back; paste fills all. */
export function CodeInput({
  length = 6,
  value,
  onChange,
  label = 'Verification code',
  invalid = false,
}: CodeInputProps) {
  const refs = useRef<(HTMLInputElement | null)[]>([])
  const digits = Array.from({ length }, (_, index) => value[index] ?? '')

  function setDigit(index: number, digit: string) {
    const next = digits.slice()
    next[index] = digit
    onChange(next.join('').slice(0, length))
  }

  function handleKeyDown(index: number, event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Backspace' && !digits[index] && index > 0) refs.current[index - 1]?.focus()
  }

  function handlePaste(event: ClipboardEvent<HTMLInputElement>) {
    const pasted = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, length)
    if (!pasted) return
    event.preventDefault()
    onChange(pasted)
    refs.current[Math.min(pasted.length, length - 1)]?.focus()
  }

  return (
    <div role="group" aria-label={label} className="flex gap-2">
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(element) => {
            refs.current[index] = element
          }}
          inputMode="numeric"
          autoComplete={index === 0 ? 'one-time-code' : 'off'}
          maxLength={1}
          aria-label={`Digit ${index + 1}`}
          aria-invalid={invalid || undefined}
          value={digit}
          onPaste={handlePaste}
          onKeyDown={(event) => handleKeyDown(index, event)}
          onChange={(event) => {
            const next = event.target.value.replace(/\D/g, '').slice(-1)
            setDigit(index, next)
            if (next && index < length - 1) refs.current[index + 1]?.focus()
          }}
          className="size-11 rounded-[2px] border border-line bg-white text-center font-mono text-lg text-ink focus:border-ink focus:outline-none aria-invalid:border-danger"
        />
      ))}
    </div>
  )
}
