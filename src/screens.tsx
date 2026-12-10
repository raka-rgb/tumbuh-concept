import { useMemo, useState, type ReactNode } from 'react';
import { assets, NOW, PROFILE_MAX, RISK_LABEL, type AssetClass, type Plan, type Profile, type Tx } from './data';
import { asset, byClass, change, fees, fitsProfile, fmtDate, history, holdingValue, maxDrawdown, pct, portfolioCost, portfolioRisk, portfolioValue, priceLabel, profileFrom, projection, qtyLabel, riskChecks, rp, rpc, sellPrice, settlement, unitValue, weekDays, weekSeries, type Range } from './logic';
import { go, useStore } from './store';
import { CountUp } from './count';
import { AssetMark, clsColor, Icon, LineChart, Logo, RiskMeter, Sheet, Spark, Toasts } from './ui';

const CLASSES: AssetClass[] = ['Reksa dana', 'Emas', 'Saham', 'Kripto'];
/** Digits shown with Indonesian thousands separators; the stored value stays plain digits. */
const grp = (digits: string) => (digits ? (+digits).toLocaleString('id-ID') : '');

/* ---------- Shell ---------- */
export function Shell({ tab, children, bare }: { tab?: string; children: ReactNode; bare?: boolean }) {
  const { db, act } = useStore();
  return (
    <div className="stage">
      <aside className="stage-note">
        <span className="brandline"><Logo s={32} /><b>tumbuh</b></span>
        <h2>Investasi untuk pemula, tanpa biaya tersembunyi.</h2>
        <p>Concept project by Raka Ammarputra. Saham, kripto, emas dan reksa dana dalam satu portofolio, dengan risiko dan biaya yang terlihat sebelum konfirmasi.</p>
        <ul className="tips"><li>Beli Bitcoin. Risikonya di atas profil Moderat, jadi ada dua konfirmasi.</li><li>Beli reksa dana. Statusnya Diproses sampai NAB dihitung; selesaikan dari Profil.</li><li>Buat auto-invest dan lihat rentang hasilnya.</li></ul>
        <button className="theme-btn" onClick={() => act({ type: 'THEME' })}><Icon n={db.theme === 'light' ? 'moon' : 'sun'} s={16} />{db.theme === 'light' ? 'Mode gelap' : 'Mode terang'}</button>
        <p className="tiny">Semua nama, ticker dan harga adalah data contoh · {NOW.label}</p>
        <img className="stage-char stage-char--pose" src={`${import.meta.env.BASE_URL}characters/new-pose.webp`} alt="" width={433} height={724} />
      </aside>
      <div className="phone">
        <div className="phone-bar"><span>10:15</span><span className="phone-notch" /><span>5G ▮</span></div>
        <div className="phone-scroll">{children}</div>
        <Toasts />
        {!bare && <nav className="tabbar" aria-label="Menu">{[['home', 'home', 'Beranda'], ['explore', 'compass', 'Jelajah'], ['auto', 'sprout', 'Auto-invest'], ['history', 'list', 'Riwayat'], ['profile', 'user', 'Profil']].map(([r, ic, l]) => (
          <a key={r} href={`#/${r}`} className={tab === r ? 'on' : ''} aria-current={tab === r ? 'page' : undefined}><Icon n={ic} s={22} /><span>{l}</span></a>))}</nav>}
      </div>
    </div>
  );
}
const Top = ({ title, back, right }: { title?: string; back?: string; right?: ReactNode }) => (
  <header className="top">{back ? <a className="icon-btn" href={back} aria-label="Kembali"><Icon n="back" /></a> : !title && <span className="brandline sm"><Logo s={24} /><b>tumbuh</b></span>}{title && <h1>{title}</h1>}<span className="top-r">{right}</span></header>
);
const Delta = ({ v, abs }: { v: number; abs?: number }) => <span className={`delta ${v > 0 ? 'up' : v < 0 ? 'down' : ''}`}>{v > 0 ? '▲' : v < 0 ? '▼' : ''} {abs != null ? `${rpc(Math.abs(abs))} · ` : ''}{pct(Math.abs(v), false)}</span>;

