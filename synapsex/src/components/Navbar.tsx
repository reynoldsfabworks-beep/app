import { SITE } from '../site'
import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import SynapseXLogo from './SynapseXLogo'
import SquashHamburger from './SquashHamburger'
import ScrambleText from './ScrambleText'

const pillSpring = { type: 'spring' as const, stiffness: 350, damping: 28 }

const LINKS = [
  { label: 'About', target: () => window.innerHeight },
  { label: 'Metrics', target: () => window.innerHeight * 2 },
]

function scrollToY(y: number) {
  window.scrollTo({ top: y, behavior: 'smooth' })
}

function NavLink({
  label,
  onClick,
  mobile,
}: {
  label: string
  onClick: () => void
  mobile?: boolean
}) {
  const [hovered, setHovered] = useState(false)
  return (
    <button
      type="button"
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`${mobile ? 'text-[13px] px-2' : 'text-[16px] px-3'} font-normal text-white/85 hover:text-white whitespace-nowrap transition-colors`}
    >
      <ScrambleText text={label} isHovered={hovered} />
    </button>
  )
}

function DownloadButton({ mobile }: { mobile?: boolean }) {
  const [hovered, setHovered] = useState(false)
  return (
    <motion.a
      href="#"
      onClick={(e) => e.preventDefault()}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      whileHover={{ scale: 1.03, backgroundColor: '#e2e2e6' }}
      whileTap={{ scale: 0.97 }}
      style={{ backgroundColor: '#ffffff' }}
      className={`${
        mobile ? 'h-9 px-3.5 text-[13px] gap-1.5' : 'h-12 px-6 text-[16px] gap-2'
      } shrink-0 rounded-full text-black flex items-center font-normal`}
    >
      <i className="bi bi-apple" style={{ fontSize: mobile ? 13 : 16, lineHeight: 1 }} />
      <ScrambleText text="Download" isHovered={hovered} />
    </motion.a>
  )
}

interface NavbarProps {
  visible: boolean
}

export default function Navbar({ visible }: NavbarProps) {
  const [open, setOpen] = useState(false)

  const go = (y: number) => {
    setOpen(false)
    scrollToY(y)
  }

  return (
    <motion.nav
      initial={{ opacity: 0 }}
      animate={{ opacity: visible ? 1 : 0 }}
      transition={{ duration: 0.8 }}
      className="fixed top-0 left-0 z-50 w-full h-20 bg-transparent"
    >
      {/* Desktop */}
      <div className="hidden sm:flex h-full items-center justify-between px-6 md:px-8">
        <div className="flex items-center gap-2">
          <motion.a
            href="#"
            onClick={(e) => {
              e.preventDefault()
              go(0)
            }}
            whileHover={{ scale: 1.02, backgroundColor: 'rgba(255,255,255,0.22)' }}
            whileTap={{ scale: 0.98 }}
            style={{ backgroundColor: 'rgba(255,255,255,0.15)' }}
            className={`${open ? 'hidden md:flex' : 'flex'} h-12 px-5 items-center gap-2.5 backdrop-blur-md rounded-[14px]`}
          >
            <SynapseXLogo size={18} className="text-white" />
            <span className="text-[16px] font-medium tracking-tight text-white">{SITE.brandName}</span>
          </motion.a>

          <motion.div
            initial={false}
            animate={{ width: open ? 290 : 48 }}
            transition={pillSpring}
            className="h-12 rounded-[14px] bg-white/15 backdrop-blur-md flex items-center overflow-hidden"
          >
            <button
              type="button"
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              onClick={() => setOpen((o) => !o)}
              className={`shrink-0 flex items-center justify-center transition-[width,height,border-radius,background-color,margin] duration-300 ${
                open
                  ? 'w-9 h-9 rounded-[11px] bg-white/10 hover:bg-white/20 ml-1.5'
                  : 'w-12 h-12 rounded-[14px]'
              }`}
            >
              <SquashHamburger isOpen={open} />
            </button>
            <AnimatePresence>
              {open && (
                <motion.div
                  initial={{ opacity: 0, x: 15 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 15 }}
                  transition={{ duration: 0.3, delay: 0.08 }}
                  className="flex items-center gap-1 pl-3"
                >
                  {LINKS.map((l) => (
                    <NavLink key={l.label} label={l.label} onClick={() => go(l.target())} />
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>

        <DownloadButton />
      </div>

      {/* Mobile */}
      <div className="flex sm:hidden h-full items-center justify-between gap-2 px-4">
        <div className="flex flex-1 min-w-0 items-center">
          <motion.a
            href="#"
            onClick={(e) => {
              e.preventDefault()
              go(0)
            }}
            initial={false}
            animate={{ width: open ? 0 : 'auto', marginRight: open ? 0 : 8, opacity: open ? 0 : 1 }}
            transition={pillSpring}
            whileTap={{ scale: 0.98 }}
            className="h-9 shrink-0 overflow-hidden rounded-[10px] bg-white/15 backdrop-blur-md flex items-center"
          >
            <span className="flex items-center gap-2 px-3.5 whitespace-nowrap">
              <SynapseXLogo size={14} className="text-white" />
              <span className="text-[13px] font-medium tracking-tight text-white">{SITE.brandName}</span>
            </span>
          </motion.a>

          <motion.div
            initial={false}
            animate={{ width: open ? '100%' : 36 }}
            transition={pillSpring}
            className="h-9 rounded-[10px] bg-white/15 backdrop-blur-md flex items-center overflow-hidden"
          >
            <button
              type="button"
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              onClick={() => setOpen((o) => !o)}
              className={`shrink-0 flex items-center justify-center transition-all duration-300 ${
                open ? 'w-7 h-7 rounded-[8px] bg-white/10 ml-1' : 'w-9 h-9 rounded-[10px]'
              }`}
            >
              <SquashHamburger isOpen={open} mobile />
            </button>
            <AnimatePresence>
              {open && (
                <motion.div
                  initial={{ opacity: 0, x: 15 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 15 }}
                  transition={{ duration: 0.3, delay: 0.08 }}
                  className="flex items-center pl-1"
                >
                  {LINKS.map((l) => (
                    <NavLink key={l.label} label={l.label} mobile onClick={() => go(l.target())} />
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>

        <DownloadButton mobile />
      </div>
    </motion.nav>
  )
}
