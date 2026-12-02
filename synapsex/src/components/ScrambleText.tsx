import { useEffect, useState } from 'react'
import { randomChar } from './ScrambleIn'

const FRAME_MS = 25
const FRAMES_PER_CHAR = 4

interface ScrambleTextProps {
  text: string
  isHovered: boolean
  className?: string
}

export default function ScrambleText({ text, isHovered, className }: ScrambleTextProps) {
  const [display, setDisplay] = useState(text)

  useEffect(() => {
    if (!isHovered) {
      setDisplay(text)
      return
    }

    let frame = 0
    const interval = setInterval(() => {
      const revealed = Math.floor(frame / FRAMES_PER_CHAR)
      let out = ''
      for (let i = 0; i < text.length; i++) {
        const ch = text[i]
        if (ch === ' ') out += ' '
        else if (i < revealed) out += ch
        else out += randomChar()
      }
      setDisplay(out)
      frame++
      if (revealed >= text.length) {
        setDisplay(text)
        clearInterval(interval)
      }
    }, FRAME_MS)

    return () => clearInterval(interval)
  }, [isHovered, text])

  return <span className={className}>{display}</span>
}
