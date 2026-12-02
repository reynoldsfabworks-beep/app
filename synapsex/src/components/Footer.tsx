import { SITE } from '../site'
import SynapseXLogo from './SynapseXLogo'
import { VIDEOS } from './videos'

export default function Footer() {
  return (
    <footer className="relative bg-black overflow-hidden">
      <div className="flex flex-col md:flex-row min-h-[400px]">
        <div className="relative w-full md:w-1/2 h-[300px] md:h-auto">
          <video
            src={VIDEOS.footer}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            className="absolute inset-0 w-full h-full object-cover"
          />
        </div>
        <div className="w-full md:w-1/2 flex flex-col justify-between p-10 sm:p-16">
          <div>
            <div className="flex items-center gap-2.5 mb-8">
              <SynapseXLogo size={18} className="text-white/70" />
              <span className="text-[15px] font-medium text-white/70 tracking-tight">{SITE.brandName}</span>
            </div>
            <p className="text-white/40 text-[14px] sm:text-[15px] leading-relaxed max-w-sm">
              The next evolution of human-machine interaction. Built for those who refuse to be
              limited by biology alone.
            </p>
          </div>
          <p className="text-white/25 text-[12px] mt-12">{SITE.copyright}</p>
        </div>
      </div>
    </footer>
  )
}
