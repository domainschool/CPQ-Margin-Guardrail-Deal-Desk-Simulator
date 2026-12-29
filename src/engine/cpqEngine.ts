import {
  ASC_606_SERVICES_DISCOUNT_THRESHOLD,
  DISCOUNT_CAP_AUTO,
  DISCOUNT_CAP_DIRECTOR,
  MARGIN_FLOOR_AUTO,
  MARGIN_FLOOR_DIRECTOR,
} from '../data/approvalMatrix';
import { TERM_ALLOWANCE_RULES, VOLUME_TIER_RULES } from '../data/discountRules';
import { SKU_BY_ID } from '../data/skuPriceBook';
import type {
  ApprovalTier,
  GiveGetRecommendation,
  GuardrailBreach,
  LineItemEvaluation,
  QuoteEvaluation,
  QuoteState,
  RampYearBreakdown,
} from '../types/cpq';

const TIER_RANK: Record<ApprovalTier, number> = {
  'Auto-Approved': 0,
  'Sales Director': 1,
  'VP Finance / CFO': 2,
};

function tierToShortCode(tier: ApprovalTier): 'AUTO' | 'DIR' | 'CFO' {
  if (tier === 'Auto-Approved') return 'AUTO';
  if (tier === 'Sales Director') return 'DIR';
  return 'CFO';
}

