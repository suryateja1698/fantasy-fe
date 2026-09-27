"use client";

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import Link from 'next/link';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';

import PlayersTab from './components/PlayersTab';
import GameweeksTab from './components/GameweeksTab';
import FixturesTab from './components/FixturesTab';
import ClubsTab from './components/ClubsTab';

function AdminDashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [activeTab, setActiveTab] = useState<'player' | 'gameweek' | 'fixture' | 'club'>('player');

  const [gameweeks, setGameweeks] = useState<any[]>([]);
  const [clubs, setClubs] = useState<any[]>([]);

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const [tabInterceptor, setTabInterceptor] = useState<((action: () => void) => void) | null>(null);

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam && ['player', 'gameweek', 'fixture', 'club'].includes(tabParam)) {
      setActiveTab(tabParam as any);
    }
  }, [searchParams]);

  useEffect(() => {
    const checkAdminStatus = async () => {
      try {
        const res = await fetch('/api/users/me');
        if (!res.ok) {
          router.push('/login');
          return;
        }
        const data = await res.json();
        if (!data.user?.is_admin) {
          router.push('/');
        } else {
          setCurrentUser(data.user);
          setIsCheckingAuth(false);
        }
      } catch (err) {
        router.push('/');
      }
    };
    checkAdminStatus();
  }, [router]);

  useEffect(() => {
    const fetchClubs = async () => {
      try {
        const res = await fetch('/api/game/clubs');
        if (res.ok) {
          const data = await res.json();
          setClubs(data.clubs || []);
        }
      } catch (err) {
        console.error(err);
      }
    };
    const fetchGameweeks = async () => {
      try {
        const res = await fetch('/api/game/gameweeks');
        if (res.ok) {
          const data = await res.json();
          setGameweeks(data.gameweeks || []);
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchClubs();
    fetchGameweeks();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  const handleSubmit = async (endpoint: string, payload: any, method: string = 'POST'): Promise<boolean> => {
    setLoading(true);
    setMessage('');
    setError('');

    try {
      const response = await fetch(`/api/admin/${endpoint}`, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: payload ? JSON.stringify(payload) : undefined
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Failed to ${method === 'POST' ? 'create' : method === 'PUT' ? 'update' : 'delete'} ${endpoint}`);
      }

      setMessage(`Successfully ${method === 'POST' ? 'created' : method === 'PUT' ? 'updated' : 'deleted'} ${endpoint.split('/')[0]}`);
      return true;
    } catch (err: any) {
      setError(err.message || 'An error occurred');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (tab: string) => {
    const changeTab = () => {
      setActiveTab(tab as any);
      setMessage('');
      setError('');
      router.push(`${pathname}?tab=${tab}`);
    };

    if (activeTab === 'fixture' && tabInterceptor) {
      tabInterceptor(changeTab);
    } else {
      changeTab();
    }
  };

  if (isCheckingAuth) {
    return <div className="flex justify-center items-center h-screen bg-gray-50"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div></div>;
  }

  return (
    <div className="min-h-screen bg-[#f9fafb] text-gray-900 font-sans flex">
      <Sidebar />
      <div className="flex-1 ml-64 flex flex-col h-screen overflow-hidden">
        <Topbar currentUser={currentUser} onLogout={handleLogout} />
        
        <main className="flex-1 p-8 overflow-y-auto">
          <div className="mb-6">
            <Link href="/" className="text-emerald-500 text-xs font-semibold hover:underline flex items-center gap-1 mb-2">
              &larr; Back to Home
            </Link>
            <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Admin Dashboard</h1>
            <p className="text-gray-500 text-sm mt-1">Manage players, fixtures, gameweeks and clubs.</p>
          </div>

          <div className="flex border-b border-gray-200 mb-6 gap-8 px-2">
            {['player', 'gameweek', 'fixture', 'club'].map(tab => (
              <button
                key={tab}
                onClick={() => handleTabChange(tab)}
                className={`pb-3 text-sm font-bold border-b-[3px] transition-colors relative top-[2px] ${
                  activeTab === tab 
                    ? 'border-emerald-500 text-emerald-600' 
                    : 'border-transparent text-gray-400 hover:text-gray-600'
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}s
              </button>
            ))}
          </div>

          {message && (
            <div className="mb-6 p-4 bg-emerald-50 border border-emerald-100 text-emerald-700 rounded-xl flex items-center gap-3 text-sm font-medium shadow-sm">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clipRule="evenodd" /></svg>
              {message}
            </div>
          )}
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-100 text-red-700 rounded-xl flex items-center gap-3 text-sm font-medium shadow-sm">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z" clipRule="evenodd" /></svg>
              {error}
            </div>
          )}

          <div>
            {activeTab === 'player' && (
              <PlayersTab 
                clubs={clubs} 
                handleSubmit={handleSubmit} 
                loading={loading}
                setLoading={setLoading}
                setError={setError}
                setMessage={setMessage}
              />
            )}
            
            {activeTab === 'gameweek' && (
              <GameweeksTab 
                gameweeks={gameweeks} 
                setGameweeks={setGameweeks}
                handleSubmit={handleSubmit} 
                loading={loading}
              />
            )}
            
            {activeTab === 'fixture' && (
              <FixturesTab 
                gameweeks={gameweeks}
                clubs={clubs}
                handleSubmit={handleSubmit} 
                loading={loading}
                setLoading={setLoading}
                setActiveTab={setActiveTab}
                setGlobalMessage={setMessage}
                setGlobalError={setError}
                setTabInterceptor={setTabInterceptor}
              />
            )}
            
            {activeTab === 'club' && (
              <ClubsTab 
                clubs={clubs}
                setClubs={setClubs}
                handleSubmit={handleSubmit} 
                loading={loading}
              />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  return (
    <Suspense fallback={<div className="flex justify-center items-center h-screen bg-gray-50"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div></div>}>
      <AdminDashboardContent />
    </Suspense>
  );
}
