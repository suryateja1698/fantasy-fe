"use client";

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import Link from 'next/link';
import DateTimePicker from './DateTimePicker';

const Sidebar = () => (
  <aside className="w-64 bg-white border-r border-gray-100 flex flex-col h-screen fixed left-0 top-0">
    <div className="p-6 flex items-center gap-3">
      <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-500 flex items-center justify-center font-bold">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 01-1.043 3.296 3.745 3.745 0 01-3.296 1.043A3.745 3.745 0 0112 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 01-3.296-1.043 3.745 3.745 0 01-1.043-3.296A3.745 3.745 0 013 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 011.043-3.296 3.746 3.746 0 013.296-1.043A3.746 3.746 0 0112 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 013.296 1.043 3.746 3.746 0 011.043 3.296A3.745 3.745 0 0121 12z" />
        </svg>
      </div>
      <span className="font-bold text-gray-900 text-lg">Fantasy FC</span>
    </div>
    <nav className="flex-1 px-4 flex flex-col gap-1.5 mt-2">
      <Link href="/" className="px-4 py-2.5 text-gray-500 hover:bg-gray-50 hover:text-gray-900 rounded-lg flex items-center gap-3 text-sm font-medium transition-colors">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" /></svg>
        <span>Home</span>
      </Link>
      <Link href="/?tab=fixtures" className="px-4 py-2.5 text-gray-500 hover:bg-gray-50 hover:text-gray-900 rounded-lg flex items-center gap-3 text-sm font-medium transition-colors">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" /></svg>
        <span>Fixtures</span>
      </Link>
      <Link href="/?tab=players" className="px-4 py-2.5 text-gray-500 hover:bg-gray-50 hover:text-gray-900 rounded-lg flex items-center gap-3 text-sm font-medium transition-colors">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" /></svg>
        <span>Players</span>
      </Link>
      <Link href="/?tab=clubs" className="px-4 py-2.5 text-gray-500 hover:bg-gray-50 hover:text-gray-900 rounded-lg flex items-center gap-3 text-sm font-medium transition-colors">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
        <span>Clubs</span>
      </Link>
      <Link href="/?tab=leaderboard" className="px-4 py-2.5 text-gray-500 hover:bg-gray-50 hover:text-gray-900 rounded-lg flex items-center gap-3 text-sm font-medium transition-colors">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M16.5 18.75h-9m9 0a3 3 0 013 3h-15a3 3 0 013-3m9 0v-3.375c0-.621-.503-1.125-1.125-1.125h-.871M7.5 18.75v-3.375c0-.621.504-1.125 1.125-1.125h.872m5.007 0H9.497m5.007 0a7.454 7.454 0 01-.982-3.172M9.497 14.25a7.454 7.454 0 00.981-3.172M5.25 4.236c-.982.143-1.954.317-2.916.52A6.003 6.003 0 007.73 9.728M5.25 4.236V4.5c0 2.108.966 3.99 2.48 5.228M5.25 4.236V2.721C7.456 2.41 9.71 2.25 12 2.25c2.291 0 4.545.16 6.75.47v1.516M7.73 9.728a6.726 6.726 0 002.748 1.35m8.272-6.842V4.5c0 2.108-.966 3.99-2.48 5.228m2.48-5.492a46.32 46.32 0 012.916.52 6.003 6.003 0 01-5.395 4.972m0 0a6.726 6.726 0 01-2.749 1.35m0 0a6.772 6.772 0 01-3.044 0" /></svg>
        <span>Leaderboard</span>
      </Link>
      
      <div className="mt-6 mb-2 px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">Management</div>
      <Link href="/admin" className="px-4 py-2.5 text-emerald-600 bg-emerald-50 rounded-lg flex items-center gap-3 text-sm font-bold transition-colors">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path fillRule="evenodd" d="M11.078 2.25c-.917 0-1.699.663-1.85 1.567L9.05 4.889c-.02.12-.115.26-.297.348a7.493 7.493 0 00-.986.57c-.166.115-.334.126-.45.083L6.3 5.508a1.875 1.875 0 00-2.282.819l-.922 1.597a1.875 1.875 0 00.432 2.385l.84.692c.097.078.16.208.151.314a7.47 7.47 0 000 1.368c.009.106-.054.236-.151.314l-.84.692a1.875 1.875 0 00-.432 2.385l.922 1.597a1.875 1.875 0 002.282.818l1.019-.382c.115-.043.283-.031.45.082.312.214.641.405.985.57.182.088.277.228.297.35l.178 1.071c.151.904.933 1.567 1.85 1.567h1.844c.916 0 1.699-.663 1.85-1.567l.178-1.072c.02-.12.114-.26.297-.349.344-.165.673-.356.985-.57.167-.114.335-.125.45-.082l1.02.382a1.875 1.875 0 002.28-.819l.923-1.597a1.875 1.875 0 00-.432-2.385l-.84-.692c-.098-.078-.16-.208-.151-.314a7.47 7.47 0 000-1.368c-.009-.106.054-.236.151-.314l.84-.692a1.875 1.875 0 00.432-2.385l-.923-1.597a1.875 1.875 0 00-2.28-.818l-1.02.382c-.114.043-.282.031-.449-.083a7.49 7.49 0 00-.986-.57c-.183-.087-.277-.227-.297-.348l-.179-1.072a1.875 1.875 0 00-1.85-1.567h-1.843zM12 15.75a3.75 3.75 0 110-7.5 3.75 3.75 0 010 7.5z" clipRule="evenodd" /></svg>
        <span>Admin</span>
      </Link>
    </nav>
  </aside>
);

