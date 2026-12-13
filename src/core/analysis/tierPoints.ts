// Estimated casino loyalty tier points for table play (MGM Rewards and Caesars Rewards).
// Neither program publishes an exact table-game formula: the pit rates average bet, time and game,
// so these are estimates from the published or commonly reported rates. Pure, no DOM.
import type { Estimate } from '../contracts/analysis';
import type { RunData } from '../contracts/run';
import { domainSize } from './domain';
import { meanEstimate } from './metrics';
import { meanSd } from './stats';

/**
 * The rates used. MGM: tier credits per $1 of theoretical loss (theo), the rate reported for
 * slots and tables; theo here is the exact expected loss of the bets staked. Caesars: one tier
 * credit per $25 wagered on table games (caesars.com, earn on your wagers).
 */
export const TIER_RATES = {
  mgmPerTheoDollar: 8,
  caesarsWagerPerPoint: 2500,
} as const;

export interface TierPoints {
  mgm: number;
  caesars: number;
}

/** Estimated tier points for play with `wagered` cents staked and `expectedLoss` cents of theo. */
export function tierPoints(wagered: number, expectedLoss: number): TierPoints {
  return {
    mgm: (Math.max(0, expectedLoss) / 100) * TIER_RATES.mgmPerTheoDollar,
    caesars: Math.max(0, wagered) / TIER_RATES.caesarsWagerPerPoint,
  };
}

/** Whole points as shown (programs credit whole points; partials round down). */
export function fmtTierPoints(points: number): string {
  if (!Number.isFinite(points)) return 'n/a';
  return Math.floor(points + 1e-9).toLocaleString('en-US');
}

/** One line for both programs, e.g. "MGM 42 · Caesars 18". */
export function tierPointsText(p: TierPoints): string {
  return `MGM ${fmtTierPoints(p.mgm)} · Caesars ${fmtTierPoints(p.caesars)}`;
}

/** Mean tier points per session over a run's completed sessions, with SE and 95% interval. */
export function runTierPoints(d: RunData): { mgm: Estimate; caesars: Estimate; n: number } {
  const n = domainSize(d);
  const mgm = new Float64Array(n);
  const caesars = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const p = tierPoints(d.summary.wagered[i]!, d.summary.expectedLoss[i]!);
    mgm[i] = p.mgm;
    caesars[i] = p.caesars;
  }
  const a = meanSd(mgm);
  const b = meanSd(caesars);
  return { mgm: meanEstimate(a.mean, a.sd, n), caesars: meanEstimate(b.mean, b.sd, n), n };
}
