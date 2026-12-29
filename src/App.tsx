import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  FileText,
  Layers,
  Plus,
  ShieldAlert,
  Sliders,
  Sparkles,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { AboutPage } from './components/AboutPage';
import { ApprovalRoutingRail } from './components/ApprovalRoutingRail';
import { GiveGetPatchCard } from './components/GiveGetPatchCard';
import { GuardrailSlider } from './components/GuardrailSlider';
import { MemoModal } from './components/MemoModal';
import { SCENARIO_PRESETS } from './data/presets';
import { SKU_BY_ID, SKU_PRICE_BOOK } from './data/skuPriceBook';
import {
  applyPatchToQuoteState,
  buildDealDeskMemo,
  evaluateQuote,
  formatCurrency,
} from './engine/cpqEngine';
import type {
  BillingFrequency,
  ContractTermYears,
  GiveGetRecommendation,
  PaymentTerms,
  QuoteState,
} from './types/cpq';

const BILLING_OPTIONS: readonly BillingFrequency[] = [
  'Annual Upfront',
  'Quarterly',
  'Monthly',
];

const PAYMENT_OPTIONS: readonly PaymentTerms[] = [
  'Net-30',
  'Net-45',
  'Net-60',
  'Net-90',
];

const TERM_OPTIONS: readonly ContractTermYears[] = [1, 2, 3];

