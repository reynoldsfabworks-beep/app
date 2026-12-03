/**
 * Real job photos. Until these are filled in, the live (production) site
 * shows no photos at all, and preview/local builds show clearly marked
 * placeholder slots instead.
 *
 * TODO(owner): add your own photos to /public/photos (JPEG or PNG, at least
 * 1600px wide; Next.js serves them as AVIF/WebP automatically). Only use
 * photos you took or have rights to. Avoid showing faces or house numbers.
 */

export type Photo = {
  /** Path under /public, e.g. "/photos/fremont-before.jpg". */
  src: string;
  width: number;
  height: number;
  /** Describe what the photo shows, e.g. "Leaves packed in a gutter on a two-story home in Fremont". */
  alt: string;
};

export type BeforeAfter = {
  before: Photo;
  after: Photo;
  caption?: string;
};

/** Shown on the gutter cleaning page. */
export const beforeAfter: BeforeAfter | null = null;

/** Job photos shown on the gutter cleaning page (up to 3). */
export const jobPhotos: Photo[] = [];