/* ---------- Onboarding with risk profile ---------- */
const QUIZ: [string, [string, number][]][] = [
  ['Kapan kamu kemungkinan butuh uang ini?', [['Kurang dari 1 tahun', 0], ['1–3 tahun', 1], ['Lebih dari 3 tahun', 3]]],
  ['Kalau nilai investasimu turun 20% dalam sebulan, kamu akan…', [['Jual semua supaya tidak turun lagi', 0], ['Diam dan tunggu', 2], ['Beli lagi selagi murah', 3]]],
  ['Pengalaman investasimu sejauh ini?', [['Belum pernah', 0], ['Tabungan emas atau reksa dana', 1], ['Saham atau kripto', 3]]],
];
export function Onboarding() {
  const { db, act } = useStore();
  const [step, setStep] = useState(0);
  const [name, setName] = useState(db.name);
  const [ans, setAns] = useState<(number | null)[]>([null, null, null]);
  const profile = ans.every((a) => a !== null) ? profileFrom(ans as number[]) : null;
  return (
    <Shell bare>
      <div className="onb">
        {step === 0 && <>
          <div className="onb-art"><img src={`${import.meta.env.BASE_URL}characters/sari-grow.webp`} alt="" width={350} height={685} /></div>
          <h1 className="hero-h">Tumbuh <span className="nw">pelan-pelan,</span> <span>paham setiap langkah.</span></h1>
          <p className="muted">Saham, kripto, emas dan reksa dana dalam satu portofolio. Biaya dan risiko selalu terlihat sebelum kamu menekan beli.</p>
          <label className="field">Nama panggilan<input value={name} onChange={(e) => setName(e.target.value)} /></label>
          <button className="cta" disabled={!name.trim()} onClick={() => setStep(1)}>Mulai</button>
          <p className="tiny muted center">Demo: tidak ada uang atau data sungguhan.</p>
        </>}
        {step === 1 && <>
          <div className="quiz-progress" role="progressbar" aria-valuemin={0} aria-valuemax={3} aria-valuenow={ans.filter((x) => x !== null).length} aria-label="Pertanyaan terjawab"><i style={{ width: `${(ans.filter((x) => x !== null).length / 3) * 100}%` }} /></div><p className="small muted">{ans.filter((x) => x !== null).length} dari 3 terjawab</p>
          <h1 className="h-md">Seberapa nyaman kamu dengan naik-turun nilai?</h1>
          <p className="muted small">Jawabannya menentukan aset mana yang kami tandai “di atas profilmu”. Kamu tetap bebas memilih.</p>
          {QUIZ.map(([q, opts], qi) => (
            <fieldset key={q} className="quiz"><legend>{qi + 1}. {q}</legend>
              {opts.map(([label, score]) => <label key={label} className={`opt ${ans[qi] === score ? 'on' : ''}`}><input type="radio" name={`q${qi}`} checked={ans[qi] === score} onChange={() => setAns(ans.map((x, i) => (i === qi ? score : x)))} />{label}</label>)}
            </fieldset>))}
          <button className="cta" disabled={!profile} onClick={() => setStep(2)}>Lihat hasil</button>
        </>}
        {step === 2 && profile && <>
          <p className="step-n">Profil risikomu</p>
          <div className="profile-card"><span className="tiny-cap">Kamu</span><b>{profile}</b><RiskMeter r={PROFILE_MAX[profile]} /></div>
          <p className="muted">{profile === 'Konservatif' ? 'Kamu mengutamakan nilai yang stabil. Reksa dana pasar uang dan emas cocok sebagai awal.' : profile === 'Moderat' ? 'Kamu menerima naik-turun sedang demi hasil lebih tinggi. Campuran reksa dana, emas dan saham besar cocok.' : 'Kamu siap dengan naik-turun besar dalam jangka panjang. Tetap sebar portofoliomu.'}</p>
          <div className="callout"><Icon n="shield" s={16} /><span>Aset dengan risiko di atas {PROFILE_MAX[profile]}/5 tetap bisa dibeli, tapi kami minta konfirmasi dulu.</span></div>
          <button className="cta" onClick={() => { act({ type: 'ONBOARD', name: name.trim(), profile }); go('#/home'); }}>Masuk ke portofolio</button>
          <button className="ghost" onClick={() => setStep(1)}>Ubah jawaban</button>
        </>}
      </div>
    </Shell>
  );
}

