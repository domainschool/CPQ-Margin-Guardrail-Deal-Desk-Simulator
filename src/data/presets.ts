import type { ScenarioPreset } from '../types/cpq';

export const SCENARIO_PRESETS: readonly ScenarioPreset[] = [
  {
    id: 'healthy-standard',
    label: 'Healthy Standard Deal',
    shortLabel: 'Healthy Deal',
    description: '100-seat Enterprise deal with disciplined 10% volume discount and Net-30 terms.',
    state: {
      customerName: 'Meridian Logistics Corp',
      termYears: 1,
      billingFrequency: 'Annual Upfront',
      paymentTerms: 'Net-30',
      lineItems: [
        { skuId: 'CORE-ENT', quantity: 100, discountPercent: 10 },
        { skuId: 'ADDON-SSO', quantity: 100, discountPercent: 10 },
        { skuId: 'SVC-IMPL', quantity: 1, discountPercent: 0 },
      ],
      ramp: {
        enabled: false,
        year1Seats: 100,
        year2Seats: 150,
        year3Seats: 200,
        annualUpliftPercent: 5,
      },
    },
  },
  {
    id: 'eoq-panic',
    label: 'EOQ Panic Quote',
    shortLabel: 'EOQ Panic Quote',
    description: '35% off software, waived implementation, and Net-90 terms — triggers CFO & ASC 606.',
    state: {
      customerName: 'Acme Global Holdings',
      termYears: 1,
      billingFrequency: 'Quarterly',
      paymentTerms: 'Net-90',
      lineItems: [
        { skuId: 'CORE-ENT', quantity: 100, discountPercent: 35 },
        { skuId: 'ADDON-AI', quantity: 100, discountPercent: 35 },
        { skuId: 'SVC-IMPL', quantity: 1, discountPercent: 100 },
      ],
      ramp: {
        enabled: false,
        year1Seats: 100,
        year2Seats: 150,
        year3Seats: 200,
        annualUpliftPercent: 5,
      },
    },
  },
  {
    id: 'enterprise-3yr-ramp',
    label: '3-Year Enterprise Expansion',
    shortLabel: '3-Yr Ramp',
    description: '3-year seat ramp (50 → 100 → 150) with 5% annual uplift and AI Copilot bundle.',
    state: {
      customerName: 'Vanguard BioSystems',
      termYears: 3,
      billingFrequency: 'Annual Upfront',
      paymentTerms: 'Net-45',
      lineItems: [
        { skuId: 'CORE-ENT', quantity: 50, discountPercent: 18 },
        { skuId: 'ADDON-AI', quantity: 50, discountPercent: 15 },
        { skuId: 'ADDON-SSO', quantity: 50, discountPercent: 15 },
        { skuId: 'SVC-IMPL', quantity: 1, discountPercent: 10 },
      ],
      ramp: {
        enabled: true,
        year1Seats: 50,
        year2Seats: 100,
        year3Seats: 150,
        annualUpliftPercent: 5,
      },
    },
  },
] as const;

