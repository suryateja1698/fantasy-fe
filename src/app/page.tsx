"use client";

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';

type RealTeam = {
  id: number;
  name: string;
  short_name: string;
  logo_url: string;
};

type Fixture = {
  id: number;
  gameweek_id: number;
  home_team: RealTeam;
  away_team: RealTeam;
  kickoff_time: string;
  home_score: number;
  away_score: number;
  is_finished: boolean;
};

type Gameweek = {
  id: number;
  name: string;
  deadline_time: string;
  start_time: string;
  end_time: string;
  is_finished: boolean;
  fixtures: Fixture[];
};

type Player = {
  id: number;
  name: string;
  club: string;
  position: string;
  price: number;
  total_points: number;
  average_points: number;
};

const Sidebar = ({ activeTab, setActiveTab, isAdmin }: { activeTab: string, setActiveTab: (t: any) => void, isAdmin: boolean }) => (
  <aside className="w-64 bg-white border-r border-gray-100 flex flex-col h-screen fixed left-0 top-0 z-20">
    <div className="p-6 flex items-center gap-3">
      <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-500 flex items-center justify-center font-bold">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 01-1.043 3.296 3.745 3.745 0 01-3.296 1.043A3.745 3.745 0 0112 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 01-3.296-1.043 3.745 3.745 0 01-1.043-3.296A3.745 3.745 0 013 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 011.043-3.296 3.746 3.746 0 013.296-1.043A3.746 3.746 0 0112 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 013.296 1.043 3.746 3.746 0 011.043 3.296A3.745 3.745 0 0121 12z" />
        </svg>
      </div>
      <span className="font-bold text-gray-900 text-lg">Fantasy FC</span>
    </div>
    <nav className="flex-1 px-4 flex flex-col gap-1.5 mt-2">
      <button onClick={() => setActiveTab('home')} className={`px-4 py-2.5 rounded-lg flex items-center gap-3 text-sm font-medium transition-colors ${activeTab === 'home' ? 'text-gray-900 bg-gray-50' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'}`}>
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" /></svg>
        <span>Home</span>
      </button>
      <button onClick={() => setActiveTab('fixtures')} className={`px-4 py-2.5 rounded-lg flex items-center gap-3 text-sm font-medium transition-colors ${activeTab === 'fixtures' ? 'text-gray-900 bg-gray-50' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'}`}>
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" /></svg>
        <span>Fixtures</span>
      </button>
      <button onClick={() => setActiveTab('players')} className={`px-4 py-2.5 rounded-lg flex items-center gap-3 text-sm font-medium transition-colors ${activeTab === 'players' ? 'text-gray-900 bg-gray-50' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'}`}>
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" /></svg>
        <span>Players</span>
      </button>
      <button onClick={() => setActiveTab('clubs')} className={`px-4 py-2.5 rounded-lg flex items-center gap-3 text-sm font-medium transition-colors ${activeTab === 'clubs' ? 'text-gray-900 bg-gray-50' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'}`}>
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
        <span>Clubs</span>
      </button>
      <button onClick={() => setActiveTab('leaderboard')} className={`px-4 py-2.5 rounded-lg flex items-center gap-3 text-sm font-medium transition-colors ${activeTab === 'leaderboard' ? 'text-gray-900 bg-gray-50' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'}`}>
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M16.5 18.75h-9m9 0a3 3 0 013 3h-15a3 3 0 013-3m9 0v-3.375c0-.621-.503-1.125-1.125-1.125h-.871M7.5 18.75v-3.375c0-.621.504-1.125 1.125-1.125h.872m5.007 0H9.497m5.007 0a7.454 7.454 0 01-.982-3.172M9.497 14.25a7.454 7.454 0 00.981-3.172M5.25 4.236c-.982.143-1.954.317-2.916.52A6.003 6.003 0 007.73 9.728M5.25 4.236V4.5c0 2.108.966 3.99 2.48 5.228M5.25 4.236V2.721C7.456 2.41 9.71 2.25 12 2.25c2.291 0 4.545.16 6.75.47v1.516M7.73 9.728a6.726 6.726 0 002.748 1.35m8.272-6.842V4.5c0 2.108-.966 3.99-2.48 5.228m2.48-5.492a46.32 46.32 0 012.916.52 6.003 6.003 0 01-5.395 4.972m0 0a6.726 6.726 0 01-2.749 1.35m0 0a6.772 6.772 0 01-3.044 0" /></svg>
        <span>Leaderboard</span>
      </button>
      
      {isAdmin && (
        <>
          <div className="mt-6 mb-2 px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">Management</div>
          <Link href="/admin" className="px-4 py-2.5 text-gray-500 hover:bg-gray-50 hover:text-gray-900 rounded-lg flex items-center gap-3 text-sm font-medium transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path fillRule="evenodd" d="M11.078 2.25c-.917 0-1.699.663-1.85 1.567L9.05 4.889c-.02.12-.115.26-.297.348a7.493 7.493 0 00-.986.57c-.166.115-.334.126-.45.083L6.3 5.508a1.875 1.875 0 00-2.282.819l-.922 1.597a1.875 1.875 0 00.432 2.385l.84.692c.097.078.16.208.151.314a7.47 7.47 0 000 1.368c.009.106-.054.236-.151.314l-.84.692a1.875 1.875 0 00-.432 2.385l.922 1.597a1.875 1.875 0 002.282.818l1.019-.382c.115-.043.283-.031.45.082.312.214.641.405.985.57.182.088.277.228.297.35l.178 1.071c.151.904.933 1.567 1.85 1.567h1.844c.916 0 1.699-.663 1.85-1.567l.178-1.072c.02-.12.114-.26.297-.349.344-.165.673-.356.985-.57.167-.114.335-.125.45-.082l1.02.382a1.875 1.875 0 002.28-.819l.923-1.597a1.875 1.875 0 00-.432-2.385l-.84-.692c-.098-.078-.16-.208-.151-.314a7.47 7.47 0 000-1.368c-.009-.106.054-.236.151-.314l.84-.692a1.875 1.875 0 00.432-2.385l-.923-1.597a1.875 1.875 0 00-2.28-.818l-1.02.382c-.114.043-.282.031-.449-.083a7.49 7.49 0 00-.986-.57c-.183-.087-.277-.227-.297-.348l-.179-1.072a1.875 1.875 0 00-1.85-1.567h-1.843zM12 15.75a3.75 3.75 0 110-7.5 3.75 3.75 0 010 7.5z" clipRule="evenodd" /></svg>
            <span>Admin</span>
          </Link>
        </>
      )}
    </nav>
  </aside>
);

