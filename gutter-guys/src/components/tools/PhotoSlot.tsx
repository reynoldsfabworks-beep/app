import Image from "next/image";
import type { Photo } from "@config/photos";
import { CameraIcon } from "@/components/ui/icons";

/**
 * A job photo, or a clearly marked placeholder slot. Callers only render the
 * placeholder outside production (see showPlaceholders in lib/site.ts).
 */
export function PhotoSlot({ photo, label }: { photo?: Photo; label: string }) {
  if (photo) {
    return (
      <figure>
        <Image
          src={photo.src}
          width={photo.width}
          height={photo.height}
          alt={photo.alt}
          sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
          className="aspect-[4/3] w-full rounded-card object-cover"
        />
      </figure>
    );
  }
  return (
    <figure className="grid aspect-[4/3] place-items-center rounded-card border-2 border-dashed border-steel bg-off-white p-6 text-center">
      <div className="grid justify-items-center gap-2 text-muted">
        <CameraIcon className="size-8" />
        <figcaption className="font-semibold">Placeholder photo: {label}</figcaption>
      </div>
    </figure>
  );
}
