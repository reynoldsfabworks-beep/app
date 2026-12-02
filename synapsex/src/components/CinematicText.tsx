import { SITE } from '../site'
import { useRef } from 'react'
import { motion, useMotionTemplate, useScroll, useSpring, useTransform } from 'framer-motion'
import BackgroundVideo from './BackgroundVideo'
import { VIDEOS } from './videos'

export default function CinematicText() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const smooth = useSpring(scrollYProgress, { stiffness: 15, damping: 32, mass: 1.8 })
  const yScaleValue = useTransform(smooth, [0, 1], [60, -120])
  const opacity = useTransform(smooth, [0.3, 0.5], [0, 1])
  const transform = useMotionTemplate`rotateX(24deg) translateY(${yScaleValue}px) translateZ(15px)`

  return (
    <section ref={ref} className="relative w-full h-screen h-[100dvh] overflow-hidden bg-black">
      <BackgroundVideo src={VIDEOS.cinematic} />
      <div
        className="absolute top-0 left-0 w-full z-10 pointer-events-none"
        style={{ height: 180, background: 'linear-gradient(to bottom, #010103, transparent)' }}
      />
      <div className="relative z-20 flex h-full items-center justify-center">
        <div className="max-w-5xl w-full" style={{ perspective: '400px' }}>
          <motion.p
            style={{ transform, opacity }}
            className="font-sans font-normal text-[22px] sm:text-[30px] md:text-[36px] lg:text-[42px] text-white leading-[1.35] tracking-[-0.02em] select-none px-6 sm:px-12 text-center"
          >
            A neural-AI interface built on the architecture of the human nervous system. {SITE.brandName}{' '}
            translates synaptic activity into computational intelligence. Every signal becomes
            measurable, structured, and visible. It continuously reconstructs internal state as a
            dynamic neural map. Biological noise is filtered into actionable cognitive patterns.
          </motion.p>
        </div>
      </div>
    </section>
  )
}
