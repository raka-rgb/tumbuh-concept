import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { RISK_LABEL, type Asset, type Risk } from './data';
import { useStore } from './store';

const P: Record<string, string> = {
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>', compass: '<circle cx="12" cy="12" r="10"/><path d="m16.2 7.8-2.1 6.3-6.3 2.1 2.1-6.3z"/>',
  repeat: '<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14M7 22l-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>', list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>', back: '<path d="m15 18-6-6 6-6"/>', right: '<path d="m9 18 6-6-6-6"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>',
  check: '<path d="M20 6 9 17l-5-5"/>', info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>', alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4M12 17h.01"/>',
  star: '<path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z"/>', eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>', eyeoff: '<path d="M9.9 4.2A10 10 0 0 1 12 4c6.5 0 10 8 10 8a17 17 0 0 1-2.2 3.2M6.6 6.6A17 17 0 0 0 2 12s3.5 8 10 8a9.7 9.7 0 0 0 5.4-1.6M2 2l20 20"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>', clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>', sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  wallet: '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/>', pause: '<path d="M8 5v14M16 5v14"/>', play: '<path d="m6 4 14 8-14 8z"/>', trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>', undo: '<path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-15-6.7L3 13"/>',
  sprout: '<path d="M7 20h10M12 20v-8"/><path d="M12 12C12 7 9 4 4 4c0 5 3 8 8 8ZM12 12c0-4 2.5-6.5 7-6.5 0 4-2.5 6.5-7 6.5Z"/>',
};
export const Icon = ({ n, s = 20, className = '' }: { n: string; s?: number; className?: string }) =>
  <svg className={`i ${className}`} width={s} height={s} viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: P[n] ?? '' }} />;

export const Logo = ({ s = 28 }: { s?: number }) => (
  <svg width={s} height={s} viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="10" fill="var(--brand)" /><path d="M8 22c4 0 6-2 8-6s4-6 8-6" fill="none" stroke="var(--on-brand)" strokeWidth="2.6" strokeLinecap="round" /><circle cx="24" cy="10" r="3" fill="var(--accent)" /></svg>
);

const CLS_COLOR: Record<string, string> = { Saham: 'var(--c-saham)', Kripto: 'var(--c-kripto)', Emas: 'var(--c-emas)', 'Reksa dana': 'var(--c-rd)' };
export const clsColor = (c: string) => CLS_COLOR[c];
export const AssetMark = ({ a, s = 40 }: { a: Asset; s?: number }) => (
  <span className="mark" style={{ width: s, height: s, '--c': CLS_COLOR[a.cls], fontSize: s * (a.symbol.length > 3 && a.cls !== 'Reksa dana' ? 0.28 : 0.34) } as CSSProperties} aria-hidden="true">{a.cls === 'Emas' ? 'Au' : a.symbol.slice(0, a.cls === 'Reksa dana' ? 2 : 4)}</span>
);

export const RiskMeter = ({ r, compact, over }: { r: Risk; compact?: boolean; over?: boolean }) => (
  <span className={`risk ${compact ? 'compact' : ''}`} title={`Risiko ${RISK_LABEL[r]}`}>
    <span className="risk-bars" aria-hidden="true">{[1, 2, 3, 4, 5].map((i) => <i key={i} className={i <= r ? `on r${r}` : ''} />)}</span>
    {!compact && <span>Risiko {RISK_LABEL[r].toLowerCase()}</span>}{over && <span className="risk-over">Di atas profilmu</span>}<span className="sr-only">Risiko {r} dari 5</span>
  </span>
);

/** Line chart with a scrubbable cursor (mouse or touch). Colour follows the direction over the range. */
export function LineChart({ data, height = 180, onScrub, fmt }: { data: number[]; height?: number; onScrub?: (v: number | null, i: number | null) => void; fmt: (v: number) => string }) {
  const W = 340, pad = 6, ref = useRef<SVGSVGElement>(null);
  const [hover, setHover] = useState<number | null>(null);
  const min = Math.min(...data), max = Math.max(...data), up = data[data.length - 1] >= data[0];
  const x = (i: number) => pad + (i / (data.length - 1)) * (W - pad * 2), y = (v: number) => pad + (1 - (v - min) / (max - min || 1)) * (height - pad * 2 - 16);
  const d = data.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  const move = (clientX: number) => { const r = ref.current!.getBoundingClientRect(); const i = Math.round(((clientX - r.left) / r.width) * (data.length - 1)); const c = Math.max(0, Math.min(data.length - 1, i)); setHover(c); onScrub?.(data[c], c); };
  const leave = () => { setHover(null); onScrub?.(null, null); };
  return (
    <svg ref={ref} className={`chart ${up ? 'up' : 'down'}`} viewBox={`0 0 ${W} ${height}`} width="100%" height={height} role="img" aria-label={`Grafik harga, ${up ? 'naik' : 'turun'} dari ${fmt(data[0])} ke ${fmt(data[data.length - 1])}`}
      onMouseMove={(e) => move(e.clientX)} onMouseLeave={leave} onTouchMove={(e) => move(e.touches[0].clientX)} onTouchEnd={leave}>
      <defs><linearGradient id="fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="currentColor" stopOpacity=".18" /><stop offset="1" stopColor="currentColor" stopOpacity="0" /></linearGradient></defs>
      <line x1={pad} x2={W - pad} y1={y(data[0])} y2={y(data[0])} className="baseline" />
      <path className="area" d={`${d} L${x(data.length - 1)},${height - 16} L${x(0)},${height - 16} Z`} fill="url(#fill)" />
      <path className="line" d={d} pathLength={1} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      {hover !== null && <g><line x1={x(hover)} x2={x(hover)} y1={pad} y2={height - 16} className="cursor" /><circle cx={x(hover)} cy={y(data[hover])} r="4.5" fill="currentColor" stroke="var(--bg)" strokeWidth="2" /></g>}
      {hover === null && <circle cx={x(data.length - 1)} cy={y(data[data.length - 1])} r="4" fill="currentColor" />}
    </svg>
  );
}

export const Spark = ({ data }: { data: number[] }) => {
  const W = 64, H = 26, min = Math.min(...data), max = Math.max(...data);
  const d = data.map((v, i) => `${i ? 'L' : 'M'}${((i / (data.length - 1)) * W).toFixed(1)},${(H - 2 - ((v - min) / (max - min || 1)) * (H - 4)).toFixed(1)}`).join(' ');
  return <svg className={`spark ${data[data.length - 1] >= data[0] ? 'up' : 'down'}`} width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true"><path d={d} fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>;
};


export function Sheet({ title, onClose, children, footer }: { title: string; onClose: () => void; children: ReactNode; footer?: ReactNode }) {
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose(); addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [onClose]);
  return (
    <div className="scrim" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title}><div className="grab" />
        <div className="sheet-hd"><h2>{title}</h2><button className="icon-btn" aria-label="Tutup" onClick={onClose}><Icon n="x" /></button></div>
        <div className="sheet-body">{children}</div>{footer && <div className="sheet-ft">{footer}</div>}</div>
    </div>
  );
}

export const Toasts = () => {
  const { toasts, dismiss, act } = useStore();
  return <div className="toasts" aria-live="polite">{toasts.map((t) => <div key={t.id} className="toast"><Icon n="check" s={16} /><span>{t.text}</span>{t.undo && <button onClick={() => { act({ type: 'RESTORE', db: t.undo! }); dismiss(t.id); }}><Icon n="undo" s={14} />Urungkan</button>}<button aria-label="Tutup" onClick={() => dismiss(t.id)}><Icon n="x" s={14} /></button></div>)}</div>;
};
