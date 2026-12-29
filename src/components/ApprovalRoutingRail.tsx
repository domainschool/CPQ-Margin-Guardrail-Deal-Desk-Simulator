import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Scale,
  ShieldAlert,
} from 'lucide-react';
import type { ApprovalTier, GuardrailBreach } from '../types/cpq';

interface ApprovalRoutingRailProps {
  approvalTier: ApprovalTier;
  slaHours: number;
  breaches: GuardrailBreach[];
  asc606Flag: boolean;
}

const STAGES: {
  tier: ApprovalTier;
  step: number;
  label: string;
  code: 'AUTO' | 'DIR' | 'CFO';
  sla: string;
}[] = [
  { tier: 'Auto-Approved', step: 1, label: 'AUTO-APPROVE', code: 'AUTO', sla: '0h' },
  { tier: 'Sales Director', step: 2, label: 'SALES DIRECTOR', code: 'DIR', sla: '4h' },
  { tier: 'VP Finance / CFO', step: 3, label: 'VP FINANCE / CFO', code: 'CFO', sla: '48h' },
];

const TIER_INDEX: Record<ApprovalTier, number> = {
  'Auto-Approved': 0,
  'Sales Director': 1,
  'VP Finance / CFO': 2,
};

export function ApprovalRoutingRail({
  approvalTier,
  slaHours,
  breaches,
  asc606Flag,
}: ApprovalRoutingRailProps) {
  const activeIdx = TIER_INDEX[approvalTier];

  const activeColor =
    activeIdx === 0 ? '#10B981' : activeIdx === 1 ? '#F59E0B' : '#F43F5E';

  return (
    <div className="rounded-md border border-white/10 bg-[#111827] p-3">
      {/* Header */}
      <div className="flex items-center justify-between mb-2.5">
        <div className="flex items-center gap-2">
          <h2 className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#94A3B8]">
            Approval Routing Pipeline
          </h2>
          {asc606Flag && (
            <span className="inline-flex items-center gap-1 rounded-sm border border-[#A855F7]/40 bg-[#A855F7]/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.05em] text-[#A855F7]">
              <Scale className="w-3 h-3" strokeWidth={1.5} />
              ASC 606
            </span>
          )}
        </div>
        <div
          className="inline-flex items-center gap-1 rounded-sm border px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums"
          style={{
            borderColor: `${activeColor}55`,
            backgroundColor: `${activeColor}18`,
            color: activeColor,
          }}
        >
          <Clock className="w-3 h-3" strokeWidth={1.5} />
          SLA: {slaHours}H
        </div>
      </div>

      {/* 3-Stage Horizontal Node Rail */}
      <div className="grid grid-cols-3 gap-1.5 mb-3">
        {STAGES.map((stage, idx) => {
          const isCurrent = idx === activeIdx;
          const isPassed = idx < activeIdx;
          const stageColor =
            idx === 0 ? '#10B981' : idx === 1 ? '#F59E0B' : '#F43F5E';

          return (
            <div
              key={stage.code}
              className="relative rounded-md border px-2 py-2 transition-colors"
              style={{
                borderColor: isCurrent
                  ? `${stageColor}80`
                  : isPassed
                    ? 'rgba(255,255,255,0.14)'
                    : 'rgba(255,255,255,0.06)',
                backgroundColor: isCurrent
                  ? `${stageColor}14`
                  : '#0B1120',
              }}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-mono text-[10px] font-semibold text-[#64748B]">
                  {stage.step}. {stage.code}
                </span>
                <span
                  className={`h-1.5 w-1.5 rounded-full ${isCurrent && idx > 0 ? 'animate-pulse' : ''}`}
                  style={{
                    backgroundColor: isCurrent
                      ? stageColor
                      : isPassed
                        ? '#94A3B8'
                        : '#334155',
                  }}
                />
              </div>
              <div
                className="text-[11px] font-semibold truncate"
                style={{
                  color: isCurrent
                    ? '#F8FAFC'
                    : isPassed
                      ? '#94A3B8'
                      : '#64748B',
                }}
              >
                {stage.label}
              </div>
              <div className="font-mono text-[10px] tabular-nums text-[#64748B] mt-0.5">
                Est. {stage.sla}
              </div>
            </div>
          );
        })}
      </div>

      {/* Compact Breach Ledger */}
      <div className="border-t border-white/10 pt-2.5">
        {breaches.length === 0 ? (
          <div className="flex items-center gap-2 rounded-md border border-[#10B981]/30 bg-[#10B981]/10 px-2.5 py-2 text-[12px] text-[#10B981]">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
            <span className="font-medium">
              All corporate guardrails satisfied. Ready for DocuSign.
            </span>
          </div>
        ) : (
          <div className="space-y-1.5">
            {breaches.map((breach) => {
              const isCompliance = breach.severity === 'compliance';
              const isBreach = breach.severity === 'breach';
              const color = isCompliance
                ? '#A855F7'
                : isBreach
                  ? '#F43F5E'
                  : '#F59E0B';

              const Icon = isCompliance
                ? Scale
                : isBreach
                  ? ShieldAlert
                  : AlertTriangle;

              return (
                <div
                  key={breach.id}
                  className="flex items-start gap-2 rounded-md border px-2 py-1.5"
                  style={{
                    borderColor: `${color}35`,
                    backgroundColor: `${color}10`,
                  }}
                >
                  <Icon
                    className="w-3.5 h-3.5 shrink-0 mt-0.5"
                    strokeWidth={1.5}
                    style={{ color }}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span
                        className="font-mono text-[10px] font-semibold uppercase tracking-[0.05em]"
                        style={{ color }}
                      >
                        [{breach.code}]
                      </span>
                      <span className="font-mono text-[11px] text-[#F8FAFC] leading-tight">
                        {breach.message}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