/* ---------- Home ---------- */
export function Home() {
  const { db } = useStore();
  const [hide, setHide] = useState(false);
  const value = portfolioValue(db), cost = portfolioCost(db), gain = value - cost;
  const parts = byClass(db);
  const total = value + db.cash;
  const mask = (x: string) => (hide ? 'Rp ••••••' : x);
  const pending = db.txs.filter((t) => t.status === 'Diproses');
  const risk = portfolioRisk(db);
  const week = weekSeries(db), days = weekDays(), wLo = Math.min(...week), wHi = Math.max(...week);
  const wChange = (week[6] - week[0]) / (week[0] || 1);
  // The week's best performer gets the lime tile; only when it actually rose.
  const best = db.holdings.map((h) => ({ id: h.assetId, ch: change(asset(h.assetId), '1M') })).sort((x, y) => y.ch - x.ch)[0];
  const next = db.plans.filter((p) => p.active).sort((x, y) => x.next.localeCompare(y.next))[0];
  const SARI = `${import.meta.env.BASE_URL}characters/sari-grow.webp`;
  return (
    <Shell tab="home">
      <div className="hero">
        <div className="hero-top"><Logo s={28} /><span className="hi">Halo, {db.name}</span><span className="top-r" /><button className="icon-btn ghosty" aria-label={hide ? 'Tampilkan nilai' : 'Sembunyikan nilai'} onClick={() => setHide(!hide)}><Icon n={hide ? 'eye' : 'eyeoff'} s={18} /></button><a className="icon-btn" href="#/profile" aria-label="Profil"><span className="avatar">{db.name[0]}</span></a></div>
        <span className="tiny-cap">Total aset</span>
        <b className="total"><CountUp text={mask(rp(total))} /></b>
        <p className="hero-gain">Investasi {mask(rp(value))}, <span className={gain >= 0 ? 'gain' : 'loss'}>{hide ? '••' : `${gain >= 0 ? '+' : '−'}${rpc(Math.abs(gain))} (${pct(gain / (cost || 1))})`}</span></p>
        <div className="week" role="img" aria-label={`Nilai investasi 7 hari terakhir, ${pct(wChange)} minggu ini`}>
          {week.map((v, i) => <span key={i} className={i === 6 ? 'today' : ''}><i style={{ height: `${30 + 70 * ((v - wLo) / (wHi - wLo || 1))}%` }} /><small>{days[i]}</small></span>)}
        </div>
        <p className="week-note"><span className={wChange >= 0 ? 'gain' : 'loss'}>{pct(wChange)}</span> minggu ini, dari nilai aset yang kamu pegang sekarang</p>
        <div className="hero-actions"><a className="pill lime" href="#/profile?topup=1"><Icon n="plus" s={16} />Top up</a><a className="pill light" href="#/explore"><Icon n="compass" s={16} />Investasi</a></div>
        <p className="hero-cash"><Icon n="wallet" s={15} /> Saldo tunai <b>{mask(rp(db.cash))}</b></p>
      </div>
      {pending.length > 0 && <section className="pad"><a className="callout warn" href="#/history"><Icon n="clock" s={16} /><span>{pending.length} order reksa dana sedang diproses. Unit masuk setelah NAB hari ini.</span></a></section>}
      <section className="pad"><div className="alloc-card">
        <div className="row-between"><h2>Alokasi</h2><span className={`small ${risk > PROFILE_MAX[db.profile] ? 'warn-text' : 'muted'}`}>Risiko {risk.toFixed(1).replace('.', ',')}/5 · {risk > PROFILE_MAX[db.profile] ? `di atas ${db.profile}` : `sesuai ${db.profile}`}</span></div>
        <div className="alloc-bar" role="img" aria-label={`Alokasi: ${parts.map(([k, v]) => `${k} ${Math.round((v / (value || 1)) * 100)}%`).join(', ')}`}>{parts.map(([k, v]) => <i key={k} style={{ flexGrow: v, background: clsColor(k) }} />)}</div>
        <ul className="alloc-legend">{parts.map(([k, v]) => <li key={k}><i style={{ background: clsColor(k) }} />{k} <b>{Math.round((v / (value || 1)) * 100)}%</b></li>)}</ul>
      </div></section>
      <section className="pad"><div className="row-between sec"><h2>Portofolio</h2><a className="link" href="#/explore">Tambah aset</a></div>
        {db.holdings.length === 0 && <div className="empty"><Icon n="sprout" s={28} /><b>Belum ada investasi</b><p className="small muted">Mulai dari reksa dana pasar uang: risikonya paling rendah dan bisa dicairkan besok.</p><a className="cta sm" href="#/asset/RDPU">Lihat Pasar Uang Likuid</a></div>}
        <ul className="hold-list">{db.holdings.map((h) => { const a = asset(h.assetId); const v = holdingValue(h.assetId, h.qty); const c = h.qty * unitValue(a, h.avg); const top = best && best.id === a.id && best.ch > 0; return (
          <li key={h.assetId} className={top ? 'best' : ''}><a href={`#/asset/${a.id}`}><span className="tile-top"><AssetMark a={a} s={36} /><Spark data={history(a, '1M')} /></span><span className="grow"><b>{a.name}</b><span className="small muted">{top ? 'Tertinggi minggu ini' : qtyLabel(a, h.qty)}</span></span><span className="r"><b>{mask(rpc(v))}</b><Delta v={(v - c) / (c || 1)} /></span></a></li>); })}</ul>
      </section>
      {db.watch.length > 0 && <section className="pad"><div className="row-between sec"><h2>Dipantau</h2><a className="link" href="#/explore?c=Watchlist">Lihat semua</a></div>
        <ul className="watch-rail">{db.watch.map((id) => { const a = asset(id); return (
          <li key={id}><a href={`#/asset/${a.id}`}><AssetMark a={a} s={32} /><b>{a.symbol}</b><span className="num">{priceLabel(a).replace('NAB ', '')}</span><span className="rail-delta"><Delta v={change(a, '1M')} /><span className="tiny muted">7 hari</span></span></a></li>); })}</ul>
      </section>}
      <section className="pad"><a className="sari-card" href="#/auto">
        <span className="sari-copy"><b>{db.plans.filter((p) => p.active).length} auto-invest berjalan</b><span>{next ? `Berikutnya ${asset(next.assetId).name}, ${fmtDate(next.next)}.` : 'Belum ada rencana aktif.'} Rutin dan kecil, tanpa menebak waktu beli.</span><em>Atur rencana <Icon n="right" s={14} /></em></span>
        <img src={SARI} alt="" width={350} height={685} />
      </a></section>
    </Shell>
  );
}

/* ---------- Explore ---------- */
export function Explore({ query }: { query: URLSearchParams }) {
  const { db } = useStore();
  const [cls, setCls] = useState<AssetClass | 'Watchlist'>((query.get('c') as AssetClass) ?? 'Reksa dana');
  const [q, setQ] = useState('');
  const list = useMemo(() => assets.filter((a) => (cls === 'Watchlist' ? db.watch.includes(a.id) : a.cls === cls) && (!q || `${a.symbol} ${a.name}`.toLowerCase().includes(q.toLowerCase()))), [cls, q, db.watch]);
  const all = q ? assets.filter((a) => `${a.symbol} ${a.name}`.toLowerCase().includes(q.toLowerCase())) : list;
  return (
    <Shell tab="explore">
      <Top title="Jelajah" />
      <div className="pad stack-sm">
        <label className="search"><Icon n="search" s={18} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari nama atau kode" aria-label="Cari aset" /></label>
        {!q && <div className="chips" role="tablist">{(['Watchlist', ...CLASSES] as const).map((c) => <button key={c} role="tab" aria-selected={cls === c} className={`chip ${cls === c ? 'on' : ''}`} onClick={() => setCls(c)}>{c === 'Watchlist' ? <><Icon n="star" s={14} /> Watchlist</> : c}</button>)}</div>}
        {!q && cls !== 'Watchlist' && <p className="small muted">{cls === 'Reksa dana' ? 'Dikelola manajer investasi. Mulai Rp 10.000, tanpa biaya beli/jual.' : cls === 'Emas' ? 'Emas 24K disimpan di kustodian. Mulai 0,01 gram.' : cls === 'Saham' ? 'Perusahaan terbuka di bursa. Dibeli per lot (100 lembar).' : 'Aset digital tanpa penerbit. Mulai Rp 10.000, risiko sangat tinggi.'}</p>}
      </div>
      {all.length === 0 ? <div className="empty"><Icon n="star" s={28} /><b>{cls === 'Watchlist' && !q ? 'Watchlist kosong' : 'Tidak ditemukan'}</b><p className="small muted">{cls === 'Watchlist' && !q ? 'Ketuk bintang di halaman aset untuk memantaunya di sini.' : 'Coba kode seperti BTRA atau RDPU.'}</p></div> : (
        <ul className="asset-list pad">{all.map((a) => { const ch = change(a, '1T'); return (
          <li key={a.id}><a href={`#/asset/${a.id}`}><AssetMark a={a} /><span className="grow"><b>{a.cls === 'Saham' || a.cls === 'Kripto' ? a.symbol : a.name}</b><span className="small muted">{a.cls === 'Saham' || a.cls === 'Kripto' ? a.name : a.cls}</span><RiskMeter r={a.risk} compact over={!fitsProfile(db.profile, a)} /></span>
            <Spark data={history(a, '1T')} /><span className="r"><b className="num">{priceLabel(a).replace('NAB ', '')}</b><Delta v={ch} /><span className="tiny muted">1 tahun</span></span></a></li>); })}</ul>)}
    </Shell>
  );
}

