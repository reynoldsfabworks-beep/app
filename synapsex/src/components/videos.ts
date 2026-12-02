// Background videos.
//
// To use your own: put a file in `src/videos/` named after the slot below
// (hero, cinematic, metrics, technology, footer) with an .mp4, .webm or .mov
// extension, e.g. `src/videos/hero.mp4`. It replaces the default
// automatically. Slots with no file of your own keep the default video.

const BASE = 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P'

const DEFAULTS = {
  hero: `${BASE}/hf_20260622_083515_290e5a10-0b95-41af-a5e2-32b6389baa4d.mp4`,
  cinematic: `${BASE}/hf_20260622_092455_089c54f8-3b03-4966-9df1-e9746063d0ef.mp4`,
  metrics: `${BASE}/hf_20260622_095810_ecea3dd2-fc5e-4e41-8696-4219290b6589.mp4`,
  technology: `${BASE}/hf_20260622_095750_32a52ce0-2005-45c9-9093-41f03fde9530.mp4`,
  footer: `${BASE}/hf_20260622_080203_fd7f4f85-3a86-4837-8192-85e7bfe68e75.mp4`,
}

type Slot = keyof typeof DEFAULTS

const uploaded = import.meta.glob('../videos/*.{mp4,webm,mov,MP4,WEBM,MOV}', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>

function pick(slot: Slot): string {
  for (const [path, url] of Object.entries(uploaded)) {
    const name = path.split('/').pop()!.replace(/\.[^.]+$/, '').toLowerCase()
    if (name === slot) return url
  }
  return DEFAULTS[slot]
}

export const VIDEOS: Record<Slot, string> = {
  hero: pick('hero'),
  cinematic: pick('cinematic'),
  metrics: pick('metrics'),
  technology: pick('technology'),
  footer: pick('footer'),
}
