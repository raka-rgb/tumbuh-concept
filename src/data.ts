// Tumbuh data model and sample data. Every company, ticker, fund and price is invented for this concept project.
// Bitcoin and Ethereum are generic asset names; their prices here are sample values, not market data.

export const NOW = { date: '2026-11-30', time: '10:15', label: 'Senin, 30 Nov 2026 · 10.15 WIB' };

export type AssetClass = 'Saham' | 'Kripto' | 'Emas' | 'Reksa dana';
export type Risk = 1 | 2 | 3 | 4 | 5;
export type Profile = 'Konservatif' | 'Moderat' | 'Agresif';
export const RISK_LABEL: Record<Risk, string> = { 1: 'Sangat rendah', 2: 'Rendah', 3: 'Sedang', 4: 'Tinggi', 5: 'Sangat tinggi' };
export const PROFILE_MAX: Record<Profile, Risk> = { Konservatif: 2, Moderat: 3, Agresif: 5 };

export interface Asset {
  id: string; symbol: string; name: string; cls: AssetClass; risk: Risk; price: number; drift: number; vol: number; seed: number;
  /** Unit and minimum order. Stocks trade in lots of 100 shares. */
  unit: 'lot' | 'koin' | 'gram' | 'unit'; min: number; about: string; sector?: string; spread?: number;
}

export const assets: Asset[] = [
  { id: 'BTRA', symbol: 'BTRA', name: 'Bank Tirta Raya Tbk', cls: 'Saham', risk: 3, price: 9125, drift: 0.12, vol: 0.18, seed: 11, unit: 'lot', min: 1, sector: 'Keuangan', about: 'Bank swasta dengan fokus kredit UMKM dan konsumer. Membayar dividen setiap tahun sejak 2015.' },
  { id: 'NUSA', symbol: 'NUSA', name: 'Nusantara Energi Tbk', cls: 'Saham', risk: 4, price: 3450, drift: 0.05, vol: 0.32, seed: 23, unit: 'lot', min: 1, sector: 'Energi', about: 'Produsen energi dengan portofolio pembangkit surya dan gas. Harga sahamnya bergerak mengikuti harga energi global.' },
  { id: 'KOPI', symbol: 'KOPI', name: 'Kopi Kilau Indonesia Tbk', cls: 'Saham', risk: 4, price: 1280, drift: 0.18, vol: 0.3, seed: 37, unit: 'lot', min: 1, sector: 'Konsumer', about: 'Jaringan kedai kopi dengan 640 gerai di 38 kota. Pertumbuhan tinggi, belum membagikan dividen.' },
  { id: 'TANI', symbol: 'TANI', name: 'Tani Makmur Agro Tbk', cls: 'Saham', risk: 5, price: 760, drift: -0.08, vol: 0.45, seed: 41, unit: 'lot', min: 1, sector: 'Agrikultur', about: 'Perkebunan dan pengolahan sawit skala menengah. Saham dengan likuiditas rendah dan fluktuasi tinggi.' },
  { id: 'LOGI', symbol: 'LOGI', name: 'Logistik Arunika Tbk', cls: 'Saham', risk: 4, price: 2180, drift: 0.1, vol: 0.27, seed: 53, unit: 'lot', min: 1, sector: 'Logistik', about: 'Penyedia gudang dan pengiriman antarpulau untuk e-commerce.' },
  { id: 'BTC', symbol: 'BTC', name: 'Bitcoin', cls: 'Kripto', risk: 5, price: 1520000000, drift: 0.3, vol: 0.6, seed: 67, unit: 'koin', min: 10000, about: 'Aset kripto pertama dan terbesar. Tidak ada penerbit atau jaminan; harganya ditentukan sepenuhnya oleh pasar dan bisa turun lebih dari 50% dalam setahun.' },
  { id: 'ETH', symbol: 'ETH', name: 'Ethereum', cls: 'Kripto', risk: 5, price: 58300000, drift: 0.2, vol: 0.75, seed: 71, unit: 'koin', min: 10000, about: 'Aset kripto untuk jaringan kontrak pintar. Lebih fluktuatif dari Bitcoin.' },
  { id: 'EMAS', symbol: 'EMAS', name: 'Emas 24K', cls: 'Emas', risk: 2, price: 1612000, drift: 0.09, vol: 0.12, seed: 83, unit: 'gram', min: 0.01, spread: 0.04, about: 'Emas batangan 24 karat yang disimpan di kustodian. Bisa dicetak fisik mulai 1 gram. Harga jual kembali sekitar 4% di bawah harga beli.' },
  { id: 'RDPU', symbol: 'RDPU', name: 'Tumbuh Pasar Uang Likuid', cls: 'Reksa dana', risk: 1, price: 1512.34, drift: 0.045, vol: 0.004, seed: 97, unit: 'unit', min: 10000, about: 'Reksa dana pasar uang: deposito dan obligasi di bawah 1 tahun. Cocok untuk dana darurat. Pencairan T+1.' },
  { id: 'RDPT', symbol: 'RDPT', name: 'Tumbuh Obligasi Nusantara', cls: 'Reksa dana', risk: 2, price: 2104.8, drift: 0.065, vol: 0.04, seed: 101, unit: 'unit', min: 10000, about: 'Reksa dana pendapatan tetap: obligasi pemerintah dan korporasi. Pencairan T+2.' },
  { id: 'RDSH', symbol: 'RDSH', name: 'Tumbuh Saham Indonesia', cls: 'Reksa dana', risk: 4, price: 1288.1, drift: 0.09, vol: 0.2, seed: 107, unit: 'unit', min: 10000, about: 'Reksa dana saham: 25–40 saham Indonesia yang dikelola manajer investasi. Pencairan T+3.' },
];