/* ---------- Asset detail ---------- */
const SPAN: Record<Range, number> = { '1H': 0, '1M': 7, '3B': 91, '1T': 365, '5T': 1826 };
/** Date (or time, for today) of a scrubbed chart point. */
const pointLabel = (r: Range, i: number, n: number) => {
  const f = i / (n - 1);
  if (r === '1H') { const m = 9 * 60 + Math.round(f * (6 * 60 + 15)); return `hari ini ${String(Math.floor(m / 60)).padStart(2, '0')}.${String(m % 60).padStart(2, '0')}`; }
  const d = new Date(NOW.date + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() - Math.round(SPAN[r] * (1 - f)));
  return fmtDate(d.toISOString().slice(0, 10));
};
export function AssetPage({ id }: { id: string }) {
  const { db, act } = useStore();
  const a = assets.find((x) => x.id === id);
  const [range, setRange] = useState<Range>('1T');
  const [scrub, setScrub] = useState<{ v: number; i: number } | null>(null);
  if (!a) return <Shell tab="explore"><Top back="#/explore" title="Tidak ditemukan" /></Shell>;
  const h = history(a, range), first = h[0];
  const shown = scrub?.v ?? a.price;
  const hold = db.holdings.find((x) => x.assetId === a.id);
  const watched = db.watch.includes(a.id);
  const fits = fitsProfile(db.profile, a);
  return (
    <Shell bare>
      <Top back="#/explore" right={<button className={`icon-btn ${watched ? 'starred' : ''}`} aria-pressed={watched} aria-label={watched ? 'Hapus dari watchlist' : 'Tambah ke watchlist'} onClick={() => act({ type: 'WATCH', id: a.id }, watched ? 'Dihapus dari watchlist' : 'Ditambahkan ke watchlist')}><Icon n="star" /></button>} />
      <div className="pad">
        <div className="asset-head"><AssetMark a={a} s={48} /><div><b>{a.symbol}</b><span className="muted small">{a.name}</span></div></div>
        <b className="price num">{a.cls === 'Reksa dana' ? rp(shown, 2) : rp(shown)}{a.unit === 'gram' && <span className="unit">/gram</span>}</b>
        <Delta v={(shown - first) / first} abs={(shown - first) * (a.unit === 'lot' ? 1 : 1)} /><span className="tiny muted"> {scrub ? pointLabel(range, scrub.i, h.length) : { '1H': 'hari ini', '1M': '1 minggu', '3B': '3 bulan', '1T': '1 tahun', '5T': '5 tahun' }[range]}</span>
      </div>
      <LineChart key={range} data={h} fmt={(v) => rp(v)} onScrub={(v, i) => setScrub(v == null ? null : { v, i: i! })} />
      <div className="ranges" role="tablist">{(['1H', '1M', '3B', '1T', '5T'] as Range[]).map((r) => <button key={r} role="tab" aria-selected={range === r} className={range === r ? 'on' : ''} onClick={() => setRange(r)}>{r}</button>)}</div>
      <div className="pad stack">
        <div className={`risk-card ${fits ? '' : 'over'}`}><RiskMeter r={a.risk} /><p className="small">{fits ? `Sesuai profil ${db.profile}-mu.` : `Di atas profil ${db.profile}-mu (maks ${PROFILE_MAX[db.profile]}/5). Kami minta konfirmasi saat membeli.`}</p></div>
        {hold && <section className="card"><h2>Posisimu</h2><dl className="kv"><div><dt>Jumlah</dt><dd>{qtyLabel(a, hold.qty)}</dd></div><div><dt>Harga rata-rata</dt><dd>{rp(hold.avg, a.cls === 'Reksa dana' ? 2 : 0)}</dd></div><div><dt>Nilai sekarang</dt><dd>{rp(holdingValue(a.id, hold.qty))}</dd></div><div><dt>Untung/rugi</dt><dd><Delta v={(holdingValue(a.id, hold.qty) - hold.qty * unitValue(a, hold.avg)) / (hold.qty * unitValue(a, hold.avg))} abs={holdingValue(a.id, hold.qty) - hold.qty * unitValue(a, hold.avg)} /></dd></div></dl></section>}
        <section><h2>Tentang</h2><p className="small muted">{a.about}</p>
          <dl className="kv">{a.sector && <div><dt>Sektor</dt><dd>{a.sector}</dd></div>}<div><dt>Penurunan terdalam 1 tahun</dt><dd className="down">−{Math.round(maxDrawdown(a) * 100)}%</dd></div><div><dt>Minimal</dt><dd>{a.unit === 'lot' ? `1 lot = ${rp(unitValue(a))}` : a.unit === 'gram' ? `0,01 g` : rp(a.min)}</dd></div>{a.spread && <div><dt>Harga jual kembali</dt><dd>{rp(sellPrice(a))}/g</dd></div>}<div><dt>Biaya</dt><dd>{a.cls === 'Saham' ? 'Beli 0,15% · jual 0,35%' : a.cls === 'Kripto' ? '0,42% termasuk pajak' : a.cls === 'Emas' ? 'Tanpa biaya, selisih jual 4%' : 'Gratis'}</dd></div></dl></section>
      </div>
      <div className="sticky">{hold && <a className="cta secondary" href={`#/order/${a.id}/Jual`}>Jual</a>}<a className="cta" href={`#/order/${a.id}/Beli`}>Beli</a></div>
    </Shell>
  );
}

