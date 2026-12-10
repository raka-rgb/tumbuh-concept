// Business rules from docs/analysis.md, written as tests. Each test name starts with its rule id.
import { describe, expect, it } from 'vitest';
import { assets, PROFILE_MAX, seed, type Db } from './data';
import { reducer } from './store';
import { asset, byClass, fees, fitsProfile, portfolioValue, profileFrom, projection, riskChecks, unitValue } from './logic';

const run = (db: Db, ...actions: Parameters<typeof reducer>[1][]) => actions.reduce(reducer, db);
const rich = (): Db => ({ ...seed(), profile: 'Moderat', cash: 1e12 });
const gross = (id: string, qty: number) => qty * unitValue(asset(id));

describe('Tumbuh business rules', () => {
  it('BR-01 Home shows one total, and the split per class adds up to it', () => {
    const db = seed();
    expect(byClass(db).reduce((s, [, v]) => s + v, 0)).toBeCloseTo(portfolioValue(db), 6);
  });

  it('BR-02 the fee on the bill is the fee charged and recorded in history', () => {
    const db = rich(); const g = gross('BTRA', 2); const f = fees(asset('BTRA'), 'Beli', g);
    const next = run(db, { type: 'ORDER', assetId: 'BTRA', side: 'Beli', qty: 2 });
    expect(next.cash).toBeCloseTo(db.cash - f.total, 6);
    expect(next.txs[0]).toMatchObject({ fee: f.fee, amount: g, status: 'Berhasil' });
    expect(fees(asset('BTRA'), 'Jual', g).lines).toHaveLength(2); // broker fee + final income tax
  });

  it('BR-03 an asset is above the profile when its risk is higher than the profile allows', () => {
    for (const a of assets) for (const p of ['Konservatif', 'Moderat', 'Agresif'] as const) expect(fitsProfile(p, a)).toBe(a.risk <= PROFILE_MAX[p]);
  });

  it('BR-04 each risk on a buy adds one confirmation: crypto, above profile, large order', () => {
    const btc = asset('BTC'), small = 100000;
    expect(riskChecks({ ...rich(), profile: 'Moderat' }, btc, 'Beli', small).map((c) => c.id)).toEqual(['profile', 'crypto']);
    expect(riskChecks({ ...rich(), profile: 'Agresif' }, btc, 'Beli', small).map((c) => c.id)).toEqual(['crypto']);
    const db = { ...seed(), profile: 'Agresif' as const };
    expect(riskChecks(db, asset('EMAS'), 'Beli', (portfolioValue(db) + db.cash) * 0.3).map((c) => c.id)).toEqual(['size']);
    expect(riskChecks({ ...rich(), profile: 'Moderat' }, btc, 'Jual', small)).toEqual([]);
  });

  it('BR-05 a buy with an unacknowledged risk is refused', () => {
    const db = rich(); const qty = 0.0001;
    expect(run(db, { type: 'ORDER', assetId: 'BTC', side: 'Beli', qty, acks: ['crypto'] })).toBe(db);
    expect(run(db, { type: 'ORDER', assetId: 'BTC', side: 'Beli', qty, acks: ['crypto', 'profile'] }).txs).toHaveLength(db.txs.length + 1);
  });

  it('BR-06 a buy without enough cash is refused and nothing is taken', () => {
    const db = { ...seed(), cash: 1000 };
    expect(run(db, { type: 'ORDER', assetId: 'BTRA', side: 'Beli', qty: 1 })).toBe(db);
  });

  it('BR-07 you cannot sell more than you hold', () => {
    const db = seed(); const h = db.holdings[0];
    expect(run(db, { type: 'ORDER', assetId: h.assetId, side: 'Jual', qty: h.qty + 1 })).toBe(db);
  });

  it('BR-08 a fund order stays Diproses until the next NAV, then the units arrive', () => {
    const db = rich(); const fund = assets.find((a) => a.cls === 'Reksa dana' && fitsProfile('Moderat', a))!;
    const qty = 100; const before = db.holdings.find((h) => h.assetId === fund.id)?.qty ?? 0;
    const placed = run(db, { type: 'ORDER', assetId: fund.id, side: 'Beli', qty });
    expect(placed.txs[0].status).toBe('Diproses');
    expect(placed.holdings.find((h) => h.assetId === fund.id)?.qty ?? 0).toBe(before);
    const settled = run(placed, { type: 'SETTLE' });
    expect(settled.txs[0].status).toBe('Berhasil');
    expect(settled.holdings.find((h) => h.assetId === fund.id)!.qty).toBeCloseTo(before + qty, 6);
  });

  it('BR-09 the auto-invest projection is a range that can end below what was paid in, with a capped upside', () => {
    const p = projection(100000, 5, asset('ETH'));
    expect(p.low).toBeLessThan(p.paid);
    expect(p.rates.high - p.rates.mid).toBeLessThanOrEqual(0.08 + 1e-9);
    const calm = projection(100000, 5, asset('RDPU'));
    expect(calm.rates.mid - calm.rates.low).toBeGreaterThanOrEqual(0.01);
    expect(calm.low).toBeLessThan(calm.mid);
  });

  it('BR-10 the risk quiz score sets the profile', () => {
    expect(profileFrom([1, 1, 1])).toBe('Konservatif');
    expect(profileFrom([2, 2, 2])).toBe('Moderat');
    expect(profileFrom([3, 2, 2])).toBe('Agresif');
  });
});
