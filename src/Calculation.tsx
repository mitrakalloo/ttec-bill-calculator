import { useMemo, useState } from "react";
import { RadioGroup } from "@headlessui/react";
import {
  ArrowTrendingUpIcon,
  BanknotesIcon,
  BoltIcon,
  CheckCircleIcon,
  ChevronDownIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon,
  QuestionMarkCircleIcon,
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

interface FrequencyOption {
  readonly value: "bimonthly" | "monthly";
  readonly label: string;
  readonly sublabel: string;
  readonly priceSuffix: string;
  readonly shortSuffix: string;
  readonly divisor: 1 | 2;
}

interface UsagePreset {
  readonly label: string;
  readonly kwh: number;
  readonly tag: string;
}

const FREQUENCIES: readonly FrequencyOption[] = [
  {
    value: "bimonthly",
    label: "Bi-Monthly",
    sublabel: "2 months (T&TEC bill)",
    priceSuffix: "/ bi-month",
    shortSuffix: "/ 2 mos",
    divisor: 1,
  },
  {
    value: "monthly",
    label: "Monthly",
    sublabel: "Estimated ÷ 2",
    priceSuffix: "/ month",
    shortSuffix: "/ mo",
    divisor: 2,
  },
];

const USAGE_PRESETS: readonly UsagePreset[] = [
  { label: "Light", kwh: 600, tag: "Rebate" },
  { label: "Average", kwh: 1500, tag: "Exempt" },
  { label: "Threshold", kwh: 2000, tag: "Max Free" },
  { label: "Moderate-High", kwh: 2500, tag: "+$0.85" },
  { label: "High", kwh: 3200, tag: "+$1.20" },
  { label: "Very High", kwh: 4500, tag: "+$1.40" },
  { label: "Extreme", kwh: 6500, tag: "+$1.70" },
];

const SLIDER_MAX_KWH = 7000;

function classNames(...classes: Array<string | false | null | undefined>): string {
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
  const [showHowToFind, setShowHowToFind] = useState<boolean>(false);
  const [showEnergyBreakdown, setShowEnergyBreakdown] = useState<boolean>(true);
  const [showSurchargeBreakdown, setShowSurchargeBreakdown] =
    useState<boolean>(true);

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
  const displayKwh = bimonthlyKwh / divisor;
  const hasSurcharge = proposedBill.surcharge > 0;
  const remainingExemptKwh = Math.max(
    0,
    SURCHARGE_EXEMPT_KWH_BIMONTHLY - bimonthlyKwh
  );

  const highestActiveSurchargeTier = useMemo(() => {
    const active = proposedBill.surchargeBreakdown.filter((t) => t.active);
    return active.length > 0
      ? active[active.length - 1]
      : PROPOSED_SURCHARGE_TIERS[0];
  }, [proposedBill.surchargeBreakdown]);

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

  const actualTotalDisplay = actualBill.total / divisor;
  const proposedTotalDisplay = proposedBill.total / divisor;
  const surchargeDisplay = proposedBill.surcharge / divisor;

  const actualEffectiveRate =
    bimonthlyKwh > 0 ? actualBill.total / bimonthlyKwh : 0;
  const proposedEffectiveRate =
    bimonthlyKwh > 0 ? proposedBill.total / bimonthlyKwh : 0;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Header */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-6xl px-4 py-6 mx-auto sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 mb-2 text-xs font-semibold text-indigo-700 bg-indigo-50 rounded-full ring-1 ring-inset ring-indigo-200">
                <BoltIcon className="w-3.5 h-3.5" aria-hidden="true" />
                Trinidad &amp; Tobago Residential
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                T&amp;TEC Electricity Bill Calculator
              </h1>
              <p className="mt-1 text-sm text-slate-600 sm:text-base">
                Compare your{" "}
                <span className="font-medium text-slate-800">
                  actual current bill
                </span>{" "}
                against the{" "}
                <span className="font-medium text-slate-800">
                  proposed Renewable Energy Surcharge
                </span>{" "}
                on usage above 2,000 kWh.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowHowToFind((prev) => !prev)}
              className="inline-flex items-center self-start gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white rounded-lg shadow-sm ring-1 ring-inset ring-slate-300 hover:bg-slate-50 sm:self-center"
            >
              <QuestionMarkCircleIcon
                className="w-4 h-4 text-indigo-600"
                aria-hidden="true"
              />
              {showHowToFind ? "Hide Bill Guide" : "How to Use & Find kWh"}
            </button>
          </div>

          {/* Quick 3-step guide (expandable) */}
          {showHowToFind && (
            <div className="p-4 mt-5 border border-indigo-100 rounded-xl bg-indigo-50/60">
              <h2 className="text-sm font-semibold text-indigo-950">
                How to use this calculator in 3 easy steps
              </h2>
              <div className="grid grid-cols-1 gap-4 mt-3 sm:grid-cols-3">
                <div className="p-3 bg-white rounded-lg ring-1 ring-indigo-100">
                  <div className="text-xs font-bold tracking-wide text-indigo-600 uppercase">
                    Step 1 — Check Your Bill
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    Look for <strong className="text-slate-800">kWh Used</strong>{" "}
                    (total consumption) on your bi-monthly T&amp;TEC bill.
                    Don&apos;t have the kWh handy? Switch to{" "}
                    <strong className="text-slate-800">
                      Enter Current Bill ($)
                    </strong>{" "}
                    and we&apos;ll estimate your kWh automatically.
                  </p>
                </div>
                <div className="p-3 bg-white rounded-lg ring-1 ring-indigo-100">
                  <div className="text-xs font-bold tracking-wide text-indigo-600 uppercase">
                    Step 2 — Enter or Slide
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    Type your{" "}
                    <strong className="text-slate-800">
                      2-month (bi-monthly)
                    </strong>{" "}
                    usage, drag the slider, or pick a household preset below to
                    explore different usage levels.
                  </p>
                </div>
                <div className="p-3 bg-white rounded-lg ring-1 ring-indigo-100">
                  <div className="text-xs font-bold tracking-wide text-indigo-600 uppercase">
                    Step 3 — Compare &amp; Inspect
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    Compare your <strong className="text-slate-800">Actual</strong>{" "}
                    vs <strong className="text-slate-800">Proposed</strong> bill
                    side by side. Only usage{" "}
                    <strong className="text-slate-800">above 2,000 kWh</strong>{" "}
                    triggers the graduated surcharge.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </header>

      <main className="max-w-6xl px-4 py-8 mx-auto space-y-6 sm:px-6 lg:px-8">
        {/* Step 1: Usage Input & Controls */}
        <section
          aria-labelledby="usage-input-heading"
          className="p-5 bg-white shadow-sm rounded-2xl ring-1 ring-slate-200 sm:p-6"
        >
          <div className="flex flex-col gap-4 pb-5 border-b border-slate-100 md:flex-row md:items-center md:justify-between">
            <div>
              <h2
                id="usage-input-heading"
                className="text-base font-semibold text-slate-900"
              >
                Enter Your Bi-Monthly Usage
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                T&amp;TEC bills residential customers every 2 months. The 2,000
                kWh exempt allowance applies per bi-monthly bill.
              </p>
            </div>

            {/* Input Mode Tabs */}
            <div
              className="inline-flex p-1 rounded-xl bg-slate-100 self-start"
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
                    ? "bg-white text-indigo-700 shadow-sm"
                    : "text-slate-600 hover:text-slate-900",
                  "inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all"
                )}
              >
                <BoltIcon className="w-3.5 h-3.5" aria-hidden="true" />
                Enter kWh Used
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={inputMode === "bill"}
                onClick={() => handleModeSwitch("bill")}
                className={classNames(
                  inputMode === "bill"
                    ? "bg-white text-indigo-700 shadow-sm"
                    : "text-slate-600 hover:text-slate-900",
                  "inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all"
                )}
              >
                <BanknotesIcon className="w-3.5 h-3.5" aria-hidden="true" />
                Enter Current Bill ($)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 mt-5 lg:grid-cols-12 lg:items-start">
            {/* Primary Input Field + Slider */}
            <div className="space-y-4 lg:col-span-8">
              {inputMode === "kwh" ? (
                <div>
                  <label
                    htmlFor="kwh-input"
                    className="block text-sm font-medium text-slate-700"
                  >
                    Bi-Monthly Electricity Consumption (kWh)
                  </label>
                  <div className="relative mt-1.5">
                    <input
                      id="kwh-input"
                      name="kwh"
                      type="text"
                      inputMode="decimal"
                      value={kwhInput}
                      onChange={(e) => handleKwhChange(e.target.value)}
                      placeholder="e.g. 2500"
                      className="block w-full py-3 pl-4 pr-36 text-2xl font-bold tracking-tight text-slate-900 bg-white border-0 rounded-xl shadow-sm ring-1 ring-inset ring-slate-300 placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600"
                    />
                    <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none">
                      <span className="text-sm font-medium text-slate-500">
                        kWh / 2 months
                      </span>
                    </div>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-500">
                    Equivalent to{" "}
                    <span className="font-semibold text-slate-700">
                      {formatNumber(bimonthlyKwh / 2, 1)} kWh / month
                    </span>{" "}
                    (~{formatNumber(bimonthlyKwh / 60, 1)} kWh / day).
                  </p>
                </div>
              ) : (
                <div>
                  <label
                    htmlFor="bill-input"
                    className="block text-sm font-medium text-slate-700"
                  >
                    Current Bi-Monthly T&amp;TEC Bill Total (TT$)
                  </label>
                  <div className="relative mt-1.5">
                    <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
                      <span className="text-lg font-semibold text-slate-500">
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
                      placeholder="e.g. 964.13"
                      className="block w-full py-3 pl-14 pr-28 text-2xl font-bold tracking-tight text-slate-900 bg-white border-0 rounded-xl shadow-sm ring-1 ring-inset ring-slate-300 placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600"
                    />
                    <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none">
                      <span className="text-sm font-medium text-slate-500">
                        / 2 months
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 mt-2">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-indigo-800 bg-indigo-50 rounded-md ring-1 ring-inset ring-indigo-200">
                      Estimated usage:{" "}
                      <strong>{formatNumber(billEstimate.kwh)} kWh</strong>{" "}
                      bi-monthly ({formatNumber(billEstimate.kwh / 2, 0)} kWh/mo)
                    </span>
                    {billEstimate.rebateApplied && (
                      <span className="inline-flex items-center px-2 py-1 text-xs font-medium text-emerald-800 bg-emerald-50 rounded-md ring-1 ring-inset ring-emerald-200">
                        Includes 35% rebate
                      </span>
                    )}
                  </div>
                  {billEstimate.note && (
                    <p className="mt-1.5 text-xs text-amber-700">
                      {billEstimate.note}
                    </p>
                  )}
                </div>
              )}

              {/* Interactive Range Slider */}
              <div className="pt-1">
                <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5">
                  <span>Drag to test different usage levels</span>
                  <span className="font-semibold text-slate-700">
                    {formatNumber(bimonthlyKwh, 0)} kWh
                    {bimonthlyKwh > SLIDER_MAX_KWH ? " (above slider max)" : ""}
                  </span>
                </div>
                <input
                  type="range"
                  aria-label="Bi-monthly kWh slider"
                  min={0}
                  max={SLIDER_MAX_KWH}
                  step={50}
                  value={Math.min(bimonthlyKwh, SLIDER_MAX_KWH)}
                  onChange={(e) => handleSliderChange(e.target.value)}
                  className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                />
                <div className="flex justify-between mt-1 text-[11px] font-medium text-slate-400 select-none">
                  <span>0</span>
                  <span className="text-emerald-600 font-semibold">2,000</span>
                  <span>3,500</span>
                  <span>5,000</span>
                  <span>7,000+</span>
                </div>
              </div>

              {/* Quick Presets */}
              <div>
                <span className="block text-xs font-medium text-slate-500 mb-2">
                  Quick examples (bi-monthly):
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
                            ? "bg-indigo-600 text-white ring-indigo-600 shadow-sm"
                            : "bg-slate-50 text-slate-700 ring-slate-200 hover:bg-slate-100",
                          "inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg ring-1 ring-inset transition-colors"
                        )}
                      >
                        <span>{formatNumber(preset.kwh)} kWh</span>
                        <span
                          className={classNames(
                            isSelected
                              ? "text-indigo-100"
                              : preset.kwh <= 2000
                              ? "text-emerald-600"
                              : "text-amber-600",
                            "text-[11px] font-semibold"
                          )}
                        >
                          {preset.tag}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Column: Display Period & Key Rules */}
            <div className="p-4 space-y-4 bg-slate-50 rounded-xl ring-1 ring-inset ring-slate-200 lg:col-span-4">
              <div>
                <span className="block text-xs font-semibold tracking-wide text-slate-600 uppercase">
                  Display Totals As
                </span>
                <RadioGroup
                  value={frequency}
                  onChange={setFrequency}
                  className="grid grid-cols-2 gap-2 mt-2"
                >
                  <RadioGroup.Label className="sr-only">
                    Billing display frequency
                  </RadioGroup.Label>
                  {FREQUENCIES.map((option) => (
                    <RadioGroup.Option
                      key={option.value}
                      value={option}
                      className={({ checked }) =>
                        classNames(
                          checked
                            ? "bg-indigo-600 text-white ring-indigo-600 shadow-sm"
                            : "bg-white text-slate-700 ring-slate-200 hover:bg-slate-50",
                          "cursor-pointer rounded-xl px-3 py-2.5 text-left ring-1 ring-inset transition-all"
                        )
                      }
                    >
                      {({ checked }) => (
                        <>
                          <div className="text-xs font-bold">{option.label}</div>
                          <div
                            className={classNames(
                              checked ? "text-indigo-100" : "text-slate-500",
                              "text-[11px] mt-0.5"
                            )}
                          >
                            {option.sublabel}
                          </div>
                        </>
                      )}
                    </RadioGroup.Option>
                  ))}
                </RadioGroup>
              </div>

              <div className="pt-3 border-t border-slate-200 text-xs text-slate-600 space-y-1.5">
                <div className="font-semibold text-slate-800">Key Rules</div>
                <p>
                  • First <strong>2,000 kWh</strong> bi-monthly (1,000/mo) carry{" "}
                  <strong>$0</strong> surcharge.
                </p>
                <p>
                  • Bi-monthly bills <strong>≤ $300</strong> receive a{" "}
                  <strong>35% rebate</strong>.
                </p>
              </div>
            </div>
          </div>

          {/* Visual Surcharge Tier Progress Meter */}
          <div className="pt-5 mt-6 border-t border-slate-100">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
              <span className="text-xs font-semibold text-slate-700">
                Where Your Bi-Monthly Usage Sits in the Proposed Surcharge Tiers
              </span>
              <span className="text-xs text-slate-500">
                Top marginal surcharge rate:{" "}
                <strong
                  className={classNames(
                    hasSurcharge ? "text-amber-700" : "text-emerald-700"
                  )}
                >
                  {hasSurcharge
                    ? `TT$${highestActiveSurchargeTier.rate.toFixed(2)} / kWh`
                    : "TT$0.00 / kWh (Exempt)"}
                </strong>
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
              {proposedBill.surchargeBreakdown.map((tier) => {
                const fillPct = getBandFillPercent(tier, bimonthlyKwh);
                const isExempt = tier.rate === 0;
                const isActive = tier.units > 0;

                return (
                  <div
                    key={tier.id}
                    className={classNames(
                      isActive
                        ? isExempt
                          ? "bg-emerald-50/70 ring-emerald-300"
                          : "bg-amber-50/80 ring-amber-300"
                        : "bg-slate-50 ring-slate-200 opacity-70",
                      "p-2.5 rounded-xl ring-1 ring-inset transition-all"
                    )}
                  >
                    <div className="flex items-center justify-between text-[11px] font-semibold">
                      <span className="text-slate-700">
                        {tier.shortLabel} kWh
                      </span>
                      <span
                        className={
                          isExempt
                            ? "text-emerald-700"
                            : isActive
                            ? "text-amber-800"
                            : "text-slate-500"
                        }
                      >
                        {isExempt ? "Free" : `$${tier.rate.toFixed(2)}`}
                      </span>
                    </div>
                    <div className="w-full h-1.5 mt-2 overflow-hidden rounded-full bg-slate-200/80">
                      <div
                        className={classNames(
                          isExempt ? "bg-emerald-500" : "bg-amber-500",
                          "h-full rounded-full transition-all duration-300"
                        )}
                        style={{ width: `${fillPct}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between mt-1.5 text-[11px] text-slate-600">
                      <span>{formatNumber(tier.units, 0)} kWh</span>
                      <span className="font-semibold text-slate-800">
                        {isExempt ? "$0.00" : `+$${formatCurrency(tier.cost)}`}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Impact Summary Banner */}
        <section aria-live="polite">
          {hasSurcharge ? (
            <div className="flex flex-col gap-3 p-4 border border-amber-200 rounded-2xl bg-gradient-to-r from-amber-50 to-orange-50 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <div className="flex items-start gap-3">
                <div className="p-2 text-amber-700 bg-amber-100 rounded-xl shrink-0">
                  <ExclamationTriangleIcon
                    className="w-5 h-5"
                    aria-hidden="true"
                  />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-amber-950 sm:text-base">
                    Proposed Bill Increases by +TT$
                    {formatCurrency(surchargeDisplay)}{" "}
                    <span className="font-semibold text-amber-800">
                      {frequency.priceSuffix}
                    </span>{" "}
                    <span className="inline-flex items-center px-2 py-0.5 ml-1 text-xs font-bold text-amber-900 bg-amber-200/80 rounded-full">
                      +{proposedBill.percentIncrease.toFixed(1)}%
                    </span>
                  </h2>
                  <p className="mt-0.5 text-xs text-amber-900/80 sm:text-sm">
                    <strong>
                      {formatNumber(proposedBill.surchargeableKwh, 0)} kWh
                    </strong>{" "}
                    of your {formatNumber(bimonthlyKwh, 0)} kWh bi-monthly usage
                    exceeds the 2,000 kWh exempt allowance.
                    {frequency.value === "bimonthly"
                      ? ` That equals +TT$${formatCurrency(
                          proposedBill.surcharge / 2
                        )} / month.`
                      : ` That equals +TT$${formatCurrency(
                          proposedBill.surcharge
                        )} / bi-month.`}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold text-amber-900 shrink-0 pl-11 sm:pl-0">
                <ArrowTrendingUpIcon
                  className="w-4 h-4 text-amber-700"
                  aria-hidden="true"
                />
                <span>
                  TT${formatCurrency(actualTotalDisplay)} → TT$
                  {formatCurrency(proposedTotalDisplay)}
                </span>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-2 p-4 border border-emerald-200 rounded-2xl bg-emerald-50 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <div className="flex items-start gap-3">
                <div className="p-2 text-emerald-700 bg-emerald-100 rounded-xl shrink-0">
                  <CheckCircleIcon className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-emerald-950 sm:text-base">
                    No Proposed Surcharge Applies (TT$0.00 Increase)
                  </h2>
                  <p className="mt-0.5 text-xs text-emerald-900/80 sm:text-sm">
                    Your bi-monthly usage ({formatNumber(bimonthlyKwh, 0)} kWh)
                    is within the <strong>2,000 kWh</strong> exempt allowance
                    {remainingExemptKwh > 0
                      ? ` — you have ${formatNumber(
                          remainingExemptKwh,
                          0
                        )} kWh of headroom remaining.`
                      : " — you are right at the 2,000 kWh threshold."}
                  </p>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Side-by-Side Bill Comparison Cards */}
        <section
          aria-label="Bill comparison"
          className="grid grid-cols-1 gap-6 md:grid-cols-2"
        >
          {/* Card 1: Current / Actual T&TEC Bill */}
          <article className="flex flex-col p-6 bg-white shadow-sm rounded-2xl ring-1 ring-slate-200">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-flex items-center px-2.5 py-0.5 text-xs font-semibold text-slate-700 bg-slate-100 rounded-full">
                  Actual Current Rates
                </span>
                <h3 className="mt-2 text-lg font-bold text-slate-900">
                  Current T&amp;TEC Bill
                </h3>
                <p className="text-xs text-slate-500">
                  Standard residential tariff ({formatNumber(displayKwh, 1)} kWh{" "}
                  {frequency.shortSuffix})
                </p>
              </div>
            </div>

            <div className="pb-5 mt-5 border-b border-slate-100">
              <div className="flex items-baseline gap-1.5">
                <span className="text-4xl font-extrabold tracking-tight text-slate-900">
                  TT${formatCurrency(actualTotalDisplay)}
                </span>
                <span className="text-sm font-medium text-slate-500">
                  {frequency.priceSuffix}
                </span>
              </div>
              <p className="mt-1.5 text-xs text-slate-500">
                Effective average:{" "}
                <strong className="text-slate-700">
                  TT${actualEffectiveRate.toFixed(2)} / kWh
                </strong>
                {actualBill.rebateEligible && (
                  <span className="ml-2 inline-flex items-center px-2 py-0.5 text-[11px] font-semibold text-emerald-700 bg-emerald-50 rounded-full">
                    35% Rebate Applied
                  </span>
                )}
              </p>
            </div>

            {/* Line Items */}
            <dl className="mt-5 space-y-2.5 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-slate-600">Energy Charge (Base)</dt>
                <dd className="font-semibold text-slate-900">
                  TT${formatCurrency(actualBill.base / divisor)}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-slate-600">Customer Service Charge</dt>
                <dd className="font-semibold text-slate-900">
                  TT${formatCurrency(actualBill.serviceCharge / divisor)}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-slate-600">VAT (12.5%)</dt>
                <dd className="font-semibold text-slate-900">
                  TT${formatCurrency(actualBill.tax / divisor)}
                </dd>
              </div>
              {actualBill.discount > 0 && (
                <div className="flex items-center justify-between text-emerald-700">
                  <dt className="font-medium">
                    35% Rebate (bi-monthly ≤ ${REBATE_THRESHOLD_BIMONTHLY})
                  </dt>
                  <dd className="font-bold">
                    -TT${formatCurrency(actualBill.discount / divisor)}
                  </dd>
                </div>
              )}
              <div className="flex items-center justify-between pt-2.5 border-t border-slate-100">
                <dt className="text-slate-500">Renewable Energy Surcharge</dt>
                <dd className="font-medium text-slate-400">TT$0.00</dd>
              </div>
            </dl>

            {/* Collapsible T&TEC Energy Tier Breakdown */}
            <div className="pt-4 mt-auto">
              <div className="pt-4 mt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowEnergyBreakdown((prev) => !prev)}
                  className="flex items-center justify-between w-full text-xs font-semibold text-slate-700 hover:text-indigo-700"
                >
                  <span>T&amp;TEC Energy Tier Breakdown</span>
                  <ChevronDownIcon
                    className={classNames(
                      showEnergyBreakdown ? "rotate-180" : "",
                      "w-4 h-4 transition-transform"
                    )}
                    aria-hidden="true"
                  />
                </button>
                {showEnergyBreakdown && (
                  <div className="mt-3 space-y-2">
                    {actualBill.energyBreakdown.map((tier) => (
                      <div
                        key={tier.id}
                        className={classNames(
                          tier.active
                            ? "bg-slate-50 text-slate-800"
                            : "text-slate-400",
                          "flex items-center justify-between px-2.5 py-1.5 text-xs rounded-lg"
                        )}
                      >
                        <div>
                          <span className="font-medium">{tier.rangeLabel}</span>
                          <span className="ml-1.5 text-slate-500">
                            ({formatNumber(tier.units / divisor, 1)} kWh × $
                            {tier.rate.toFixed(2)})
                          </span>
                        </div>
                        <span className="font-semibold">
                          ${formatCurrency(tier.cost / divisor)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </article>

          {/* Card 2: Proposed Bill (Actual + 2026 Renewable Energy Surcharge) */}
          <article className="relative flex flex-col p-6 bg-white shadow-md rounded-2xl ring-2 ring-indigo-600">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-flex items-center px-2.5 py-0.5 text-xs font-semibold text-indigo-700 bg-indigo-50 rounded-full ring-1 ring-inset ring-indigo-200">
                  Proposed New Rates
                </span>
                <h3 className="mt-2 text-lg font-bold text-slate-900">
                  Proposed Bill (With Surcharge)
                </h3>
                <p className="text-xs text-slate-500">
                  Current T&amp;TEC bill + graduated surcharge above 2,000 kWh
                </p>
              </div>
              {hasSurcharge ? (
                <span className="inline-flex items-center px-2.5 py-1 text-xs font-bold text-amber-800 bg-amber-100 rounded-full shrink-0">
                  +TT${formatCurrency(surchargeDisplay)}
                </span>
              ) : (
                <span className="inline-flex items-center px-2.5 py-1 text-xs font-bold text-emerald-800 bg-emerald-100 rounded-full shrink-0">
                  No Change
                </span>
              )}
            </div>

            <div className="pb-5 mt-5 border-b border-slate-100">
              <div className="flex items-baseline gap-1.5">
                <span className="text-4xl font-extrabold tracking-tight text-indigo-700">
                  TT${formatCurrency(proposedTotalDisplay)}
                </span>
                <span className="text-sm font-medium text-slate-500">
                  {frequency.priceSuffix}
                </span>
              </div>
              <p className="mt-1.5 text-xs text-slate-500">
                Effective average:{" "}
                <strong className="text-slate-700">
                  TT${proposedEffectiveRate.toFixed(2)} / kWh
                </strong>
                {hasSurcharge && (
                  <span className="ml-2 font-semibold text-amber-700">
                    (+{proposedBill.percentIncrease.toFixed(1)}% vs actual)
                  </span>
                )}
              </p>
            </div>

            {/* Line Items */}
            <dl className="mt-5 space-y-2.5 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-slate-600">Energy Charge (Base)</dt>
                <dd className="font-semibold text-slate-900">
                  TT${formatCurrency(proposedBill.base / divisor)}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-slate-600">Customer Service Charge</dt>
                <dd className="font-semibold text-slate-900">
                  TT${formatCurrency(proposedBill.serviceCharge / divisor)}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-slate-600">
                  VAT (12.5% on T&amp;TEC charges)
                </dt>
                <dd className="font-semibold text-slate-900">
                  TT${formatCurrency(proposedBill.tax / divisor)}
                </dd>
              </div>
              {proposedBill.discount > 0 && (
                <div className="flex items-center justify-between text-emerald-700">
                  <dt className="font-medium">
                    35% Rebate (bi-monthly ≤ ${REBATE_THRESHOLD_BIMONTHLY})
                  </dt>
                  <dd className="font-bold">
                    -TT${formatCurrency(proposedBill.discount / divisor)}
                  </dd>
                </div>
              )}
              <div
                className={classNames(
                  hasSurcharge
                    ? "bg-amber-50 text-amber-950 ring-1 ring-inset ring-amber-200"
                    : "bg-emerald-50 text-emerald-900 ring-1 ring-inset ring-emerald-200",
                  "flex items-center justify-between px-3 py-2 -mx-3 rounded-xl font-semibold"
                )}
              >
                <dt>Renewable Energy Surcharge</dt>
                <dd className="font-bold">
                  {hasSurcharge
                    ? `+TT$${formatCurrency(surchargeDisplay)}`
                    : "TT$0.00"}
                </dd>
              </div>
            </dl>

            {/* Collapsible Surcharge Breakdown by Tier */}
            <div className="pt-4 mt-auto">
              <div className="pt-4 mt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowSurchargeBreakdown((prev) => !prev)}
                  className="flex items-center justify-between w-full text-xs font-semibold text-indigo-700 hover:text-indigo-900"
                >
                  <span>Proposed Surcharge Tier Breakdown</span>
                  <ChevronDownIcon
                    className={classNames(
                      showSurchargeBreakdown ? "rotate-180" : "",
                      "w-4 h-4 transition-transform"
                    )}
                    aria-hidden="true"
                  />
                </button>
                {showSurchargeBreakdown && (
                  <div className="mt-3 space-y-1.5">
                    {frequency.value === "monthly" && (
                      <p className="mb-2 text-[11px] text-slate-500">
                        Tiers are assessed on your bi-monthly usage (
                        {formatNumber(bimonthlyKwh, 0)} kWh) and shown divided
                        by 2.
                      </p>
                    )}
                    {proposedBill.surchargeBreakdown.map((tier) => (
                      <div
                        key={tier.id}
                        className={classNames(
                          tier.active
                            ? tier.rate === 0
                              ? "bg-emerald-50/70 text-emerald-950"
                              : "bg-amber-50/80 text-amber-950"
                            : "text-slate-400",
                          "flex items-center justify-between px-2.5 py-1.5 text-xs rounded-lg"
                        )}
                      >
                        <div>
                          <span className="font-medium">{tier.rangeLabel}</span>
                          <span
                            className={
                              tier.active
                                ? "ml-1.5 text-slate-600"
                                : "ml-1.5 text-slate-400"
                            }
                          >
                            ({formatNumber(tier.units / divisor, 1)} kWh × $
                            {tier.rate.toFixed(2)})
                          </span>
                        </div>
                        <span className="font-semibold">
                          ${formatCurrency(tier.cost / divisor)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </article>
        </section>

        {/* How Graduated Rates Work + Rate Reference Tables */}
        <section
          aria-labelledby="rate-schedule-heading"
          className="p-5 bg-white shadow-sm rounded-2xl ring-1 ring-slate-200 sm:p-6"
        >
          <div className="flex items-start gap-3 p-4 mb-6 rounded-xl bg-slate-50 ring-1 ring-inset ring-slate-200">
            <InformationCircleIcon
              className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="text-xs leading-relaxed text-slate-600 sm:text-sm">
              <strong className="text-slate-900">
                How graduated (tiered) billing works:
              </strong>{" "}
              Crossing into a higher tier does <em>not</em> raise the rate on
              all your electricity. Your first <strong>2,000 kWh</strong> per
              bi-monthly bill always carry <strong>$0.00 surcharge</strong>. You
              only pay each surcharge rate on the kWh that fall inside that
              specific band (for example, at <strong>2,800 kWh</strong>, you pay
              $0.85/kWh on the 700 kWh from 2,001–2,700 and $1.00/kWh only on
              the final 100 kWh).
            </div>
          </div>

          <h2
            id="rate-schedule-heading"
            className="text-base font-semibold text-slate-900"
          >
            Rate Schedule Reference (Bi-Monthly Residential)
          </h2>

          <div className="grid grid-cols-1 gap-6 mt-4 md:grid-cols-2">
            {/* Current T&TEC Tariff Table */}
            <div className="overflow-hidden border border-slate-200 rounded-xl">
              <div className="px-4 py-3 bg-slate-50 border-b border-slate-200">
                <h3 className="text-xs font-bold tracking-wide text-slate-700 uppercase">
                  Current T&amp;TEC Energy Tiers
                </h3>
              </div>
              <table className="min-w-full divide-y divide-slate-200 text-xs sm:text-sm">
                <thead className="bg-white">
                  <tr>
                    <th className="px-4 py-2.5 text-left font-semibold text-slate-600">
                      Usage Band (Bi-Monthly)
                    </th>
                    <th className="px-4 py-2.5 text-right font-semibold text-slate-600">
                      Rate / kWh
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {CURRENT_ENERGY_TIERS.map((tier) => {
                    const reached = bimonthlyKwh > tier.min;
                    return (
                      <tr
                        key={tier.id}
                        className={reached ? "bg-indigo-50/40" : ""}
                      >
                        <td className="px-4 py-2.5 font-medium text-slate-800">
                          {tier.rangeLabel}
                        </td>
                        <td className="px-4 py-2.5 text-right font-semibold text-slate-900">
                          TT${tier.rate.toFixed(2)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <div className="px-4 py-2.5 text-xs text-slate-500 bg-slate-50 border-t border-slate-200 space-y-0.5">
                <div>
                  • Customer Service Charge:{" "}
                  <strong>
                    TT${CURRENT_SERVICE_CHARGE_BIMONTHLY.toFixed(2)}
                  </strong>{" "}
                  / bi-month
                </div>
                <div>
                  • VAT: <strong>{(VAT_RATE * 100).toFixed(1)}%</strong> on
                  energy + service charge
                </div>
                <div>
                  • Rebate: <strong>{(REBATE_RATE * 100).toFixed(0)}% off</strong>{" "}
                  if bi-monthly total is TT${REBATE_THRESHOLD_BIMONTHLY} or less
                </div>
              </div>
            </div>

            {/* Proposed Surcharge Table */}
            <div className="overflow-hidden border border-indigo-200 rounded-xl">
              <div className="px-4 py-3 bg-indigo-50 border-b border-indigo-200">
                <h3 className="text-xs font-bold tracking-wide text-indigo-900 uppercase">
                  Proposed Renewable Energy Surcharge Tiers
                </h3>
              </div>
              <table className="min-w-full divide-y divide-slate-200 text-xs sm:text-sm">
                <thead className="bg-white">
                  <tr>
                    <th className="px-4 py-2.5 text-left font-semibold text-slate-600">
                      Usage Band (Bi-Monthly)
                    </th>
                    <th className="px-4 py-2.5 text-right font-semibold text-slate-600">
                      Additional Rate / kWh
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {PROPOSED_SURCHARGE_TIERS.map((tier) => {
                    const reached =
                      bimonthlyKwh > tier.min &&
                      (tier.min === 0 ? bimonthlyKwh >= 0 : true);
                    const isActiveBand =
                      bimonthlyKwh > tier.min && bimonthlyKwh <= tier.max;
                    return (
                      <tr
                        key={tier.id}
                        className={
                          isActiveBand
                            ? tier.rate === 0
                              ? "bg-emerald-50 font-semibold"
                              : "bg-amber-50 font-semibold"
                            : reached && tier.rate > 0
                            ? "bg-amber-50/40"
                            : ""
                        }
                      >
                        <td className="px-4 py-2.5 text-slate-800">
                          {tier.rangeLabel}
                          {isActiveBand && (
                            <span className="ml-2 inline-flex items-center px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide rounded bg-indigo-600 text-white">
                              Your Tier
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-2.5 text-right font-semibold text-slate-900">
                          {tier.rate === 0
                            ? "TT$0.00 (Exempt)"
                            : `+TT$${tier.rate.toFixed(2)}`}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <div className="px-4 py-2.5 text-xs text-slate-500 bg-slate-50 border-t border-slate-200">
                Added on top of your standard T&amp;TEC bill. VAT (12.5%)
                applies to standard T&amp;TEC charges only.
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
