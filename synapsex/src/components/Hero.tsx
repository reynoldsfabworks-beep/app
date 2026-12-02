import { SITE } from '../site'
import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import ScrambleIn from './ScrambleIn'
import { VIDEOS } from './videos'

const SENSITIVITY = 0.8
const EASE = [0.215, 0.61, 0.355, 1] as const

const headingClass =
  'text-white font-light leading-[0.95] tracking-[-0.03em] text-[clamp(40px,10vw,100px)]'

interface HeroProps {
  entranceComplete: boolean
}

export default function Hero({ entranceComplete }: HeroProps) {
  const videoRef = useRef<HTMLVideoElement>(null)

  // Horizontal mouse-scrub: delta-based, seeks chained through `seeked`.
  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    let lastX: number | null = null
    let target = 0
    let seeking = false

    video.pause()
    video.currentTime = 0

    const seek = () => {
      if (Math.abs(video.currentTime - target) < 0.001) {
        seeking = false
        return
      }
      seeking = true
      video.currentTime = target
    }

    const onSeeked = () => {
      seeking = false
      if (Math.abs(video.currentTime - target) > 0.001) seek()
    }

    const onMove = (e: MouseEvent) => {
      if (lastX === null) {
        lastX = e.clientX
        return
      }
      const dx = e.clientX - lastX
      lastX = e.clientX
      const duration = video.duration
      if (!duration || !isFinite(duration)) return
      target += (dx / window.innerWidth) * duration * SENSITIVITY
      target = Math.min(Math.max(target, 0), duration - 0.001)
      if (!seeking) seek()
    }

    video.addEventListener('seeked', onSeeked)
    window.addEventListener('mousemove', onMove, { passive: true })
    return () => {
      video.removeEventListener('seeked', onSeeked)
      window.removeEventListener('mousemove', onMove)
    }
  }, [])

  return (
    <section className="relative w-full h-screen h-[100dvh] overflow-hidden bg-black">
      <video
        ref={videoRef}
        src={VIDEOS.hero}
        muted
        playsInline
        preload="auto"
        className="absolute inset-0 w-full h-full object-cover"
      />

      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)',
          backgroundSize: '24px 24px',
          opacity: 0.05,
        }}
      />

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: entranceComplete ? 1 : 0 }}
        transition={{ duration: 1 }}
        className="absolute inset-0"
      >
        <div
          aria-hidden="true"
          className="absolute left-1/2 top-1/2 pointer-events-none select-none whitespace-nowrap uppercase"
          style={{
            transform: 'translate(-50%, calc(-50% + 50px))',
            fontFamily: '"Anton SC", sans-serif',
            fontSize: 'clamp(120px, 30vw, 521px)',
            letterSpacing: '-4px',
            lineHeight: 1,
            opacity: 0.1,
            background: 'radial-gradient(circle, rgba(142,127,148,0) 0%, #8E7F94 70%)',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            color: 'transparent',
          }}
        >
          Transcendence
        </div>

        <div className="relative flex flex-col h-full px-4 sm:px-6 md:px-8 pt-20 sm:pt-24 pb-8 sm:pb-12">
          <div className="flex-1" />
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="flex flex-col gap-4">
              <h1 className={headingClass}>
                <ScrambleIn text="Brain" delay={200} triggered={entranceComplete} />
                <br />
                <ScrambleIn text="And Body" delay={500} triggered={entranceComplete} />
              </h1>
              <motion.p
                initial={{ opacity: 0, y: 25 }}
                animate={entranceComplete ? { opacity: 1, y: 0 } : { opacity: 0, y: 25 }}
                transition={{ duration: 0.9, ease: EASE, delay: 0.2 }}
                className="max-w-sm text-[13px] sm:text-[15px] text-white/60 leading-relaxed"
              >
                Built at the intersection of neuroscience and artificial intelligence. {SITE.brandName}{' '}
                continuously maps neural pathways, cognitive load, and physiological states into a
                single adaptive intelligence layer.
              </motion.p>
            </div>
            <h1 className={`${headingClass} text-left md:text-right`}>
              <ScrambleIn text="One" delay={700} triggered={entranceComplete} />
              <br />
              <ScrambleIn text="Network" delay={1000} triggered={entranceComplete} />
            </h1>
          </div>
        </div>
      </motion.div>
    </section>
  )
}