function tierToSlaHours(tier: ApprovalTier): number {
  if (tier === 'Auto-Approved') return 0;
  if (tier === 'Sales Director') return 4;
  return 48;
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

function getCoreSeatCount(state: QuoteState): number {
  const coreLine = state.lineItems.find(
    (item) => item.skuId === 'CORE-ENT' || item.skuId === 'CORE-PRO'
  );
  if (state.ramp.enabled && state.termYears > 1) {
    return Math.max(
      state.ramp.year1Seats,
      state.ramp.year2Seats,
      state.termYears === 3 ? state.ramp.year3Seats : 0
    );
  }
  return coreLine ? coreLine.quantity : 0;
}

function evaluateCoreMath(state: QuoteState): Omit<QuoteEvaluation, 'recommendations'> {
  const selectedSkuIds = new Set(state.lineItems.map((l) => l.skuId));
  const useRamp = state.ramp.enabled && state.termYears > 1;
  const upliftRate = Math.max(0, state.ramp.annualUpliftPercent) / 100;

  const yearSeats: [number, number, number] = [
    Math.max(1, state.ramp.year1Seats),
    Math.max(1, state.ramp.year2Seats),
    Math.max(1, state.ramp.year3Seats),
  ];

  const lineEvaluations: LineItemEvaluation[] = [];
  const dependencyErrors: string[] = [];

  let totalRecurringList = 0;
  let totalRecurringNet = 0;
  let totalRecurringCogs = 0;
  let oneTimeServicesList = 0;
  let oneTimeServicesNet = 0;
  let oneTimeServicesCogs = 0;

  const yearRevenueAcc: number[] = Array.from({ length: state.termYears }, () => 0);
  const yearCogsAcc: number[] = Array.from({ length: state.termYears }, () => 0);

  for (const item of state.lineItems) {
    const sku = SKU_BY_ID.get(item.skuId);
    if (!sku) continue;

    const missingDependencies = sku.dependencies.filter(
      (depId) => !selectedSkuIds.has(depId)
    );
    for (const dep of missingDependencies) {
      dependencyErrors.push(`${sku.skuId} requires ${dep}`);
    }

    const discountFactor = 1 - Math.min(100, Math.max(0, item.discountPercent)) / 100;
    const qty = Math.max(1, item.quantity);

    if (sku.billingUnit === 'per_seat_month') {
      let lineTotalList = 0;
      let lineTotalNet = 0;
      let lineTotalCogs = 0;

      for (let yr = 0; yr < state.termYears; yr++) {
        const seatsForYear = useRamp ? yearSeats[yr] : qty;
        const upliftMultiplier = useRamp ? Math.pow(1 + upliftRate, yr) : 1;
        const yrList = seatsForYear * sku.listPrice * 12 * upliftMultiplier;
        const yrNet = yrList * discountFactor;
        // Sticky COGS: discounting never lowers unit COGS
        const yrCogs = seatsForYear * sku.unitCogs * 12;

        lineTotalList += yrList;
        lineTotalNet += yrNet;
        lineTotalCogs += yrCogs;

        yearRevenueAcc[yr] += yrNet;
        yearCogsAcc[yr] += yrCogs;
      }

      totalRecurringList += lineTotalList;
      totalRecurringNet += lineTotalNet;
      totalRecurringCogs += lineTotalCogs;

      const lineGm =
        lineTotalNet > 0 ? ((lineTotalNet - lineTotalCogs) / lineTotalNet) * 100 : 0;

      lineEvaluations.push({
        skuId: sku.skuId,
        name: sku.name,
        category: sku.category,
        billingUnit: sku.billingUnit,
        quantity: useRamp ? yearSeats[0] : qty,
        discountPercent: item.discountPercent,
        listPrice: sku.listPrice,
        unitCogs: sku.unitCogs,
        annualListRevenue: round2(lineTotalList / state.termYears),
        annualNetRevenue: round2(lineTotalNet / state.termYears),
        totalListRevenue: round2(lineTotalList),
        totalNetRevenue: round2(lineTotalNet),
        totalCogs: round2(lineTotalCogs),
        grossMarginPercent: round2(lineGm),
        missingDependencies,
        belowMinQty: (useRamp ? yearSeats[0] : qty) < sku.minQty,
      });
    } else {
      // One-Time Services (flat fee in Year 1)
      const lineTotalList = qty * sku.listPrice;
      const lineTotalNet = lineTotalList * discountFactor;
      const lineTotalCogs = qty * sku.unitCogs;

      oneTimeServicesList += lineTotalList;
      oneTimeServicesNet += lineTotalNet;
      oneTimeServicesCogs += lineTotalCogs;

      yearRevenueAcc[0] += lineTotalNet;
      yearCogsAcc[0] += lineTotalCogs;

      const lineGm =
        lineTotalNet > 0 ? ((lineTotalNet - lineTotalCogs) / lineTotalNet) * 100 : -100;

      lineEvaluations.push({
        skuId: sku.skuId,
        name: sku.name,
        category: sku.category,
        billingUnit: sku.billingUnit,
        quantity: qty,
        discountPercent: item.discountPercent,
        listPrice: sku.listPrice,
        unitCogs: sku.unitCogs,
        annualListRevenue: round2(lineTotalList),
        annualNetRevenue: round2(lineTotalNet),
        totalListRevenue: round2(lineTotalList),
        totalNetRevenue: round2(lineTotalNet),
        totalCogs: round2(lineTotalCogs),
        grossMarginPercent: round2(lineGm),
        missingDependencies,
        belowMinQty: qty < sku.minQty,
      });
    }
  }

  const totalListValue = totalRecurringList + oneTimeServicesList;
  const tcv = totalRecurringNet + oneTimeServicesNet;
  const totalCogs = totalRecurringCogs + oneTimeServicesCogs;
  const grossProfit = tcv - totalCogs;

  const listAcv = totalRecurringList / state.termYears;
  const netAcv = totalRecurringNet / state.termYears;

  const blendedDiscountPercent =
    totalListValue > 0 ? ((totalListValue - tcv) / totalListValue) * 100 : 0;

  const grossMarginPercent = tcv > 0 ? ((tcv - totalCogs) / tcv) * 100 : 0;

  const servicesDiscountPercent =
    oneTimeServicesList > 0
      ? ((oneTimeServicesList - oneTimeServicesNet) / oneTimeServicesList) * 100
      : 0;

  const rampBreakdown: RampYearBreakdown[] = [];
  if (useRamp) {
    for (let yr = 0; yr < state.termYears; yr++) {
      const rev = yearRevenueAcc[yr];
      const cogs = yearCogsAcc[yr];
      const gm = rev > 0 ? ((rev - cogs) / rev) * 100 : 0;
      rampBreakdown.push({
        year: (yr + 1) as 1 | 2 | 3,
        seats: yearSeats[yr],
        upliftMultiplier: round2(Math.pow(1 + upliftRate, yr)),
        netRevenue: round2(rev),
        cogs: round2(cogs),
        grossMarginPercent: round2(gm),
      });
    }
  }

  // Volume & Term Allowance Metadata
  const maxSeats = getCoreSeatCount(state);
  const volumeRule =
    VOLUME_TIER_RULES.find(
      (r) => maxSeats >= r.minSeats && (r.maxSeats === null || maxSeats <= r.maxSeats)
    ) ?? VOLUME_TIER_RULES[0];

  const termRule =
    TERM_ALLOWANCE_RULES.find((r) => r.termYears === state.termYears) ??
    TERM_ALLOWANCE_RULES[0];

  // Evaluate Approval Matrix Guardrails
  const breaches: GuardrailBreach[] = [];
  let highestTier: ApprovalTier = 'Auto-Approved';

  const escalateTo = (tier: ApprovalTier) => {
    if (TIER_RANK[tier] > TIER_RANK[highestTier]) {
      highestTier = tier;
    }
  };

  // 1. Gross Margin check
  if (tcv > 0) {
    if (grossMarginPercent < MARGIN_FLOOR_DIRECTOR) {
      escalateTo('VP Finance / CFO');
      breaches.push({
        id: 'margin-cfo',
        code: 'MARGIN',
        severity: 'breach',
        approver: 'VP Finance / CFO',
        message: `Gross Margin ${round2(grossMarginPercent).toFixed(1)}% is below ${MARGIN_FLOOR_DIRECTOR.toFixed(1)}% CFO floor`,
        metricValue: `${round2(grossMarginPercent).toFixed(1)}%`,
        thresholdValue: `>= ${MARGIN_FLOOR_DIRECTOR}%`,
      });
    } else if (grossMarginPercent < MARGIN_FLOOR_AUTO) {
      escalateTo('Sales Director');
      breaches.push({
        id: 'margin-dir',
        code: 'MARGIN',
        severity: 'warn',
        approver: 'Sales Director',
        message: `Gross Margin ${round2(grossMarginPercent).toFixed(1)}% is below ${MARGIN_FLOOR_AUTO.toFixed(1)}% Auto-Approve floor`,
        metricValue: `${round2(grossMarginPercent).toFixed(1)}%`,
        thresholdValue: `>= ${MARGIN_FLOOR_AUTO}%`,
      });
    }
  }

  // 2. Blended Discount check
  if (blendedDiscountPercent > DISCOUNT_CAP_DIRECTOR) {
    escalateTo('VP Finance / CFO');
    breaches.push({
      id: 'discount-cfo',
      code: 'DISCOUNT',
      severity: 'breach',
      approver: 'VP Finance / CFO',
      message: `Blended Discount ${round2(blendedDiscountPercent).toFixed(1)}% exceeds ${DISCOUNT_CAP_DIRECTOR}% Director cap`,
      metricValue: `${round2(blendedDiscountPercent).toFixed(1)}%`,
      thresholdValue: `<= ${DISCOUNT_CAP_DIRECTOR}%`,
    });
  } else if (blendedDiscountPercent > DISCOUNT_CAP_AUTO) {
    escalateTo('Sales Director');
    breaches.push({
      id: 'discount-dir',
      code: 'DISCOUNT',
      severity: 'warn',
      approver: 'Sales Director',
      message: `Blended Discount ${round2(blendedDiscountPercent).toFixed(1)}% exceeds ${DISCOUNT_CAP_AUTO}% Auto-Approve cap`,
      metricValue: `${round2(blendedDiscountPercent).toFixed(1)}%`,
      thresholdValue: `<= ${DISCOUNT_CAP_AUTO}%`,
    });
  }

  // 3. Payment Terms check
  if (state.paymentTerms === 'Net-60' || state.paymentTerms === 'Net-90') {
    escalateTo('VP Finance / CFO');
    breaches.push({
      id: 'terms-cfo',
      code: 'TERMS',
      severity: 'breach',
      approver: 'VP Finance / CFO',
      message: `Payment Terms ${state.paymentTerms} triggers Treasury / CFO working-capital review`,
      metricValue: state.paymentTerms,
      thresholdValue: 'Net-30',
    });
  } else if (state.paymentTerms === 'Net-45') {
    escalateTo('Sales Director');
    breaches.push({
      id: 'terms-dir',
      code: 'TERMS',
      severity: 'warn',
      approver: 'Sales Director',
      message: 'Payment Terms Net-45 requires Sales Director sign-off',
      metricValue: 'Net-45',
      thresholdValue: 'Net-30',
    });
  }

  // 4. One-Time Services Discount & ASC 606 check
  const asc606Flag =
    oneTimeServicesList > 0 &&
    servicesDiscountPercent > ASC_606_SERVICES_DISCOUNT_THRESHOLD;

  if (asc606Flag) {
    escalateTo('VP Finance / CFO');
    breaches.push({
      id: 'asc606-flag',
      code: 'ASC 606',
      severity: 'compliance',
      approver: 'VP Finance / CFO',
      message: `Services discounted ${round2(servicesDiscountPercent).toFixed(0)}% (>25%) — triggers ASC 606 SSP revenue reallocation`,
      metricValue: `${round2(servicesDiscountPercent).toFixed(0)}%`,
      thresholdValue: '<= 25%',
    });
  } else if (oneTimeServicesList > 0 && servicesDiscountPercent > 10) {
    escalateTo('Sales Director');
    breaches.push({
      id: 'services-dir',
      code: 'SERVICES',
      severity: 'warn',
      approver: 'Sales Director',
      message: `Services discount ${round2(servicesDiscountPercent).toFixed(0)}% exceeds 10% standard allowance`,
      metricValue: `${round2(servicesDiscountPercent).toFixed(0)}%`,
      thresholdValue: '<= 10%',
    });
  }

  // 5. SKU Dependency errors
  for (const depErr of dependencyErrors) {
    escalateTo('VP Finance / CFO');
    breaches.push({
      id: `dep-${depErr}`,
      code: 'DEPENDENCY',
      severity: 'breach',
      approver: 'VP Finance / CFO',
      message: `Invalid SKU Bundle: ${depErr}`,
      metricValue: 'MISSING',
      thresholdValue: 'REQUIRED',
    });
  }

  return {
    listAcv: round2(listAcv),
    netAcv: round2(netAcv),
    tcv: round2(tcv),
    totalListValue: round2(totalListValue),
    oneTimeServicesList: round2(oneTimeServicesList),
    oneTimeServicesNet: round2(oneTimeServicesNet),
    servicesDiscountPercent: round2(servicesDiscountPercent),
    totalCogs: round2(totalCogs),
    grossProfit: round2(grossProfit),
    blendedDiscountPercent: round2(blendedDiscountPercent),
    grossMarginPercent: round2(grossMarginPercent),
    volumeTierLabel: volumeRule.label,
    standardVolumeDiscountPercent: volumeRule.standardDiscountPercent,
    termBufferPercent: termRule.discretionaryBufferPercent,
    lineEvaluations,
    rampBreakdown,
    dependencyErrors,
    breaches,
    approvalTier: highestTier,
    approvalShortCode: tierToShortCode(highestTier),
    slaHours: tierToSlaHours(highestTier),
    asc606Flag,
  };
}

export function applyPatchToQuoteState(
  state: QuoteState,
  patch: GiveGetRecommendation['patch']
): QuoteState {
  const { servicesDiscountCap, softwareDiscountCap, ...directPatch } = patch;
  const nextLineItems = state.lineItems.map((item) => {
    const sku = SKU_BY_ID.get(item.skuId);
    if (!sku) return item;
    if (
      sku.category === 'One_Time_Services' &&
      servicesDiscountCap !== undefined &&
      item.discountPercent > servicesDiscountCap
    ) {
      return { ...item, discountPercent: servicesDiscountCap };
    }
    if (
      sku.category !== 'One_Time_Services' &&
      softwareDiscountCap !== undefined &&
      item.discountPercent > softwareDiscountCap
    ) {
      return { ...item, discountPercent: softwareDiscountCap };
    }
    return item;
  });

  return {
    ...state,
    ...directPatch,
    lineItems: nextLineItems,
  };
}

function buildGiveGetRecommendations(
  state: QuoteState,
  baseEval: Omit<QuoteEvaluation, 'recommendations'>
): GiveGetRecommendation[] {
  if (baseEval.approvalTier === 'Auto-Approved') {
    return [];
  }

  const recs: GiveGetRecommendation[] = [];

  // Option 1: Fast-Track to Auto-Approve (Green)
  const greenPatch: GiveGetRecommendation['patch'] = {
    paymentTerms: 'Net-30',
    billingFrequency: 'Annual Upfront',
    softwareDiscountCap: 15,
    servicesDiscountCap: 10,
  };
  const greenState = applyPatchToQuoteState(state, greenPatch);
  const greenEval = evaluateCoreMath(greenState);

  const greenDiffs: GiveGetRecommendation['diffs'] = [];
  if (state.paymentTerms !== 'Net-30') {
    greenDiffs.push({
      field: 'Payment Terms',
      from: state.paymentTerms,
      to: 'Net-30',
      tone: 'safe',
    });
  }
  if (state.billingFrequency !== 'Annual Upfront') {
    greenDiffs.push({
      field: 'Billing',
      from: state.billingFrequency,
      to: 'Annual Upfront',
      tone: 'safe',
    });
  }
  if (baseEval.blendedDiscountPercent > 15) {
    greenDiffs.push({
      field: 'Software Disc Cap',
      from: `${baseEval.blendedDiscountPercent.toFixed(1)}%`,
      to: '<= 15%',
      tone: 'safe',
    });
  }
  if (baseEval.servicesDiscountPercent > 10) {
    greenDiffs.push({
      field: 'Services Disc',
      from: `${baseEval.servicesDiscountPercent.toFixed(0)}%`,
      to: '<= 10%',
      tone: 'safe',
    });
  }

  if (greenDiffs.length > 0) {
    recs.push({
      id: 'fast-track-auto',
      title: 'Fast-Track to Auto-Approve (0h SLA)',
      rationale:
        'Restore Net-30 Annual Upfront billing and align discounts within standard Auto-Approve guardrails to eliminate Deal Desk wait time.',
      projectedGrossMargin: greenEval.grossMarginPercent,
      projectedTier: greenEval.approvalTier,
      projectedSlaHours: greenEval.slaHours,
      diffs: greenDiffs,
      patch: greenPatch,
    });
  }

  // Option 2: Multi-Year Give-Get (Drop CFO -> Director 4h SLA)
  if (baseEval.approvalTier === 'VP Finance / CFO') {
    const dirPatch: GiveGetRecommendation['patch'] = {
      termYears: state.termYears < 2 ? 2 : state.termYears,
      paymentTerms: state.paymentTerms === 'Net-60' || state.paymentTerms === 'Net-90' ? 'Net-45' : state.paymentTerms,
      softwareDiscountCap: 22,
      servicesDiscountCap: 20,
    };
    const dirState = applyPatchToQuoteState(state, dirPatch);
    const dirEval = evaluateCoreMath(dirState);

    const dirDiffs: GiveGetRecommendation['diffs'] = [];
    if (state.termYears < 2) {
      dirDiffs.push({
        field: 'Contract Term',
        from: `${state.termYears} Yr`,
        to: '2 Yrs',
        tone: 'safe',
      });
    }
    if (state.paymentTerms === 'Net-60' || state.paymentTerms === 'Net-90') {
      dirDiffs.push({
        field: 'Payment Terms',
        from: state.paymentTerms,
        to: 'Net-45',
        tone: 'warn',
      });
    }
    if (baseEval.servicesDiscountPercent > 20) {
      dirDiffs.push({
        field: 'Services Disc',
        from: `${baseEval.servicesDiscountPercent.toFixed(0)}%`,
        to: '20% (Clears ASC 606)',
        tone: 'safe',
      });
    }
    if (baseEval.blendedDiscountPercent > 22) {
      dirDiffs.push({
        field: 'Software Disc Cap',
        from: `${baseEval.blendedDiscountPercent.toFixed(1)}%`,
        to: '22%',
        tone: 'warn',
      });
    }

    if (dirDiffs.length > 0 && TIER_RANK[dirEval.approvalTier] < TIER_RANK[baseEval.approvalTier]) {
      recs.push({
        id: 'give-get-director',
        title: '2-Year Give-Get: Bypass CFO Bottleneck',
        rationale:
          'Trade a 2-year commitment and cap services discount at 20% to clear the ASC 606 flag and drop approval from 48h CFO to 4h Sales Director.',
        projectedGrossMargin: dirEval.grossMarginPercent,
        projectedTier: dirEval.approvalTier,
        projectedSlaHours: dirEval.slaHours,
        diffs: dirDiffs,
        patch: dirPatch,
      });
    }
  }

  return recs;
}

export function evaluateQuote(state: QuoteState): QuoteEvaluation {
  const baseEval = evaluateCoreMath(state);
  const recommendations = buildGiveGetRecommendations(state, baseEval);
  return {
    ...baseEval,
    recommendations,
  };
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function buildDealDeskMemo(
  state: QuoteState,
  evaluation: QuoteEvaluation
): string {
  const lines = [
    `*DEAL DESK APPROVAL MEMO — ${state.customerName || 'Untitled Account'}*`,
    `--------------------------------------------------`,
    `• *Approval Tier:* ${evaluation.approvalTier} (SLA: ${evaluation.slaHours}h)`,
    `• *Contract:* ${state.termYears}-Year | ${state.billingFrequency} | ${state.paymentTerms}`,
    `• *Net ACV:* ${formatCurrency(evaluation.netAcv)} | *Total TCV:* ${formatCurrency(evaluation.tcv)}`,
    `• *Blended Discount:* ${evaluation.blendedDiscountPercent.toFixed(1)}% | *Gross Margin:* ${evaluation.grossMarginPercent.toFixed(1)}%`,
    `• *Total Sticky COGS:* ${formatCurrency(evaluation.totalCogs)}`,
    ``,
    `*SKU Breakdown:*`,
    ...evaluation.lineEvaluations.map(
      (l) =>
        `  - ${l.skuId} (${l.name}): ${l.quantity} units @ ${l.discountPercent}% off → ${formatCurrency(l.totalNetRevenue)} Net (GM: ${l.grossMarginPercent.toFixed(1)}%)`
    ),
  ];

  if (evaluation.breaches.length > 0) {
    lines.push(``, `*Triggered Guardrails (${evaluation.breaches.length}):*`);
    for (const b of evaluation.breaches) {
      lines.push(`  - [${b.code}] ${b.message}`);
    }
  } else {
    lines.push(``, `*Guardrail Status:* All corporate guardrails satisfied. Ready for DocuSign.`);
  }

  if (evaluation.asc606Flag) {
    lines.push(
      ``,
      `*ASC 606 Accounting Note:* One-Time Services discounted >25%. Revenue Accounting SSP reallocation required prior to booking.`
    );
  }

  return lines.join('\n');
}