/* ---------- Order ---------- */
export function Order({ id, side }: { id: string; side: 'Beli' | 'Jual' }) {
  const { db, act } = useStore();
  const a = asset(id);
  const hold = db.holdings.find((x) => x.assetId === id);
  const byLot = a.unit === 'lot';
  const sellByQty = side === 'Jual' && !byLot;
  const [input, setInput] = useState(byLot ? '1' : '');
  const [acks, setAcks] = useState<string[]>([]);
  const [done, setDone] = useState<Tx | null>(null);
  const price = side === 'Beli' ? a.price : sellPrice(a);
  // Stocks are entered in lots. Everything else is entered in rupiah (buy) or in units/grams/coins (sell).
  const qty = byLot ? Math.max(0, Math.floor(+input || 0)) : sellByQty ? +input.replace(',', '.') || 0 : (+input || 0) / unitValue(a, price);
  const gross = qty * unitValue(a, price);
  const f = fees(a, side, gross);
  const checks = riskChecks(db, a, side, gross);
  const minOk = byLot ? qty >= 1 : side === 'Beli' ? gross >= a.min : qty > 0;
  const tooMuch = side === 'Beli' ? f.total > db.cash : qty > (hold?.qty ?? 0) + 1e-9;
  const allAck = checks.every((c) => acks.includes(c.id));
  const can = minOk && !tooMuch && allAck;
  const set = settlement(a, side);
  if (done) return <Result tx={done} />;
  const presets = side === 'Beli' ? (byLot ? ['1', '2', '5', '10'] : ['100000', '250000', '500000', '1000000']) : byLot ? [String(Math.ceil((hold?.qty ?? 0) / 2)), String(hold?.qty ?? 0)] : [String(+((hold?.qty ?? 0) / 2).toFixed(6)), String(hold?.qty ?? 0)];
  return (
    <Shell bare>
      <Top back={`#/asset/${a.id}`} title={`${side} ${a.symbol}`} />
      <div className="pad stack">
        <div className="order-head"><AssetMark a={a} s={36} /><span className="grow"><b>{a.name}</b><span className="small muted">{side === 'Beli' ? 'Harga' : 'Harga jual'} {a.cls === 'Reksa dana' ? `NAB ${rp(price, 2)}` : rp(price)}{a.unit === 'gram' ? '/g' : ''}</span></span><RiskMeter r={a.risk} compact /></div>
        <label className="amount"><span className="tiny-cap">{byLot ? 'Jumlah lot' : sellByQty ? `Jumlah ${a.unit === 'gram' ? 'gram' : a.unit === 'koin' ? a.symbol : 'unit'}` : 'Nominal (Rp)'}</span>
          <input inputMode="decimal" value={byLot || sellByQty ? input : grp(input)} onChange={(e) => setInput(byLot || sellByQty ? e.target.value.replace(/[^\d,.]/g, '') : e.target.value.replace(/\D/g, ''))} placeholder="0" aria-label="Jumlah" autoFocus />
          <span className="small muted">{byLot ? `${qty * 100} lembar · ${rp(gross)}` : sellByQty ? `≈ ${rp(gross)}` : qty > 0 ? `≈ ${qtyLabel(a, qty)}` : `Minimal ${rp(a.min)}`}</span></label>
        <div className="presets">{presets.map((p, i) => <button key={p + i} className="chip" onClick={() => setInput(p)}>{side === 'Jual' ? (i === presets.length - 1 ? 'Semua' : 'Setengah') : byLot ? `${p} lot` : rpc(+p)}</button>)}</div>
        <dl className="bill"><div><dt>{byLot ? `${qty} lot × ${rp(unitValue(a, price))}` : 'Nilai'}</dt><dd>{rp(gross)}</dd></div>
          {f.lines.map(([l, v]) => <div key={l}><dt>{l}</dt><dd>{v ? rp(v) : 'Rp 0'}</dd></div>)}
          <div className="total"><dt>{side === 'Beli' ? 'Total dibayar' : 'Total diterima'}</dt><dd>{rp(f.total)}</dd></div></dl>
        <p className="small muted"><Icon n="clock" s={14} /> {set.note}</p>
        {tooMuch && (side === 'Beli' ? <div className="callout bad"><Icon n="alert" s={16} /><span>Saldo tunai kurang {rp(f.total - db.cash)}. <a href="#/profile?topup=1">Top up</a> dulu atau kurangi nominal.</span></div> : <div className="callout bad"><Icon n="alert" s={16} /><span>Kamu hanya punya {qtyLabel(a, hold?.qty ?? 0)}.</span></div>)}
        {checks.length > 0 && minOk && !tooMuch && <section className="checks" aria-label="Konfirmasi risiko"><h2>Sebelum lanjut</h2>{checks.map((c) => (
          <label key={c.id} className={`check ${acks.includes(c.id) ? 'on' : ''}`}><input type="checkbox" checked={acks.includes(c.id)} onChange={() => setAcks(acks.includes(c.id) ? acks.filter((x) => x !== c.id) : [...acks, c.id])} /><span><b>{c.title}</b><span className="small">{c.text}</span></span></label>))}</section>}
      </div>
      <div className="sticky"><div className="sticky-sum"><span className="tiny muted">Saldo setelah order</span><b className="num">{rp(side === 'Beli' ? db.cash - f.total : db.cash + (set.instant ? f.total : 0))}</b></div>
        <button className="cta" disabled={!can} onClick={() => { act({ type: 'ORDER', assetId: a.id, side, qty, acks }); setDone({ id: 'new', at: '', kind: side, assetId: a.id, qty, price, amount: gross, fee: f.fee, status: set.instant ? 'Berhasil' : 'Diproses' }); }}>
          {!minOk ? (byLot ? 'Minimal 1 lot' : side === 'Beli' ? `Minimal ${rpc(a.min)}` : 'Isi jumlah') : tooMuch ? (side === 'Beli' ? 'Saldo tidak cukup' : 'Melebihi kepemilikan') : !allAck ? `Centang ${checks.length - acks.filter((x) => checks.some((c) => c.id === x)).length} konfirmasi` : `${side} ${rpc(f.total)}`}</button></div>
    </Shell>
  );
}

