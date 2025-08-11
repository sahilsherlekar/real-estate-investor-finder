"use client";
import * as React from "react";

export function Slider({ value, onValueChange, min=0, max=100, step=1 }: { value: number[]; onValueChange: (v: number[]) => void; min?: number; max?: number; step?: number }) {
  const v = value?.[0] ?? 0;
  return (
    <input
      type="range"
      min={min} max={max} step={step}
      value={v}
      onChange={(e) => onValueChange([Number(e.target.value)])}
      className="w-full accent-primary"
    />
  );
}
