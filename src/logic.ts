// Prices, fees, risk checks and projections. Every screen reads these, so the fee on the order screen is the fee in history.
import { assets, NOW, PROFILE_MAX, type Asset, type Db, type Profile } from './data';

export const asset = (id: string) => assets.find((a) => a.id === id)!;

/** Deterministic sample price history: a seeded random walk that ends exactly at today's price. */
const rand = (seed: number) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const cache = new Map<string, number[]>();
export type Range = '1H' | '1M' | '3B' | '1T' | '5T';
const POINTS: Record<Range, [number, number]> = { '1H': [60, 1 / (252 * 7)], '1M': [5 * 6, 1 / 252], '3B': [63, 1 / 252], '1T': [252, 1 / 252], '5T': [260, 5 / 252] };
export const history = (a: Asset, r: Range) => {
  const key = a.id + r; if (cache.has(key)) return cache.get(key)!;
  const [n, dt] = POINTS[r]; const rnd = rand(a.seed * 31 + r.length * 7 + n);
  const steps: number[] = [];
  for (let i = 0; i < n; i++) { const z = Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * Math.cos(2 * Math.PI * rnd()); steps.push((a.drift - a.vol ** 2 / 2) * dt + a.vol * Math.sqrt(dt) * z); }
  const out = [a.price]; for (let i = n - 1; i >= 0; i--) out.unshift(out[0] / Math.exp(steps[i]));
  cache.set(key, out); return out;
};
export const change = (a: Asset, r: Range = '1H') => { const h = history(a, r); return (h[h.length - 1] - h[0]) / h[0]; };
export const sellPrice = (a: Asset) => (a.spread ? a.price * (1 - a.spread) : a.price);

export const rp = (n: number, dec = 0) => (n < 0 ? '−' : '') + 'Rp\u00a0' + Math.abs(n).toLocaleString('id-ID', { minimumFractionDigits: dec, maximumFractionDigits: dec });
export const rpc = (n: number) => { const a = Math.abs(n); const s = a >= 1e9 ? `${(a / 1e9).toFixed(2)} M` : a >= 1e6 ? `${(a / 1e6).toFixed(2)} jt` : a >= 1e3 ? `${(a / 1e3).toFixed(0)} rb` : a.toFixed(0); return (n < 0 ? '−' : '') + 'Rp\u00a0' + s.replace('.', ','); };
export const pct = (x: number, sign = true) => `${sign && x > 0 ? '+' : x < 0 ? '−' : ''}${Math.abs(x * 100).toFixed(2).replace('.', ',')}%`;
export const qtyLabel = (a: Asset, q: number) => a.unit === 'lot' ? `${q} lot` : a.unit === 'gram' ? `${q.toLocaleString('id-ID', { maximumFractionDigits: 4 })} g` : a.unit === 'koin' ? `${q.toLocaleString('id-ID', { maximumFractionDigits: 6 })} ${a.symbol}` : `${q.toLocaleString('id-ID', { maximumFractionDigits: 2 })} unit`;
export const priceLabel = (a: Asset) => a.unit === 'gram' ? `${rp(a.price)}/g` : a.cls === 'Reksa dana' ? `NAB ${rp(a.price, 2)}` : rp(a.price);
/** Value of one quantity unit: stocks in lots of 100 shares. */
export const unitValue = (a: Asset, price = a.price) => (a.unit === 'lot' ? price * 100 : price);

/** Fees by asset class, written once and shown before every order. */
export const fees = (a: Asset, side: 'Beli' | 'Jual', gross: number) => {
  const lines: [string, number][] = [];
  if (a.cls === 'Saham') { lines.push([side === 'Beli' ? 'Biaya beli broker 0,15%' : 'Biaya jual broker 0,25%', gross * (side === 'Beli' ? 0.0015 : 0.0025)]); if (side === 'Jual') lines.push(['PPh final 0,1%', gross * 0.001]); }
  if (a.cls === 'Kripto') { lines.push(['Biaya transaksi 0,2%', gross * 0.002]); lines.push(['Pajak (PPN + PPh) 0,22%', gross * 0.0022]); }
  if (a.cls === 'Emas' && side === 'Jual') lines.push([`Selisih harga beli–jual (${(a.spread! * 100).toFixed(0)}%)`, 0]);
  if (a.cls === 'Reksa dana') lines.push(['Biaya pembelian & penjualan', 0]);
  const fee = Math.round(lines.reduce((s, [, v]) => s + v, 0));
  return { lines, fee, total: side === 'Beli' ? gross + fee : gross - fee };
};

/** Settlement: stocks T+2 (shown as done for simplicity of the demo), funds wait for the next NAV, the rest is instant. */
export const settlement = (a: Asset, side: 'Beli' | 'Jual') => a.cls === 'Reksa dana'
  ? { instant: false, note: side === 'Beli' ? 'Unit dihitung dengan NAB hari ini dan masuk portofolio besok (T+1).' : `Dana masuk saldo dalam ${a.id === 'RDPU' ? 1 : a.id === 'RDPT' ? 2 : 3} hari kerja.` }
  : { instant: true, note: a.cls === 'Saham' ? 'Order dijalankan di harga pasar. Saham masuk portofolio sekarang, penyelesaian bursa T+2.' : 'Dijalankan langsung di harga saat ini.' };