const Topbar = ({ currentUser, onLogout }: { currentUser: any, onLogout: () => void }) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  return (
  <header className="h-16 bg-white border-b border-gray-100 flex items-center justify-between px-8 sticky top-0 z-10 w-full">
    <div className="flex-1 max-w-xl">
      <div className="relative">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
        </svg>
        <input type="text" placeholder="Search players, clubs, fixtures..." className="w-full bg-gray-50 border-none rounded-full py-2 pl-9 pr-4 text-sm focus:ring-2 focus:ring-emerald-500 outline-none text-gray-700" />
      </div>
    </div>
    <div className="flex items-center gap-6">
      <button className="text-gray-400 hover:text-gray-600 relative">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" /></svg>
        <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full border border-white"></span>
      </button>
      <div className="relative">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => setDropdownOpen(!dropdownOpen)}>
          <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-sm shadow-sm">{currentUser?.username.charAt(0).toUpperCase() || 'A'}</div>
          <span className="text-sm font-medium text-gray-700 flex items-center gap-1">{currentUser?.username || 'admin'} <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3 h-3 text-gray-400"><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" /></svg></span>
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

function AdminDashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  
  const tabQuery = searchParams.get('tab');
  const initialTab = (tabQuery === 'gameweek' || tabQuery === 'fixture' || tabQuery === 'club') ? tabQuery : 'player';
  
  const [activeTab, setActiveTab] = useState<'player' | 'gameweek' | 'fixture' | 'club'>(initialTab);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  const [currentUser, setCurrentUser] = useState<any>(null);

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

  const handleLogout = async () => {
    try {
      await fetch('/api/users/logout', { method: 'POST' });
      router.push('/login');
    } catch (err) {
      console.error('Logout error:', err);
      router.push('/login');
    }
  };
  
  const [clubs, setClubs] = useState<any[]>([]);
  const [gameweeks, setGameweeks] = useState<any[]>([]);
  const [players, setPlayers] = useState<any[]>([]);
  const [showClubDropdown, setShowClubDropdown] = useState(false);
  const [adminPositionFilter, setAdminPositionFilter] = useState('All');
  const [adminClubFilter, setAdminClubFilter] = useState('All');
  const [adminGameweekFilter, setAdminGameweekFilter] = useState<number>(0);
  const [fixtures, setFixtures] = useState<any[]>([]);

  useEffect(() => {
    const fetchPlayers = async () => {
      try {
        const res = await fetch(`/api/game/players?position=${encodeURIComponent(adminPositionFilter)}&club=${encodeURIComponent(adminClubFilter)}`);
        if (res.ok) {
          const data = await res.json();
          setPlayers(data.players || []);
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchPlayers();
  }, [adminPositionFilter, adminClubFilter]);

  useEffect(() => {
    const fetchFixtures = async () => {
      try {
        const res = await fetch(`/api/game/fixtures?gameweek_id=${adminGameweekFilter}`);
        if (res.ok) {
          const data = await res.json();
          setFixtures(data.fixtures || []);
        }
      } catch (err) {
        console.error(err);
      }
    };
    if (adminGameweekFilter !== 0) {
      fetchFixtures();
    }
  }, [adminGameweekFilter]);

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
          const fetchedGameweeks = data.gameweeks || [];
          setGameweeks(fetchedGameweeks);
          
          if (fetchedGameweeks.length > 0) {
            const now = new Date();
            const currentOrUpcoming = fetchedGameweeks.find((gw: any) => new Date(gw.end_time) > now);
            if (currentOrUpcoming) {
              setAdminGameweekFilter(currentOrUpcoming.id);
            } else {
              setAdminGameweekFilter(fetchedGameweeks[fetchedGameweeks.length - 1].id);
            }
          }
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchClubs();
    fetchGameweeks();
  }, []);
  
  const latestGameweek = gameweeks.length > 0 ? gameweeks.reduce((prev, current) => (new Date(prev.end_time) > new Date(current.end_time)) ? prev : current) : null;
  const minAllowedDate = latestGameweek ? latestGameweek.end_time : undefined;

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const [editingPlayerId, setEditingPlayerId] = useState<number | null>(null);
  const [playerData, setPlayerData] = useState({ name: '', club: '', position: 'FWD', price: 5.0 });
  const [clubData, setClubData] = useState({ name: '', short_name: '', logo_url: '' });
  const [gwData, setGwData] = useState({ name: 'Gameweek 1', deadline_time: '', start_time: '', end_time: '' });

  useEffect(() => {
    if (gameweeks.length > 0) {
      const highestNum = gameweeks.reduce((max, gw) => {
        const match = gw.name.match(/Gameweek (\d+)/);
        if (match) {
          return Math.max(max, parseInt(match[1], 10));
        }
        return max;
      }, 0);
      setGwData(prev => ({ ...prev, name: `Gameweek ${highestNum + 1}` }));
    }
  }, [gameweeks]);

  const [fixtureData, setFixtureData] = useState({ gameweek_id: 1, home_team_id: 1, away_team_id: 2, kickoff_time: '', home_score: 0, away_score: 0, is_finished: false });

  const [selectedFixtureForStats, setSelectedFixtureForStats] = useState<any>(null);
  const [statsTeamFilter, setStatsTeamFilter] = useState<'home' | 'away'>('home');
  const [fixtureStats, setFixtureStats] = useState<any[]>([]);
  const [originalStats, setOriginalStats] = useState<any[]>([]);
  const [statsPlayers, setStatsPlayers] = useState<any[]>([]);

  const fetchStatsAndPlayers = async (fixture: any, teamType: 'home' | 'away') => {
    setLoading(true);
    try {
      const statsRes = await fetch(`/api/admin/fixtures/${fixture.id}/stats`);
      const statsData = await statsRes.json();
      const allStats = statsData.stats || [];
      
      const teamName = teamType === 'home' ? fixture.home_team.name : fixture.away_team.name;
      const playersRes = await fetch(`/api/game/players?club=${encodeURIComponent(teamName)}&limit=1000`);
      const playersData = await playersRes.json();
      const teamPlayers = playersData.players || [];
      
      const positionOrder: Record<string, number> = { FWD: 1, MID: 2, DEF: 3, GK: 4 };
      teamPlayers.sort((a: any, b: any) => {
        const orderA = positionOrder[a.position] || 99;
        const orderB = positionOrder[b.position] || 99;
        if (orderA === orderB) {
            return a.name.localeCompare(b.name);
        }
        return orderA - orderB;
      });
      
      setStatsPlayers(teamPlayers);
      
      const mergedStats = teamPlayers.map((p: any) => {
        const existingStat = allStats.find((s: any) => s.player_id === p.id);
        if (existingStat) {
          return { ...existingStat };
        }
        return {
          player_id: p.id,
          fixture_id: fixture.id,
          gameweek_id: fixture.gameweek_id,
          minutes_played: 0,
          goals: 0,
          assists: 0,
          key_passes: 0,
          tackles: 0,
          clean_sheet: false,
          yellow_cards: 0,
          red_cards: 0,
        };
      });
      
      setFixtureStats(mergedStats);
      setOriginalStats(JSON.parse(JSON.stringify(mergedStats)));
    } catch (e) {
      console.error(e);
      setError('Failed to load stats');
    } finally {
      setLoading(false);
    }
  };

  const handleManageStatsClick = (fixture: any) => {
    setSelectedFixtureForStats(fixture);
    setStatsTeamFilter('home');
    fetchStatsAndPlayers(fixture, 'home');
  };

  const handleSwitchTeamStats = (newTeam: 'home' | 'away') => {
    if (JSON.stringify(fixtureStats) !== JSON.stringify(originalStats)) {
      if (!confirm("You have unsaved changes. Are you sure you want to switch without saving?")) {
        return;
      }
    }
    setStatsTeamFilter(newTeam);
    fetchStatsAndPlayers(selectedFixtureForStats, newTeam);
  };

  const handleSaveStats = async () => {
    const sanitizedStats = fixtureStats.map(s => ({
      ...s,
      minutes_played: s.minutes_played === '' ? 0 : s.minutes_played,
      goals: s.goals === '' ? 0 : s.goals,
      assists: s.assists === '' ? 0 : s.assists,
      key_passes: s.key_passes === '' ? 0 : s.key_passes,
      tackles: s.tackles === '' ? 0 : s.tackles,
      clean_sheet: !!s.clean_sheet,
      yellow_cards: s.yellow_cards === '' ? 0 : s.yellow_cards,
      red_cards: s.red_cards === '' ? 0 : s.red_cards,
    }));
    const success = await handleSubmit(`fixtures/${selectedFixtureForStats.id}/stats`, { stats: sanitizedStats }, 'POST');
    if (success) {
      setOriginalStats(JSON.parse(JSON.stringify(fixtureStats)));
    }
  };

  const handleStatChange = (playerId: number, field: string, value: string | boolean) => {
    let finalValue: any = value;
    if (typeof value === 'string') {
      finalValue = value === '' ? '' : parseInt(value, 10);
    }
    setFixtureStats(prev => prev.map(s => s.player_id === playerId ? { ...s, [field]: finalValue } : s));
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
      setTimeout(() => setMessage(''), 3000);
      return true;
    } catch (err: any) {
      setError(err.message);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const handlePlayerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const selectedClub = clubs.find(c => c.name === playerData.club);
    const realTeamId = selectedClub ? selectedClub.id : 0;
    
    let success = false;
    if (editingPlayerId) {
      success = await handleSubmit(`players/${editingPlayerId}`, { player: { ...playerData, price: Number(playerData.price), real_team_id: realTeamId } }, 'PUT');
    } else {
      success = await handleSubmit('players', { player: { ...playerData, price: Number(playerData.price), real_team_id: realTeamId } });
    }

    if (success) {
      setPlayerData({ name: '', club: '', position: 'FWD', price: 5.0 });
      setEditingPlayerId(null);
      fetch(`/api/game/players?position=${encodeURIComponent(adminPositionFilter)}&club=${encodeURIComponent(adminClubFilter)}`).then(res => res.json()).then(data => setPlayers(data.players || []));
    }
  };

  const handleEditPlayerClick = (player: any) => {
    setEditingPlayerId(player.id);
    setPlayerData({
      name: player.name,
      club: player.club,
      position: player.position,
      price: player.price
    });
    // Scroll to form (optional, could be handy)
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeletePlayerClick = async (playerId: number) => {
    if (confirm("Are you sure you want to delete this player?")) {
      const success = await handleSubmit(`players/${playerId}`, null, 'DELETE');
      if (success) {
        fetch(`/api/game/players?position=${encodeURIComponent(adminPositionFilter)}&club=${encodeURIComponent(adminClubFilter)}`).then(res => res.json()).then(data => setPlayers(data.players || []));
      }
    }
  };

  const handleClubSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await handleSubmit('clubs', { real_team: clubData });
    if (success) {
      setClubData({ name: '', short_name: '', logo_url: '' });
      fetch('/api/game/clubs').then(res => res.json()).then(data => setClubs(data.clubs || []));
    }
  };

  const handleGwSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const formattedData = {
      ...gwData,
      deadline_time: new Date(gwData.deadline_time).toISOString(),
      start_time: new Date(gwData.start_time).toISOString(),
      end_time: new Date(gwData.end_time).toISOString(),
    };
    const success = await handleSubmit('gameweeks', { gameweek: formattedData });
    if (success) {
      setGwData({ name: `Gameweek ${gameweeks.length + 2}`, deadline_time: '', start_time: '', end_time: '' });
      fetch('/api/game/gameweeks').then(res => res.json()).then(data => setGameweeks(data.gameweeks || []));
    }
  };

  const handleFixtureSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const formattedData = {
      ...fixtureData,
      gameweek_id: Number(fixtureData.gameweek_id),
      kickoff_time: new Date(fixtureData.kickoff_time).toISOString(),
      home_team: { id: Number(fixtureData.home_team_id) },
      away_team: { id: Number(fixtureData.away_team_id) },
    };
    const success = await handleSubmit('fixtures', { fixture: formattedData });
    if (success) {
      setFixtureData({ gameweek_id: 1, home_team_id: 1, away_team_id: 2, kickoff_time: '', home_score: 0, away_score: 0, is_finished: false });
      if (adminGameweekFilter !== 0) {
        fetch(`/api/game/fixtures?gameweek_id=${adminGameweekFilter}`).then(res => res.json()).then(data => setFixtures(data.fixtures || []));
      }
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
                onClick={() => { setActiveTab(tab as any); setMessage(''); setError(''); router.push(`${pathname}?tab=${tab}`); }}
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

          {activeTab === 'player' && (
            <div className="flex gap-4 mb-4">
              <select className="bg-white border border-gray-200 text-gray-700 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none shadow-sm" value={adminPositionFilter} onChange={(e) => setAdminPositionFilter(e.target.value)}>
                <option value="All">All Positions</option>
                <option value="FWD">Forward</option>
                <option value="MID">Midfielder</option>
                <option value="DEF">Defender</option>
                <option value="GK">Goalkeeper</option>
              </select>
              <select className="bg-white border border-gray-200 text-gray-700 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none shadow-sm" value={adminClubFilter} onChange={(e) => setAdminClubFilter(e.target.value)}>
                <option value="All">All Clubs</option>
                {clubs.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
              </select>
            </div>
          )}

          {activeTab === 'fixture' && (
            <div className="flex gap-4 mb-4">
              <select className="bg-white border border-gray-200 text-gray-700 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none shadow-sm" value={adminGameweekFilter} onChange={(e) => setAdminGameweekFilter(parseInt(e.target.value))}>
                {gameweeks.map(gw => <option key={gw.id} value={gw.id}>{gw.name}</option>)}
              </select>
            </div>
          )}

          <div className="flex gap-8 items-start">
            {selectedFixtureForStats ? (
              <div className="flex-1 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden p-6">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <button onClick={() => setSelectedFixtureForStats(null)} className="text-emerald-500 text-sm font-semibold hover:underline flex items-center gap-1 mb-2">
                      &larr; Back to Fixtures
                    </button>
                    <h2 className="text-xl font-bold text-gray-900">
                      Manage Stats: {selectedFixtureForStats.home_team?.name} vs {selectedFixtureForStats.away_team?.name}
                    </h2>
                  </div>
                  <button onClick={handleSaveStats} disabled={loading} className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-2 px-6 rounded-xl shadow-sm transition-colors">
                    {loading ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
                
                <div className="flex bg-gray-50 p-1 rounded-lg w-max mb-6">
                  <button 
                    onClick={() => handleSwitchTeamStats('home')}
                    className={`px-4 py-2 rounded-md text-sm font-bold transition-colors ${statsTeamFilter === 'home' ? 'bg-white text-emerald-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                  >
                    Home ({selectedFixtureForStats.home_team?.name})
                  </button>
                  <button 
                    onClick={() => handleSwitchTeamStats('away')}
                    className={`px-4 py-2 rounded-md text-sm font-bold transition-colors ${statsTeamFilter === 'away' ? 'bg-white text-emerald-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                  >
                    Away ({selectedFixtureForStats.away_team?.name})
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm border-collapse">
                    <thead className="bg-gray-50 text-gray-500 border-b border-gray-100">
                      <tr>
                        <th className="font-semibold py-3 px-4">Name</th>
                        <th className="font-semibold py-3 px-4">Mins Played</th>
                        <th className="font-semibold py-3 px-4">Goals</th>
                        <th className="font-semibold py-3 px-4">Assists</th>
                        <th className="font-semibold py-3 px-4">Key Passes</th>
                        <th className="font-semibold py-3 px-4">Tackles</th>
                        <th className="font-semibold py-3 px-4 text-center">Clean Sheet</th>
                        <th className="font-semibold py-3 px-4">Yellow</th>
                        <th className="font-semibold py-3 px-4">Red</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {statsPlayers.length === 0 && <tr><td colSpan={8} className="py-8 text-center text-gray-500">No players found for this team.</td></tr>}
                      {statsPlayers.map(p => {
                        const stat = fixtureStats.find(s => s.player_id === p.id) || {};
                        return (
                          <tr key={p.id} className="hover:bg-gray-50/50 transition-colors">
                            <td className="py-3 px-4 font-bold text-gray-900">{p.name} <span className="text-xs text-gray-400 font-normal ml-1">({p.position})</span></td>
                            <td className="py-3 px-4"><input type="number" min="0" max="120" className="w-16 p-1 border rounded" value={stat.minutes_played ?? ''} onChange={e => handleStatChange(p.id, 'minutes_played', e.target.value)} /></td>
                            <td className="py-3 px-4"><input type="number" min="0" className="w-12 p-1 border rounded" value={stat.goals ?? ''} onChange={e => handleStatChange(p.id, 'goals', e.target.value)} /></td>
                            <td className="py-3 px-4"><input type="number" min="0" className="w-12 p-1 border rounded" value={stat.assists ?? ''} onChange={e => handleStatChange(p.id, 'assists', e.target.value)} /></td>
                            <td className="py-3 px-4"><input type="number" min="0" className="w-12 p-1 border rounded" value={stat.key_passes ?? ''} onChange={e => handleStatChange(p.id, 'key_passes', e.target.value)} /></td>
                            <td className="py-3 px-4"><input type="number" min="0" className="w-12 p-1 border rounded" value={stat.tackles ?? ''} onChange={e => handleStatChange(p.id, 'tackles', e.target.value)} /></td>
                            <td className="py-3 px-4 text-center">
                              <input type="checkbox" className="w-4 h-4 cursor-pointer" 
                                checked={!!stat.clean_sheet} 
                                onChange={e => handleStatChange(p.id, 'clean_sheet', e.target.checked)} 
                                disabled={p.position !== 'DEF' && p.position !== 'GK'} 
                                title={p.position !== 'DEF' && p.position !== 'GK' ? 'Only defenders and goalkeepers can get a clean sheet' : ''}
                              />
                            </td>
                            <td className="py-3 px-4"><input type="number" min="0" className="w-12 p-1 border rounded" value={stat.yellow_cards ?? ''} onChange={e => handleStatChange(p.id, 'yellow_cards', e.target.value)} /></td>
                            <td className="py-3 px-4"><input type="number" min="0" className="w-12 p-1 border rounded" value={stat.red_cards ?? ''} onChange={e => handleStatChange(p.id, 'red_cards', e.target.value)} /></td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <>
                <div className="flex-1 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                  <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-gray-500 border-b border-gray-100">
                  <tr>
                    <th className="font-semibold py-3 px-6 w-16">#</th>
                    
                    {activeTab === 'player' && (
                      <>
                        <th className="font-semibold py-3 px-6">Player</th>
                        <th className="font-semibold py-3 px-6">Club</th>
                        <th className="font-semibold py-3 px-6">Position</th>
                        <th className="font-semibold py-3 px-6">Price (£m)</th>
                      </>
                    )}
                    {activeTab === 'gameweek' && (
                      <>
                        <th className="font-semibold py-3 px-6">Name</th>
                        <th className="font-semibold py-3 px-6">Start Time</th>
                        <th className="font-semibold py-3 px-6">End Time</th>
                      </>
                    )}
                    {activeTab === 'fixture' && (
                      <>
                        <th className="font-semibold py-3 px-6">Match</th>
                        <th className="font-semibold py-3 px-6">Kickoff Time</th>
                        <th className="font-semibold py-3 px-6">Score</th>
                      </>
                    )}
                    {activeTab === 'club' && (
                      <>
                        <th className="font-semibold py-3 px-6">Name</th>
                        <th className="font-semibold py-3 px-6">Short Name</th>
                      </>
                    )}
                    
                    <th className="font-semibold py-3 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {activeTab === 'player' && players.length === 0 && <tr><td colSpan={6} className="py-8 text-center text-gray-500">No players found.</td></tr>}
                  {activeTab === 'player' && players.map((p, idx) => (
                    <tr key={p.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="py-4 px-6 text-gray-500 font-medium">{idx + 1}</td>
                      <td className="py-4 px-6 font-bold text-gray-900">{p.name}</td>
                      <td className="py-4 px-6 text-gray-600">{p.club}</td>
                      <td className="py-4 px-6"><span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 font-bold text-xs rounded-md">{p.position}</span></td>
                      <td className="py-4 px-6 font-medium text-gray-700">{p.price.toFixed(1)}</td>
                      <td className="py-4 px-6 text-right">
                        <button onClick={() => handleEditPlayerClick(p)} className="text-gray-400 hover:text-emerald-500 transition-colors mx-1"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4"><path d="M2.695 14.763l-1.262 3.154a.5.5 0 00.65.65l3.155-1.262a4 4 0 001.343-.885L17.5 5.5a2.121 2.121 0 00-3-3L3.58 13.42a4 4 0 00-.885 1.343z" /></svg></button>
                        <button onClick={() => handleDeletePlayerClick(p.id)} className="text-gray-400 hover:text-red-500 transition-colors mx-1"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4"><path fillRule="evenodd" d="M8.75 1A2.75 2.75 0 006 3.75v.443c-.795.077-1.584.176-2.365.298a.75.75 0 10.23 1.482l.149-.022.841 10.518A2.75 2.75 0 007.596 19h4.807a2.75 2.75 0 002.742-2.53l.841-10.52.149.023a.75.75 0 00.23-1.482A41.03 41.03 0 0014 4.193V3.75A2.75 2.75 0 0011.25 1h-2.5zM10 4c.84 0 1.673.025 2.5.075V3.75c0-.69-.56-1.25-1.25-1.25h-2.5c-.69 0-1.25.56-1.25 1.25v.325C8.327 4.025 9.16 4 10 4zM8.58 7.72a.75.75 0 00-1.5.06l.3 7.5a.75.75 0 101.5-.06l-.3-7.5zm4.34.06a.75.75 0 10-1.5-.06l-.3 7.5a.75.75 0 101.5.06l.3-7.5z" clipRule="evenodd" /></svg></button>
                      </td>
                    </tr>
                  ))}

                  {activeTab === 'gameweek' && gameweeks.length === 0 && <tr><td colSpan={4} className="py-8 text-center text-gray-500">No gameweeks found.</td></tr>}
                  {activeTab === 'gameweek' && gameweeks.map((gw, idx) => (
                    <tr key={gw.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="py-4 px-6 text-gray-500 font-medium">{idx + 1}</td>
                      <td className="py-4 px-6 font-bold text-gray-900">{gw.name}</td>
                      <td className="py-4 px-6 text-gray-600">{new Date(gw.start_time).toLocaleString()}</td>
                      <td className="py-4 px-6 text-gray-600">{new Date(gw.end_time).toLocaleString()}</td>
                      <td className="py-4 px-6 text-right">
                         <button className="text-gray-400 hover:text-emerald-500 transition-colors mx-1"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4"><path d="M2.695 14.763l-1.262 3.154a.5.5 0 00.65.65l3.155-1.262a4 4 0 001.343-.885L17.5 5.5a2.121 2.121 0 00-3-3L3.58 13.42a4 4 0 00-.885 1.343z" /></svg></button>
                      </td>
                    </tr>
                  ))}

                  {activeTab === 'fixture' && fixtures.length === 0 && <tr><td colSpan={4} className="py-8 text-center text-gray-500">No fixtures found.</td></tr>}
                  {activeTab === 'fixture' && fixtures.map((f, idx) => (
                    <tr key={f.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="py-4 px-6 text-gray-500 font-medium">{idx + 1}</td>
                      <td className="py-4 px-6 font-bold text-gray-900 flex items-center gap-2">
                        <span className="w-auto min-w-[3rem] text-right">{f.home_team?.name}</span> 
                        <span className="text-gray-400 text-xs px-2 border border-gray-200 rounded-full">VS</span> 
                        <span className="w-auto min-w-[3rem]">{f.away_team?.name}</span>
                      </td>
                      <td className="py-4 px-6 text-gray-600">{new Date(f.kickoff_time).toLocaleString()}</td>
                      <td className="py-4 px-6 font-medium text-gray-700">{f.is_finished ? `${f.home_score} - ${f.away_score}` : '-'}</td>
                      <td className="py-4 px-6 text-right">
                         <button onClick={() => handleManageStatsClick(f)} className="text-gray-400 hover:text-indigo-500 transition-colors mx-1" title="Manage Stats">
                           <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4"><path d="M15.5 2A1.5 1.5 0 0014 3.5v13a1.5 1.5 0 001.5 1.5h1a1.5 1.5 0 001.5-1.5v-13A1.5 1.5 0 0016.5 2h-1zM9.5 6A1.5 1.5 0 008 7.5v9A1.5 1.5 0 009.5 18h1a1.5 1.5 0 001.5-1.5v-9A1.5 1.5 0 0010.5 6h-1zM3.5 10A1.5 1.5 0 002 11.5v5A1.5 1.5 0 003.5 18h1A1.5 1.5 0 006 16.5v-5A1.5 1.5 0 004.5 10h-1z" /></svg>
                         </button>
                         <button className="text-gray-400 hover:text-emerald-500 transition-colors mx-1"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4"><path d="M2.695 14.763l-1.262 3.154a.5.5 0 00.65.65l3.155-1.262a4 4 0 001.343-.885L17.5 5.5a2.121 2.121 0 00-3-3L3.58 13.42a4 4 0 00-.885 1.343z" /></svg></button>
                      </td>
                    </tr>
                  ))}

                  {activeTab === 'club' && clubs.length === 0 && <tr><td colSpan={4} className="py-8 text-center text-gray-500">No clubs found.</td></tr>}
                  {activeTab === 'club' && clubs.map((c, idx) => (
                    <tr key={c.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="py-4 px-6 text-gray-500 font-medium">{idx + 1}</td>
                      <td className="py-4 px-6 font-bold text-gray-900">{c.name}</td>
                      <td className="py-4 px-6"><span className="px-2.5 py-1 bg-gray-100 text-gray-700 font-bold text-xs rounded-md border border-gray-200">{c.short_name}</span></td>
                      <td className="py-4 px-6 text-right">
                         <button className="text-gray-400 hover:text-emerald-500 transition-colors mx-1"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4"><path d="M2.695 14.763l-1.262 3.154a.5.5 0 00.65.65l3.155-1.262a4 4 0 001.343-.885L17.5 5.5a2.121 2.121 0 00-3-3L3.58 13.42a4 4 0 00-.885 1.343z" /></svg></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="w-[380px] shrink-0 bg-white rounded-2xl shadow-sm border border-gray-100 p-6 self-start sticky top-6">
              {activeTab === 'player' && (
                <form onSubmit={handlePlayerSubmit}>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-emerald-500"><path fillRule="evenodd" d="M7.5 6a4.5 4.5 0 119 0 4.5 4.5 0 01-9 0zM3.751 20.105a8.25 8.25 0 0116.498 0 .75.75 0 01-.437.695A18.683 18.683 0 0112 22.5c-2.786 0-5.433-.608-7.812-1.7a.75.75 0 01-.437-.695z" clipRule="evenodd" /></svg>
                      {editingPlayerId ? 'Edit Player' : 'Create New Player'}
                    </h2>
                    {editingPlayerId && (
                      <button type="button" onClick={() => { setEditingPlayerId(null); setPlayerData({ name: '', club: '', position: 'FWD', price: 5.0 }); }} className="text-xs text-gray-500 hover:text-gray-700">Cancel</button>
                    )}
                  </div>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Name</label>
                      <input type="text" className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all" required 
                        value={playerData.name} onChange={e => setPlayerData({...playerData, name: e.target.value})} 
                        placeholder="e.g. Bukayo Saka" />
                    </div>
                    <div className="relative">
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Club</label>
                      <input type="text" className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all" required 
                        value={playerData.club} 
                        onChange={e => { setPlayerData({...playerData, club: e.target.value}); setShowClubDropdown(true); }}
                        onFocus={() => setShowClubDropdown(true)}
                        onBlur={() => setTimeout(() => setShowClubDropdown(false), 200)}
                        placeholder="Search and select a club" />
                      
                      {showClubDropdown && (
                        <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-100 rounded-lg shadow-lg z-20 max-h-48 overflow-y-auto">
                          {clubs.filter(c => c.name.toLowerCase().includes(playerData.club.toLowerCase())).map(c => (
                            <div key={c.id} className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 cursor-pointer"
                              onClick={() => { setPlayerData({...playerData, club: c.name}); setShowClubDropdown(false); }}>
                              {c.name}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Position</label>
                        <select className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all appearance-none" value={playerData.position} onChange={e => setPlayerData({...playerData, position: e.target.value})}>
                          <option value="FWD">Forward</option>
                          <option value="MID">Midfielder</option>
                          <option value="DEF">Defender</option>
                          <option value="GK">Goalkeeper</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Price (£m)</label>
                        <input type="number" step="0.1" className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all" required 
                          value={playerData.price} onChange={e => setPlayerData({...playerData, price: parseFloat(e.target.value)})} />
                      </div>
                    </div>
                  </div>
                  <button type="submit" className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-3 px-4 rounded-xl mt-8 shadow-sm transition-colors" disabled={loading}>
                    {loading ? (editingPlayerId ? 'Updating...' : 'Creating...') : (editingPlayerId ? 'Update Player' : 'Create Player')}
                  </button>
                </form>
              )}

              {activeTab === 'gameweek' && (
                <form onSubmit={handleGwSubmit}>
                  <h2 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-emerald-500"><path fillRule="evenodd" d="M6.75 2.25A.75.75 0 017.5 3v1.5h9V3A.75.75 0 0118 3v1.5h.75a3 3 0 013 3v11.25a3 3 0 01-3 3H5.25a3 3 0 01-3-3V7.5a3 3 0 013-3H6V3a.75.75 0 01.75-.75zm13.5 9a1.5 1.5 0 00-1.5-1.5H5.25a1.5 1.5 0 00-1.5 1.5v7.5a1.5 1.5 0 001.5 1.5h13.5a1.5 1.5 0 001.5-1.5v-7.5z" clipRule="evenodd" /></svg>
                    Create Gameweek
                  </h2>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Name</label>
                      <input type="text" className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all" required 
                        value={gwData.name} onChange={e => setGwData({...gwData, name: e.target.value})} />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Deadline Time</label>
                      <DateTimePicker value={gwData.deadline_time} onChange={(val) => setGwData({...gwData, deadline_time: val})} minDate={minAllowedDate} />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Start Time</label>
                      <DateTimePicker value={gwData.start_time} onChange={(val) => setGwData({...gwData, start_time: val})} minDate={minAllowedDate} />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">End Time</label>
                      <DateTimePicker value={gwData.end_time} onChange={(val) => setGwData({...gwData, end_time: val})} minDate={gwData.start_time || minAllowedDate} />
                    </div>
                  </div>
                  <button type="submit" className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-3 px-4 rounded-xl mt-8 shadow-sm transition-colors" disabled={loading}>
                    {loading ? 'Creating...' : 'Create Gameweek'}
                  </button>
                </form>
              )}

              {activeTab === 'fixture' && (
                <form onSubmit={handleFixtureSubmit}>
                  <h2 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-emerald-500"><path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zM12 4a8 8 0 100 16 8 8 0 000-16zM11 7a1 1 0 112 0v4h3a1 1 0 110 2h-4a1 1 0 01-1-1V7z" clipRule="evenodd" /></svg>
                    Create Fixture
                  </h2>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Gameweek</label>
                      <select className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all appearance-none" required
                        value={fixtureData.gameweek_id} onChange={e => setFixtureData({...fixtureData, gameweek_id: parseInt(e.target.value)})}>
                        <option value={0}>Select Gameweek</option>
                        {gameweeks.map(gw => (
                          <option key={gw.id} value={gw.id}>{gw.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Home Team</label>
                      <select className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all appearance-none" required
                        value={fixtureData.home_team_id} onChange={e => setFixtureData({...fixtureData, home_team_id: parseInt(e.target.value)})}>
                        <option value={0}>Select Home Team</option>
                        {clubs.map(c => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Away Team</label>
                      <select className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all appearance-none" required
                        value={fixtureData.away_team_id} onChange={e => setFixtureData({...fixtureData, away_team_id: parseInt(e.target.value)})}>
                        <option value={0}>Select Away Team</option>
                        {clubs.map(c => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Kickoff Time</label>
                      <DateTimePicker 
                        value={fixtureData.kickoff_time} 
                        onChange={(val) => setFixtureData({...fixtureData, kickoff_time: val})} 
                        minDate={gameweeks.find(gw => gw.id === fixtureData.gameweek_id)?.start_time}
                        maxDate={gameweeks.find(gw => gw.id === fixtureData.gameweek_id)?.end_time}
                      />
                    </div>
                  </div>
                  <button type="submit" className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-3 px-4 rounded-xl mt-8 shadow-sm transition-colors" disabled={loading}>
                    {loading ? 'Creating...' : 'Create Fixture'}
                  </button>
                </form>
              )}

              {activeTab === 'club' && (
                <form onSubmit={handleClubSubmit}>
                  <h2 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-emerald-500"><path fillRule="evenodd" d="M12.516 2.17a.75.75 0 00-1.032 0 11.209 11.209 0 01-7.877 3.08.75.75 0 00-.722.515A12.74 12.74 0 002.25 9.75c0 5.942 4.064 10.933 9.563 12.348a.749.749 0 00.374 0c5.499-1.415 9.563-6.406 9.563-12.348 0-1.39-.223-2.73-.635-3.985a.75.75 0 00-.722-.516l-.143.001c-2.996 0-5.717-1.17-7.734-3.08zm3.094 8.016a.75.75 0 10-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 00-1.06 1.06l2.25 2.25a.75.75 0 001.14-.094l3.75-5.25z" clipRule="evenodd" /></svg>
                    Create Club
                  </h2>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Name</label>
                      <input type="text" className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all" required 
                        value={clubData.name} onChange={e => setClubData({...clubData, name: e.target.value})} 
                        placeholder="e.g. Arsenal" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Short Name</label>
                      <input type="text" className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all" required 
                        value={clubData.short_name} onChange={e => setClubData({...clubData, short_name: e.target.value})} 
                        placeholder="e.g. ARS" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Logo URL</label>
                      <input type="text" className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all" required 
                        value={clubData.logo_url} onChange={e => setClubData({...clubData, logo_url: e.target.value})} 
                        placeholder="https://example.com/logo.png" />
                    </div>
                  </div>
                  <button type="submit" className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-3 px-4 rounded-xl mt-8 shadow-sm transition-colors" disabled={loading}>
                    {loading ? 'Creating...' : 'Create Club'}
                  </button>
                </form>
              )}
            </div>
              </>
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
