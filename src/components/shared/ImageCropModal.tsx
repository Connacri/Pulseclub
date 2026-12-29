import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Crop,
  Move,
  RotateCcw,
  RotateCw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { Modal } from './UiPrimitives';
import {
  MAX_CROP_ZOOM,
  MIN_CROP_ZOOM,
  clampPan,
  clampZoom,
  computeBaseScale,
  defaultPresetForShape,
  getAspectPresetDimensions,
  normalizeRotationDeg,
  rescalePanForNewFrame,
  type CropAspectPreset,
  type PanOffset,
} from '../../utils/imageCrop';

export interface ImageCropModalProps {
  open: boolean;
  /** Image source URL (object URL, data URL, or CORS-enabled https URL). */
  imageSrc: string;
  /** Original filename for output naming. */
  fileName?: string;
  /** Visual mask shape matching the target avatar/logo/cover. */
  shape?: 'circle' | 'square' | 'landscape';
  /** Initial aspect ratio preset. */
  initialPreset?: CropAspectPreset;
  /** Optional title override. */
  title?: string;
  /** Optional button to keep the original image without cropping (shown on initial file pick). */
  allowSkip?: boolean;
  onCancel: () => void;
  onSkip?: () => void;
  onConfirm: (croppedFile: File, previewDataUrl: string) => void;
}

const ASPECT_OPTIONS: ReadonlyArray<{ id: CropAspectPreset; label: string }> = [
  { id: '1:1', label: '1:1' },
  { id: '4:3', label: '4:3' },
  { id: '16:9', label: '16:9' },
  { id: '3:4', label: '3:4' },
  { id: 'free', label: 'Libre' },
];

