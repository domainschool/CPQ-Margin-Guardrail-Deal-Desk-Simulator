import { ArrowRight, Check, Sparkles } from 'lucide-react';
import type { GiveGetRecommendation } from '../types/cpq';

interface GiveGetPatchCardProps {
  recommendation: GiveGetRecommendation;
  currentGrossMargin: number;
  applied: boolean;
  onApply: (recommendation: GiveGetRecommendation) => void;
}

export function GiveGetPatchCard({
  recommendation,
  currentGrossMargin,
  applied,
  onApply,
}: GiveGetPatchCardProps) {
  return (
    <div className="rounded-md border border-white/10 bg-[#0B1120] p-3 transition-colors hover:border-[#818CF8]/60">
      {/* Header */}
      <div className="flex items-start justify-between gap-2 mb-1.5">
        <div className="flex items-center gap-1.5 min-w-0">
          <Sparkles
            className="w-3.5 h-3.5 shrink-0 text-[#818CF8]"
            strokeWidth={1.5}
          />
          <h3 className="text-[12px] font-semibold text-[#F8FAFC] truncate">
            {recommendation.title}
          </h3>
        </div>
        <span className="shrink-0 rounded-sm border border-[#10B981]/35 bg-[#10B981]/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums text-[#10B981]">
          GM {currentGrossMargin.toFixed(1)}% → {recommendation.projectedGrossMargin.toFixed(1)}%
        </span>
      </div>

      <p className="text-[12px] text-[#94A3B8] mb-2 leading-snug">
        {recommendation.rationale}
      </p>

      {/* Compact Diff Table */}
      <div className="rounded-sm border border-white/8 bg-[#020617] px-2 py-1.5 mb-2.5 space-y-1">
        {recommendation.diffs.map((diff) => (
          <div
            key={diff.field}
            className="flex items-center justify-between font-mono text-[11px] tabular-nums"
          >
            <span className="text-[#94A3B8]">{diff.field}</span>
            <span className="flex items-center gap-1.5">
              <span className="text-[#64748B] line-through">{diff.from}</span>
              <ArrowRight className="w-3 h-3 text-[#64748B]" strokeWidth={1.5} />
              <span
                className={
                  diff.tone === 'safe' ? 'text-[#10B981]' : 'text-[#F59E0B]'
                }
              >
                {diff.to}
              </span>
            </span>
          </div>
        ))}
      </div>

      {/* Footer Action */}
      <div className="flex items-center justify-between">
        <span className="font-mono text-[10px] uppercase tracking-[0.05em] text-[#64748B]">
          Target: {recommendation.projectedTier} ({recommendation.projectedSlaHours}h)
        </span>
        <button
          type="button"
          onClick={() => onApply(recommendation)}
          className={`terminal-focus inline-flex items-center gap-1 h-7 rounded-md border px-2.5 font-mono text-[11px] font-semibold transition-colors ${
            applied
              ? 'border-[#10B981]/50 bg-[#10B981]/15 text-[#10B981]'
              : 'border-[#818CF8]/40 bg-[#818CF8]/10 text-[#818CF8] hover:bg-[#818CF8]/20'
          }`}
        >
          {applied ? (
            <>
              <Check className="w-3.5 h-3.5" strokeWidth={1.5} />
              Patch Applied
            </>
          ) : (
            'Apply Patch'
          )}
        </button>
      </div>
    </div>
  );
}

