export const VAT_RATE = 0.125;
export const CURRENT_SERVICE_CHARGE_BIMONTHLY = 6.0;
export const REBATE_THRESHOLD_BIMONTHLY = 300.0;
export const REBATE_RATE = 0.35;
/** Highest whole kWh per 2-month bill that stays at or below the $300 rebate cutoff ($299.79 pre-rebate). */
export const REBATE_MAX_KWH_BIMONTHLY = 889;
export const SURCHARGE_EXEMPT_KWH_BIMONTHLY = 2000;

export interface RateTier {
  readonly id: string;
  readonly label: string;
  readonly rangeLabel: string;
  readonly min: number;
  readonly max: number;
  readonly limit: number;
  readonly rate: number;
}

export interface SurchargeTier extends RateTier {
  readonly shortLabel: string;
}

export type TierBreakdownItem<T extends RateTier = RateTier> = T & {
  units: number;
  cost: number;
  active: boolean;
};

export interface LegacyBillConfig {
  cost: number[];
  levels: number[];
}

export interface ActualBillResult {
  kwh: number;
  base: number;
  serviceCharge: number;
  tax: number;
  subtotal: number;
  discount: number;
  rebateEligible: boolean;
  surcharge: number;
  total: number;
  energyBreakdown: TierBreakdownItem<RateTier>[];
  surchargeBreakdown: TierBreakdownItem<SurchargeTier>[];
}

export interface ProposedBillResult extends ActualBillResult {
  surchargeableKwh: number;
  difference: number;
  percentIncrease: number;
}

export interface BillKwhEstimate {
  kwh: number;
  rebateApplied: boolean;
  note: string | null;
}

export const CURRENT_ENERGY_TIERS: readonly RateTier[] = [
  {
    id: "current-t1",
    label: "First 400 kWh",
    rangeLabel: "0 – 400 kWh",
    min: 0,
    max: 400,
    limit: 400,
    rate: 0.26,
  },
  {
    id: "current-t2",
    label: "Next 600 kWh",
    rangeLabel: "401 – 1,000 kWh",
    min: 400,
    max: 1000,
    limit: 600,
    rate: 0.32,
  },
  {
    id: "current-t3",
    label: "Over 1,000 kWh",
    rangeLabel: "Above 1,000 kWh",
    min: 1000,
    max: Infinity,
    limit: Infinity,
    rate: 0.37,
  },
];

export const PROPOSED_SURCHARGE_TIERS: readonly SurchargeTier[] = [
  {
    id: "surcharge-t0",
    label: "Exempt Base",
    rangeLabel: "0 – 2,000 kWh",
    shortLabel: "0–2k",
    min: 0,
    max: 2000,
    limit: 2000,
    rate: 0,
  },
  {
    id: "surcharge-t1",
    label: "Band 1",
    rangeLabel: "2,001 – 2,700 kWh",
    shortLabel: "2k–2.7k",
    min: 2000,
    max: 2700,
    limit: 700,
    rate: 0.85,
  },
  {
    id: "surcharge-t2",
    label: "Band 2",
    rangeLabel: "2,701 – 3,000 kWh",
    shortLabel: "2.7k–3k",
    min: 2700,
    max: 3000,
    limit: 300,
    rate: 1.0,
  },
  {
    id: "surcharge-t3",
    label: "Band 3",
    rangeLabel: "3,001 – 3,500 kWh",
    shortLabel: "3k–3.5k",
    min: 3000,
    max: 3500,
    limit: 500,
    rate: 1.2,
  },
  {
    id: "surcharge-t4",
    label: "Band 4",
    rangeLabel: "3,501 – 6,000 kWh",
    shortLabel: "3.5k–6k",
    min: 3500,
    max: 6000,
    limit: 2500,
    rate: 1.4,
  },
  {
    id: "surcharge-t5",
    label: "Band 5",
    rangeLabel: "Above 6,000 kWh",
    shortLabel: "6k+",
    min: 6000,
    max: Infinity,
    limit: Infinity,
    rate: 1.7,
  },
];

export const sanitizeNumber = (value: number | string | null | undefined): number => {
  const num =
    typeof value === "number"
      ? value
      : parseFloat(String(value ?? "").replace(/,/g, ""));
  if (!Number.isFinite(num) || num < 0) {
    return 0;
  }
  return num;
};

/**
 * Legacy helper retained for backwards compatibility.
 */
export const calculateBill = (
  config: LegacyBillConfig = { cost: [], levels: [] },
  kwh: number | string
): number => {
  const { levels = [], cost = [] } = config;
  let remaining = sanitizeNumber(kwh);
  let invoice = 0;

  for (let i = 0; i < levels.length && remaining > 0; i++) {
    const isLast = i === levels.length - 1;
    const bandUnits = isLast ? remaining : Math.min(remaining, levels[i]);
    invoice += bandUnits * (cost[i] ?? 0);
    remaining -= bandUnits;
  }

  return invoice;
};