export function ImageCropModal({
  open,
  imageSrc,
  fileName = 'image.jpg',
  shape = 'circle',
  initialPreset,
  title = 'Recadrer & ajuster la photo',
  allowSkip = false,
  onCancel,
  onSkip,
  onConfirm,
}: ImageCropModalProps) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const dragRef = useRef<{ pointerId: number; startX: number; startY: number; origin: PanOffset } | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);

  const [preset, setPreset] = useState<CropAspectPreset>(
    initialPreset || defaultPresetForShape(shape)
  );
  const [naturalSize, setNaturalSize] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const [zoom, setZoom] = useState<number>(1);
  const [rotationDeg, setRotationDeg] = useState<number>(0);
  const [pan, setPan] = useState<PanOffset>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [exportError, setExportError] = useState('');
  const [processing, setProcessing] = useState(false);

  // Reset transform whenever modal opens with a new image
  useEffect(() => {
    if (!open) return;
    setPreset(initialPreset || defaultPresetForShape(shape));
    setZoom(1);
    setRotationDeg(0);
    setPan({ x: 0, y: 0 });
    setNaturalSize({ w: 0, h: 0 });
    setLoadError('');
    setExportError('');
    setProcessing(false);
  }, [open, imageSrc, initialPreset, shape]);

  // Responsive viewport frame cap for narrow mobile screens
  const maxViewportSize = useMemo(() => {
    if (typeof window === 'undefined') return 300;
    return Math.max(220, Math.min(320, window.innerWidth - 72));
  }, [open]);

  const cropDims = useMemo(
    () =>
      getAspectPresetDimensions(
        preset,
        naturalSize.w || 1,
        naturalSize.h || 1,
        rotationDeg,
        maxViewportSize
      ),
    [preset, naturalSize.w, naturalSize.h, rotationDeg, maxViewportSize]
  );

  const baseScale = useMemo(
    () =>
      naturalSize.w > 0 && naturalSize.h > 0
        ? computeBaseScale(naturalSize.w, naturalSize.h, cropDims.width, cropDims.height, rotationDeg)
        : 1,
    [naturalSize.w, naturalSize.h, cropDims.width, cropDims.height, rotationDeg]
  );

  const clampedPan = useMemo(
    () =>
      naturalSize.w > 0 && naturalSize.h > 0
        ? clampPan(pan, naturalSize.w, naturalSize.h, cropDims.width, cropDims.height, zoom, rotationDeg)
        : { x: 0, y: 0 },
    [pan, naturalSize.w, naturalSize.h, cropDims.width, cropDims.height, zoom, rotationDeg]
  );

  const handleImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    setNaturalSize({
      w: img.naturalWidth || img.width || 1,
      h: img.naturalHeight || img.height || 1,
    });
    setLoadError('');
  };

  const handleChangePreset = (nextPreset: CropAspectPreset) => {
    const nextDims = getAspectPresetDimensions(
      nextPreset,
      naturalSize.w || 1,
      naturalSize.h || 1,
      rotationDeg,
      maxViewportSize
    );
    const nextPan =
      naturalSize.w > 0 && naturalSize.h > 0
        ? rescalePanForNewFrame(
            clampedPan,
            cropDims.width,
            cropDims.height,
            nextDims.width,
            nextDims.height,
            naturalSize.w,
            naturalSize.h,
            zoom,
            rotationDeg
          )
        : { x: 0, y: 0 };
    setPreset(nextPreset);
    setPan(nextPan);
    setExportError('');
  };

  const updateZoom = (nextRaw: number) => {
    const nextZoom = clampZoom(nextRaw);
    setZoom(nextZoom);
    if (naturalSize.w > 0 && naturalSize.h > 0) {
      setPan((prev) =>
        clampPan(prev, naturalSize.w, naturalSize.h, cropDims.width, cropDims.height, nextZoom, rotationDeg)
      );
    }
  };

  const rotateBy = (delta: number) => {
    const nextRot = normalizeRotationDeg(rotationDeg + delta);
    setRotationDeg(nextRot);
    if (naturalSize.w > 0 && naturalSize.h > 0) {
      const nextDims = getAspectPresetDimensions(
        preset,
        naturalSize.w,
        naturalSize.h,
        nextRot,
        maxViewportSize
      );
      setPan((prev) =>
        clampPan(prev, naturalSize.w, naturalSize.h, nextDims.width, nextDims.height, zoom, nextRot)
      );
    }
  };

  const handleReset = () => {
    setZoom(1);
    setRotationDeg(0);
    setPan({ x: 0, y: 0 });
    setExportError('');
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!naturalSize.w || loadError) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      origin: clampedPan,
    };
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    setPan(
      clampPan(
        { x: drag.origin.x + dx, y: drag.origin.y + dy },
        naturalSize.w,
        naturalSize.h,
        cropDims.width,
        cropDims.height,
        zoom,
        rotationDeg
      )
    );
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragRef.current?.pointerId === e.pointerId) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // already released
      }
      dragRef.current = null;
      setIsDragging(false);
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (!naturalSize.w || loadError) return;
    e.preventDefault();
    const step = e.deltaY < 0 ? 0.12 : -0.12;
    updateZoom(zoom + step);
  };

  const handleFrameKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 24 : 8;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setPan((p) => clampPan({ x: p.x - step, y: p.y }, naturalSize.w, naturalSize.h, cropDims.width, cropDims.height, zoom, rotationDeg));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setPan((p) => clampPan({ x: p.x + step, y: p.y }, naturalSize.w, naturalSize.h, cropDims.width, cropDims.height, zoom, rotationDeg));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setPan((p) => clampPan({ x: p.x, y: p.y - step }, naturalSize.w, naturalSize.h, cropDims.width, cropDims.height, zoom, rotationDeg));
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setPan((p) => clampPan({ x: p.x, y: p.y + step }, naturalSize.w, naturalSize.h, cropDims.width, cropDims.height, zoom, rotationDeg));
    } else if (e.key === '+' || e.key === '=') {
      e.preventDefault();
      updateZoom(zoom + 0.15);
    } else if (e.key === '-' || e.key === '_') {
      e.preventDefault();
      updateZoom(zoom - 0.15);
    }
  };

  const handleConfirm = async () => {
    const img = imgRef.current;
    if (!img || !naturalSize.w || !naturalSize.h) {
      setExportError('L’image n’est pas encore prête. Patientez un instant.');
      return;
    }
    setExportError('');
    setProcessing(true);
    try {
      const canvas = document.createElement('canvas');
      canvas.width = cropDims.outputW;
      canvas.height = cropDims.outputH;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        throw new Error('Impossible d’initialiser l’éditeur de recadrage.');
      }

      const outScale = cropDims.outputW / cropDims.width;
      const totalScale = baseScale * zoom * outScale;

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.save();
      ctx.translate(canvas.width / 2 + clampedPan.x * outScale, canvas.height / 2 + clampedPan.y * outScale);
      ctx.rotate((normalizeRotationDeg(rotationDeg) * Math.PI) / 180);
      ctx.scale(totalScale, totalScale);
      ctx.drawImage(img, -naturalSize.w / 2, -naturalSize.h / 2, naturalSize.w, naturalSize.h);
      ctx.restore();

      const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
      const blob: Blob = await new Promise((resolve, reject) => {
        canvas.toBlob(
          (b) => {
            if (b) resolve(b);
            else reject(new Error('Impossible de générer l’image recadrée.'));
          },
          'image/jpeg',
          0.88
        );
      });
      const safeBase = fileName.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9_-]+/g, '-').slice(0, 48) || 'photo';
      const croppedFile = new File([blob], `${safeBase}-crop.jpg`, { type: 'image/jpeg' });
      onConfirm(croppedFile, dataUrl);
    } catch (err) {
      const msg =
        err instanceof Error && /tainted|security/i.test(err.message)
          ? 'Cette image externe bloque le recadrage (protection CORS). Importez le fichier depuis votre appareil.'
          : err instanceof Error
          ? err.message
          : 'Impossible de recadrer cette image externe (protection CORS).';
      setExportError(msg);
    } finally {
      setProcessing(false);
    }
  };

  const isCircleMask = shape === 'circle' && preset === '1:1';
  const renderedWidth = naturalSize.w > 0 ? naturalSize.w * baseScale * zoom : undefined;
  const renderedHeight = naturalSize.h > 0 ? naturalSize.h * baseScale * zoom : undefined;

  return (
    <Modal
      open={open}
      onClose={onCancel}
      title={title}
      subtitle="Glissez l’image pour la recentrer, utilisez le zoom, la rotation ou le format souhaité."
      maxWidth="max-w-lg"
    >
      <div className="space-y-4">
        {/* Aspect ratio selector */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Format de recadrage">
            {ASPECT_OPTIONS.map((opt) => {
              const active = preset === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleChangePreset(opt.id)}
                  className={`rounded-full px-3 py-1 text-xs font-bold transition cursor-pointer ${
                    active
                      ? 'bg-petrol-900 text-white dark:bg-apricot-500 dark:text-petrol-950'
                      : 'bg-petrol-50 text-petrol-800 hover:bg-petrol-100 dark:bg-white/10 dark:text-slate-200'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-50 cursor-pointer dark:border-white/15 dark:bg-white/5 dark:text-slate-200"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Réinitialiser</span>
          </button>
        </div>

        {/* Interactive drag/zoom crop canvas */}
        <div className="flex flex-col items-center justify-center rounded-2xl bg-slate-900/95 p-4 select-none">
          {loadError ? (
            <div className="flex h-52 w-full flex-col items-center justify-center gap-2 text-center text-xs text-rose-200">
              <p className="font-semibold">{loadError}</p>
            </div>
          ) : (
            <div
              ref={frameRef}
              tabIndex={0}
              role="application"
              aria-label="Zone de recadrage : glissez pour déplacer l’image, molette ou touches + et - pour zoomer"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerEnd}
              onPointerCancel={handlePointerEnd}
              onWheel={handleWheel}
              onKeyDown={handleFrameKeyDown}
              style={{
                width: `${cropDims.width}px`,
                height: `${cropDims.height}px`,
                touchAction: 'none',
              }}
              className={`relative overflow-hidden bg-slate-800 ring-2 ring-apricot-400/90 focus:outline-none focus:ring-4 focus:ring-apricot-400 ${
                isCircleMask ? 'rounded-full' : 'rounded-2xl'
              } ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
            >
              <img
                ref={imgRef}
                src={imageSrc}
                alt="Aperçu à recadrer"
                crossOrigin={/^https?:\/\//i.test(imageSrc) ? 'anonymous' : undefined}
                draggable={false}
                onLoad={handleImageLoad}
                onError={() =>
                  setLoadError(
                    'Impossible de charger cette image externe pour le recadrage (protection CORS). Importez le fichier depuis votre appareil.'
                  )
                }
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: '50%',
                  width: renderedWidth ? `${renderedWidth}px` : '100%',
                  height: renderedHeight ? `${renderedHeight}px` : '100%',
                  maxWidth: 'none',
                  maxHeight: 'none',
                  transform: `translate(-50%, -50%) translate(${clampedPan.x}px, ${clampedPan.y}px) rotate(${normalizeRotationDeg(rotationDeg)}deg)`,
                  transformOrigin: 'center center',
                  pointerEvents: 'none',
                  userSelect: 'none',
                }}
              />

              {/* Rule-of-thirds overlay */}
              <div aria-hidden="true" className="pointer-events-none absolute inset-0">
                <div className="absolute left-1/3 top-0 bottom-0 w-px bg-white/30" />
                <div className="absolute left-2/3 top-0 bottom-0 w-px bg-white/30" />
                <div className="absolute top-1/3 left-0 right-0 h-px bg-white/30" />
                <div className="absolute top-2/3 left-0 right-0 h-px bg-white/30" />
              </div>
            </div>
          )}

          <p className="mt-2.5 flex items-center gap-1.5 text-[11px] font-medium text-slate-300">
            <Move className="h-3.5 w-3.5 text-apricot-400" />
            <span>Glisser pour déplacer · Molette / flèches pour ajuster</span>
          </p>
        </div>

        {/* Zoom + rotation controls */}
        <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-3 items-center rounded-2xl border border-petrol-200/70 bg-petrol-50/60 p-3 dark:border-white/15 dark:bg-white/5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => updateZoom(zoom - 0.2)}
              disabled={zoom <= MIN_CROP_ZOOM}
              aria-label="Réduire le zoom"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-petrol-200 bg-white text-petrol-900 hover:bg-petrol-50 disabled:opacity-40 cursor-pointer dark:border-white/15 dark:bg-petrol-900 dark:text-white"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <input
              type="range"
              min={MIN_CROP_ZOOM}
              max={MAX_CROP_ZOOM}
              step={0.02}
              value={zoom}
              onChange={(e) => updateZoom(Number(e.target.value))}
              aria-label="Niveau de zoom"
              className="flex-1 accent-apricot-500 cursor-pointer"
            />
            <button
              type="button"
              onClick={() => updateZoom(zoom + 0.2)}
              disabled={zoom >= MAX_CROP_ZOOM}
              aria-label="Augmenter le zoom"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-petrol-200 bg-white text-petrol-900 hover:bg-petrol-50 disabled:opacity-40 cursor-pointer dark:border-white/15 dark:bg-petrol-900 dark:text-white"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
            <span className="w-11 text-right font-mono text-[11px] font-bold text-petrol-900 dark:text-slate-200 tabular-nums">
              {Math.round(zoom * 100)}%
            </span>
          </div>

          <div className="flex items-center justify-end gap-1.5">
            <button
              type="button"
              onClick={() => rotateBy(-90)}
              aria-label="Pivoter de 90 degrés vers la gauche"
              title="Pivoter à gauche"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-petrol-200 bg-white text-petrol-900 hover:bg-petrol-50 cursor-pointer dark:border-white/15 dark:bg-petrol-900 dark:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => rotateBy(90)}
              aria-label="Pivoter de 90 degrés vers la droite"
              title="Pivoter à droite"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-petrol-200 bg-white text-petrol-900 hover:bg-petrol-50 cursor-pointer dark:border-white/15 dark:bg-petrol-900 dark:text-white"
            >
              <RotateCw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {exportError && (
          <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 dark:bg-rose-950/40 dark:text-rose-200">
            {exportError}
          </p>
        )}

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div>
            {allowSkip && onSkip && (
              <button
                type="button"
                disabled={processing}
                onClick={onSkip}
                className="min-h-[40px] rounded-full px-3 text-xs font-bold text-slate-600 underline hover:text-petrol-900 cursor-pointer dark:text-slate-300 dark:hover:text-white"
              >
                Utiliser sans recadrer
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={processing}
              onClick={onCancel}
              className="min-h-[40px] rounded-full border border-slate-200 bg-white px-4 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer dark:border-white/15 dark:bg-transparent dark:text-slate-200"
            >
              Annuler
            </button>
            <button
              type="button"
              disabled={processing || !naturalSize.w || Boolean(loadError)}
              onClick={() => void handleConfirm()}
              className="btn-amber inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-apricot-500 px-5 text-xs font-bold text-petrol-950 hover:bg-apricot-400 disabled:opacity-50 cursor-pointer"
            >
              {processing ? (
                <Crop className="h-3.5 w-3.5 animate-pulse" />
              ) : (
                <Check className="h-3.5 w-3.5" />
              )}
              <span>{processing ? 'Application…' : 'Appliquer le recadrage'}</span>
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
