import { useMemo, useState } from "react";
import { RadioGroup } from "@headlessui/react";
import {
  BanknotesIcon,
  BoltIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon,
} from "@heroicons/react/24/outline";
import {
  CURRENT_ENERGY_TIERS,
  CURRENT_SERVICE_CHARGE_BIMONTHLY,
  PROPOSED_SURCHARGE_TIERS,
  REBATE_RATE,
  REBATE_THRESHOLD_BIMONTHLY,
  SURCHARGE_EXEMPT_KWH_BIMONTHLY,
  VAT_RATE,
  calculateActualBill,
  calculateProposedBill,
  estimateKwhFromActualBill,
  formatCurrency,
  formatNumber,
  sanitizeNumber,
  type RateTier,
} from "./utilities";

type InputMode = "kwh" | "bill";
type DetailTab = "breakdown" | "schedule" | "guide";

interface FrequencyOption {
  readonly value: "bimonthly" | "monthly";
  readonly label: string;
  readonly periodLabel: string;
  readonly priceSuffix: string;
  readonly divisor: 1 | 2;
}

interface UsagePreset {
  readonly kwh: number;
  readonly label: string;
}

const FREQUENCIES: readonly FrequencyOption[] = [
  {
    value: "bimonthly",
    label: "Bi-monthly",
    periodLabel: "per 2 months",
    priceSuffix: "/ 2 mos",
    divisor: 1,
  },
  {
    value: "monthly",
    label: "Monthly",
    periodLabel: "per month (est.)",
    priceSuffix: "/ mo",
    divisor: 2,
  },
];

const USAGE_PRESETS: readonly UsagePreset[] = [
  { kwh: 800, label: "800 kWh" },
  { kwh: 1500, label: "1,500 kWh" },
  { kwh: 2500, label: "2,500 kWh" },
  { kwh: 3500, label: "3,500 kWh" },
  { kwh: 6500, label: "6,500 kWh" },
];

const SLIDER_MAX_KWH = 7000;
const EXEMPT_STOP_PCT = (SURCHARGE_EXEMPT_KWH_BIMONTHLY / SLIDER_MAX_KWH) * 100;

function classNames(
  ...classes: Array<string | false | null | undefined>
): string {
  return classes.filter(Boolean).join(" ");
}

function getBandFillPercent(tier: RateTier, kwh: number): number {
  if (kwh <= tier.min) return 0;
  if (!Number.isFinite(tier.max)) {
    return Math.min(100, ((kwh - tier.min) / 1500) * 100);
  }
  if (kwh >= tier.max) return 100;
  return ((kwh - tier.min) / (tier.max - tier.min)) * 100;
}

