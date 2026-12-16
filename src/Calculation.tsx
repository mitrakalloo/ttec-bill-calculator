import { useMemo, useState } from "react";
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
  REBATE_MAX_KWH_BIMONTHLY,
  REBATE_RATE,
  REBATE_THRESHOLD_BIMONTHLY,
  SURCHARGE_EXEMPT_KWH_BIMONTHLY,
  VAT_RATE,
  calculateActualBill,
  calculateProposedBill,
  calculateReductionSavings,
  estimateKwhFromActualBill,
  formatCurrency,
  formatNumber,
  sanitizeNumber,
  type RateTier,
} from "./utilities";

type InputMode = "kwh" | "bill";
type DetailTab = "breakdown" | "schedule" | "guide";

interface UsagePreset {
  readonly kwh: number;
  readonly label: string;
}

const USAGE_PRESETS: readonly UsagePreset[] = [
  { kwh: 800, label: "800 kWh" },
  { kwh: 1500, label: "1,500 kWh" },
  { kwh: 2500, label: "2,500 kWh" },
  { kwh: 3500, label: "3,500 kWh" },
  { kwh: 6500, label: "6,500 kWh" },
];

const SLIDER_MAX_KWH = 7000;
const REBATE_STOP_PCT = (REBATE_MAX_KWH_BIMONTHLY / SLIDER_MAX_KWH) * 100;
const EXEMPT_STOP_PCT = (SURCHARGE_EXEMPT_KWH_BIMONTHLY / SLIDER_MAX_KWH) * 100;
const REBATE_MAX_BILL_TOTAL = calculateActualBill(REBATE_MAX_KWH_BIMONTHLY).total;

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

  const hasSurcharge = proposedBill.surcharge > 0;
  const remainingExemptKwh = Math.max(
    0,
    SURCHARGE_EXEMPT_KWH_BIMONTHLY - bimonthlyKwh
  );
  const remainingRebateKwh = Math.max(
    0,
    REBATE_MAX_KWH_BIMONTHLY - bimonthlyKwh
  );
  const savingsPer100Kwh = useMemo(
    () => calculateReductionSavings(bimonthlyKwh, 100),
    [bimonthlyKwh]
  );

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
    if (sliderFillPct <= REBATE_STOP_PCT) {
      return `linear-gradient(to right, #0f766e 0%, #0f766e ${sliderFillPct}%, #ccfbf1 ${sliderFillPct}%, #ccfbf1 ${REBATE_STOP_PCT}%, #dbeafe ${REBATE_STOP_PCT}%, #dbeafe ${EXEMPT_STOP_PCT}%, #e2e8f0 ${EXEMPT_STOP_PCT}%, #e2e8f0 100%)`;
    }
    if (sliderFillPct <= EXEMPT_STOP_PCT) {
      return `linear-gradient(to right, #0f766e 0%, #0f766e ${REBATE_STOP_PCT}%, #0369a1 ${REBATE_STOP_PCT}%, #0369a1 ${sliderFillPct}%, #dbeafe ${sliderFillPct}%, #dbeafe ${EXEMPT_STOP_PCT}%, #e2e8f0 ${EXEMPT_STOP_PCT}%, #e2e8f0 100%)`;
    }
    return `linear-gradient(to right, #0f766e 0%, #0f766e ${REBATE_STOP_PCT}%, #0369a1 ${REBATE_STOP_PCT}%, #0369a1 ${EXEMPT_STOP_PCT}%, #d97706 ${EXEMPT_STOP_PCT}%, #d97706 ${sliderFillPct}%, #e2e8f0 ${sliderFillPct}%, #e2e8f0 100%)`;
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
          <div className="max-w-2xl">
            <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-[28px] leading-tight">
              T&amp;TEC Bill Calculator
            </h1>
            <p className="mt-1 text-sm text-ink-muted sm:text-base">
              Enter your regular 2-month T&amp;TEC bill to see what you pay now
              and what changes from Jan 1, 2027.
            </p>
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
              <h2 className="text-base font-semibold text-ink">
                Your 2-month T&amp;TEC bill
              </h2>
            </div>

            {/* Input Mode Switcher */}
            <div
              className="grid grid-cols-2 gap-1 p-1 mt-3 rounded-xl bg-slate-100"
              role="tablist"
              aria-label="Choose how to enter your bill"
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
                I know my kWh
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
                I know my $ bill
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
                    Electricity used on your 2-month bill (kWh)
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
                      {formatNumber(bimonthlyKwh / 2, 0)} kWh per month
                    </strong>{" "}
                    ({formatNumber(bimonthlyKwh / 60, 1)} kWh per day).
                  </p>
                </div>
              ) : (
                <div>
                  <label
                    htmlFor="bill-input"
                    className="block text-sm font-medium text-ink"
                  >
                    Amount on your current 2-month bill (TT$)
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
                      every 2 months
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

            {/* Three-Zone Range Slider with Dotted Rebate (889 kWh) & Surcharge (2,000 kWh) Markers */}
            <div className="mt-6">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-medium text-ink-muted">
                  Or drag to test usage
                </span>
                <span className="font-semibold tabular-nums text-ink">
                  {formatNumber(bimonthlyKwh, 0)} kWh
                  {bimonthlyKwh > SLIDER_MAX_KWH ? " (above slider)" : ""}
                </span>
              </div>

              {/* Upper Lane: 35% Rebate Threshold Marker (~889 kWh) */}
              <div className="relative h-7 mb-0.5">
                <button
                  type="button"
                  onClick={() => handlePresetClick(REBATE_MAX_KWH_BIMONTHLY)}
                  style={{ left: `${REBATE_STOP_PCT}%` }}
                  aria-label="889 kWh 35% rebate cutoff"
                  title="Click to jump to the 889 kWh 35% rebate cutoff"
                  className="absolute bottom-0 -translate-x-2 inline-flex items-center gap-1 px-1.5 py-0.5 text-[11px] font-semibold text-teal-800 bg-teal-50 border border-teal-200 rounded-md whitespace-nowrap tabular-nums cursor-pointer hover:bg-teal-100 transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-utility"
                >
                  <span>{REBATE_MAX_KWH_BIMONTHLY} kWh</span>{" "}
                  <span className="text-teal-700 font-medium">35% rebate</span>
                </button>
              </div>

              {/* Slider Track + Dotted Vertical Lines */}
              <div className="relative py-2">
                {/* Dotted vertical marker for 35% Rebate Cutoff (889 kWh) */}
                <div
                  aria-hidden="true"
                  data-testid="rebate-threshold-marker"
                  style={{ left: `${REBATE_STOP_PCT}%` }}
                  className="pointer-events-none absolute -top-1 bottom-0.5 border-l-2 border-dotted border-teal-700 z-10"
                />

                {/* Dotted vertical marker for Surcharge Start (2,000 kWh) */}
                <div
                  aria-hidden="true"
                  data-testid="surcharge-threshold-marker"
                  style={{ left: `${EXEMPT_STOP_PCT}%` }}
                  className="pointer-events-none absolute top-0.5 -bottom-1.5 border-l-2 border-dotted border-amber-700 z-10"
                />

                <input
                  type="range"
                  aria-label="2-month kWh usage slider"
                  min={0}
                  max={SLIDER_MAX_KWH}
                  step={50}
                  value={sliderValue}
                  onChange={(e) => handleSliderChange(e.target.value)}
                  style={{ background: sliderTrackBackground }}
                  className="utility-slider relative z-20 w-full h-2 rounded-full"
                />
              </div>

              {/* Lower Lane: Bounds + 2,000 kWh Surcharge Marker */}
              <div className="relative h-7 mt-0.5 text-[11px] font-medium select-none tabular-nums">
                <span className="absolute left-0 top-1 text-slate-400">0</span>
                <button
                  type="button"
                  onClick={() =>
                    handlePresetClick(SURCHARGE_EXEMPT_KWH_BIMONTHLY)
                  }
                  style={{ left: `${EXEMPT_STOP_PCT}%` }}
                  aria-label="2,000 kWh surcharge starts"
                  title="Click to jump to the 2,000 kWh surcharge threshold"
                  className="absolute top-0 -translate-x-4 inline-flex items-center gap-1 px-1.5 py-0.5 text-[11px] font-semibold text-amber-900 bg-amber-50 border border-amber-200 rounded-md whitespace-nowrap tabular-nums cursor-pointer hover:bg-amber-100 transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-utility"
                >
                  <span>2,000 kWh</span>{" "}
                  <span className="text-amber-800 font-medium">
                    surcharge starts
                  </span>
                </button>
                <span className="absolute right-0 top-1 text-slate-400">
                  7,000+
                </span>
              </div>
            </div>

            {/* Quick Household Presets */}
            <div className="pt-4 mt-4 border-t border-slate-100">
              <span className="block text-xs font-medium text-ink-muted mb-2.5">
                Try a common 2-month usage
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
              Up to <strong className="text-ink">{REBATE_MAX_KWH_BIMONTHLY} kWh</strong>{" "}
              (TT$300 or less) gets a <strong className="text-ink">35% rebate</strong>.
              Your first <strong className="text-ink">2,000 kWh</strong> every 2
              months has <strong className="text-ink">$0 surcharge</strong>.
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

            {/* Hero Numbers: Current vs Proposed (2-month primary + monthly right below) */}
            <div className="p-5 sm:p-6">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-0 sm:divide-x sm:divide-slate-200">
                {/* Current Bill */}
                <div className="sm:pr-6">
                  <h2 className="text-sm font-medium text-ink-muted">
                    Current T&amp;TEC bill
                  </h2>
                  <div className="flex items-baseline gap-1.5 mt-1.5">
                    <span className="text-3xl font-bold tracking-tight tabular-nums text-ink sm:text-4xl">
                      TT${formatCurrency(actualBill.total)}
                    </span>
                    <span className="text-sm font-medium text-ink-muted">
                      / 2 mos
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-medium text-ink-muted tabular-nums">
                    About TT${formatCurrency(actualBill.total / 2)} / month
                  </p>
                  <div className="flex flex-wrap items-center gap-2 mt-2 text-xs text-ink-muted tabular-nums">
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
                      TT${formatCurrency(proposedBill.total)}
                    </span>
                    <span className="text-sm font-medium text-ink-muted">
                      / 2 mos
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-medium text-ink-muted tabular-nums">
                    About TT${formatCurrency(proposedBill.total / 2)} / month
                  </p>
                  <div className="mt-2 text-xs text-ink-muted tabular-nums">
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
              <div className="flex items-start gap-2.5 px-5 py-4 border-y border-amber-200/80 bg-amber-50 sm:px-6">
                <ExclamationTriangleIcon
                  className="w-5 h-5 text-amber-700 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-sm font-bold text-amber-950 tabular-nums sm:text-base">
                    +TT${formatCurrency(proposedBill.surcharge)} extra every 2
                    months (+{proposedBill.percentIncrease.toFixed(1)}%)
                  </p>
                  <p className="text-xs text-amber-900/85 mt-0.5 tabular-nums">
                    About{" "}
                    <strong>
                      +TT${formatCurrency(proposedBill.surcharge / 2)} extra per
                      month
                    </strong>{" "}
                    —{" "}
                    <strong>
                      {formatNumber(proposedBill.surchargeableKwh, 0)} kWh
                    </strong>{" "}
                    is over the 2,000 kWh free limit.
                  </p>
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
                    No extra surcharge (TT$0.00 increase)
                  </p>
                  <p className="text-xs text-emerald-900/85 mt-0.5 tabular-nums">
                    Your {formatNumber(bimonthlyKwh, 0)} kWh 2-month usage is
                    within the 2,000 kWh free limit
                    {remainingExemptKwh > 0
                      ? ` (${formatNumber(remainingExemptKwh, 0)} kWh below the limit).`
                      : " (right at the limit)."}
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
                  2-month bill breakdown
                </h3>
                <dl className="divide-y divide-slate-100 text-sm tabular-nums">
                  <div className="flex items-center justify-between py-2">
                    <dt className="text-ink-muted">Energy charge</dt>
                    <dd className="font-medium text-ink">
                      TT${formatCurrency(actualBill.base)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-2">
                    <dt className="text-ink-muted">Customer service charge</dt>
                    <dd className="font-medium text-ink">
                      TT${formatCurrency(actualBill.serviceCharge)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-2">
                    <dt className="text-ink-muted">
                      VAT (12.5% on regular T&amp;TEC charges)
                    </dt>
                    <dd className="font-medium text-ink">
                      TT${formatCurrency(actualBill.tax)}
                    </dd>
                  </div>
                  {actualBill.discount > 0 && (
                    <div className="flex items-center justify-between py-2 text-emerald-800">
                      <dt className="font-medium">
                        35% rebate (2-month bill ≤ ${REBATE_THRESHOLD_BIMONTHLY})
                      </dt>
                      <dd className="font-semibold">
                        -TT${formatCurrency(actualBill.discount)}
                      </dd>
                    </div>
                  )}
                  <div className="flex items-center justify-between py-2.5 font-semibold text-ink">
                    <dt>Current T&amp;TEC total (2 months)</dt>
                    <dd>TT${formatCurrency(actualBill.total)}</dd>
                  </div>
                  <div
                    className={classNames(
                      hasSurcharge ? "text-amber-900" : "text-emerald-800",
                      "flex items-center justify-between gap-4 py-2.5 font-semibold"
                    )}
                  >
                    <dt>
                      <div>Renewable energy surcharge</div>
                      <div className="text-xs font-normal text-ink-muted mt-0.5">
                        No VAT or interest charged (effective Jan 1, 2027)
                      </div>
                    </dt>
                    <dd className="shrink-0">
                      {hasSurcharge
                        ? `+TT$${formatCurrency(proposedBill.surcharge)}`
                        : "TT$0.00"}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between pt-3 text-base font-bold text-ink">
                    <dt>Proposed total (2 months)</dt>
                    <dd>TT${formatCurrency(proposedBill.total)}</dd>
                  </div>
                </dl>
              </div>

              {/* Contextual Savings / Threshold Insight */}
              <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs leading-relaxed text-ink-muted tabular-nums">
                <InformationCircleIcon
                  className="w-4 h-4 text-utility shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <p>
                  {actualBill.rebateEligible ? (
                    <>
                      <strong className="text-ink">
                        35% rebate active (saving TT$
                        {formatCurrency(actualBill.discount)}):
                      </strong>{" "}
                      {remainingRebateKwh > 0
                        ? `You have ${formatNumber(
                            remainingRebateKwh,
                            0
                          )} kWh of room before the ${REBATE_MAX_KWH_BIMONTHLY} kWh cutoff.`
                        : `You are right at the ${REBATE_MAX_KWH_BIMONTHLY} kWh cutoff.`}{" "}
                      Going to 890 kWh removes the rebate and jumps the 2-month
                      bill to TT$300.15.
                    </>
                  ) : bimonthlyKwh <= 1050 ? (
                    <>
                      <strong className="text-ink">
                        Just above the 35% rebate cutoff:
                      </strong>{" "}
                      You are{" "}
                      <strong className="text-ink">
                        {formatNumber(
                          bimonthlyKwh - REBATE_MAX_KWH_BIMONTHLY,
                          0
                        )}{" "}
                        kWh
                      </strong>{" "}
                      over {REBATE_MAX_KWH_BIMONTHLY} kWh. Dropping to{" "}
                      {REBATE_MAX_KWH_BIMONTHLY} kWh would cut your 2-month bill
                      to TT${formatCurrency(REBATE_MAX_BILL_TOTAL)} (saving TT$
                      {formatCurrency(actualBill.total - REBATE_MAX_BILL_TOTAL)}
                      ).
                    </>
                  ) : hasSurcharge ? (
                    <>
                      <strong className="text-ink">
                        How saving electricity helps:
                      </strong>{" "}
                      Cutting{" "}
                      <strong className="text-ink">
                        {formatNumber(savingsPer100Kwh.reducedBy, 0)} kWh
                      </strong>{" "}
                      off your 2-month bill saves{" "}
                      <strong className="text-ink">
                        TT${formatCurrency(savingsPer100Kwh.savings)}
                      </strong>{" "}
                      under the proposed rates. Staying at or below 2,000 kWh
                      removes the full TT$
                      {formatCurrency(proposedBill.surcharge)} surcharge.
                    </>
                  ) : (
                    <>
                      <strong className="text-ink">Good to know:</strong> At
                      your current usage, every{" "}
                      <strong className="text-ink">
                        {formatNumber(savingsPer100Kwh.reducedBy, 0)} kWh
                      </strong>{" "}
                      you save lowers your 2-month bill by{" "}
                      <strong className="text-ink">
                        TT${formatCurrency(savingsPer100Kwh.savings)}
                      </strong>
                      .
                    </>
                  )}
                </p>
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
                { id: "breakdown", label: "How your bill adds up" },
                { id: "schedule", label: "Current & proposed rates" },
                { id: "guide", label: "Where to find your kWh" },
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
            {/* Tab 1: Live Tier-by-Tier Breakdown */}
            {activeTab === "breakdown" && (
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
                {/* Surcharge Tiers */}
                <div>
                  <div className="flex items-baseline justify-between gap-2 mb-3">
                    <h2 className="text-base font-semibold text-ink">
                      Proposed surcharge by bracket
                    </h2>
                    <span className="text-xs text-ink-muted">
                      Every 2 months
                    </span>
                  </div>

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
                                : `+TT$${formatCurrency(tier.cost)}`}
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
                              {formatNumber(tier.units, 0)} kWh in this bracket
                            </span>
                            <span>
                              {isExempt
                                ? "No surcharge ($0.00/kWh)"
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
                      Regular T&amp;TEC energy charge
                    </h2>
                    <span className="text-xs text-ink-muted">
                      Every 2 months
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
                              TT${formatCurrency(tier.cost)}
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
                              {formatNumber(tier.units, 0)} kWh × $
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
                      You don&apos;t pay the higher rate on your whole bill:
                    </strong>{" "}
                    Your first 2,000 kWh always stay surcharge-free. For
                    example, at 2,800 kWh you pay $0.85/kWh only on the 700 kWh
                    between 2,001 and 2,700, and $1.00/kWh only on the last 100
                    kWh.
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
                      Current T&amp;TEC residential rates (2-month bill)
                    </h2>
                  </div>
                  <table className="min-w-full divide-y divide-slate-200 text-sm tabular-nums">
                    <thead className="bg-white">
                      <tr>
                        <th className="px-4 py-2.5 text-left font-semibold text-ink-muted">
                          Usage bracket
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
                      {CURRENT_SERVICE_CHARGE_BIMONTHLY.toFixed(2)} every 2
                      months
                    </p>
                    <p>
                      VAT: {(VAT_RATE * 100).toFixed(1)}% on energy and service
                      charge
                    </p>
                    <p>
                      Rebate: {(REBATE_RATE * 100).toFixed(0)}% off when your
                      2-month total is TT${REBATE_THRESHOLD_BIMONTHLY} or less
                    </p>
                  </div>
                </div>

                <div className="overflow-hidden border rounded-xl border-slate-200">
                  <div className="px-4 py-3 border-b border-slate-200 bg-slate-50">
                    <h2 className="text-sm font-semibold text-ink">
                      Proposed renewable energy surcharge (2-month bill)
                    </h2>
                  </div>
                  <table className="min-w-full divide-y divide-slate-200 text-sm tabular-nums">
                    <thead className="bg-white">
                      <tr>
                        <th className="px-4 py-2.5 text-left font-semibold text-ink-muted">
                          Usage bracket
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
                                  Your bracket
                                </span>
                              )}
                            </td>
                            <td className="px-4 py-2.5 text-right font-semibold text-ink">
                              {tier.rate === 0
                                ? "TT$0.00 (Free)"
                                : `+TT$${tier.rate.toFixed(2)}`}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                  <div className="px-4 py-3 text-xs text-ink-muted bg-slate-50 border-t border-slate-200">
                    Itemized separately on your bill from Jan 1, 2027. T&amp;TEC
                    has confirmed no VAT or interest applies to this surcharge.
                  </div>
                </div>
              </div>
            )}

            {/* Tab 3: Plain-English Bill Guide */}
            {activeTab === "guide" && (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                <div className="space-y-1.5">
                  <h2 className="text-sm font-semibold text-ink">
                    1. Look for kWh Used on your bill
                  </h2>
                  <p className="text-sm leading-relaxed text-ink-muted">
                    On your 2-month T&amp;TEC bill (or at{" "}
                    <strong className="text-ink">portal.ttec.co.tt</strong>),
                    find <strong className="text-ink">kWh Used</strong> or Total
                    Consumption, then type it into{" "}
                    <strong className="text-ink">I know my kWh</strong>.
                  </p>
                </div>
                <div className="space-y-1.5">
                  <h2 className="text-sm font-semibold text-ink">
                    2. Only know how much you paid?
                  </h2>
                  <p className="text-sm leading-relaxed text-ink-muted">
                    Tap <strong className="text-ink">I know my $ bill</strong>{" "}
                    and enter the dollar amount you usually pay every 2 months.
                    We&apos;ll estimate your kWh automatically.
                  </p>
                </div>
                <div className="space-y-1.5">
                  <h2 className="text-sm font-semibold text-ink">
                    3. How the 2,000 kWh limit works
                  </h2>
                  <p className="text-sm leading-relaxed text-ink-muted">
                    The proposed surcharge only applies when your 2-month bill
                    goes over 2,000 kWh (about 1,000 kWh per month). Homes at or
                    below 2,000 kWh pay no extra surcharge.
                  </p>
                </div>
                <div className="md:col-span-3 flex items-start gap-2.5 p-4 rounded-xl bg-slate-50 border border-slate-200/80 text-xs leading-relaxed text-ink-muted">
                  <InformationCircleIcon
                    className="w-4 h-4 text-utility shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <p>
                    Estimates use standard T&amp;TEC residential 2-month rates
                    plus the graduated Renewable Energy Surcharge taking effect
                    Jan 1, 2027. VAT (12.5%) applies to regular T&amp;TEC energy
                    and customer charges only — no VAT or interest is added to
                    the surcharge.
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
