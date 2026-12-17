import { useRef, useState } from 'react';
import type { IndustrialImage } from '@/types/industrialProject';
import { withBasePath } from '@/lib/basePath';

export default function Gallery({ images }: { images: IndustrialImage[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState<number | null>(null);
  const current = index === null ? null : images[index];
  function move(by: number) {
    setIndex((i) => (i === null ? null : (i + by + images.length) % images.length));
  }
  return (
    <>
      <button
        type="button"
        className="gallery-open"
        onClick={() => {
          setIndex(0);
          dialog.current?.showModal();
        }}
      >
        Explorar galería ({images.length} fotos) →
      </button>
      <dialog
        ref={dialog}
        className="viewer"
        aria-label="Galería industrial"
        onClose={() => setIndex(null)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') move(-1);
          if (e.key === 'ArrowRight') move(1);
        }}
      >
        <div className="flex justify-between items-center">
          <p aria-live="polite">
            {(index ?? 0) + 1} / {images.length}
          </p>
          <button type="button" onClick={() => dialog.current?.close()}>
            Cerrar ×
          </button>
        </div>
        {current && (
          <img
            src={withBasePath(current.image_path)}
            alt={current.image_alt}
            width={1280}
            height={960}
          />
        )}
        <div className="flex justify-between items-center">
          <button type="button" onClick={() => move(-1)}>
            ← Anterior
          </button>
          <button type="button" onClick={() => move(1)}>
            Siguiente →
          </button>
        </div>
      </dialog>
    </>
  );
}