function Result({ tx }: { tx: Tx }) {
  const a = asset(tx.assetId!);
  const ok = tx.status === 'Berhasil';
  return (
    <Shell bare>
      <div className="result pad">
        {ok ? <img className="result-char" src={`${import.meta.env.BASE_URL}characters/bima-done.webp`} alt="" width={182} height={520} /> : <img className="result-char" src={`${import.meta.env.BASE_URL}characters/sari-wait.webp`} alt="" width={202} height={520} />}
        <h1 className="h-md">{ok ? `${tx.kind} berhasil` : 'Order diterima, sedang diproses'}</h1>
        <p className="muted">{tx.kind} {qtyLabel(a, tx.qty!)} {a.name} · {rp(tx.amount)}</p>
        {!ok && <div className="callout warn"><Icon n="clock" s={16} /><span>{tx.kind === 'Beli' ? 'Reksa dana dihitung dengan NAB hari ini setelah pukul 13.00. Unit masuk portofolio besok (T+1).' : 'Dana masuk saldo setelah NAB dihitung.'}</span></div>}
        <dl className="bill"><div><dt>Nilai</dt><dd>{rp(tx.amount)}</dd></div><div><dt>Biaya</dt><dd>{rp(tx.fee)}</dd></div><div className="total"><dt>{tx.kind === 'Beli' ? 'Dibayar' : 'Diterima'}</dt><dd>{rp(tx.kind === 'Beli' ? tx.amount + tx.fee : tx.amount - tx.fee)}</dd></div></dl>
        <a className="cta" href="#/home">Ke portofolio</a><a className="ghost" href="#/history">Lihat riwayat</a>
      </div>
    </Shell>
  );
}

/* ---------- Auto-invest ---------- */
export function AutoInvest() {
  const { db, act } = useStore();
  const [adding, setAdding] = useState(false);
  const monthly = db.plans.filter((p) => p.active).reduce((s, p) => s + (p.every === 'Mingguan' ? p.amount * 4.33 : p.amount), 0);
  return (
    <Shell tab="auto">
      <Top title="Auto-invest" right={<button className="icon-btn" aria-label="Tambah rencana" onClick={() => setAdding(true)}><Icon n="plus" /></button>} />
      <div className="pad stack">
        <div className="auto-hero"><img src={`${import.meta.env.BASE_URL}characters/bima-save.webp`} alt="" width={249} height={691} /><span><b>{rpc(monthly)} per bulan</b> otomatis diinvestasikan. Rutin dan kecil biasanya lebih tenang daripada menebak waktu terbaik.</span></div>
        {db.plans.length === 0 && <div className="empty"><Icon n="repeat" s={28} /><b>Belum ada rencana</b><p className="small muted">Mulai dari Rp 100.000 per bulan ke reksa dana pasar uang.</p><button className="cta sm" onClick={() => setAdding(true)}>Buat rencana</button></div>}
        <ul className="plans">{db.plans.map((p) => { const a = asset(p.assetId); return (
          <li key={p.id} className={p.active ? '' : 'paused'}><AssetMark a={a} s={36} /><span className="grow"><b>{a.name}</b><span className="small muted">{rp(p.amount)} · {p.every === 'Bulanan' ? `tiap tanggal ${p.day}` : 'tiap Senin'}</span><span className="tiny muted">{p.active ? `Berikutnya ${fmtDate(p.next)}` : 'Dijeda'}</span></span>
            <button className="icon-btn" aria-label={p.active ? 'Jeda' : 'Lanjutkan'} onClick={() => act({ type: 'TOGGLE_PLAN', id: p.id }, p.active ? 'Rencana dijeda' : 'Rencana dilanjutkan', true)}><Icon n={p.active ? 'pause' : 'play'} s={18} /></button>
            <button className="icon-btn" aria-label="Hapus" onClick={() => act({ type: 'DELETE_PLAN', id: p.id }, 'Rencana dihapus', true)}><Icon n="trash" s={18} /></button></li>); })}</ul>
        <p className="tiny muted">Dana diambil dari saldo tunai pada tanggalnya. Kalau saldo kurang, rencana dilewati dan kamu diberi tahu, bukan ditagih ulang.</p>
      </div>
      {adding && <NewPlan onClose={() => setAdding(false)} />}
    </Shell>
  );
}

