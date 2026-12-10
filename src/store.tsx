import { createContext, useCallback, useContext, useEffect, useReducer, useState, type ReactNode } from 'react';
import { seed, type Db, type Plan, type Profile } from './data';
import { asset, fees, nowStamp, riskChecks, unitValue } from './logic';

const KEY = 'tumbuh-demo-v1';
export type Action =
  | { type: 'ONBOARD'; name: string; profile: Profile }
  | { type: 'ORDER'; assetId: string; side: 'Beli' | 'Jual'; qty: number; acks?: string[] }
  | { type: 'FAIL_ORDER'; assetId: string; amount: number; note: string }
  | { type: 'SETTLE' }
  | { type: 'TOP_UP'; amount: number }
  | { type: 'WATCH'; id: string }
  | { type: 'ADD_PLAN'; plan: Omit<Plan, 'id'> }
  | { type: 'TOGGLE_PLAN'; id: string }
  | { type: 'DELETE_PLAN'; id: string }
  | { type: 'THEME' }
  | { type: 'RESTORE'; db: Db }
  | { type: 'RESET' };

export function reducer(db: Db, a: Action): Db {
  const seq = db.seq + 1;
  switch (a.type) {
    case 'ONBOARD': return { ...db, seq, onboarded: true, name: a.name, profile: a.profile };
    case 'ORDER': {
      const as = asset(a.assetId);
      const price = a.side === 'Beli' ? as.price : as.spread ? as.price * (1 - as.spread) : as.price;
      const gross = a.qty * unitValue(as, price);
      const f = fees(as, a.side, gross);
      const pending = as.cls === 'Reksa dana';
      const h = db.holdings.find((x) => x.assetId === a.assetId);
      if (!(a.qty > 0)) return db;
      // BR-06: no buy without enough cash. BR-07: no sell above what is held. Nothing is taken from a refused order.
      if (a.side === 'Beli' && f.total > db.cash) return db;
      if (a.side === 'Jual' && a.qty > (h?.qty ?? 0) + 1e-9) return db;
      // BR-05: every risk check on a buy must be acknowledged before the order goes through.
      if (riskChecks(db, as, a.side, gross).some((c) => !a.acks?.includes(c.id))) return db;
      let holdings = db.holdings;
      if (a.side === 'Beli' && !pending) holdings = h ? db.holdings.map((x) => (x.assetId === a.assetId ? { ...x, qty: x.qty + a.qty, avg: (x.qty * x.avg + a.qty * price) / (x.qty + a.qty) } : x)) : [...db.holdings, { assetId: a.assetId, qty: a.qty, avg: price }];
      if (a.side === 'Jual') holdings = db.holdings.map((x) => (x.assetId === a.assetId ? { ...x, qty: x.qty - a.qty } : x)).filter((x) => x.qty > 1e-9);
      const cash = a.side === 'Beli' ? db.cash - f.total : pending ? db.cash : db.cash + f.total;
      return { ...db, seq, cash, holdings, txs: [{ id: `t${seq}`, at: nowStamp(), kind: a.side, assetId: a.assetId, qty: a.qty, price, amount: gross, fee: f.fee, status: pending ? 'Diproses' : 'Berhasil', note: pending ? (a.side === 'Beli' ? 'Menunggu NAB hari ini. Unit masuk besok.' : 'Dana masuk setelah NAB dihitung.') : undefined }, ...db.txs] };
    }
    case 'FAIL_ORDER':
      return { ...db, seq, txs: [{ id: `t${seq}`, at: nowStamp(), kind: 'Beli', assetId: a.assetId, amount: a.amount, fee: 0, status: 'Gagal', note: a.note }, ...db.txs] };
    case 'SETTLE': {
      // Demo helper: process pending fund orders as if the next business day has come.
      let holdings = [...db.holdings]; let cash = db.cash;
      const txs = db.txs.map((t) => {
        if (t.status !== 'Diproses' || !t.assetId || t.qty == null) return t;
        if (t.kind === 'Beli') { const h = holdings.find((x) => x.assetId === t.assetId); holdings = h ? holdings.map((x) => (x.assetId === t.assetId ? { ...x, qty: x.qty + t.qty!, avg: (x.qty * x.avg + t.qty! * t.price!) / (x.qty + t.qty!) } : x)) : [...holdings, { assetId: t.assetId, qty: t.qty, avg: t.price! }]; }
        else cash += t.amount - t.fee;
        return { ...t, status: 'Berhasil' as const, note: undefined };
      });
      return { ...db, seq, holdings, cash, txs };
    }
    case 'TOP_UP': return { ...db, seq, cash: db.cash + a.amount, txs: [{ id: `t${seq}`, at: nowStamp(), kind: 'Top up', amount: a.amount, fee: 0, status: 'Berhasil', note: 'Virtual Account (demo)' }, ...db.txs] };
    case 'WATCH': return { ...db, seq, watch: db.watch.includes(a.id) ? db.watch.filter((x) => x !== a.id) : [...db.watch, a.id] };
    case 'ADD_PLAN': return { ...db, seq, plans: [...db.plans, { ...a.plan, id: `p${seq}` }] };
    case 'TOGGLE_PLAN': return { ...db, seq, plans: db.plans.map((p) => (p.id === a.id ? { ...p, active: !p.active } : p)) };
    case 'DELETE_PLAN': return { ...db, seq, plans: db.plans.filter((p) => p.id !== a.id) };
    case 'THEME': return { ...db, seq, theme: db.theme === 'light' ? 'dark' : 'light' };
    case 'RESTORE': return a.db;
    case 'RESET': return { ...seed(), theme: db.theme };
  }
}

const load = (): Db => { try { const s = localStorage.getItem(KEY); if (s) return JSON.parse(s) as Db; } catch { /* seed */ } return seed(); };
interface Toast { id: number; text: string; undo?: Db }
interface Ctx { db: Db; act: (a: Action, toast?: string, undoable?: boolean) => void; toasts: Toast[]; dismiss: (id: number) => void }
const C = createContext<Ctx | null>(null);
export function StoreProvider({ children }: { children: ReactNode }) {
  const [db, dispatch] = useReducer(reducer, undefined, load);
  const [toasts, setToasts] = useState<Toast[]>([]);
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(db)); document.documentElement.dataset.theme = db.theme; }, [db]);
  const dismiss = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  const act = useCallback((a: Action, toast?: string, undoable = false) => {
    if (toast) { const id = Date.now() + Math.random(); setToasts([{ id, text: toast, undo: undoable ? db : undefined }]); setTimeout(() => dismiss(id), 5000); }
    dispatch(a);
  }, [db, dismiss]);
  return <C.Provider value={{ db, act, toasts, dismiss }}>{children}</C.Provider>;
}
export const useStore = () => { const c = useContext(C); if (!c) throw new Error('StoreProvider missing'); return c; };
export const useRoute = () => {
  const [h, setH] = useState(() => location.hash || '#/');
  useEffect(() => { const on = () => { setH(location.hash || '#/'); document.querySelector('.phone-scroll')?.scrollTo(0, 0); }; addEventListener('hashchange', on); return () => removeEventListener('hashchange', on); }, []);
  const [path, q = ''] = h.replace(/^#\/?/, '').split('?');
  return { parts: path.split('/').filter(Boolean), query: new URLSearchParams(q) };
};
export const go = (to: string) => { location.hash = to; };