export interface Holding { assetId: string; qty: number; avg: number }
export type TxStatus = 'Berhasil' | 'Diproses' | 'Gagal';
export interface Tx { id: string; at: string; kind: 'Beli' | 'Jual' | 'Top up' | 'Auto-invest'; assetId?: string; qty?: number; price?: number; amount: number; fee: number; status: TxStatus; note?: string }
export interface Plan { id: string; assetId: string; amount: number; every: 'Mingguan' | 'Bulanan'; day: number; active: boolean; next: string }
export interface Db {
  onboarded: boolean; name: string; profile: Profile; cash: number; holdings: Holding[]; txs: Tx[]; plans: Plan[];
  watch: string[]; theme: 'light' | 'dark'; seq: number;
}

export const seed = (): Db => ({
  onboarded: false, name: 'Rina', profile: 'Moderat', cash: 4250000, theme: 'dark', seq: 500,
  watch: ['NUSA', 'ETH', 'RDSH'],
  holdings: [
    { assetId: 'RDPU', qty: 1984.7, avg: 1486.2 },
    { assetId: 'BTRA', qty: 3, avg: 8900 },
    { assetId: 'EMAS', qty: 1.5, avg: 1540000 },
    { assetId: 'BTC', qty: 0.0012, avg: 1380000000 },
    { assetId: 'RDPT', qty: 480, avg: 2061 },
  ],
  plans: [
    { id: 'p1', assetId: 'RDPU', amount: 500000, every: 'Bulanan', day: 25, active: true, next: '2026-12-25' },
    { id: 'p2', assetId: 'EMAS', amount: 100000, every: 'Mingguan', day: 1, active: true, next: '2026-12-07' },
  ],
  txs: [
    { id: 't9', at: '2026-11-28 14:02', kind: 'Beli', assetId: 'BTC', qty: 0.0004, price: 1505000000, amount: 602000, fee: 1806, status: 'Berhasil' },
    { id: 't8', at: '2026-11-27 09:31', kind: 'Beli', assetId: 'RDSH', amount: 250000, fee: 0, status: 'Gagal', note: 'Saldo tidak cukup saat pembayaran diproses. Dana tidak terpotong.' },
    { id: 't7', at: '2026-11-25 08:00', kind: 'Auto-invest', assetId: 'RDPU', qty: 331.4, price: 1508.7, amount: 500000, fee: 0, status: 'Berhasil' },
    { id: 't6', at: '2026-11-24 08:00', kind: 'Auto-invest', assetId: 'EMAS', qty: 0.0622, price: 1607000, amount: 100000, fee: 0, status: 'Berhasil' },
    { id: 't5', at: '2026-11-20 13:44', kind: 'Beli', assetId: 'BTRA', qty: 1, price: 9050, amount: 905000, fee: 1358, status: 'Berhasil' },
    { id: 't4', at: '2026-11-18 19:20', kind: 'Top up', amount: 3000000, fee: 0, status: 'Berhasil', note: 'Virtual Account' },
  ],
});