/** Why we slow a decision down. Returns the checks the user must acknowledge before the button unlocks. */
export const riskChecks = (db: Db, a: Asset, side: 'Beli' | 'Jual', amount: number) => {
  const checks: { id: string; title: string; text: string }[] = [];
  if (side === 'Beli' && a.risk > PROFILE_MAX[db.profile]) checks.push({ id: 'profile', title: `Di atas profil risikomu (${db.profile})`, text: `${a.name} berisiko ${a.risk}/5. Profilmu cocok sampai risiko ${PROFILE_MAX[db.profile]}/5. Kamu tetap boleh membeli.` });
  if (side === 'Beli' && a.cls === 'Kripto') checks.push({ id: 'crypto', title: 'Kripto bisa turun tajam', text: `Dalam setahun terakhir, ${a.symbol} pernah turun ${Math.round(maxDrawdown(a) * 100)}% dari puncaknya. Gunakan dana yang siap kamu tahan lama.` });
  const total = portfolioValue(db);
  if (side === 'Beli' && total > 0 && amount > 0.25 * (total + db.cash)) checks.push({ id: 'size', title: 'Order besar untuk portofoliomu', text: `Order ini ${Math.round((amount / (total + db.cash)) * 100)}% dari total asetmu. Menyebar ke beberapa aset mengurangi risiko.` });
  return checks;
};
export const maxDrawdown = (a: Asset) => { const h = history(a, '1T'); let peak = h[0], dd = 0; for (const p of h) { peak = Math.max(peak, p); dd = Math.max(dd, (peak - p) / peak); } return dd; };

export const holdingValue = (assetId: string, qty: number) => { const a = asset(assetId); return qty * unitValue(a, sellPrice(a)); };
export const portfolioValue = (db: Db) => db.holdings.reduce((s, h) => s + holdingValue(h.assetId, h.qty), 0);
export const portfolioCost = (db: Db) => db.holdings.reduce((s, h) => s + h.qty * unitValue(asset(h.assetId), h.avg), 0);
export const byClass = (db: Db) => {
  const m = new Map<string, number>();
  for (const h of db.holdings) { const c = asset(h.assetId).cls; m.set(c, (m.get(c) ?? 0) + holdingValue(h.assetId, h.qty)); }
  return [...m.entries()].sort((a, b) => b[1] - a[1]);
};
export const portfolioRisk = (db: Db) => { const v = portfolioValue(db) || 1; return db.holdings.reduce((s, h) => s + asset(h.assetId).risk * holdingValue(h.assetId, h.qty), 0) / v; };

/**
 * Illustration only: monthly deposits grown at a low, middle and high yearly return.
 * The downside follows the asset's volatility and may be negative (crypto can end below what was paid in).
 * The upside is capped at +8%/year above the middle, so the illustration never sells a dream.
 * Even the calmest fund gets a ±1% band: rates change over five years.
 */
export const projection = (monthly: number, years: number, a: Asset) => {
  const band = Math.max(0.01, a.vol / 2);
  const rates = { low: a.drift - band, mid: a.drift, high: a.drift + Math.min(band, 0.08) };
  const fv = (r: number) => { let v = 0; for (let m = 0; m < years * 12; m++) v = v * (1 + r / 12) + monthly; return v; };
  return { paid: monthly * years * 12, low: fv(rates.low), mid: fv(rates.mid), high: fv(rates.high), rates };
};
export const profileFrom = (answers: number[]): Profile => { const s = answers.reduce((a, b) => a + b, 0); return s <= 3 ? 'Konservatif' : s <= 6 ? 'Moderat' : 'Agresif'; };
export const nowStamp = () => `${NOW.date} ${NOW.time}`;
export const fmtDate = (s: string) => { const [d, t] = s.split(' '); const [y, m, dd] = d.split('-'); return `${+dd} ${'Jan Feb Mar Apr Mei Jun Jul Agu Sep Okt Nov Des'.split(' ')[+m - 1]} ${y}${t ? ', ' + t.replace(':', '.') : ''}`; };
export const fitsProfile = (p: Profile, a: Asset) => a.risk <= PROFILE_MAX[p];

/** Value of today's holdings over the last seven days (sample history), oldest first. Used by the Home bars. */
export const weekSeries = (db: Db) => Array.from({ length: 7 }, (_, k) => db.holdings.reduce((s, h) => {
  const a = asset(h.assetId), hist = history(a, '1M'), px = hist[Math.round(((hist.length - 1) * k) / 6)];
  return s + h.qty * unitValue(a, a.spread ? px * (1 - a.spread) : px);
}, 0));
/** Day labels for the last seven days, ending today. */
export const weekDays = () => { const d = new Date(NOW.date + 'T00:00:00Z'); return Array.from({ length: 7 }, (_, k) => { const x = new Date(d); x.setUTCDate(d.getUTCDate() - 6 + k); return 'Min Sen Sel Rab Kam Jum Sab'.split(' ')[x.getUTCDay()]; }); };
