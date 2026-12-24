"use client";

import Image from "./SiteImage";
import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { GalleryPhoto } from "@/content/gallery";
import { Reveal } from "./Reveal";

/** Photo wall with a full-size viewer. The native dialog handles focus, Escape and the backdrop. */
export function Gallery({ photos }: { photos: GalleryPhoto[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const photo = photos[index];
  const step = (by: number) => setIndex((i) => (i + by + photos.length) % photos.length);

  return (
    <>
      <ul className="ss-gallery">
        {photos.map((p, i) => (
          <Reveal as="li" key={p.src} delay={(i % 3) * 90}>
            <button
              type="button"
              onClick={() => {
                setIndex(i);
                dialog.current?.showModal();
              }}
            >
              <span className="ss-gallery-photo">
                <Image src={p.src} alt={p.alt} fill sizes={i === 0 ? "(max-width: 899px) 90vw, 600px" : "(max-width: 899px) 90vw, 400px"} />
              </span>
              <span className="ss-gallery-title">{p.title}</span>
              <span className="ss-gallery-detail">{p.detail}</span>
            </button>
          </Reveal>
        ))}
      </ul>

      <dialog
        ref={dialog}
        className="ss-viewer"
        aria-label="Photo viewer"
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }}
      >
        <figure>
          <Image key={photo.src} src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} sizes="90vw" />
          <figcaption aria-live="polite">
            <span>
              <strong>{photo.title}</strong>
              {photo.detail}
            </span>
            <button type="button" onClick={() => step(-1)} aria-label="Previous photo">
              <ChevronLeft size={20} aria-hidden="true" />
            </button>
            <button type="button" onClick={() => step(1)} aria-label="Next photo">
              <ChevronRight size={20} aria-hidden="true" />
            </button>
            <button type="button" onClick={() => dialog.current?.close()} aria-label="Close">
              <X size={20} aria-hidden="true" />
            </button>
          </figcaption>
        </figure>
      </dialog>
    </>
  );
}
