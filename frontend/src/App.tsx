import { useEffect, useState } from 'react';
import { Navbar, type PageKey } from '@/components/Navbar';
import { LanguageProvider } from '@/i18n/LanguageContext';
import { api, type AnalyticsResponse, type PredictResponse, type User } from '@/lib/api';
import { AdminConsole } from '@/pages/AdminConsole';
import { Appointments } from '@/pages/Appointments';
import { Auth } from '@/pages/Auth';
import { DetectDisease } from '@/pages/DetectDisease';
import { DoctorsBooking } from '@/pages/DoctorsBooking';
import { Overview } from '@/pages/Overview';

const TOKEN_KEY = 'krishirakshak_token';
const USER_KEY = 'krishirakshak_user';

function AppShell() {
  const [token, setToken] = useState<string | null>(() => sessionStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState<User | null>(() => {
    const raw = sessionStorage.getItem(USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as User;
    } catch {
      return null;
    }
  });
  const [page, setPage] = useState<PageKey>('overview');
  const [analytics, setAnalytics] = useState<AnalyticsResponse | null>(null);
  const [lastPrediction, setLastPrediction] = useState<PredictResponse | null>(null);

  useEffect(() => {
    if (!token) return;
    api
      .getAnalytics(token)
      .then(setAnalytics)
      .catch(() => {});
  }, [token, page]);

  function handleAuthSuccess(newToken: string, newUser: User) {
    sessionStorage.setItem(TOKEN_KEY, newToken);
    sessionStorage.setItem(USER_KEY, JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
    setPage('overview');
  }

  function handleLogout() {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);
    setToken(null);
    setUser(null);
    setLastPrediction(null);
    setAnalytics(null);
  }

  if (!token || !user) {
    return <Auth onSuccess={handleAuthSuccess} />;
  }

  return (
    <div className="mindwood-canvas min-h-screen">
      <Navbar user={user} activePage={page} onNavigate={setPage} onLogout={handleLogout} />
      {page === 'overview' && (
        <Overview analytics={analytics} lastPrediction={lastPrediction} onNavigate={setPage} />
      )}
      {page === 'detect' && (
        <DetectDisease
          token={token}
          onDetected={(pred) => setLastPrediction(pred)}
          onConsultDoctor={() => setPage('doctors')}
        />
      )}
      {page === 'doctors' && (
        <DoctorsBooking token={token} user={user} lastPrediction={lastPrediction} />
      )}
      {page === 'appointments' && (
        <Appointments token={token} isAdmin={user.role === 'admin'} />
      )}
      {page === 'admin' && user.role === 'admin' && <AdminConsole token={token} />}
    </div>
  );
}

export function App() {
  return (
    <LanguageProvider>
      <AppShell />
    </LanguageProvider>
  );
}

export default App;