const Topbar = ({ currentUser, onLogout, searchQuery, setSearchQuery }: { currentUser: any, onLogout: () => void, searchQuery?: string, setSearchQuery?: (q: string) => void }) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  return (
    <header className="h-16 bg-white border-b border-gray-100 flex items-center justify-between px-8 sticky top-0 z-10 w-full">
      <div className="flex-1 max-w-xl">
        <div className="relative">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
          </svg>
          <input type="text" placeholder="Search players, clubs, fixtures..." className="w-full bg-gray-50 border-none rounded-full py-2 pl-9 pr-4 text-sm focus:ring-2 focus:ring-emerald-500 outline-none text-gray-700" 
            value={searchQuery || ''} 
            onChange={(e) => setSearchQuery && setSearchQuery(e.target.value)}
          />
        </div>
      </div>
      <div className="flex items-center gap-6">
        <button className="text-gray-400 hover:text-gray-600 relative">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" /></svg>
          <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full border border-white"></span>
        </button>
        <div className="relative">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setDropdownOpen(!dropdownOpen)}>
            <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-sm shadow-sm">{currentUser?.username.charAt(0).toUpperCase()}</div>
            <span className="text-sm font-medium text-gray-700 flex items-center gap-1">{currentUser?.username} <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3 h-3 text-gray-400"><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" /></svg></span>
          </div>
          {dropdownOpen && (
            <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-100 py-1 z-50">
              <button onClick={onLogout} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors">Logout</button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

function HomeContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tabQuery = searchParams.get('tab');
  const initialTab = (tabQuery === 'fixtures' || tabQuery === 'players' || tabQuery === 'clubs' || tabQuery === 'leaderboard') ? tabQuery : 'home';
  const [activeTab, setActiveTab] = useState<'home' | 'fixtures' | 'players' | 'clubs' | 'leaderboard'>(initialTab);

  const handleTabChange = (tab: any) => {
    setActiveTab(tab);
    router.push(`/?tab=${tab}`);
  };
  const [sortBy, setSortBy] = useState('total_points');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');
  const [positionFilter, setPositionFilter] = useState('All Positions');
  const [clubFilter, setClubFilter] = useState('All Clubs');
  const [searchQuery, setSearchQuery] = useState('');
  const [uniqueClubs, setUniqueClubs] = useState<string[]>([]);
  const [fixtureGameweekFilter, setFixtureGameweekFilter] = useState<number>(0);
  
  const [gameweeks, setGameweeks] = useState<Gameweek[]>([]);
  const [players, setPlayers] = useState<Player[]>([]);
  const [clubs, setClubs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [activeGameweek, setActiveGameweek] = useState<Gameweek | null>(null);
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    if (gameweeks.length > 0) {
      const nextGw = gameweeks.find(gw => !gw.is_finished) || gameweeks[gameweeks.length - 1];
      setActiveGameweek(nextGw);
      
      if (fixtureGameweekFilter === 0) {
        const now = new Date();
        const currentOrUpcoming = gameweeks.find((gw: Gameweek) => new Date(gw.end_time) > now);
        setFixtureGameweekFilter(currentOrUpcoming ? currentOrUpcoming.id : gameweeks[gameweeks.length - 1].id);
      }
    }
  }, [gameweeks]);

  useEffect(() => {
    if (!activeGameweek || !activeGameweek.deadline_time) return;
    
    const calculateTimeLeft = () => {
      const difference = new Date(activeGameweek.deadline_time).getTime() - new Date().getTime();
      
      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60)
        });
      } else {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      }
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(timer);
  }, [activeGameweek]);

  useEffect(() => {
    fetchData(sortBy, sortOrder, positionFilter, clubFilter, searchQuery);
  }, [sortBy, sortOrder, positionFilter, clubFilter, searchQuery]);

  const fetchData = async (currentSortBy: string, currentSortOrder: string, currentPosition: string, currentClub: string, currentSearch: string) => {
    setLoading(true);
    setError('');
    try {
      let query = `?sortBy=${currentSortBy}&sortOrder=${currentSortOrder}`;
      if (currentPosition !== 'All Positions') {
        const shortPos = currentPosition.match(/\((.*?)\)/)?.[1] || currentPosition;
        query += `&position=${shortPos}`;
      }
      if (currentClub !== 'All Clubs') {
        query += `&club=${encodeURIComponent(currentClub)}`;
      }
      if (currentSearch !== '') {
        query += `&search=${encodeURIComponent(currentSearch)}`;
      }

      let gwRes = await fetch('/api/game/gameweeks');
      let plRes = await fetch(`/api/game/players${query}`);
      let userRes = await fetch('/api/users/me');
      let fixRes = await fetch('/api/game/fixtures');
      let clubRes = await fetch('/api/game/clubs');

      if (gwRes.status === 401 || plRes.status === 401 || userRes.status === 401) {
        const refreshRes = await fetch('/api/users/refresh', { method: 'POST' });
        if (refreshRes.ok) {
          gwRes = await fetch('/api/game/gameweeks');
          plRes = await fetch(`/api/game/players${query}`);
          userRes = await fetch('/api/users/me');
          fixRes = await fetch('/api/game/fixtures');
          clubRes = await fetch('/api/game/clubs');
        } else {
          router.push('/login');
          return;
        }
      }

      if (!gwRes.ok || !plRes.ok || !fixRes.ok || !clubRes.ok) {
        if (gwRes.status === 401 || plRes.status === 401) {
          router.push('/login');
          return;
        }
        throw new Error('Failed to fetch data');
      }

      const gwData = await gwRes.json();
      const plData = await plRes.json();
      const fixData = await fixRes.json();
      const clubData = await clubRes.json();
      if (userRes.ok) {
        const userData = await userRes.json();
        setCurrentUser(userData.user);
      }

      const gws = gwData.gameweeks || [];
      const fixtures = fixData.fixtures || [];
      const clubsList = clubData.clubs || [];
      
      gws.forEach((gw: Gameweek) => {
        gw.fixtures = fixtures.filter((f: Fixture) => f.gameweek_id === gw.id);
      });

      setGameweeks(gws);
      setPlayers(plData.players || []);
      setClubs(clubsList);

      if (uniqueClubs.length === 0 && clubsList.length > 0) {
        setUniqueClubs(clubsList.map((c: any) => c.name).sort());
      }
    } catch (err) {
      console.error(err);
      setError('Failed to load game data.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/users/logout', { method: 'POST' });
      router.push('/login');
    } catch (err) {
      console.error('Logout error:', err);
      router.push('/login');
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  };

  const getDummyAvatar = (id: number) => `https://i.pravatar.cc/150?u=${id}`;
  const getDummyClubLogo = (clubName: string) => `https://ui-avatars.com/api/?name=${clubName.replace(' ', '+')}&background=random&color=fff&size=64&bold=true`;
  
  const getBadgeClass = (pos: string) => {
    switch(pos.toUpperCase()) {
      case 'FWD': return 'bg-sky-100 text-sky-600';
      case 'MID': return 'bg-emerald-100 text-emerald-600';
      case 'DEF': return 'bg-orange-100 text-orange-600';
      case 'GK': return 'bg-yellow-100 text-yellow-600';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  if (!currentUser) return <div className="flex justify-center items-center h-screen bg-gray-50"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div></div>;

  return (
    <div className="min-h-screen bg-[#f9fafb] text-gray-900 font-sans flex">
      <Sidebar activeTab={activeTab} setActiveTab={handleTabChange} isAdmin={currentUser?.is_admin} />
      
      <div className="flex-1 ml-64 flex flex-col h-screen overflow-hidden">
        <Topbar currentUser={currentUser} onLogout={handleLogout} searchQuery={searchQuery} setSearchQuery={setSearchQuery} />
        
        <main className="flex-1 p-8 overflow-y-auto">
          {error && <div className="mb-6 p-4 bg-red-50 text-red-700 rounded-xl text-sm font-medium shadow-sm">{error}</div>}

          {activeTab === 'home' && (
            <div className="max-w-6xl mx-auto space-y-6">
              {/* Hero Banner */}
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-8 border border-blue-100/50 flex items-center justify-between relative overflow-hidden shadow-sm">
                <div className="relative z-10 max-w-lg">
                  <div className="text-blue-600 font-bold text-xs tracking-widest uppercase mb-2">Fantasy FC</div>
                  <h1 className="text-4xl font-extrabold text-gray-900 mb-4 leading-tight">Build Your Ultimate Squad</h1>
                  <p className="text-gray-600 mb-8">Pick players, compete with friends and dominate the league.</p>
                  <div className="flex gap-4">
                    <button onClick={() => handleTabChange('fixtures')} className="bg-emerald-500 hover:bg-emerald-600 text-white font-semibold py-2.5 px-6 rounded-lg transition-colors shadow-sm flex items-center gap-2">
                      View Fixtures <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4"><path fillRule="evenodd" d="M3 10a.75.75 0 01.75-.75h10.638L10.23 5.29a.75.75 0 111.04-1.08l5.5 5.25a.75.75 0 010 1.08l-5.5 5.25a.75.75 0 11-1.04-1.08l4.158-3.96H3.75A.75.75 0 013 10z" clipRule="evenodd" /></svg>
                    </button>
                    <button onClick={() => handleTabChange('players')} className="bg-white border border-gray-200 hover:border-gray-300 text-gray-700 font-semibold py-2.5 px-6 rounded-lg transition-colors shadow-sm">
                      Explore Players
                    </button>
                  </div>
                </div>

                <div className="relative z-10 bg-white/80 backdrop-blur-md rounded-xl border border-white/40 p-6 shadow-sm w-72">
                  <div className="flex items-center gap-2 text-gray-800 font-bold mb-4">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" /></svg>
                    {activeGameweek ? activeGameweek.name : 'Gameweek'}
                  </div>
                  <div className="grid grid-cols-4 gap-2 text-center divide-x divide-gray-100">
                    <div>
                      <div className="text-2xl font-black text-gray-900">{timeLeft.days}</div>
                      <div className="text-[10px] uppercase font-bold text-gray-400 mt-1 tracking-wider">Days</div>
                    </div>
                    <div>
                      <div className="text-2xl font-black text-gray-900">{timeLeft.hours.toString().padStart(2, '0')}</div>
                      <div className="text-[10px] uppercase font-bold text-gray-400 mt-1 tracking-wider">Hours</div>
                    </div>
                    <div>
                      <div className="text-2xl font-black text-gray-900">{timeLeft.minutes.toString().padStart(2, '0')}</div>
                      <div className="text-[10px] uppercase font-bold text-gray-400 mt-1 tracking-wider">Mins</div>
                    </div>
                    <div>
                      <div className="text-2xl font-black text-gray-900">{timeLeft.seconds.toString().padStart(2, '0')}</div>
                      <div className="text-[10px] uppercase font-bold text-gray-400 mt-1 tracking-wider">Secs</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Stats Row */}
              <div className="grid grid-cols-4 gap-6">
                <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-bold text-gray-900">24</div>
                    <div className="text-sm font-medium text-gray-500 mt-0.5">Total Players</div>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-500"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path fillRule="evenodd" d="M8.25 6.75a3.75 3.75 0 117.5 0 3.75 3.75 0 01-7.5 0zM15.75 9.75a3 3 0 116 0 3 3 0 01-6 0zM2.25 9.75a3 3 0 116 0 3 3 0 01-6 0zM6.31 15.117A6.745 6.745 0 0112 12a6.745 6.745 0 016.709 7.498.75.75 0 01-.372.568A12.696 12.696 0 0112 21.75c-2.305 0-4.47-.612-6.337-1.684a.75.75 0 01-.372-.568 6.787 6.787 0 011.019-4.38z" clipRule="evenodd" /><path d="M5.082 14.254a8.287 8.287 0 00-1.308 5.135 9.687 9.687 0 01-1.764-.44l-.115-.04a.563.563 0 01-.373-.487l-.01-.121a3.75 3.75 0 016.576-3.165c.466.875 1.004 1.69 1.597 2.438A5.25 5.25 0 005.082 14.254zM18.918 14.254a5.25 5.25 0 00-1.731 4.704 10.1 10.1 0 001.598-2.436 3.75 3.75 0 016.576 3.165l-.01.121a.563.563 0 01-.373.486l-.115.04c-.56.196-1.15.35-1.764.44a8.287 8.287 0 00-1.308-5.135z" /></svg></div>
                </div>
                <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-bold text-gray-900">{uniqueClubs.length || 8}</div>
                    <div className="text-sm font-medium text-gray-500 mt-0.5">Clubs</div>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-500"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path fillRule="evenodd" d="M12.516 2.17a.75.75 0 00-1.032 0 11.209 11.209 0 01-7.877 3.08.75.75 0 00-.722.515A12.74 12.74 0 002.25 9.75c0 5.942 4.064 10.933 9.563 12.348a.749.749 0 00.374 0c5.499-1.415 9.563-6.406 9.563-12.348 0-1.39-.223-2.73-.635-3.985a.75.75 0 00-.722-.516l-.143.001c-2.996 0-5.717-1.17-7.734-3.08zm3.094 8.016a.75.75 0 10-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 00-1.06 1.06l2.25 2.25a.75.75 0 001.14-.094l3.75-5.25z" clipRule="evenodd" /></svg></div>
                </div>
                <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-bold text-gray-900">{gameweeks.length}</div>
                    <div className="text-sm font-medium text-gray-500 mt-0.5">Gameweeks</div>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-purple-50 flex items-center justify-center text-purple-500"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path fillRule="evenodd" d="M6.75 2.25A.75.75 0 017.5 3v1.5h9V3A.75.75 0 0118 3v1.5h.75a3 3 0 013 3v11.25a3 3 0 01-3 3H5.25a3 3 0 01-3-3V7.5a3 3 0 013-3H6V3a.75.75 0 01.75-.75zm13.5 9a1.5 1.5 0 00-1.5-1.5H5.25a1.5 1.5 0 00-1.5 1.5v7.5a1.5 1.5 0 001.5 1.5h13.5a1.5 1.5 0 001.5-1.5v-7.5z" clipRule="evenodd" /></svg></div>
                </div>
                <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-bold text-gray-900">1</div>
                    <div className="text-sm font-medium text-gray-500 mt-0.5">Active League</div>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-orange-50 flex items-center justify-center text-orange-500"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path fillRule="evenodd" d="M5.166 2.621v.858c-1.035.148-2.059.33-3.071.543a.75.75 0 00-.584.859 6.753 6.753 0 006.138 5.6 6.73 6.73 0 002.743 1.346A6.707 6.707 0 0110.5 15v2.227a25.25 25.25 0 00-4.109.435.75.75 0 00-.04 1.493 26.708 26.708 0 0111.298 0 .75.75 0 10-.04-1.493A25.26 25.26 0 0013.5 17.227V15a6.707 6.707 0 011.107-3.172 6.73 6.73 0 002.743-1.346 6.753 6.753 0 006.138-5.6.75.75 0 00-.584-.86 48.066 48.066 0 00-3.071-.543v-.858a.75.75 0 00-.75-.75H5.916a.75.75 0 00-.75.75zM4.01 6.242A5.253 5.253 0 017.39 10.5a5.244 5.244 0 01-3.38-4.258zM16.61 10.5a5.253 5.253 0 013.38-4.258 5.244 5.244 0 01-3.38 4.258z" clipRule="evenodd" /></svg></div>
                </div>
              </div>

              {/* Action Cards */}
              <div className="grid grid-cols-2 gap-6">
                <div onClick={() => handleTabChange('fixtures')} className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm hover:shadow-md hover:border-emerald-200 transition-all cursor-pointer group flex flex-col gap-4">
                  <div className="w-12 h-12 rounded-lg bg-emerald-50 text-emerald-500 flex items-center justify-center group-hover:bg-emerald-500 group-hover:text-white transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" /></svg>
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 mb-1">View Fixtures</h3>
                    <p className="text-gray-500 text-sm">Check upcoming match schedules and plan your team accordingly.</p>
                  </div>
                </div>
                <div onClick={() => handleTabChange('players')} className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm hover:shadow-md hover:border-indigo-200 transition-all cursor-pointer group flex flex-col gap-4">
                  <div className="w-12 h-12 rounded-lg bg-indigo-50 text-indigo-500 flex items-center justify-center group-hover:bg-indigo-500 group-hover:text-white transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" /></svg>
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 mb-1">Player Points</h3>
                    <p className="text-gray-500 text-sm">Analyze player statistics, points, and performances to make the best transfers.</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'fixtures' && (
            <div className="max-w-4xl mx-auto">
              <div className="flex items-center justify-between mb-8">
                <h1 className="text-3xl font-bold text-gray-900">Fixtures</h1>
                <select 
                  className="bg-white border border-gray-200 text-gray-700 rounded-lg px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-emerald-500 outline-none shadow-sm cursor-pointer" 
                  value={fixtureGameweekFilter} 
                  onChange={(e) => setFixtureGameweekFilter(parseInt(e.target.value))}
                >
                  {gameweeks.map(gw => <option key={gw.id} value={gw.id}>{gw.name}</option>)}
                </select>
              </div>
              <div className="space-y-8">
                {gameweeks.filter(gw => gw.id === fixtureGameweekFilter).map((gw) => (
                  <div key={gw.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="bg-gray-50 border-b border-gray-100 px-6 py-4 flex items-center justify-between">
                      <h3 className="text-lg font-bold text-gray-900">{gw.name}</h3>
                      <span className="text-sm font-medium text-gray-500">Deadline: {formatDate(gw.deadline_time)}</span>
                    </div>
                    <div className="divide-y divide-gray-50">
                      {gw.fixtures.length === 0 ? (
                        <div className="p-8 text-center text-gray-500">No fixtures scheduled.</div>
                      ) : (
                        gw.fixtures.map((f) => (
                          <div key={f.id} className="px-6 py-5 flex items-center justify-between hover:bg-gray-50/50 transition-colors">
                            <div className="flex-1 flex items-center justify-end gap-4 text-gray-900 font-bold text-lg">
                              {f.home_team.name} 
                              {/* Add logo here if available */}
                            </div>
                            <div className="px-6 flex flex-col items-center">
                              <span className="text-xs font-bold text-gray-400 bg-gray-100 px-3 py-1 rounded-full mb-2">{formatDate(f.kickoff_time).split(',')[1]}</span>
                              <div className="bg-gray-900 text-white font-black text-xl px-4 py-1.5 rounded flex items-center gap-3">
                                <span>{f.is_finished ? f.home_score : '-'}</span>
                                <span className="text-gray-500 text-sm">:</span>
                                <span>{f.is_finished ? f.away_score : '-'}</span>
                              </div>
                            </div>
                            <div className="flex-1 flex items-center justify-start gap-4 text-gray-900 font-bold text-lg">
                              {/* Add logo here if available */}
                              {f.away_team.name}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'players' && (
            <div className="max-w-6xl mx-auto">
              <h1 className="text-3xl font-bold text-gray-900 mb-6">Players</h1>
              
              {/* Toolbar */}
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 mb-6 flex flex-wrap items-end justify-between gap-4">
                <div className="flex gap-4 flex-1">
                  <div className="relative max-w-xs w-full">
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Search</label>
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 absolute left-3 bottom-3 text-gray-400">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
                    </svg>
                    <input type="text" placeholder="e.g. Saka, Salah..." className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 pl-9 pr-4 text-sm focus:ring-2 focus:ring-emerald-500 outline-none" 
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Position</label>
                    <select className="bg-gray-50 border border-gray-200 text-gray-700 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none appearance-none pr-8 relative" value={positionFilter} onChange={(e) => setPositionFilter(e.target.value)}>
                      <option>All Positions</option>
                      <option>Forward (FWD)</option>
                      <option>Midfielder (MID)</option>
                      <option>Defender (DEF)</option>
                      <option>Goalkeeper (GK)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Club</label>
                    <select className="bg-gray-50 border border-gray-200 text-gray-700 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none appearance-none pr-8" value={clubFilter} onChange={(e) => setClubFilter(e.target.value)}>
                      <option>All Clubs</option>
                      {uniqueClubs.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                </div>

                <div className="flex items-end gap-3">
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Sort By</label>
                    <div className="flex items-center gap-1">
                      <select className="bg-gray-50 border border-gray-200 text-gray-700 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none appearance-none pr-8" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                        <option value="name">Name</option>
                        <option value="club">Club</option>
                        <option value="total_points">Total Points</option>
                        <option value="avg_points">Avg Points</option>
                        <option value="price">Price</option>
                      </select>
                      <button onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')} className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 text-gray-500">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                          {sortOrder === 'desc' ? <path strokeLinecap="round" strokeLinejoin="round" d="M3 4.5h14.25M3 9h9.75M3 13.5h5.25m5.25-.75L17.25 9m0 0L21 12.75M17.25 9v12" /> : <path strokeLinecap="round" strokeLinejoin="round" d="M3 4.5h14.25M3 9h9.75M3 13.5h9.75m4.5-4.5v12m0 0l-3.75-3.75M17.25 21L21 17.25" />}
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Table */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 text-gray-500 border-b border-gray-100">
                    <tr>
                      <th className="font-semibold py-3 px-6 w-16">#</th>
                      <th className="font-semibold py-3 px-6">Player</th>
                      <th className="font-semibold py-3 px-6">Position</th>
                      <th className="font-semibold py-3 px-6">Club</th>
                      <th className="font-semibold py-3 px-6">Total Points</th>
                      <th className="font-semibold py-3 px-6">Price</th>
                      <th className="font-semibold py-3 px-6 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {loading ? (
                       <tr><td colSpan={7} className="py-12 text-center text-gray-500"><div className="inline-block animate-spin rounded-full h-6 w-6 border-b-2 border-emerald-500"></div></td></tr>
                    ) : players.length === 0 ? (
                       <tr><td colSpan={7} className="py-12 text-center text-gray-500">No players found.</td></tr>
                    ) : (
                      players.map((p, idx) => (
                        <tr key={p.id} className="hover:bg-gray-50/50 transition-colors">
                          <td className="py-4 px-6 text-gray-500 font-medium">{idx + 1}</td>
                          <td className="py-4 px-6">
                            <div className="flex items-center gap-3">
                              <img src={getDummyAvatar(p.id)} alt={p.name} className="w-8 h-8 rounded-full shadow-sm" />
                              <span className="font-bold text-gray-900">{p.name}</span>
                            </div>
                          </td>
                          <td className="py-4 px-6">
                            <span className={`px-2.5 py-1 font-bold text-xs rounded-md ${getBadgeClass(p.position)}`}>
                              {p.position}
                            </span>
                          </td>
                          <td className="py-4 px-6">
                            <div className="flex items-center gap-3">
                              <img src={getDummyClubLogo(p.club)} alt={p.club} className="w-6 h-6 rounded-md shadow-sm" />
                              <span className="text-gray-600 font-medium">{p.club}</span>
                            </div>
                          </td>
                          <td className="py-4 px-6 font-bold text-gray-900">{p.total_points}</td>
                          <td className="py-4 px-6 font-medium text-gray-700">£{p.price.toFixed(1)}m</td>
                          <td className="py-4 px-6 text-right">
                            <button className="bg-emerald-50 text-emerald-600 hover:bg-emerald-100 font-semibold px-3 py-1.5 rounded-lg text-xs transition-colors flex items-center gap-1 ml-auto">
                              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4"><path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z" /></svg> Add
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'clubs' && (
            <div className="max-w-6xl mx-auto">
              <h1 className="text-3xl font-bold text-gray-900 mb-8">Clubs</h1>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {clubs.map((c, idx) => (
                  <div key={c.id || idx} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 flex flex-col items-center justify-center gap-4 hover:shadow-md hover:border-blue-200 transition-all cursor-pointer">
                    <img src={getDummyClubLogo(c.name)} alt={c.name} className="w-20 h-20 rounded-2xl shadow-sm" />
                    <div className="text-center">
                      <h3 className="text-lg font-bold text-gray-900">{c.name}</h3>
                      <span className="px-2.5 py-1 bg-gray-50 text-gray-600 font-bold text-xs rounded-md border border-gray-200 mt-2 inline-block">{c.short_name}</span>
                    </div>
                  </div>
                ))}
                {clubs.length === 0 && !loading && (
                  <div className="col-span-full py-12 text-center text-gray-500">No clubs found.</div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<div className="flex justify-center items-center h-screen bg-gray-50"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div></div>}>
      <HomeContent />
    </Suspense>
  );
}
