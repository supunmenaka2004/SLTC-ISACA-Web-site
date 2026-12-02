"use client";

import { Maximize2, RotateCcw } from "lucide-react";
import { DEFAULT_PHOTO_FRAMING, PhotoFraming } from "@/lib/photoFraming";

interface PhotoFramingControlsProps {
  value?: PhotoFraming;
  onChange: (next: PhotoFraming) => void;
  defaults?: Required<PhotoFraming>;
  title?: string;
}

export default function PhotoFramingControls({
  value,
  onChange,
  defaults = DEFAULT_PHOTO_FRAMING,
  title = "Photo Size & Framing",
}: PhotoFramingControlsProps) {
  const zoom = value?.zoom ?? defaults.zoom;
  const posX = value?.posX ?? defaults.posX;
  const posY = value?.posY ?? defaults.posY;
  const fit = value?.fit ?? defaults.fit;

  const update = (patch: Partial<PhotoFraming>) => {
    onChange({
      zoom,
      posX,
      posY,
      fit,
      ...patch,
    });
  };

  return (
    <div className="p-4 rounded-xl bg-[#060c18] border border-slate-800 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-cyan-300 font-mono uppercase">
          <Maximize2 className="w-3.5 h-3.5" />
          <span>{title}</span>
        </div>
        <button
          type="button"
          onClick={() => onChange({ ...defaults })}
          className="inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[11px] text-slate-300 font-mono cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Reset</span>
        </button>
      </div>

      {/* Fit Mode */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => update({ fit: "cover" })}
          className={`py-1.5 px-2.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
            fit === "cover"
              ? "bg-cyan-500/20 border-cyan-400 text-cyan-300 font-semibold"
              : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white"
          }`}
        >
          Fill Frame (Crop)
        </button>
        <button
          type="button"
          onClick={() => update({ fit: "contain" })}
          className={`py-1.5 px-2.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
            fit === "contain"
              ? "bg-cyan-500/20 border-cyan-400 text-cyan-300 font-semibold"
              : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white"
          }`}
        >
          Fit Full Photo
        </button>
      </div>

      {/* Zoom / Size Slider */}
      <div>
        <div className="flex justify-between text-[11px] font-mono text-slate-300 mb-1">
          <span>Zoom / Size</span>
          <span className="text-cyan-400">{Math.round(zoom * 100)}%</span>
        </div>
        <input
          type="range"
          min="0.7"
          max="2.2"
          step="0.05"
          value={zoom}
          onChange={(e) => update({ zoom: parseFloat(e.target.value) })}
          className="w-full accent-cyan-400 cursor-pointer"
        />
      </div>

      {/* Horizontal & Vertical Position Sliders */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <div className="flex justify-between text-[11px] font-mono text-slate-300 mb-1">
            <span>Left ↔ Right</span>
            <span className="text-cyan-400">{posX}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            step="1"
            value={posX}
            onChange={(e) => update({ posX: parseInt(e.target.value, 10) })}
            className="w-full accent-cyan-400 cursor-pointer"
          />
        </div>

        <div>
          <div className="flex justify-between text-[11px] font-mono text-slate-300 mb-1">
            <span>Top ↔ Bottom</span>
            <span className="text-cyan-400">{posY}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            step="1"
            value={posY}
            onChange={(e) => update({ posY: parseInt(e.target.value, 10) })}
            className="w-full accent-cyan-400 cursor-pointer"
          />
        </div>
      </div>
    </div>
  );
}