export function App() {
  const [activeView, setActiveView] = useState<'simulator' | 'about'>(
    'simulator'
  );
  const [quote, setQuote] = useState<QuoteState>(SCENARIO_PRESETS[1].state);
  const [activePresetId, setActivePresetId] = useState<string>(
    SCENARIO_PRESETS[1].id
  );
  const [lastAppliedPatchId, setLastAppliedPatchId] = useState<string | null>(
    null
  );
  const [memoOpen, setMemoOpen] = useState(false);

  const evaluation = useMemo(() => evaluateQuote(quote), [quote]);
  const memoText = useMemo(
    () => buildDealDeskMemo(quote, evaluation),
    [quote, evaluation]
  );

  const availableSkus = useMemo(() => {
    const activeIds = new Set(quote.lineItems.map((l) => l.skuId));
    return SKU_PRICE_BOOK.filter((sku) => !activeIds.has(sku.skuId));
  }, [quote.lineItems]);

  const updateQuote = (updater: (prev: QuoteState) => QuoteState) => {
    setActivePresetId('');
    setLastAppliedPatchId(null);
    setQuote(updater);
  };

  const handleLoadPreset = (presetId: string) => {
    const found = SCENARIO_PRESETS.find((p) => p.id === presetId);
    if (!found) return;
    setActivePresetId(found.id);
    setLastAppliedPatchId(null);
    setQuote(structuredClone(found.state));
  };

  const handleAddSku = (skuId: string) => {
    const sku = SKU_BY_ID.get(skuId);
    if (!sku) return;
    updateQuote((prev) => {
      if (prev.lineItems.some((l) => l.skuId === skuId)) return prev;
      return {
        ...prev,
        lineItems: [
          ...prev.lineItems,
          {
            skuId: sku.skuId,
            quantity: sku.minQty,
            discountPercent: 0,
          },
        ],
      };
    });
  };

  const handleRemoveSku = (skuId: string) => {
    updateQuote((prev) => ({
      ...prev,
      lineItems: prev.lineItems.filter((l) => l.skuId !== skuId),
    }));
  };

  const handleLineChange = (
    skuId: string,
    field: 'quantity' | 'discountPercent',
    value: number
  ) => {
    updateQuote((prev) => ({
      ...prev,
      lineItems: prev.lineItems.map((l) =>
        l.skuId === skuId ? { ...l, [field]: value } : l
      ),
    }));
  };

  const handleApplyPatch = (rec: GiveGetRecommendation) => {
    setActivePresetId('');
    setQuote((prev) => applyPatchToQuoteState(prev, rec.patch));
    setLastAppliedPatchId(rec.id);
  };

  // Margin color & icon logic
  const gmColor =
    evaluation.grossMarginPercent >= 72
      ? '#10B981'
      : evaluation.grossMarginPercent >= 68
        ? '#F59E0B'
        : '#F43F5E';

  const GmIcon =
    evaluation.grossMarginPercent >= 72
      ? CheckCircle2
      : evaluation.grossMarginPercent >= 68
        ? AlertTriangle
        : ShieldAlert;

  const paymentBorderClass =
    quote.paymentTerms === 'Net-60' || quote.paymentTerms === 'Net-90'
      ? 'border-[#F43F5E]/70 text-[#F43F5E]'
      : quote.paymentTerms === 'Net-45'
        ? 'border-[#F59E0B]/70 text-[#F59E0B]'
        : 'border-white/10 text-[#F8FAFC]';

  return (
    <div className="min-h-screen bg-[#020617] text-[#F8FAFC] flex flex-col">
      {/* Top Utility Bar (h-11 = 44px) */}
      <header className="h-11 shrink-0 border-b border-white/10 bg-[#0B1120] px-3 flex items-center justify-between gap-3">
        {/* Left: Brand mark + Product title + Deal Name */}
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="inline-flex h-5 items-center rounded-sm border border-[#3B82F6]/40 bg-[#3B82F6]/15 px-1.5 font-mono text-[10px] font-semibold tracking-[0.06em] text-[#3B82F6]">
              CPQ // GUARDRAIL
            </span>
            <h1 className="hidden xl:block text-[14px] font-semibold tracking-[-0.02em] text-[#F8FAFC] whitespace-nowrap">
              CPQ Margin-Guardrail & Deal-Desk Simulator
            </h1>
          </div>
          <span className="text-white/15 hidden sm:inline">|</span>
          <input
            type="text"
            value={quote.customerName}
            onChange={(e) =>
              updateQuote((prev) => ({ ...prev, customerName: e.target.value }))
            }
            placeholder="Customer / Deal Name..."
            aria-label="Customer Name"
            className="terminal-focus h-7 w-44 sm:w-52 rounded-md border border-white/10 bg-[#020617] px-2 text-[12px] font-medium text-[#F8FAFC] placeholder-[#64748B]"
          />
        </div>

        {/* Center: Scenario Presets (only in Simulator view) */}
        {activeView === 'simulator' && (
          <div className="hidden md:flex items-center gap-1 rounded-md border border-white/10 bg-[#020617] p-0.5">
            {SCENARIO_PRESETS.map((preset) => {
              const isActive = activePresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleLoadPreset(preset.id)}
                  title={preset.description}
                  className={`h-6 rounded-sm px-2 text-[11px] font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-[#1E293B] text-[#F8FAFC] border border-white/15'
                      : 'text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#111827]'
                  }`}
                >
                  {preset.shortLabel}
                </button>
              );
            })}
          </div>
        )}

        {/* Right: View Switcher + Currency + Primary CTA */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center gap-0.5 rounded-md border border-white/10 bg-[#020617] p-0.5">
            <button
              type="button"
              onClick={() => setActiveView('simulator')}
              className={`inline-flex items-center gap-1 h-6 rounded-sm px-2 text-[11px] font-medium transition-colors ${
                activeView === 'simulator'
                  ? 'bg-[#1E293B] text-[#F8FAFC] border border-white/15'
                  : 'text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              <Sliders className="w-3 h-3" strokeWidth={1.5} />
              Simulator
            </button>
            <button
              type="button"
              onClick={() => setActiveView('about')}
              className={`inline-flex items-center gap-1 h-6 rounded-sm px-2 text-[11px] font-medium transition-colors ${
                activeView === 'about'
                  ? 'bg-[#3B82F6]/20 text-[#3B82F6] border border-[#3B82F6]/40'
                  : 'text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              <BookOpen className="w-3 h-3" strokeWidth={1.5} />
              About
            </button>
          </div>
          <span className="hidden sm:inline-flex h-7 items-center rounded-md border border-white/10 bg-[#111827] px-2 font-mono text-[11px] font-semibold text-[#94A3B8]">
            USD $
          </span>
          <button
            type="button"
            onClick={() => setMemoOpen(true)}
            className="terminal-focus inline-flex items-center gap-1.5 h-7 rounded-md bg-[#3B82F6] px-2.5 text-[12px] font-semibold text-[#F8FAFC] hover:bg-[#2563EB] transition-colors"
          >
            <FileText className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span className="hidden sm:inline">Approval Memo</span>
          </button>
        </div>
      </header>

      {activeView === 'about' ? (
        <AboutPage />
      ) : (
        <>
          {/* Mobile Presets Bar */}
          <div className="flex md:hidden items-center gap-1 border-b border-white/10 bg-[#0B1120] px-3 py-1.5 overflow-x-auto">
        {SCENARIO_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => handleLoadPreset(preset.id)}
            className={`h-6 shrink-0 rounded-sm px-2 text-[11px] font-medium ${
              activePresetId === preset.id
                ? 'bg-[#1E293B] text-[#F8FAFC] border border-white/15'
                : 'text-[#94A3B8] border border-white/10 bg-[#020617]'
            }`}
          >
            {preset.shortLabel}
          </button>
        ))}
      </div>

      {/* Primary Workspace: 12-Column Asymmetric Split */}
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-3 p-3 lg:h-[calc(100vh-44px)] lg:overflow-hidden">
        {/* LEFT PANEL (7 Columns — Quote Configurator) */}
        <section className="lg:col-span-7 flex flex-col gap-3 lg:overflow-y-auto pr-0.5">
          {/* Deal Terms Strip */}
          <div className="rounded-md border border-white/10 bg-[#0B1120] p-3">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#94A3B8]">
                Deal Terms & Commercial Structure
              </h2>
              <span className="font-mono text-[10px] text-[#64748B]">
                {evaluation.volumeTierLabel} • Term Buffer: +{evaluation.termBufferPercent}%
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {/* Contract Term */}
              <div>
                <label className="block text-[11px] font-medium text-[#94A3B8] mb-1">
                  Contract Term
                </label>
                <div className="grid grid-cols-3 gap-1 rounded-md border border-white/10 bg-[#020617] p-0.5 h-8">
                  {TERM_OPTIONS.map((yr) => {
                    const active = quote.termYears === yr;
                    return (
                      <button
                        key={yr}
                        type="button"
                        onClick={() =>
                          updateQuote((prev) => ({
                            ...prev,
                            termYears: yr,
                            ramp:
                              yr === 1
                                ? { ...prev.ramp, enabled: false }
                                : prev.ramp,
                          }))
                        }
                        className={`rounded-sm font-mono text-[11px] font-semibold transition-colors ${
                          active
                            ? 'bg-[#3B82F6]/20 text-[#3B82F6] border border-[#3B82F6]/50'
                            : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                        }`}
                      >
                        {yr} Yr
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Billing Frequency */}
              <div>
                <label
                  htmlFor="billing-frequency"
                  className="block text-[11px] font-medium text-[#94A3B8] mb-1"
                >
                  Billing Frequency
                </label>
                <select
                  id="billing-frequency"
                  value={quote.billingFrequency}
                  onChange={(e) =>
                    updateQuote((prev) => ({
                      ...prev,
                      billingFrequency: e.target.value as BillingFrequency,
                    }))
                  }
                  className="terminal-focus h-8 w-full rounded-md border border-white/10 bg-[#020617] px-2 text-[12px] font-medium text-[#F8FAFC]"
                >
                  {BILLING_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              {/* Payment Terms */}
              <div>
                <label
                  htmlFor="payment-terms"
                  className="block text-[11px] font-medium text-[#94A3B8] mb-1"
                >
                  Payment Terms
                </label>
                <select
                  id="payment-terms"
                  value={quote.paymentTerms}
                  onChange={(e) =>
                    updateQuote((prev) => ({
                      ...prev,
                      paymentTerms: e.target.value as PaymentTerms,
                    }))
                  }
                  className={`terminal-focus h-8 w-full rounded-md border bg-[#020617] px-2 font-mono text-[12px] font-semibold ${paymentBorderClass}`}
                >
                  {PAYMENT_OPTIONS.map((opt) => (
                    <option key={opt} value={opt} className="text-[#F8FAFC]">
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Optional Multi-Year Ramp Toggle */}
            {quote.termYears > 1 && (
              <div className="mt-3 pt-2.5 border-t border-white/10">
                <div className="flex items-center justify-between">
                  <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={quote.ramp.enabled}
                      onChange={(e) =>
                        updateQuote((prev) => ({
                          ...prev,
                          ramp: { ...prev.ramp, enabled: e.target.checked },
                        }))
                      }
                      className="h-3.5 w-3.5 rounded-sm border-white/20 bg-[#020617] accent-[#3B82F6]"
                    />
                    <TrendingUp
                      className="w-3.5 h-3.5 text-[#3B82F6]"
                      strokeWidth={1.5}
                    />
                    <span className="text-[12px] font-medium text-[#F8FAFC]">
                      Enable Multi-Year Seat Ramp
                    </span>
                  </label>
                  {quote.ramp.enabled && (
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] text-[#94A3B8]">
                        Annual Uplift:
                      </span>
                      <div className="relative flex items-center">
                        <input
                          type="number"
                          min={0}
                          max={25}
                          value={quote.ramp.annualUpliftPercent}
                          onChange={(e) =>
                            updateQuote((prev) => ({
                              ...prev,
                              ramp: {
                                ...prev.ramp,
                                annualUpliftPercent: Math.max(
                                  0,
                                  Math.min(25, Number(e.target.value) || 0)
                                ),
                              },
                            }))
                          }
                          className="terminal-focus h-7 w-14 rounded-md border border-white/10 bg-[#020617] pl-1.5 pr-4 text-right font-mono text-[12px] tabular-nums text-[#F8FAFC]"
                        />
                        <span className="pointer-events-none absolute right-1.5 font-mono text-[11px] text-[#64748B]">
                          %
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {quote.ramp.enabled && (
                  <div className="mt-2.5 grid grid-cols-3 gap-2">
                    {([1, 2, 3] as const).map((yr) => {
                      if (yr > quote.termYears) return null;
                      const key =
                        yr === 1
                          ? 'year1Seats'
                          : yr === 2
                            ? 'year2Seats'
                            : 'year3Seats';
                      const breakdown = evaluation.rampBreakdown.find(
                        (b) => b.year === yr
                      );
                      return (
                        <div
                          key={yr}
                          className="rounded-md border border-white/10 bg-[#111827] p-2"
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-mono text-[10px] font-semibold uppercase text-[#94A3B8]">
                              Year {yr} Seats
                            </span>
                            {breakdown && (
                              <span className="font-mono text-[10px] tabular-nums text-[#10B981]">
                                GM {breakdown.grossMarginPercent.toFixed(1)}%
                              </span>
                            )}
                          </div>
                          <input
                            type="number"
                            min={10}
                            step={10}
                            value={quote.ramp[key]}
                            onChange={(e) =>
                              updateQuote((prev) => ({
                                ...prev,
                                ramp: {
                                  ...prev.ramp,
                                  [key]: Math.max(1, Number(e.target.value) || 1),
                                },
                              }))
                            }
                            className="terminal-focus h-7 w-full rounded-md border border-white/10 bg-[#020617] px-2 font-mono text-[12px] font-medium tabular-nums text-[#F8FAFC]"
                          />
                          {breakdown && (
                            <div className="mt-1 font-mono text-[10px] tabular-nums text-[#64748B]">
                              Net: {formatCurrency(breakdown.netRevenue)}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* SKU Line-Item Ledger */}
          <div className="rounded-md border border-white/10 bg-[#0B1120] p-3 flex-1 flex flex-col">
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <div className="flex items-center gap-2">
                <Layers className="w-3.5 h-3.5 text-[#94A3B8]" strokeWidth={1.5} />
                <h2 className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#94A3B8]">
                  SKU Line Items ({quote.lineItems.length})
                </h2>
              </div>

              {availableSkus.length > 0 && (
                <div className="flex items-center gap-1.5">
                  <select
                    aria-label="Add SKU to quote"
                    defaultValue=""
                    onChange={(e) => {
                      if (e.target.value) {
                        handleAddSku(e.target.value);
                        e.target.value = '';
                      }
                    }}
                    className="terminal-focus h-7 rounded-md border border-white/15 bg-[#111827] px-2 text-[11px] font-medium text-[#F8FAFC]"
                  >
                    <option value="" disabled>
                      + Add SKU...
                    </option>
                    {availableSkus.map((sku) => (
                      <option key={sku.skuId} value={sku.skuId}>
                        {sku.skuId} — {sku.shortName} (
                        {sku.billingUnit === 'per_seat_month'
                          ? `$${sku.listPrice}/seat/mo`
                          : formatCurrency(sku.listPrice)}
                        )
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* Line Items */}
            <div className="space-y-2">
              {evaluation.lineEvaluations.map((line) => {
                const isServices = line.category === 'One_Time_Services';
                const isAi = line.category === 'Recurring_AI';
                const lineDiscountDollars =
                  line.totalListRevenue - line.totalNetRevenue;
                const hasDepError = line.missingDependencies.length > 0;

                const lineGmColor =
                  line.grossMarginPercent >= 72
                    ? 'text-[#10B981]'
                    : line.grossMarginPercent >= 68
                      ? 'text-[#F59E0B]'
                      : 'text-[#F43F5E]';

                return (
                  <div
                    key={line.skuId}
                    className={`rounded-md border p-2.5 transition-colors ${
                      hasDepError
                        ? 'border-[#F43F5E]/60 bg-[#F43F5E]/5'
                        : 'border-white/10 bg-[#111827] hover:border-white/15'
                    }`}
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center">
                      {/* SKU Identity (4 cols) */}
                      <div className="sm:col-span-4 min-w-0">
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <span className="font-mono text-[11px] font-semibold text-[#F8FAFC]">
                            {line.skuId}
                          </span>
                          {isAi && (
                            <span className="rounded-sm border border-[#818CF8]/40 bg-[#818CF8]/10 px-1 py-0.5 font-mono text-[9px] font-semibold uppercase text-[#818CF8]">
                              HIGH COGS
                            </span>
                          )}
                          {isServices && (
                            <span className="rounded-sm border border-white/15 bg-white/5 px-1 py-0.5 font-mono text-[9px] font-semibold uppercase text-[#94A3B8]">
                              ONE-TIME
                            </span>
                          )}
                        </div>
                        <div className="text-[12px] font-medium text-[#F8FAFC] truncate">
                          {line.name}
                        </div>
                        <div className="font-mono text-[10px] tabular-nums text-[#64748B]">
                          List:{' '}
                          {line.billingUnit === 'per_seat_month'
                            ? `$${line.listPrice}/mo`
                            : formatCurrency(line.listPrice)}{' '}
                          • COGS:{' '}
                          {line.billingUnit === 'per_seat_month'
                            ? `$${line.unitCogs}/mo`
                            : formatCurrency(line.unitCogs)}
                        </div>
                      </div>

                      {/* Quantity (2 cols) */}
                      <div className="sm:col-span-2">
                        <label className="block font-mono text-[9px] uppercase text-[#64748B] mb-0.5">
                          {line.billingUnit === 'per_seat_month'
                            ? quote.ramp.enabled
                              ? 'Y1 Seats'
                              : 'Seats'
                            : 'Units'}
                        </label>
                        <input
                          type="number"
                          min={1}
                          disabled={
                            quote.ramp.enabled &&
                            line.billingUnit === 'per_seat_month'
                          }
                          value={line.quantity}
                          onChange={(e) =>
                            handleLineChange(
                              line.skuId,
                              'quantity',
                              Math.max(1, Number(e.target.value) || 1)
                            )
                          }
                          className="terminal-focus h-7 w-full rounded-md border border-white/10 bg-[#020617] px-2 font-mono text-[12px] font-medium tabular-nums text-[#F8FAFC] disabled:opacity-50"
                        />
                      </div>

                      {/* GuardrailSlider (4 cols) */}
                      <div className="sm:col-span-4">
                        <div className="flex items-center justify-between mb-0.5">
                          <span className="font-mono text-[9px] uppercase text-[#64748B]">
                            Discount
                          </span>
                          <span className="font-mono text-[9px] text-[#64748B]">
                            {isServices ? 'ASC 606 >25%' : 'DIR >15% | CFO >25%'}
                          </span>
                        </div>
                        <GuardrailSlider
                          value={line.discountPercent}
                          max={isServices ? 100 : 50}
                          warnThreshold={isServices ? 10 : 15}
                          breachThreshold={25}
                          dollarImpact={lineDiscountDollars}
                          onChange={(nextVal) =>
                            handleLineChange(line.skuId, 'discountPercent', nextVal)
                          }
                        />
                      </div>

                      {/* Net Total + Line GM% + Remove (2 cols) */}
                      <div className="sm:col-span-2 flex items-center justify-between sm:justify-end gap-2">
                        <div className="text-left sm:text-right">
                          <div className="font-mono text-[12px] font-semibold tabular-nums text-[#F8FAFC]">
                            {formatCurrency(line.totalNetRevenue)}
                          </div>
                          <div
                            className={`font-mono text-[10px] font-semibold tabular-nums ${lineGmColor}`}
                          >
                            GM {line.grossMarginPercent.toFixed(1)}%
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveSku(line.skuId)}
                          aria-label={`Remove ${line.skuId}`}
                          className="terminal-focus rounded-md p-1 text-[#64748B] hover:bg-[#1E293B] hover:text-[#F43F5E]"
                        >
                          <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                        </button>
                      </div>
                    </div>

                    {/* Inline Dependency Banner */}
                    {hasDepError && (
                      <div className="mt-2 flex items-center justify-between gap-2 rounded-sm border border-[#F43F5E]/40 bg-[#F43F5E]/10 px-2 py-1">
                        <div className="flex items-center gap-1.5 text-[11px] text-[#F43F5E]">
                          <ShieldAlert
                            className="w-3.5 h-3.5 shrink-0"
                            strokeWidth={1.5}
                          />
                          <span className="font-mono">
                            Requires {line.missingDependencies.join(', ')}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleAddSku(line.missingDependencies[0])}
                          className="inline-flex items-center gap-1 rounded-sm border border-[#F43F5E]/50 bg-[#F43F5E]/20 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#F8FAFC] hover:bg-[#F43F5E]/30"
                        >
                          <Plus className="w-3 h-3" strokeWidth={1.5} />
                          Add {line.missingDependencies[0]}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}

              {quote.lineItems.length === 0 && (
                <div className="rounded-md border border-dashed border-white/15 bg-[#020617] p-6 text-center text-[12px] text-[#64748B]">
                  No SKUs selected. Use <span className="text-[#F8FAFC]">+ Add SKU</span>{' '}
                  above or load a Scenario Preset to simulate a quote.
                </div>
              )}
            </div>
          </div>
        </section>

        {/* RIGHT PANEL (5 Columns — Live Telemetry & Deal Desk) */}
        <aside className="lg:col-span-5 flex flex-col gap-3 lg:overflow-y-auto pr-0.5">
          {/* 4-Up KPI Telemetry Strip */}
          <div className="grid grid-cols-2 gap-2.5">
            {/* NET ACV */}
            <div className="rounded-md border border-white/10 bg-[#111827] p-3">
              <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#94A3B8] mb-1">
                Net ACV
              </div>
              <div className="font-mono text-[22px] font-semibold leading-tight tracking-[-0.03em] tabular-nums text-[#F8FAFC]">
                {formatCurrency(evaluation.netAcv)}
              </div>
              <div className="mt-1 font-mono text-[10px] tabular-nums text-[#64748B]">
                List ACV: {formatCurrency(evaluation.listAcv)}
              </div>
            </div>

            {/* TOTAL TCV */}
            <div className="rounded-md border border-white/10 bg-[#111827] p-3">
              <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#94A3B8] mb-1">
                Total TCV ({quote.termYears}Y)
              </div>
              <div className="font-mono text-[22px] font-semibold leading-tight tracking-[-0.03em] tabular-nums text-[#F8FAFC]">
                {formatCurrency(evaluation.tcv)}
              </div>
              <div className="mt-1 font-mono text-[10px] tabular-nums text-[#64748B]">
                Sticky COGS: {formatCurrency(evaluation.totalCogs)}
              </div>
            </div>

            {/* BLENDED DISCOUNT */}
            <div className="rounded-md border border-white/10 bg-[#111827] p-3">
              <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#94A3B8] mb-1">
                Blended Discount
              </div>
              <div
                className="font-mono text-[22px] font-semibold leading-tight tracking-[-0.03em] tabular-nums"
                style={{
                  color:
                    evaluation.blendedDiscountPercent > 25
                      ? '#F43F5E'
                      : evaluation.blendedDiscountPercent > 15
                        ? '#F59E0B'
                        : '#F8FAFC',
                }}
              >
                {evaluation.blendedDiscountPercent.toFixed(1)}%
              </div>
              <div className="mt-1 font-mono text-[10px] tabular-nums text-[#64748B]">
                Gross Profit: {formatCurrency(evaluation.grossProfit)}
              </div>
            </div>

            {/* GROSS MARGIN % (Hero Card with 2px dynamic top accent bar) */}
            <div
              className="rounded-md border border-white/10 bg-[#111827] p-3"
              style={{ borderTop: `2px solid ${gmColor}` }}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#94A3B8]">
                  Gross Margin %
                </span>
                <span
                  className="inline-flex items-center gap-1 rounded-sm px-1.5 py-0.5 font-mono text-[10px] font-semibold"
                  style={{
                    backgroundColor: `${gmColor}1A`,
                    color: gmColor,
                  }}
                >
                  <GmIcon className="w-3 h-3" strokeWidth={1.5} />
                  {evaluation.approvalShortCode}
                </span>
              </div>
              <div
                className="font-mono text-[22px] font-semibold leading-tight tracking-[-0.03em] tabular-nums"
                style={{ color: gmColor }}
              >
                {evaluation.grossMarginPercent.toFixed(1)}%
              </div>
              <div className="mt-1 font-mono text-[10px] tabular-nums text-[#64748B]">
                Floor: 72% Auto | 68% Dir
              </div>
            </div>
          </div>

          {/* Approval Routing Pipeline */}
          <ApprovalRoutingRail
            approvalTier={evaluation.approvalTier}
            slaHours={evaluation.slaHours}
            breaches={evaluation.breaches}
            asc606Flag={evaluation.asc606Flag}
          />

          {/* Give-Get Tradeoff Helper */}
          <div className="rounded-md border border-white/10 bg-[#111827] p-3 flex-1">
            <div className="flex items-center justify-between mb-2.5">
              <div className="flex items-center gap-1.5">
                <Sparkles
                  className="w-3.5 h-3.5 text-[#818CF8]"
                  strokeWidth={1.5}
                />
                <h2 className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#94A3B8]">
                  Give-Get Deal Optimizer
                </h2>
              </div>
              <span className="font-mono text-[10px] text-[#64748B]">
                DETERMINISTIC PLAYBOOK
              </span>
            </div>

            {evaluation.recommendations.length === 0 ? (
              <div className="rounded-md border border-white/8 bg-[#0B1120] p-3 text-[12px] text-[#94A3B8]">
                No restructuring required. This quote is within Auto-Approve
                margin and governance guardrails.
              </div>
            ) : (
              <div className="space-y-2.5">
                {evaluation.recommendations.map((rec) => (
                  <GiveGetPatchCard
                    key={rec.id}
                    recommendation={rec}
                    currentGrossMargin={evaluation.grossMarginPercent}
                    applied={lastAppliedPatchId === rec.id}
                    onApply={handleApplyPatch}
                  />
                ))}
              </div>
            )}
          </div>
        </aside>
      </main>
        </>
      )}

      {/* Deal Desk Justification Memo Modal */}
      <MemoModal
        open={memoOpen}
        memoText={memoText}
        onClose={() => setMemoOpen(false)}
      />
    </div>
  );
}

export default App;

