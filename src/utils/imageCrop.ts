export type CropAspectPreset = '1:1' | '4:3' | '16:9' | '3:4' | 'free';

export interface CropDimensions {
  width: number;
  height: number;
  outputW: number;
  outputH: number;
  aspectRatio: number;
}

export interface PanOffset {
  x: number;
  y: number;
}

export interface CropTransform {
  zoom: number;
  rotationDeg: number;
  pan: PanOffset;
}

export const MIN_CROP_ZOOM = 1;
export const MAX_CROP_ZOOM = 4;

/**
 * Normalizes any angle in degrees to 0, 90, 180, or 270.
 */
export function normalizeRotationDeg(rotationDeg: number): 0 | 90 | 180 | 270 {
  const mod = ((Math.round(rotationDeg / 90) * 90) % 360 + 360) % 360;
  if (mod === 90 || mod === 180 || mod === 270) return mod;
  return 0;
}

/**
 * Returns the visual bounding box of an image after 90-degree-step rotation.
 */
export function getEffectiveDimensions(
  naturalW: number,
  naturalH: number,
  rotationDeg: number
): { width: number; height: number } {
  const w = Math.max(1, naturalW);
  const h = Math.max(1, naturalH);
  const rot = normalizeRotationDeg(rotationDeg);
  return rot === 90 || rot === 270 ? { width: h, height: w } : { width: w, height: h };
}

/**
 * Computes the crop frame preview dimensions (inside the modal viewport) and exported canvas resolution.
 */
export function getAspectPresetDimensions(
  preset: CropAspectPreset,
  naturalW = 1,
  naturalH = 1,
  rotationDeg = 0,
  maxViewportSize = 320
): CropDimensions {
  const eff = getEffectiveDimensions(naturalW, naturalH, rotationDeg);
  let ratio = 1;
  if (preset === '1:1') ratio = 1;
  else if (preset === '4:3') ratio = 4 / 3;
  else if (preset === '16:9') ratio = 16 / 9;
  else if (preset === '3:4') ratio = 3 / 4;
  else ratio = Math.max(0.45, Math.min(2.4, eff.width / eff.height));

  let width: number;
  let height: number;
  if (ratio >= 1) {
    width = maxViewportSize;
    height = Math.round(maxViewportSize / ratio);
  } else {
    height = maxViewportSize;
    width = Math.round(maxViewportSize * ratio);
  }

  // Output canvas dimensions capped nicely for fast uploads & Firestore safety.
  const maxOut = preset === '1:1' ? 720 : 1080;
  let outputW: number;
  let outputH: number;
  if (ratio >= 1) {
    outputW = maxOut;
    outputH = Math.max(1, Math.round(maxOut / ratio));
  } else {
    outputH = maxOut;
    outputW = Math.max(1, Math.round(maxOut * ratio));
  }

  return { width, height, outputW, outputH, aspectRatio: ratio };
}

/**
 * Computes the cover-fit base scale so the rotated image fills the entire crop frame at zoom = 1.
 */
export function computeBaseScale(
  naturalW: number,
  naturalH: number,
  cropW: number,
  cropH: number,
  rotationDeg = 0
): number {
  const eff = getEffectiveDimensions(naturalW, naturalH, rotationDeg);
  const safeCropW = Math.max(1, cropW);
  const safeCropH = Math.max(1, cropH);
  return Math.max(safeCropW / eff.width, safeCropH / eff.height);
}

/**
 * Clamps zoom within supported bounds.
 */
export function clampZoom(zoom: number): number {
  if (!Number.isFinite(zoom)) return MIN_CROP_ZOOM;
  return Math.min(MAX_CROP_ZOOM, Math.max(MIN_CROP_ZOOM, zoom));
}

/**
 * Clamps pan offset so the rotated & zoomed image always covers the crop frame with no empty border.
 */
export function clampPan(
  pan: PanOffset,
  naturalW: number,
  naturalH: number,
  cropW: number,
  cropH: number,
  zoom: number,
  rotationDeg = 0
): PanOffset {
  const safeZoom = clampZoom(zoom);
  const eff = getEffectiveDimensions(naturalW, naturalH, rotationDeg);
  const baseScale = computeBaseScale(naturalW, naturalH, cropW, cropH, rotationDeg);
  const drawnW = eff.width * baseScale * safeZoom;
  const drawnH = eff.height * baseScale * safeZoom;
  const maxX = Math.max(0, (drawnW - cropW) / 2);
  const maxY = Math.max(0, (drawnH - cropH) / 2);
  const clampedX = Math.min(maxX, Math.max(-maxX, Number.isFinite(pan.x) ? pan.x : 0));
  const clampedY = Math.min(maxY, Math.max(-maxY, Number.isFinite(pan.y) ? pan.y : 0));
  return {
    x: clampedX === 0 ? 0 : clampedX,
    y: clampedY === 0 ? 0 : clampedY,
  };
}

/**
 * Rescales an existing pan offset when crop frame dimensions change (e.g., aspect preset change).
 */
export function rescalePanForNewFrame(
  prevPan: PanOffset,
  prevCropW: number,
  prevCropH: number,
  nextCropW: number,
  nextCropH: number,
  naturalW: number,
  naturalH: number,
  zoom: number,
  rotationDeg: number
): PanOffset {
  const rx = prevCropW > 0 ? nextCropW / prevCropW : 1;
  const ry = prevCropH > 0 ? nextCropH / prevCropH : 1;
  return clampPan(
    { x: prevPan.x * rx, y: prevPan.y * ry },
    naturalW,
    naturalH,
    nextCropW,
    nextCropH,
    zoom,
    rotationDeg
  );
}

/**
 * Default crop preset based on MediaImagePicker shape.
 */
export function defaultPresetForShape(shape: 'circle' | 'landscape' | 'square'): CropAspectPreset {
  if (shape === 'circle' || shape === 'square') return '1:1';
  return '16:9';
}
