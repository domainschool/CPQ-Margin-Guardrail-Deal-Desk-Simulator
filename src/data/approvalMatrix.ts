import type { ApprovalThreshold } from '../types/cpq';

export const APPROVAL_MATRIX: readonly ApprovalThreshold[] = [
  {
    tier: 'Auto-Approved',
    shortCode: 'AUTO',
    slaHours: 0,
    maxBlendedDiscountPercent: 15,
    minGrossMarginPercent: 72,
    allowedPaymentTerms: ['Net-30'],
    maxServicesDiscountPercent: 10,
  },
  {
    tier: 'Sales Director',
    shortCode: 'DIR',
    slaHours: 4,
    maxBlendedDiscountPercent: 25,
    minGrossMarginPercent: 68,
    allowedPaymentTerms: ['Net-30', 'Net-45'],
    maxServicesDiscountPercent: 25,
  },
  {
    tier: 'VP Finance / CFO',
    shortCode: 'CFO',
    slaHours: 48,
    maxBlendedDiscountPercent: 100,
    minGrossMarginPercent: 0,
    allowedPaymentTerms: ['Net-30', 'Net-45', 'Net-60', 'Net-90'],
    maxServicesDiscountPercent: 100,
  },
] as const;

export const ASC_606_SERVICES_DISCOUNT_THRESHOLD = 25;
export const MARGIN_FLOOR_AUTO = 72;
export const MARGIN_FLOOR_DIRECTOR = 68;
export const DISCOUNT_CAP_AUTO = 15;
export const DISCOUNT_CAP_DIRECTOR = 25;

