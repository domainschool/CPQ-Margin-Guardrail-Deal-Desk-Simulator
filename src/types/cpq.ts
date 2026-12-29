export type SkuCategory =
  | 'Recurring_Software'
  | 'Recurring_AI'
  | 'One_Time_Services';

export type BillingUnit = 'per_seat_month' | 'flat_fee';

export type ContractTermYears = 1 | 2 | 3;

export type BillingFrequency = 'Annual Upfront' | 'Quarterly' | 'Monthly';

export type PaymentTerms = 'Net-30' | 'Net-45' | 'Net-60' | 'Net-90';

export type ApprovalTier =
  | 'Auto-Approved'
  | 'Sales Director'
  | 'VP Finance / CFO';

export type SignalSeverity = 'safe' | 'warn' | 'breach' | 'compliance';

export interface SkuItem {
  skuId: string;
  name: string;
  shortName: string;
  category: SkuCategory;
  billingUnit: BillingUnit;
  listPrice: number;
  unitCogs: number;
  minQty: number;
  dependencies: string[];
  description: string;
}

export interface QuoteLineItem {
  skuId: string;
  quantity: number;
  discountPercent: number;
}

export interface RampSchedule {
  enabled: boolean;
  year1Seats: number;
  year2Seats: number;
  year3Seats: number;
  annualUpliftPercent: number;
}

export interface QuoteState {
  customerName: string;
  termYears: ContractTermYears;
  billingFrequency: BillingFrequency;
  paymentTerms: PaymentTerms;
  lineItems: QuoteLineItem[];
  ramp: RampSchedule;
}

export interface VolumeTierRule {
  minSeats: number;
  maxSeats: number | null;
  standardDiscountPercent: number;
  label: string;
}

export interface TermAllowanceRule {
  termYears: ContractTermYears;
  discretionaryBufferPercent: number;
  label: string;
}

export interface ApprovalThreshold {
  tier: ApprovalTier;
  shortCode: 'AUTO' | 'DIR' | 'CFO';
  slaHours: number;
  maxBlendedDiscountPercent: number;
  minGrossMarginPercent: number;
  allowedPaymentTerms: PaymentTerms[];
  maxServicesDiscountPercent: number;
}

export interface LineItemEvaluation {
  skuId: string;
  name: string;
  category: SkuCategory;
  billingUnit: BillingUnit;
  quantity: number;
  discountPercent: number;
  listPrice: number;
  unitCogs: number;
  annualListRevenue: number;
  annualNetRevenue: number;
  totalListRevenue: number;
  totalNetRevenue: number;
  totalCogs: number;
  grossMarginPercent: number;
  missingDependencies: string[];
  belowMinQty: boolean;
}

export interface RampYearBreakdown {
  year: 1 | 2 | 3;
  seats: number;
  upliftMultiplier: number;
  netRevenue: number;
  cogs: number;
  grossMarginPercent: number;
}

export interface GuardrailBreach {
  id: string;
  code: 'MARGIN' | 'DISCOUNT' | 'TERMS' | 'SERVICES' | 'ASC 606' | 'DEPENDENCY';
  severity: Exclude<SignalSeverity, 'safe'>;
  approver: ApprovalTier;
  message: string;
  metricValue: string;
  thresholdValue: string;
}

export interface GiveGetPatchDiff {
  field: string;
  from: string;
  to: string;
  tone: 'safe' | 'warn';
}

export interface GiveGetRecommendation {
  id: string;
  title: string;
  rationale: string;
  projectedGrossMargin: number;
  projectedTier: ApprovalTier;
  projectedSlaHours: number;
  diffs: GiveGetPatchDiff[];
  patch: Partial<QuoteState> & {
    servicesDiscountCap?: number;
    softwareDiscountCap?: number;
  };
}

export interface QuoteEvaluation {
  listAcv: number;
  netAcv: number;
  tcv: number;
  totalListValue: number;
  oneTimeServicesList: number;
  oneTimeServicesNet: number;
  servicesDiscountPercent: number;
  totalCogs: number;
  grossProfit: number;
  blendedDiscountPercent: number;
  grossMarginPercent: number;
  volumeTierLabel: string;
  standardVolumeDiscountPercent: number;
  termBufferPercent: number;
  lineEvaluations: LineItemEvaluation[];
  rampBreakdown: RampYearBreakdown[];
  dependencyErrors: string[];
  breaches: GuardrailBreach[];
  approvalTier: ApprovalTier;
  approvalShortCode: 'AUTO' | 'DIR' | 'CFO';
  slaHours: number;
  asc606Flag: boolean;
  recommendations: GiveGetRecommendation[];
}

export interface ScenarioPreset {
  id: string;
  label: string;
  shortLabel: string;
  description: string;
  state: QuoteState;
}

