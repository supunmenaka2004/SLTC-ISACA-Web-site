import type { CSSProperties } from "react";

/**
 * Computes a responsive clamp() font-size style for headings scaled cleanly across mobile & desktop.
 */
export function getResponsiveHeadingStyle(fontSize?: number): CSSProperties | undefined {
  if (!fontSize || fontSize <= 0) return undefined;
  const minSize = Math.max(18, Math.round(fontSize * 0.6));
  return { fontSize: `clamp(${minSize}px, 8vw, ${fontSize}px)` };
}

/**
 * Computes inline font-size style for body/subtitle paragraphs.
 */
export function getBodyFontStyle(fontSize?: number): CSSProperties | undefined {
  if (!fontSize || fontSize <= 0) return undefined;
  return { fontSize: `${fontSize}px` };
}
