import type { TermAllowanceRule, VolumeTierRule } from '../types/cpq';

export const VOLUME_TIER_RULES: readonly VolumeTierRule[] = [
  {
    minSeats: 0,
    maxSeats: 99,
    standardDiscountPercent: 0,
    label: 'Standard (<100 seats)',
  },
  {
    minSeats: 100,
    maxSeats: 249,
    standardDiscountPercent: 10,
    label: 'Volume Tier I (100–249 seats)',
  },
  {
    minSeats: 250,
    maxSeats: null,
    standardDiscountPercent: 15,
    label: 'Volume Tier II (250+ seats)',
  },
] as const;

export const TERM_ALLOWANCE_RULES: readonly TermAllowanceRule[] = [
  {
    termYears: 1,
    discretionaryBufferPercent: 0,
    label: '1-Year Standard',
  },
  {
    termYears: 2,
    discretionaryBufferPercent: 5,
    label: '2-Year (+5% Buffer)',
  },
  {
    termYears: 3,
    discretionaryBufferPercent: 8,
    label: '3-Year (+8% Buffer)',
  },
] as const;