function NewPlan({ onClose }: { onClose: () => void }) {
  const { db, act } = useStore();
  const options = assets.filter((a) => a.cls !== 'Saham');
  const [f, setF] = useState<{ assetId: string; amount: string; every: Plan['every']; day: number }>({ assetId: 'RDPU', amount: '200000', every: 'Bulanan', day: 25 });
  const a = asset(f.assetId);
  const monthly = (+f.amount || 0) * (f.every === 'Mingguan' ? 4.33 : 1);
  const proj = projection(monthly, 5, a);
  const valid = +f.amount >= 10000;
  // Scale the range bar to the numbers shown, so even the narrow band of a calm fund stays visible.
  const lo = Math.min(proj.paid, proj.low) * 0.97, hi = proj.high * 1.02;
  const at = (v: number) => `${(((v - lo) / (hi - lo)) * 100).toFixed(1)}%`;
  const perYear = (r: number) => `${r < 0 ? '−' : ''}${Math.abs(r * 100).toFixed(1).replace('.', ',')}%/th`;
  return (
    <Sheet title="Rencana auto-invest" onClose={onClose} footer={<button className="cta full" disabled={!valid} onClick={() => { act({ type: 'ADD_PLAN', plan: { assetId: f.assetId, amount: +f.amount, every: f.every, day: f.day, active: true, next: f.every === 'Bulanan' ? `2026-12-${String(f.day).padStart(2, '0')}` : '2026-12-07' } }, 'Rencana dibuat', true); onClose(); }}>Mulai rencana</button>}>
      <label className="field">Aset<select value={f.assetId} onChange={(e) => setF({ ...f, assetId: e.target.value })}>{options.map((x) => <option key={x.id} value={x.id}>{x.name} · risiko {x.risk}/5</option>)}</select></label>
      {!fitsProfile(db.profile, a) && <p className="small warn-text"><Icon n="alert" s={14} /> Di atas profil {db.profile}-mu. Auto-invest ke aset berisiko tinggi tetap bisa naik-turun tajam.</p>}
      <div className="form-row"><label className="field">Nominal (Rp)<input inputMode="numeric" value={grp(f.amount)} onChange={(e) => setF({ ...f, amount: e.target.value.replace(/\D/g, '') })} /></label>
        <label className="field">Frekuensi<select value={f.every} onChange={(e) => setF({ ...f, every: e.target.value as Plan['every'] })}><option>Bulanan</option><option>Mingguan</option></select></label></div>
      {f.every === 'Bulanan' && <label className="field">Tanggal<select value={f.day} onChange={(e) => setF({ ...f, day: +e.target.value })}>{[1, 5, 10, 15, 20, 25, 28].map((d) => <option key={d} value={d}>Tanggal {d}</option>)}</select></label>}
      {!valid && <p className="small warn-text">Minimal Rp 10.000.</p>}
      {valid && <div className="proj"><span className="tiny-cap">Ilustrasi 5 tahun</span>
        <div className="proj-range" aria-hidden="true"><span className="band" style={{ left: at(proj.low), width: `calc(${at(proj.high)} - ${at(proj.low)})` }} /><span className="paid" style={{ left: at(proj.paid) }} /><span className="mid" style={{ left: at(proj.mid) }} /></div>
        <dl className="kv"><div><dt><i className="sw paid" />Total disetor</dt><dd>{rp(proj.paid)}</dd></div>
          {(['low', 'mid', 'high'] as const).map((k) => <div key={k}><dt><i className={`sw ${k === 'mid' ? 'mid' : 'band'}`} />Jika hasil {k === 'low' ? 'rendah' : k === 'mid' ? 'sedang' : 'tinggi'} <small>{perYear(proj.rates[k])}</small></dt><dd className={proj[k] < proj.paid ? 'under' : ''}>{rpc(proj[k])}</dd></div>)}</dl>
        <p className="tiny muted">Ilustrasi dari data contoh, bukan janji hasil. {proj.low < proj.paid ? `Di skenario rendah, nilainya ${rpc(proj.paid - proj.low)} di bawah total yang kamu setor.` : 'Nilai tetap bisa lebih rendah dari yang disetor.'}</p></div>}
    </Sheet>
  );
}

