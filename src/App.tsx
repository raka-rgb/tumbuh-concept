import { useEffect } from 'react';
import { AssetPage, AutoInvest, Explore, History, Home, Onboarding, Order, ProfilePage } from './screens';
import { go, useRoute, useStore } from './store';

export default function App() {
  const { parts, query } = useRoute();
  const { db } = useStore();
  const [page, a, b] = parts;
  useEffect(() => { if (!db.onboarded && page && page !== 'welcome') go('#/'); if (db.onboarded && !page) go('#/home'); }, [db.onboarded, page]);
  const view = !db.onboarded ? <Onboarding />
    : page === 'explore' ? <Explore key={query.toString()} query={query} /> : page === 'asset' ? <AssetPage key={a} id={a} /> : page === 'order' ? <Order key={a + b} id={a} side={b === 'Jual' ? 'Jual' : 'Beli'} />
      : page === 'auto' ? <AutoInvest /> : page === 'history' ? <History /> : page === 'profile' ? <ProfilePage key={query.toString()} query={query} /> : <Home />;
  return view;
}
