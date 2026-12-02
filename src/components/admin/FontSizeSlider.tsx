"use client";

import { Minus, Plus, RotateCcw, Type } from "lucide-react";

interface FontSizeSliderProps {
  label: string;
  value?: number;
  defaultValue: number;
  min?: number;
  max?: number;
  step?: number;
  onChange: (next: number) => void;
}

export default function FontSizeSlider({
  label,
  value,
  defaultValue,
  min = 12,
  max = 84,
  step = 1,
  onChange,
}: FontSizeSliderProps) {
  const current = value && value > 0 ? value : defaultValue;

  const clampAndSet = (nextVal: number) => {
    const clamped = Math.min(max, Math.max(min, nextVal));
    onChange(clamped);
  };

  return (
    <div className="p-3 rounded-lg bg-[#030712] border border-slate-800 flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase text-slate-300 font-semibold">
          <Type className="w-3.5 h-3.5 text-cyan-400" />
          <span>{label}</span>
        </span>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => clampAndSet(current - step)}
            disabled={current <= min}
            className="w-6 h-6 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 flex items-center justify-center disabled:opacity-40 cursor-pointer"
            title="Decrease font size"
          >
            <Minus className="w-3 h-3" />
          </button>

          <span className="min-w-[44px] text-center px-2 py-0.5 rounded bg-cyan-950/60 border border-cyan-500/30 text-[11px] font-mono text-cyan-300 font-bold">
            {current}px
          </span>

          <button
            type="button"
            onClick={() => clampAndSet(current + step)}
            disabled={current >= max}
            className="w-6 h-6 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 flex items-center justify-center disabled:opacity-40 cursor-pointer"
            title="Increase font size"
          >
            <Plus className="w-3 h-3" />
          </button>

          <button
            type="button"
            onClick={() => onChange(defaultValue)}
            className="ml-1 px-2 py-0.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[10px] font-mono text-slate-400 hover:text-white inline-flex items-center gap-1 cursor-pointer"
            title="Reset to default size"
          >
            <RotateCcw className="w-2.5 h-2.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={current}
        onChange={(e) => clampAndSet(parseInt(e.target.value, 10))}
        className="w-full accent-cyan-400 cursor-pointer"
      />
    </div>
  );
}