export const calculateTieredBreakdown = <T extends RateTier>(
  tiers: readonly T[],
  kwh: number | string
): { total: number; breakdown: TierBreakdownItem<T>[] } => {
  let remaining = sanitizeNumber(kwh);
  let total = 0;

  const breakdown = tiers.map((tier, index) => {
    const isLast = index === tiers.length - 1 || !Number.isFinite(tier.limit);
    const units =
      remaining > 0 ? (isLast ? remaining : Math.min(remaining, tier.limit)) : 0;
    const cost = units * tier.rate;
    remaining = Math.max(0, remaining - units);
    total += cost;

    return {
      ...tier,
      units,
      cost,
      active: units > 0,
    };
  });

  return { total, breakdown };
};

/**
 * Calculates the current (actual) T&TEC residential bill for a bi-monthly cycle.
 */
export const calculateActualBill = (
  bimonthlyKwh: number | string
): ActualBillResult => {
  const kwh = sanitizeNumber(bimonthlyKwh);
  const { total: base, breakdown: energyBreakdown } = calculateTieredBreakdown(
    CURRENT_ENERGY_TIERS,
    kwh
  );
  const serviceCharge = CURRENT_SERVICE_CHARGE_BIMONTHLY;
  const tax = (base + serviceCharge) * VAT_RATE;
  const subtotal = base + serviceCharge + tax;
  const rebateEligible = subtotal <= REBATE_THRESHOLD_BIMONTHLY;
  const discount = rebateEligible ? subtotal * REBATE_RATE : 0;
  const total = subtotal - discount;

  return {
    kwh,
    base,
    serviceCharge,
    tax,
    subtotal,
    discount,
    rebateEligible,
    surcharge: 0,
    total,
    energyBreakdown,
    surchargeBreakdown: [],
  };
};

/**
 * Calculates the proposed bill combining current T&TEC charges with the
 * proposed 2026 Renewable Energy Surcharge on bi-monthly usage above 2,000 kWh.
 */
export const calculateProposedBill = (
  bimonthlyKwh: number | string
): ProposedBillResult => {
  const actual = calculateActualBill(bimonthlyKwh);
  const { total: surcharge, breakdown: surchargeBreakdown } =
    calculateTieredBreakdown(PROPOSED_SURCHARGE_TIERS, actual.kwh);

  const total = actual.total + surcharge;
  const surchargeableKwh = Math.max(
    0,
    actual.kwh - SURCHARGE_EXEMPT_KWH_BIMONTHLY
  );
  const percentIncrease = actual.total > 0 ? (surcharge / actual.total) * 100 : 0;

  return {
    ...actual,
    surcharge,
    surchargeableKwh,
    total,
    difference: surcharge,
    percentIncrease,
    surchargeBreakdown,
  };
};

/**
 * Reverse-calculates estimated bi-monthly kWh from a current bi-monthly T&TEC bill (TTD).
 */
export const estimateKwhFromActualBill = (
  bimonthlyBillAmount: number | string
): BillKwhEstimate => {
  const amount = sanitizeNumber(bimonthlyBillAmount);
  if (amount <= 0) {
    return { kwh: 0, rebateApplied: false, note: null };
  }

  const maxRebatedBill = REBATE_THRESHOLD_BIMONTHLY * (1 - REBATE_RATE); // $195.00
  let subtotal = amount;
  let rebateApplied = false;
  let note: string | null = null;

  if (amount <= maxRebatedBill) {
    subtotal = amount / (1 - REBATE_RATE);
    rebateApplied = true;
  } else if (amount <= REBATE_THRESHOLD_BIMONTHLY) {
    subtotal = amount;
    note =
      "Note: T&TEC bills of $300 or less receive a 35% rebate (bringing them to $195 or less). Showing estimate without rebate.";
  }

  const preTax = subtotal / (1 + VAT_RATE);
  const energyCost = Math.max(0, preTax - CURRENT_SERVICE_CHARGE_BIMONTHLY);

  const tier1MaxCost = 400 * 0.26; // $104
  const tier2MaxCost = tier1MaxCost + 600 * 0.32; // $296

  let kwh = 0;
  if (energyCost <= tier1MaxCost) {
    kwh = energyCost / 0.26;
  } else if (energyCost <= tier2MaxCost) {
    kwh = 400 + (energyCost - tier1MaxCost) / 0.32;
  } else {
    kwh = 1000 + (energyCost - tier2MaxCost) / 0.37;
  }

  return {
    kwh: Math.round(kwh),
    rebateApplied,
    note,
  };
};

export const formatCurrency = (value: number): string => {
  const num = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);
};

export const formatNumber = (value: number, maxDecimals = 0): string => {
  const num = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: maxDecimals,
  }).format(num);
};

/**
 * Computes the savings from reducing usage by `reductionKwh` (defaults to 100 kWh)
 * under the proposed rate structure, giving users an actionable rule of thumb.
 */
export const calculateReductionSavings = (
  bimonthlyKwh: number,
  reductionKwh = 100
): { reducedBy: number; savings: number } => {
  const current = sanitizeNumber(bimonthlyKwh);
  const reducedBy = Math.min(current, sanitizeNumber(reductionKwh));
  if (reducedBy <= 0) {
    return { reducedBy: 0, savings: 0 };
  }
  const before = calculateProposedBill(current).total;
  const after = calculateProposedBill(current - reducedBy).total;
  return {
    reducedBy,
    savings: Math.max(0, before - after),
  };
};
