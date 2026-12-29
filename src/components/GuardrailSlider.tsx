import { useState } from 'react';
import { formatCurrency } from '../engine/cpqEngine';

interface GuardrailSliderProps {
  value: number;
  max?: number;
  warnThreshold?: number;
  breachThreshold?: number;
  dollarImpact: number;
  disabled?: boolean;
  onChange: (nextValue: number) => void;
}

export function GuardrailSlider({
  value,
  max = 50,
  warnThreshold = 15,
  breachThreshold = 25,
  dollarImpact,
  disabled = false,
  onChange,
}: GuardrailSliderProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const clamped = Math.min(max, Math.max(0, value));
  const fillPercent = (clamped / max) * 100;
  const warnPos = (warnThreshold / max) * 100;
  const breachPos = (breachThreshold / max) * 100;

  const fillColor =
    clamped > breachThreshold
      ? '#F43F5E'
      : clamped > warnThreshold
        ? '#F59E0B'
        : '#3B82F6';

  const inputBorderColor =
    clamped > breachThreshold
      ? 'border-[#F43F5E]/50 text-[#F43F5E]'
      : clamped > warnThreshold
        ? 'border-[#F59E0B]/50 text-[#F59E0B]'
        : 'border-white/10 text-[#F8FAFC]';

  return (
    <div
      className={`flex items-center gap-2 ${disabled ? 'opacity-40 cursor-not-allowed' : ''}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="relative flex-1 flex items-center h-6">
        {/* Hover/Drag $ impact tooltip */}
        {(isHovered || isDragging) && !disabled && (
          <div
            className="pointer-events-none absolute -top-6 z-20 -translate-x-1/2 whitespace-nowrap rounded-sm border border-white/15 bg-[#0F172A] px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums text-[#F8FAFC]"
            style={{ left: `${Math.min(92, Math.max(8, fillPercent))}%` }}
          >
            -{formatCurrency(dollarImpact)}
          </div>
        )}

        {/* Base 4px track */}
        <div className="relative w-full h-1 rounded-sm bg-[#1E293B] overflow-visible">
          {/* Filled track */}
          <div
            className="absolute inset-y-0 left-0 rounded-sm transition-colors duration-100"
            style={{
              width: `${fillPercent}%`,
              backgroundColor: fillColor,
            }}
          />

          {/* Threshold notch markers */}
          {warnThreshold < max && (
            <div
              className="pointer-events-none absolute -top-1 h-3 w-px bg-[#F59E0B]/60"
              style={{ left: `${warnPos}%` }}
              title={`Sales Director threshold (${warnThreshold}%)`}
            />
          )}
          {breachThreshold < max && (
            <div
              className="pointer-events-none absolute -top-1 h-3 w-px bg-[#F43F5E]/70"
              style={{ left: `${breachPos}%` }}
              title={`VP Finance / CFO threshold (${breachThreshold}%)`}
            />
          )}
        </div>

        {/* Native range input overlaid */}
        <input
          type="range"
          min={0}
          max={max}
          step={1}
          value={clamped}
          disabled={disabled}
          onMouseDown={() => setIsDragging(true)}
          onMouseUp={() => setIsDragging(false)}
          onTouchStart={() => setIsDragging(true)}
          onTouchEnd={() => setIsDragging(false)}
          onChange={(e) => onChange(Number(e.target.value))}
          aria-label="Line item discount percentage"
          className="guardrail-range absolute inset-0 w-full h-full m-0"
        />
      </div>

      {/* Synced right-aligned monospace numeric input */}
      <div className="relative flex items-center">
        <input
          type="number"
          min={0}
          max={max}
          value={clamped}
          disabled={disabled}
          onChange={(e) => {
            const parsed = Number(e.target.value);
            if (!Number.isNaN(parsed)) {
              onChange(Math.min(max, Math.max(0, parsed)));
            }
          }}
          className={`terminal-focus h-7 w-14 rounded-md border bg-[#020617] pl-1.5 pr-4 text-right font-mono text-[12px] font-medium tabular-nums ${inputBorderColor}`}
        />
        <span className="pointer-events-none absolute right-1.5 font-mono text-[11px] text-[#64748B]">
          %
        </span>
      </div>
    </div>
  );
}