/* ---------- History ---------- */
export function History() {
  const { db, act } = useStore();
  const [f, setF] = useState<'Semua' | Tx['status']>('Semua');
  const [open, setOpen] = useState<Tx | null>(null);
  const list = db.txs.filter((t) => f === 'Semua' || t.status === f);
  return (
    <Shell tab="history">
      <Top title="Riwayat" />
      <div className="pad"><div className="chips fit">{(['Semua', 'Berhasil', 'Diproses', 'Gagal'] as const).map((s) => <button key={s} className={`chip ${f === s ? 'on' : ''}`} aria-pressed={f === s} onClick={() => setF(s)}>{s} <span className="n">{s === 'Semua' ? db.txs.length : db.txs.filter((t) => t.status === s).length}</span></button>)}</div></div>
      {list.length === 0 ? <div className="empty"><Icon n="list" s={28} /><b>Tidak ada transaksi {f.toLowerCase()}</b></div> : (
        <ul className="tx-list pad">{list.map((t) => { const a = t.assetId ? asset(t.assetId) : null; return (
          <li key={t.id}><button onClick={() => setOpen(t)}>{a ? <AssetMark a={a} s={36} /> : <span className="mark" style={{ width: 36, height: 36, background: 'var(--brand)' }}><Icon n="wallet" s={18} /></span>}
            <span className="grow"><b>{t.kind} {a ? a.symbol : ''}</b><span className="tiny muted">{fmtDate(t.at)}</span></span>
            <span className="r"><b className="num">{t.kind === 'Jual' || t.kind === 'Top up' ? '+' : '−'}{rpc(t.amount + (t.kind === 'Jual' ? -t.fee : t.fee))}</b><span className={`st st-${t.status}`}>{t.status}</span></span></button></li>); })}</ul>)}
      {open && (() => { const a = open.assetId ? asset(open.assetId) : null; return (
        <Sheet title={`${open.kind}${a ? ' ' + a.symbol : ''}`} onClose={() => setOpen(null)} footer={open.status === 'Gagal' && a ? <a className="cta full" href={`#/order/${a.id}/Beli`}>Coba lagi</a> : open.status === 'Diproses' ? <button className="demo-btn" onClick={() => { act({ type: 'SETTLE' }, 'NAB dihitung, order selesai'); setOpen(null); }}><Icon n="clock" s={16} />Demo: anggap NAB sudah dihitung</button> : undefined}>
          <span className={`st big st-${open.status}`}>{open.status}</span>
          {open.note && <div className={`callout ${open.status === 'Gagal' ? 'bad' : 'warn'}`}><Icon n={open.status === 'Gagal' ? 'alert' : 'clock'} s={16} /><span>{open.note}</span></div>}
          <dl className="bill">{a && <div><dt>Aset</dt><dd>{a.name}</dd></div>}{open.qty != null && a && <div><dt>Jumlah</dt><dd>{qtyLabel(a, open.qty)}</dd></div>}{open.price != null && a && <div><dt>Harga</dt><dd>{a.cls === 'Reksa dana' ? rp(open.price, 2) : rp(open.price)}</dd></div>}
            <div><dt>Nilai</dt><dd>{rp(open.amount)}</dd></div><div><dt>Biaya</dt><dd>{rp(open.fee)}</dd></div><div><dt>Waktu</dt><dd>{fmtDate(open.at)}</dd></div><div><dt>ID</dt><dd className="num">{open.id.toUpperCase()}</dd></div></dl>
        </Sheet>); })()}
    </Shell>
  );
}

/* ---------- Profile ---------- */
export function ProfilePage({ query }: { query: URLSearchParams }) {
  const { db, act } = useStore();
  const [topup, setTopup] = useState(query.get('topup') === '1');
  const [amt, setAmt] = useState('1000000');
  const [redo, setRedo] = useState(false);
  const pending = db.txs.filter((t) => t.status === 'Diproses').length;
  return (
    <Shell tab="profile">
      <Top title="Profil" />
      <div className="pad stack">
        <div className="me"><span className="avatar lg">{db.name[0]}</span><div><b>{db.name}</b><span className="small muted">Profil risiko {db.profile}</span></div></div>
        <section className="card"><div className="row-between"><h2>Profil risiko</h2><RiskMeter r={PROFILE_MAX[db.profile]} compact /></div><p className="small muted">{db.profile}: aset sampai risiko {PROFILE_MAX[db.profile]}/5 ({RISK_LABEL[PROFILE_MAX[db.profile]].toLowerCase()}) tanpa konfirmasi tambahan.</p>
          {redo ? <div className="seg">{(['Konservatif', 'Moderat', 'Agresif'] as Profile[]).map((p) => <button key={p} className={db.profile === p ? 'on' : ''} onClick={() => { act({ type: 'ONBOARD', name: db.name, profile: p }, `Profil diubah ke ${p}`, true); setRedo(false); }}>{p}</button>)}</div> : <button className="ghost left" onClick={() => setRedo(true)}>Ubah profil</button>}</section>
        <section className="card"><div className="row-between"><h2>Saldo tunai</h2><b className="num">{rp(db.cash)}</b></div><button className="cta sm" onClick={() => setTopup(true)}>Top up</button></section>
        <section className="card"><div className="row-between"><h2>Tampilan</h2><button className="toggle" role="switch" aria-checked={db.theme === 'dark'} onClick={() => act({ type: 'THEME' })}><Icon n={db.theme === 'dark' ? 'moon' : 'sun'} s={16} />{db.theme === 'dark' ? 'Gelap' : 'Terang'}</button></div></section>
        {pending > 0 && <section className="card"><h2>Demo</h2><p className="small muted">{pending} order reksa dana menunggu NAB. Simulasikan hari kerja berikutnya.</p><button className="cta sm" onClick={() => act({ type: 'SETTLE' }, 'NAB dihitung, order selesai')}>Proses NAB sekarang</button></section>}
        <button className="ghost danger" onClick={() => { act({ type: 'RESET' }, 'Data demo direset'); go('#/'); }}>Reset data demo</button>
      </div>
      {topup && <Sheet title="Top up saldo" onClose={() => setTopup(false)} footer={<button className="cta full" disabled={+amt < 10000} onClick={() => { act({ type: 'TOP_UP', amount: +amt }, `Saldo bertambah ${rpc(+amt)}`, true); setTopup(false); }}>Top up {rpc(+amt || 0)}</button>}>
        <label className="field">Nominal (Rp)<input inputMode="numeric" value={grp(amt)} onChange={(e) => setAmt(e.target.value.replace(/\D/g, ''))} /></label>
        <div className="presets">{['500000', '1000000', '5000000'].map((p) => <button key={p} className="chip" onClick={() => setAmt(p)}>{rpc(+p)}</button>)}</div>
        <p className="small muted">Demo: saldo langsung bertambah. Di aplikasi sungguhan, transfer ke virtual account atas namamu.</p>
      </Sheet>}
    </Shell>
  );
}
