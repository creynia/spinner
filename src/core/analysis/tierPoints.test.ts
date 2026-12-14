import { describe, expect, it } from 'vitest';
import { fmtTierPoints, tierPoints, tierPointsText, TIER_RATES } from './tierPoints';

describe('tierPoints', () => {
  it('MGM earns 8 per $1 of theo, Caesars 1 per $25 wagered', () => {
    expect(TIER_RATES.mgmPerTheoDollar).toBe(8);
    // $1,000 wagered at 2.7% edge: $27 theo
    const p = tierPoints(100_000, 2_700);
    expect(p.mgm).toBeCloseTo(216);
    expect(p.caesars).toBeCloseTo(40);
  });
  it('never goes negative and is zero with no play', () => {
    expect(tierPoints(0, 0)).toEqual({ mgm: 0, caesars: 0 });
    expect(tierPoints(-5, -5)).toEqual({ mgm: 0, caesars: 0 });
  });
  it('shows whole points, rounded down', () => {
    expect(fmtTierPoints(39.999)).toBe('39');
    expect(fmtTierPoints(40 - 1e-12)).toBe('40');
    expect(fmtTierPoints(12_345.6)).toBe('12,345');
    expect(fmtTierPoints(NaN)).toBe('n/a');
    expect(tierPointsText(tierPoints(100_000, 2_700))).toBe('MGM 216 · Caesars 40');
  });
});