export default function Calculation() {
  const [inputMode, setInputMode] = useState<InputMode>("kwh");
  const [kwhInput, setKwhInput] = useState<string>("2500");
  const [billInput, setBillInput] = useState<string>("964.13");
  const [frequency, setFrequency] = useState<FrequencyOption>(FREQUENCIES[0]);
  const [activeTab, setActiveTab] = useState<DetailTab>("breakdown");

  const billEstimate = useMemo(
    () => estimateKwhFromActualBill(billInput),
    [billInput]
  );

  const bimonthlyKwh = useMemo(() => {
    if (inputMode === "bill") {
      return billEstimate.kwh;
    }
    return sanitizeNumber(kwhInput);
  }, [inputMode, kwhInput, billEstimate.kwh]);

  const actualBill = useMemo(
    () => calculateActualBill(bimonthlyKwh),
    [bimonthlyKwh]
  );

  const proposedBill = useMemo(
    () => calculateProposedBill(bimonthlyKwh),
    [bimonthlyKwh]
  );

  const divisor = frequency.divisor;
  const hasSurcharge = proposedBill.surcharge > 0;
  const remainingExemptKwh = Math.max(
    0,
    SURCHARGE_EXEMPT_KWH_BIMONTHLY - bimonthlyKwh
  );

  const actualTotalDisplay = actualBill.total / divisor;
  const proposedTotalDisplay = proposedBill.total / divisor;
  const surchargeDisplay = proposedBill.surcharge / divisor;

  const actualEffectiveRate =
    bimonthlyKwh > 0 ? actualBill.total / bimonthlyKwh : 0;
  const proposedEffectiveRate =
    bimonthlyKwh > 0 ? proposedBill.total / bimonthlyKwh : 0;

  const baseSharePct =
    proposedBill.total > 0
      ? (actualBill.total / proposedBill.total) * 100
      : 100;
  const surchargeSharePct = Math.max(0, 100 - baseSharePct);

  const sliderValue = Math.min(bimonthlyKwh, SLIDER_MAX_KWH);
  const sliderFillPct = (sliderValue / SLIDER_MAX_KWH) * 100;

  const sliderTrackBackground = useMemo(() => {
    const safeFillEnd = Math.min(sliderFillPct, EXEMPT_STOP_PCT);
    if (sliderFillPct <= EXEMPT_STOP_PCT) {
      return `linear-gradient(to right, #15803d 0%, #15803d ${safeFillEnd}%, #d1fae5 ${safeFillEnd}%, #d1fae5 ${EXEMPT_STOP_PCT}%, #e2e8f0 ${EXEMPT_STOP_PCT}%, #e2e8f0 100%)`;
    }
    return `linear-gradient(to right, #15803d 0%, #15803d ${EXEMPT_STOP_PCT}%, #d97706 ${EXEMPT_STOP_PCT}%, #d97706 ${sliderFillPct}%, #e2e8f0 ${sliderFillPct}%, #e2e8f0 100%)`;
  }, [sliderFillPct]);

  const handleModeSwitch = (nextMode: InputMode) => {
    if (nextMode === inputMode) return;
    if (nextMode === "bill") {
      setBillInput(actualBill.total.toFixed(2));
    } else {
      setKwhInput(String(Math.round(bimonthlyKwh)));
    }
    setInputMode(nextMode);
  };

  const handleKwhChange = (raw: string) => {
    if (raw === "" || /^\d*\.?\d*$/.test(raw)) {
      setKwhInput(raw);
    }
  };

  const handleBillChange = (raw: string) => {
    if (raw === "" || /^\d*\.?\d{0,2}$/.test(raw)) {
      setBillInput(raw);
    }
  };

  const handleSliderChange = (value: string) => {
    setInputMode("kwh");
    setKwhInput(value);
  };

  const handlePresetClick = (kwh: number) => {
    setInputMode("kwh");
    setKwhInput(String(kwh));
  };

  return (
    <div className="min-h-screen bg-canvas text-ink">
      {/* Compact Header */}
      <header className="bg-white border-b border-slate-200/90">
        <div className="max-w-6xl px-4 py-5 mx-auto sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-xl">
              <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-[28px] leading-tight">
                T&amp;TEC Bill Calculator
              </h1>
              <p className="mt-1 text-sm text-ink-muted sm:text-base">
                Compare your current residential bill with the proposed
                surcharge rates.
              </p>
            </div>

            {/* Period Toggle */}
            <div className="self-start sm:self-center">
              <RadioGroup
                value={frequency}
                onChange={setFrequency}
                className="inline-grid grid-cols-2 p-1 rounded-xl bg-slate-100 ring-1 ring-inset ring-slate-200"
              >
                <RadioGroup.Label className="sr-only">
                  Billing display period
                </RadioGroup.Label>
                {FREQUENCIES.map((option) => (
                  <RadioGroup.Option
                    key={option.value}
                    value={option}
                    className={({ checked }) =>
                      classNames(
                        checked
                          ? "bg-utility text-white shadow-sm"
                          : "text-ink-muted hover:text-ink",
                        "min-h-[40px] flex items-center justify-center px-4 text-sm font-semibold rounded-lg cursor-pointer transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-utility focus-visible:ring-offset-2"
                      )
                    }
                  >
                    <span>{option.label}</span>
                  </RadioGroup.Option>
                ))}
              </RadioGroup>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl px-4 py-6 mx-auto space-y-8 sm:px-6 lg:px-8 lg:py-8">
        {/* Primary Above-the-Fold Workbench: Controls (Left) + Verdict Sheet (Right) */}
        <section
          aria-label="Bill calculator workbench"
          className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start"
        >
          {/* Left Column: Usage Input Controls */}
          <div className="p-5 bg-white border rounded-2xl border-slate-200/90 shadow-sm sm:p-6 lg:col-span-5 lg:sticky lg:top-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-ink">Your usage</h2>
              <span className="text-xs font-medium text-ink-muted">
                2-month T&amp;TEC bill
              </span>
            </div>

            {/* Input Mode Switcher */}
            <div
              className="grid grid-cols-2 gap-1 p-1 mt-3 rounded-xl bg-slate-100"
              role="tablist"
              aria-label="Input method"
            >
              <button
                type="button"
                role="tab"
                aria-selected={inputMode === "kwh"}
                onClick={() => handleModeSwitch("kwh")}
                className={classNames(
                  inputMode === "kwh"
                    ? "bg-white text-ink shadow-sm ring-1 ring-slate-200/80"
                    : "text-ink-muted hover:text-ink",
                  "min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 text-sm font-semibold rounded-lg cursor-pointer transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-utility focus-visible:ring-offset-1"
                )}
              >
                <BoltIcon className="w-4 h-4 text-utility" aria-hidden="true" />
                Enter kWh used
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={inputMode === "bill"}
                onClick={() => handleModeSwitch("bill")}
                className={classNames(
                  inputMode === "bill"
                    ? "bg-white text-ink shadow-sm ring-1 ring-slate-200/80"
                    : "text-ink-muted hover:text-ink",
                  "min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 text-sm font-semibold rounded-lg cursor-pointer transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-utility focus-visible:ring-offset-1"
                )}
              >
                <BanknotesIcon
                  className="w-4 h-4 text-utility"
                  aria-hidden="true"
                />
                Enter current bill ($)
              </button>
            </div>

            {/* Numeric Input */}
            <div className="mt-5">
              {inputMode === "kwh" ? (
                <div>
                  <label
                    htmlFor="kwh-input"
                    className="block text-sm font-medium text-ink"
                  >
                    Bi-monthly electricity used (kWh)
                  </label>
                  <div className="relative mt-1.5">
                    <input
                      id="kwh-input"
                      name="kwh"
                      type="text"
                      inputMode="decimal"
                      value={kwhInput}
                      onChange={(e) => handleKwhChange(e.target.value)}
                      placeholder="2500"
                      className="block w-full py-3.5 pl-4 pr-32 text-2xl font-bold tracking-tight tabular-nums text-ink bg-white border border-slate-300 rounded-xl placeholder:text-slate-400 focus:outline-none focus:border-utility focus:ring-2 focus:ring-utility/25"
                    />
                    <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none">
                      <span className="text-sm font-medium text-ink-muted">
                        kWh / 2 mos
                      </span>
                    </div>
                  </div>
                  <p className="mt-2 text-xs text-ink-muted tabular-nums">
                    About{" "}
                    <strong className="font-semibold text-ink">
                      {formatNumber(bimonthlyKwh / 2, 0)} kWh/month
                    </strong>{" "}
                    or {formatNumber(bimonthlyKwh / 60, 1)} kWh/day.
                  </p>
                </div>
              ) : (
                <div>
                  <label
                    htmlFor="bill-input"
                    className="block text-sm font-medium text-ink"
                  >
                    Current bi-monthly T&amp;TEC bill (TT$)
                  </label>
                  <div className="relative mt-1.5">
                    <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
                      <span className="text-lg font-semibold text-ink-muted">
                        TT$
                      </span>
                    </div>
                    <input
                      id="bill-input"
                      name="bill"
                      type="text"
                      inputMode="decimal"
                      value={billInput}
                      onChange={(e) => handleBillChange(e.target.value)}
                      placeholder="964.13"
                      className="block w-full py-3.5 pl-14 pr-24 text-2xl font-bold tracking-tight tabular-nums text-ink bg-white border border-slate-300 rounded-xl placeholder:text-slate-400 focus:outline-none focus:border-utility focus:ring-2 focus:ring-utility/25"
                    />
                    <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none">
                      <span className="text-sm font-medium text-ink-muted">
                        / 2 mos
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 mt-2 text-xs">
                    <span className="font-medium text-ink-muted tabular-nums">
                      Estimated usage:{" "}
                      <strong className="font-semibold text-ink">
                        {formatNumber(billEstimate.kwh)} kWh
                      </strong>{" "}
                      / 2 mos
                    </span>
                    {billEstimate.rebateApplied && (
                      <span className="inline-flex items-center px-2 py-0.5 font-semibold text-emerald-800 bg-emerald-50 rounded-md ring-1 ring-inset ring-emerald-200">
                        Includes 35% rebate
                      </span>
                    )}
                  </div>
                  {billEstimate.note && (
                    <p className="mt-1.5 text-xs text-amber-800">
                      {billEstimate.note}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Two-Zone Range Slider with 2,000 kWh Threshold */}
            <div className="mt-6">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-medium text-ink-muted">
                  Adjust usage
                </span>
                <span className="font-semibold tabular-nums text-ink">
                  {formatNumber(bimonthlyKwh, 0)} kWh
                  {bimonthlyKwh > SLIDER_MAX_KWH ? " (above slider)" : ""}
                </span>
              </div>

              <div className="relative py-2">
                <input
                  type="range"
                  aria-label="Bi-monthly kWh slider"
                  min={0}
                  max={SLIDER_MAX_KWH}
                  step={50}
                  value={sliderValue}
                  onChange={(e) => handleSliderChange(e.target.value)}
                  style={{ background: sliderTrackBackground }}
                  className="utility-slider w-full h-2 rounded-full"
                />
                {/* 2,000 kWh Threshold Tick */}
                <div
                  className="relative h-5 mt-1 text-[11px] font-medium select-none tabular-nums"
                  aria-hidden="true"
                >
                  <span className="absolute left-0 text-slate-400">0</span>
                  <span
                    className="absolute -translate-x-1/2 font-semibold text-emerald-700 whitespace-nowrap"
                    style={{ left: `${EXEMPT_STOP_PCT}%` }}
                  >
                    2,000 exempt
                  </span>
                  <span className="absolute right-0 text-slate-400">
                    7,000+
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Household Presets */}
            <div className="pt-4 mt-4 border-t border-slate-100">
              <span className="block text-xs font-medium text-ink-muted mb-2.5">
                Try a common bi-monthly usage
              </span>
              <div className="flex flex-wrap gap-2">
                {USAGE_PRESETS.map((preset) => {
                  const isSelected = Math.round(bimonthlyKwh) === preset.kwh;
                  return (
                    <button
                      key={preset.kwh}
                      type="button"
                      onClick={() => handlePresetClick(preset.kwh)}
                      className={classNames(
                        isSelected
                          ? "bg-utility text-white border-utility"
                          : "bg-slate-50 text-ink border-slate-200 hover:bg-slate-100 hover:border-slate-300",
                        "min-h-[40px] px-3 text-xs font-semibold tabular-nums rounded-lg border cursor-pointer transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-utility focus-visible:ring-offset-1"
                      )}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Compact Rule Note */}
            <p className="mt-4 pt-3.5 border-t border-slate-100 text-xs leading-relaxed text-ink-muted">
              Your first <strong className="text-ink">2,000 kWh</strong> per
              bi-monthly bill always has{" "}
              <strong className="text-ink">$0 surcharge</strong>. Bills of{" "}
              <strong className="text-ink">$300 or less</strong> automatically
              receive the 35% rebate.
            </p>
          </div>

          {/* Right Column: Hero Statement Sheet (The Answer First) */}
          <div
            aria-live="polite"
            className="bg-white border rounded-2xl border-slate-200/90 shadow-sm overflow-hidden lg:col-span-7"
          >
            {/* Semantic Top Accent Rule */}
            <div
              className={classNames(
                hasSurcharge ? "bg-amber-500" : "bg-emerald-600",
                "h-1.5 w-full transition-colors duration-200 motion-reduce:transition-none"
              )}
              aria-hidden="true"
            />

            {/* Hero Numbers: Current vs Proposed */}
            <div className="p-5 sm:p-6">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-0 sm:divide-x sm:divide-slate-200">
                {/* Current Bill */}
                <div className="sm:pr-6">
                  <h2 className="text-sm font-medium text-ink-muted">
                    Current T&amp;TEC bill
                  </h2>
                  <div className="flex items-baseline gap-1.5 mt-1.5">
                    <span className="text-3xl font-bold tracking-tight tabular-nums text-ink sm:text-4xl">
                      TT${formatCurrency(actualTotalDisplay)}
                    </span>
                    <span className="text-sm font-medium text-ink-muted">
                      {frequency.priceSuffix}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 mt-1.5 text-xs text-ink-muted tabular-nums">
                    <span>Avg TT${actualEffectiveRate.toFixed(2)}/kWh</span>
                    {actualBill.rebateEligible && (
                      <span className="inline-flex items-center px-2 py-0.5 font-semibold text-emerald-800 bg-emerald-50 rounded-md ring-1 ring-inset ring-emerald-200">
                        35% rebate applied
                      </span>
                    )}
                  </div>
                </div>

                {/* Proposed Bill */}
                <div className="pt-4 border-t border-slate-100 sm:pt-0 sm:border-t-0 sm:pl-6">
                  <h2 className="text-sm font-medium text-ink-muted">
                    Proposed bill
                  </h2>
                  <div className="flex items-baseline gap-1.5 mt-1.5">
                    <span
                      className={classNames(
                        hasSurcharge ? "text-amber-800" : "text-emerald-800",
                        "text-3xl font-bold tracking-tight tabular-nums sm:text-4xl"
                      )}
                    >
                      TT${formatCurrency(proposedTotalDisplay)}
                    </span>
                    <span className="text-sm font-medium text-ink-muted">
                      {frequency.priceSuffix}
                    </span>
                  </div>
                  <div className="mt-1.5 text-xs text-ink-muted tabular-nums">
                    Avg TT${proposedEffectiveRate.toFixed(2)}/kWh
                    {hasSurcharge && (
                      <span className="ml-2 font-semibold text-amber-800">
                        (+{proposedBill.percentIncrease.toFixed(1)}%)
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Difference Verdict Strip */}
            {hasSurcharge ? (
              <div className="flex flex-col gap-2 px-5 py-4 border-y border-amber-200/80 bg-amber-50 sm:px-6 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-2.5">
                  <ExclamationTriangleIcon
                    className="w-5 h-5 text-amber-700 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-sm font-bold text-amber-950 tabular-nums sm:text-base">
                      +TT${formatCurrency(surchargeDisplay)} extra{" "}
                      {frequency.periodLabel} (+
                      {proposedBill.percentIncrease.toFixed(1)}%)
                    </p>
                    <p className="text-xs text-amber-900/85 mt-0.5 tabular-nums">
                      <strong>
                        {formatNumber(proposedBill.surchargeableKwh, 0)} kWh
                      </strong>{" "}
                      exceeds the 2,000 kWh exempt limit.
                      {frequency.value === "bimonthly"
                        ? ` Equals +TT$${formatCurrency(
                            proposedBill.surcharge / 2
                          )} per month.`
                        : ` Equals +TT$${formatCurrency(
                            proposedBill.surcharge
                          )} per bi-monthly bill.`}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-start gap-2.5 px-5 py-4 border-y border-emerald-200/80 bg-emerald-50 sm:px-6">
                <CheckCircleIcon
                  className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-sm font-bold text-emerald-950 sm:text-base">
                    No proposed surcharge applies (TT$0.00 extra)
                  </p>
                  <p className="text-xs text-emerald-900/85 mt-0.5 tabular-nums">
                    Your {formatNumber(bimonthlyKwh, 0)} kWh bi-monthly usage is
                    within the 2,000 kWh exempt limit
                    {remainingExemptKwh > 0
                      ? ` (${formatNumber(remainingExemptKwh, 0)} kWh remaining before surcharge starts).`
                      : " (right at the threshold)."}
                  </p>
                </div>
              </div>
            )}

            {/* Proportional Cost Split + Clean Itemized Statement */}
            <div className="p-5 space-y-5 sm:p-6">
              {/* Cost Composition Bar */}
              <div>
                <div className="flex items-center justify-between text-xs font-medium text-ink-muted mb-2 tabular-nums">
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      className="w-2.5 h-2.5 rounded-sm bg-utility inline-block"
                      aria-hidden="true"
                    />
                    Regular T&amp;TEC bill ({baseSharePct.toFixed(0)}%)
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      className="w-2.5 h-2.5 rounded-sm bg-amber-500 inline-block"
                      aria-hidden="true"
                    />
                    Proposed surcharge ({surchargeSharePct.toFixed(0)}%)
                  </span>
                </div>
                <div
                  className="flex w-full h-3 overflow-hidden rounded-full bg-slate-100"
                  role="img"
                  aria-label={`Bill composition: ${baseSharePct.toFixed(
                    0
                  )}% regular T&TEC bill, ${surchargeSharePct.toFixed(
                    0
                  )}% proposed surcharge`}
                >
                  <div
                    className="h-full bg-utility transition-all duration-200 motion-reduce:transition-none"
                    style={{ width: `${baseSharePct}%` }}
                  />
                  {surchargeSharePct > 0 && (
                    <div
                      className="h-full bg-amber-500 transition-all duration-200 motion-reduce:transition-none"
                      style={{ width: `${surchargeSharePct}%` }}
                    />
                  )}
                </div>
              </div>

              {/* Statement Line Items */}
              <div>
                <h3 className="text-xs font-semibold text-ink-muted mb-2.5">
                  Bill breakdown ({frequency.periodLabel})
                </h3>
                <dl className="divide-y divide-slate-100 text-sm tabular-nums">
                  <div className="flex items-center justify-between py-2">
                    <dt className="text-ink-muted">Energy charge</dt>
                    <dd className="font-medium text-ink">
                      TT${formatCurrency(actualBill.base / divisor)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-2">
                    <dt className="text-ink-muted">Customer service charge</dt>
                    <dd className="font-medium text-ink">
                      TT${formatCurrency(actualBill.serviceCharge / divisor)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-2">
                    <dt className="text-ink-muted">VAT (12.5%)</dt>
                    <dd className="font-medium text-ink">
                      TT${formatCurrency(actualBill.tax / divisor)}
                    </dd>
                  </div>
                  {actualBill.discount > 0 && (
                    <div className="flex items-center justify-between py-2 text-emerald-800">
                      <dt className="font-medium">
                        35% rebate (bi-monthly ≤ ${REBATE_THRESHOLD_BIMONTHLY})
                      </dt>
                      <dd className="font-semibold">
                        -TT${formatCurrency(actualBill.discount / divisor)}
                      </dd>
                    </div>
                  )}
                  <div className="flex items-center justify-between py-2.5 font-semibold text-ink">
                    <dt>Current T&amp;TEC total</dt>
                    <dd>TT${formatCurrency(actualTotalDisplay)}</dd>
                  </div>
                  <div
                    className={classNames(
                      hasSurcharge ? "text-amber-900" : "text-emerald-800",
                      "flex items-center justify-between py-2.5 font-semibold"
                    )}
                  >
                    <dt>Proposed renewable energy surcharge</dt>
                    <dd>
                      {hasSurcharge
                        ? `+TT$${formatCurrency(surchargeDisplay)}`
                        : "TT$0.00"}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between pt-3 text-base font-bold text-ink">
                    <dt>Proposed total</dt>
                    <dd>TT${formatCurrency(proposedTotalDisplay)}</dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        </section>

        {/* Progressive Disclosure Section: Deep Dive Tabs */}
        <section
          aria-label="Detailed rate breakdown and guide"
          className="bg-white border rounded-2xl border-slate-200/90 shadow-sm overflow-hidden"
        >
          <div
            role="tablist"
            aria-label="Calculation details"
            className="flex overflow-x-auto border-b border-slate-200 bg-slate-50/70 px-2 pt-2 gap-1"
          >
            {(
              [
                { id: "breakdown", label: "Tier-by-tier math" },
                { id: "schedule", label: "Rate schedule" },
                { id: "guide", label: "How to read your bill" },
              ] as const
            ).map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={classNames(
                    isActive
                      ? "bg-white text-utility border-slate-200 border-b-white -mb-px"
                      : "text-ink-muted hover:text-ink border-transparent",
                    "min-h-[44px] px-4 text-sm font-semibold rounded-t-xl border whitespace-nowrap cursor-pointer transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-utility focus-visible:ring-inset"
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="p-5 sm:p-6">
            {/* Tab 1: Live Tier-by-Tier Math */}
            {activeTab === "breakdown" && (
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
                {/* Surcharge Tiers */}
                <div>
                  <div className="flex items-baseline justify-between gap-2 mb-3">
                    <h2 className="text-base font-semibold text-ink">
                      Proposed surcharge by tier
                    </h2>
                    <span className="text-xs text-ink-muted">
                      Assessed bi-monthly
                    </span>
                  </div>

                  {frequency.value === "monthly" && (
                    <p className="mb-3 text-xs text-ink-muted tabular-nums">
                      Brackets are evaluated on your{" "}
                      <strong>{formatNumber(bimonthlyKwh, 0)} kWh</strong>{" "}
                      bi-monthly total, with costs shown divided by 2.
                    </p>
                  )}

                  <div className="space-y-2.5">
                    {proposedBill.surchargeBreakdown.map((tier) => {
                      const fillPct = getBandFillPercent(tier, bimonthlyKwh);
                      const isExempt = tier.rate === 0;
                      const isActive = tier.units > 0;

                      return (
                        <div
                          key={tier.id}
                          className={classNames(
                            isActive
                              ? "bg-slate-50/90 border-slate-200"
                              : "bg-white border-slate-100 opacity-60",
                            "p-3 border rounded-xl"
                          )}
                        >
                          <div className="flex items-center justify-between gap-2 text-sm tabular-nums">
                            <span className="font-medium text-ink">
                              {tier.rangeLabel}
                            </span>
                            <span
                              className={classNames(
                                isExempt
                                  ? "text-emerald-800"
                                  : isActive
                                  ? "text-amber-900"
                                  : "text-ink-muted",
                                "font-semibold"
                              )}
                            >
                              {isExempt
                                ? "TT$0.00"
                                : `+TT$${formatCurrency(tier.cost / divisor)}`}
                            </span>
                          </div>
                          <div className="w-full h-1.5 mt-2 overflow-hidden rounded-full bg-slate-200">
                            <div
                              className={classNames(
                                isExempt ? "bg-emerald-600" : "bg-amber-500",
                                "h-full rounded-full transition-all duration-200 motion-reduce:transition-none"
                              )}
                              style={{ width: `${fillPct}%` }}
                            />
                          </div>
                          <div className="flex items-center justify-between mt-1.5 text-xs text-ink-muted tabular-nums">
                            <span>
                              {formatNumber(tier.units / divisor, 1)} kWh in
                              this band
                            </span>
                            <span>
                              {isExempt
                                ? "Exempt ($0.00/kWh)"
                                : `$${tier.rate.toFixed(2)}/kWh`}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Current T&TEC Energy Tiers */}
                <div>
                  <div className="flex items-baseline justify-between gap-2 mb-3">
                    <h2 className="text-base font-semibold text-ink">
                      Current T&amp;TEC energy tiers
                    </h2>
                    <span className="text-xs text-ink-muted">
                      Base energy charge
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {actualBill.energyBreakdown.map((tier) => {
                      const fillPct = getBandFillPercent(tier, bimonthlyKwh);
                      const isActive = tier.units > 0;

                      return (
                        <div
                          key={tier.id}
                          className={classNames(
                            isActive
                              ? "bg-slate-50/90 border-slate-200"
                              : "bg-white border-slate-100 opacity-60",
                            "p-3 border rounded-xl"
                          )}
                        >
                          <div className="flex items-center justify-between gap-2 text-sm tabular-nums">
                            <span className="font-medium text-ink">
                              {tier.rangeLabel}
                            </span>
                            <span className="font-semibold text-ink">
                              TT${formatCurrency(tier.cost / divisor)}
                            </span>
                          </div>
                          <div className="w-full h-1.5 mt-2 overflow-hidden rounded-full bg-slate-200">
                            <div
                              className="h-full rounded-full bg-utility transition-all duration-200 motion-reduce:transition-none"
                              style={{ width: `${fillPct}%` }}
                            />
                          </div>
                          <div className="flex items-center justify-between mt-1.5 text-xs text-ink-muted tabular-nums">
                            <span>
                              {formatNumber(tier.units / divisor, 1)} kWh × $
                              {tier.rate.toFixed(2)}
                            </span>
                            <span>{tier.label}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="p-4 mt-4 text-xs leading-relaxed text-ink-muted rounded-xl bg-slate-50 border border-slate-200/80">
                    <strong className="text-ink">
                      Why your whole bill isn&apos;t charged at the top rate:
                    </strong>{" "}
                    Both T&amp;TEC energy rates and the proposed surcharge are{" "}
                    <strong className="text-ink">graduated</strong>. For
                    example, at 2,800 kWh you pay $0.85/kWh only on the 700 kWh
                    from 2,001–2,700, and $1.00/kWh only on the final 100 kWh.
                  </div>
                </div>
              </div>
            )}

            {/* Tab 2: Full Rate Schedule */}
            {activeTab === "schedule" && (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="overflow-hidden border rounded-xl border-slate-200">
                  <div className="px-4 py-3 border-b border-slate-200 bg-slate-50">
                    <h2 className="text-sm font-semibold text-ink">
                      Current T&amp;TEC residential rates (bi-monthly)
                    </h2>
                  </div>
                  <table className="min-w-full divide-y divide-slate-200 text-sm tabular-nums">
                    <thead className="bg-white">
                      <tr>
                        <th className="px-4 py-2.5 text-left font-semibold text-ink-muted">
                          Usage band
                        </th>
                        <th className="px-4 py-2.5 text-right font-semibold text-ink-muted">
                          Rate / kWh
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {CURRENT_ENERGY_TIERS.map((tier) => (
                        <tr key={tier.id}>
                          <td className="px-4 py-2.5 font-medium text-ink">
                            {tier.rangeLabel}
                          </td>
                          <td className="px-4 py-2.5 text-right font-semibold text-ink">
                            TT${tier.rate.toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="px-4 py-3 text-xs text-ink-muted bg-slate-50 border-t border-slate-200 space-y-1">
                    <p>
                      Customer service charge: TT$
                      {CURRENT_SERVICE_CHARGE_BIMONTHLY.toFixed(2)} per bi-month
                    </p>
                    <p>
                      VAT: {(VAT_RATE * 100).toFixed(1)}% on energy and service
                      charge
                    </p>
                    <p>
                      Rebate: {(REBATE_RATE * 100).toFixed(0)}% off when
                      bi-monthly total is TT${REBATE_THRESHOLD_BIMONTHLY} or
                      less
                    </p>
                  </div>
                </div>

                <div className="overflow-hidden border rounded-xl border-slate-200">
                  <div className="px-4 py-3 border-b border-slate-200 bg-slate-50">
                    <h2 className="text-sm font-semibold text-ink">
                      Proposed renewable energy surcharge (bi-monthly)
                    </h2>
                  </div>
                  <table className="min-w-full divide-y divide-slate-200 text-sm tabular-nums">
                    <thead className="bg-white">
                      <tr>
                        <th className="px-4 py-2.5 text-left font-semibold text-ink-muted">
                          Usage band
                        </th>
                        <th className="px-4 py-2.5 text-right font-semibold text-ink-muted">
                          Extra / kWh
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {PROPOSED_SURCHARGE_TIERS.map((tier) => {
                        const isActiveBand =
                          (bimonthlyKwh === 0 && tier.min === 0) ||
                          (bimonthlyKwh > tier.min && bimonthlyKwh <= tier.max);
                        return (
                          <tr
                            key={tier.id}
                            className={
                              isActiveBand
                                ? tier.rate === 0
                                  ? "bg-emerald-50/80"
                                  : "bg-amber-50/80"
                                : ""
                            }
                          >
                            <td className="px-4 py-2.5 font-medium text-ink">
                              {tier.rangeLabel}
                              {isActiveBand && (
                                <span className="ml-2 inline-flex items-center px-2 py-0.5 text-xs font-semibold rounded-md bg-utility text-white">
                                  Your tier
                                </span>
                              )}
                            </td>
                            <td className="px-4 py-2.5 text-right font-semibold text-ink">
                              {tier.rate === 0
                                ? "TT$0.00 (Exempt)"
                                : `+TT$${tier.rate.toFixed(2)}`}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                  <div className="px-4 py-3 text-xs text-ink-muted bg-slate-50 border-t border-slate-200">
                    Added on top of your standard T&amp;TEC bill. VAT (12.5%)
                    applies to standard T&amp;TEC charges only.
                  </div>
                </div>
              </div>
            )}

            {/* Tab 3: Plain-English Bill Guide */}
            {activeTab === "guide" && (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                <div className="space-y-1.5">
                  <h2 className="text-sm font-semibold text-ink">
                    1. Find your kWh on your T&amp;TEC bill
                  </h2>
                  <p className="text-sm leading-relaxed text-ink-muted">
                    Look for <strong className="text-ink">kWh Used</strong> or{" "}
                    <strong className="text-ink">Total Consumption</strong> on
                    your 2-month residential statement. Enter that number in{" "}
                    <strong className="text-ink">Enter kWh used</strong>.
                  </p>
                </div>
                <div className="space-y-1.5">
                  <h2 className="text-sm font-semibold text-ink">
                    2. Only know your dollar total?
                  </h2>
                  <p className="text-sm leading-relaxed text-ink-muted">
                    Switch to{" "}
                    <strong className="text-ink">Enter current bill ($)</strong>{" "}
                    and type the total you normally pay every 2 months. The
                    calculator works backwards from T&amp;TEC&apos;s current
                    tariff to estimate your kWh.
                  </p>
                </div>
                <div className="space-y-1.5">
                  <h2 className="text-sm font-semibold text-ink">
                    3. How the 2,000 kWh limit works
                  </h2>
                  <p className="text-sm leading-relaxed text-ink-muted">
                    The proposed surcharge only applies to bi-monthly usage
                    above 2,000 kWh (about 1,000 kWh per month). Households at
                    or below 2,000 kWh see no increase.
                  </p>
                </div>
                <div className="md:col-span-3 flex items-start gap-2.5 p-4 rounded-xl bg-slate-50 border border-slate-200/80 text-xs leading-relaxed text-ink-muted">
                  <InformationCircleIcon
                    className="w-4 h-4 text-utility shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <p>
                    Estimates reflect standard T&amp;TEC residential bi-monthly
                    tariffs plus the proposed graduated Renewable Energy
                    Surcharge. VAT (12.5%) is calculated on standard T&amp;TEC
                    energy and customer charges only.
                  </p>
                </div>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
