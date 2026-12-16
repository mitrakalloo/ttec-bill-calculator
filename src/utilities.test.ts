import {
  REBATE_MAX_KWH_BIMONTHLY,
  calculateActualBill,
  calculateBill,
  calculateProposedBill,
  calculateReductionSavings,
  estimateKwhFromActualBill,
} from "./utilities";

describe("T&TEC billing utilities", () => {
  test("calculates actual T&TEC bill with 35% rebate when bi-monthly total <= $300", () => {
    const bill = calculateActualBill(400);
    // 400 * 0.26 = 104; + 6 service = 110; VAT 12.5% = 13.75; subtotal = 123.75
    expect(bill.base).toBeCloseTo(104, 2);
    expect(bill.serviceCharge).toBe(6);
    expect(bill.tax).toBeCloseTo(13.75, 2);
    expect(bill.rebateEligible).toBe(true);
    expect(bill.discount).toBeCloseTo(123.75 * 0.35, 2);
    expect(bill.total).toBeCloseTo(123.75 * 0.65, 2);
  });

  test("calculates actual T&TEC bill without rebate above $300", () => {
    const bill = calculateActualBill(2000);
    // 400*0.26 (104) + 600*0.32 (192) + 1000*0.37 (370) = 666
    // + 6 service = 672; VAT = 84; total = 756
    expect(bill.base).toBeCloseTo(666, 2);
    expect(bill.tax).toBeCloseTo(84, 2);
    expect(bill.rebateEligible).toBe(false);
    expect(bill.discount).toBe(0);
    expect(bill.total).toBeCloseTo(756, 2);
  });

  test("applies zero surcharge at or below 2,000 kWh bi-monthly", () => {
    const bill1500 = calculateProposedBill(1500);
    const bill2000 = calculateProposedBill(2000);

    expect(bill1500.surcharge).toBe(0);
    expect(bill1500.total).toBeCloseTo(calculateActualBill(1500).total, 2);

    expect(bill2000.surcharge).toBe(0);
    expect(bill2000.total).toBeCloseTo(756, 2);
  });

  test("calculates graduated proposed surcharge accurately across every tier", () => {
    // Band 1: 2,001 - 2,700 @ $0.85
    const b2500 = calculateProposedBill(2500);
    expect(b2500.surcharge).toBeCloseTo(500 * 0.85, 2); // $425.00
    expect(b2500.total).toBeCloseTo(calculateActualBill(2500).total + 425, 2);

    const b2700 = calculateProposedBill(2700);
    expect(b2700.surcharge).toBeCloseTo(700 * 0.85, 2); // $595.00

    // Band 2: 2,701 - 3,000 @ $1.00
    const b3000 = calculateProposedBill(3000);
    expect(b3000.surcharge).toBeCloseTo(595 + 300 * 1.0, 2); // $895.00

    // Band 3: 3,001 - 3,500 @ $1.20
    const b3500 = calculateProposedBill(3500);
    expect(b3500.surcharge).toBeCloseTo(895 + 500 * 1.2, 2); // $1,495.00

    // Band 4: 3,501 - 6,000 @ $1.40
    const b6000 = calculateProposedBill(6000);
    expect(b6000.surcharge).toBeCloseTo(1495 + 2500 * 1.4, 2); // $4,995.00

    // Band 5: > 6,000 @ $1.70
    const b6500 = calculateProposedBill(6500);
    expect(b6500.surcharge).toBeCloseTo(4995 + 500 * 1.7, 2); // $5,845.00
  });

  test("handles empty, negative, or invalid kWh safely", () => {
    expect(calculateProposedBill("").kwh).toBe(0);
    expect(calculateProposedBill(-500).kwh).toBe(0);
    expect(calculateProposedBill("abc").surcharge).toBe(0);
  });

  test("reverse-estimates bi-monthly kWh from actual T&TEC bill total", () => {
    const bill500 = calculateActualBill(500);
    const est500 = estimateKwhFromActualBill(bill500.total);
    expect(est500.kwh).toBe(500);
    expect(est500.rebateApplied).toBe(true);

    const bill2700 = calculateActualBill(2700);
    const est2700 = estimateKwhFromActualBill(bill2700.total);
    expect(est2700.kwh).toBe(2700);
    expect(est2700.rebateApplied).toBe(false);

    const est250 = estimateKwhFromActualBill(250);
    expect(est250.note).toBeTruthy();
  });

  test("preserves legacy calculateBill export", () => {
    const cost = calculateBill(
      { cost: [0.26, 0.32, 0.37], levels: [400, 600, 999999] },
      2000
    );
    expect(cost).toBeCloseTo(666, 2);
  });

  test("identifies the exact 889 kWh rebate cliff boundary", () => {
    const atLimit = calculateActualBill(REBATE_MAX_KWH_BIMONTHLY);
    const justOver = calculateActualBill(REBATE_MAX_KWH_BIMONTHLY + 1);

    expect(atLimit.rebateEligible).toBe(true);
    expect(atLimit.subtotal).toBeLessThanOrEqual(300);
    expect(atLimit.total).toBeCloseTo(194.86, 2);

    expect(justOver.rebateEligible).toBe(false);
    expect(justOver.subtotal).toBeGreaterThan(300);
    expect(justOver.total).toBeCloseTo(300.15, 2);
  });

  test("calculates accurate savings for reducing usage by 100 kWh", () => {
    // At 2,500 kWh: 100 kWh saved avoids $0.37*1.125 ($41.625) + $0.85 ($85) = $126.625
    const result = calculateReductionSavings(2500, 100);
    expect(result.reducedBy).toBe(100);
    expect(result.savings).toBeCloseTo(126.625, 2);
  });
});
