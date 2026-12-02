import { useEffect, useState } from 'react'

export const SCRAMBLE_CHARS =
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+~|}{[]:;?><'

export const randomChar = () => SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)]

const SCRAMBLE_AHEAD = 3
const REVEAL_PER_FRAME = 0.5
const FRAME_MS = 25

interface ScrambleInProps {
  text: string
  delay: number
  triggered: boolean
}

export default function ScrambleIn({ text, delay, triggered }: ScrambleInProps) {
  const [display, setDisplay] = useState<string | null>(null)

  useEffect(() => {
    if (!triggered) {
      setDisplay(null)
      return
    }

    let interval: ReturnType<typeof setInterval> | undefined
    const timeout = setTimeout(() => {
      let cursor = 0
      interval = setInterval(() => {
        cursor += REVEAL_PER_FRAME
        const revealed = Math.floor(cursor)
        let out = ''
        for (let i = 0; i < text.length; i++) {
          const ch = text[i]
          if (ch === ' ') out += ' '
          else if (i < revealed) out += ch
          else if (i < revealed + SCRAMBLE_AHEAD) out += randomChar()
          else out += ''
        }
        setDisplay(out)
        if (revealed >= text.length) {
          setDisplay(text)
          clearInterval(interval)
        }
      }, FRAME_MS)
    }, delay)

    return () => {
      clearTimeout(timeout)
      if (interval) clearInterval(interval)
    }
  }, [text, delay, triggered])

  if (display === null || display === '') return <span>&nbsp;</span>
  return <span>{display}</span>
}
