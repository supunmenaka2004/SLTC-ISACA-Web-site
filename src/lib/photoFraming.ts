import type { CSSProperties } from "react";

export interface PhotoFraming {
  zoom?: number; // 0.7 to 2.2 (1 = 100%)
  posX?: number; // 0 to 100 (%)
  posY?: number; // 0 to 100 (%)
  fit?: "cover" | "contain";
}

export const DEFAULT_PHOTO_FRAMING: Required<PhotoFraming> = {
  zoom: 1,
  posX: 50,
  posY: 15,
  fit: "cover",
};

export const LANDSCAPE_PHOTO_FRAMING: Required<PhotoFraming> = {
  zoom: 1,
  posX: 50,
  posY: 50,
  fit: "cover",
};

/**
 * Returns inline CSS properties to render an image with configured
 * fit mode, focal position, and zoom scale consistently across admin & public views.
 */
export function getPhotoImageStyle(
  settings?: PhotoFraming,
  defaults: Partial<PhotoFraming> = DEFAULT_PHOTO_FRAMING
): CSSProperties {
  const zoom = settings?.zoom ?? defaults.zoom ?? DEFAULT_PHOTO_FRAMING.zoom;
  const posX = settings?.posX ?? defaults.posX ?? DEFAULT_PHOTO_FRAMING.posX;
  const posY = settings?.posY ?? defaults.posY ?? DEFAULT_PHOTO_FRAMING.posY;
  const fit = settings?.fit ?? defaults.fit ?? DEFAULT_PHOTO_FRAMING.fit;

  return {
    objectFit: fit,
    objectPosition: `${posX}% ${posY}%`,
    transform: zoom !== 1 ? `scale(${zoom})` : undefined,
    transformOrigin: `${posX}% ${posY}%`,
  };
}
