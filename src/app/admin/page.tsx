"use client";

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import Link from 'next/link';
import styles from './page.module.css';
import DateTimePicker from './DateTimePicker';

function AdminDashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  
  const tabQuery = searchParams.get('tab');
  const initialTab = (tabQuery === 'gameweek' || tabQuery === 'fixture' || tabQuery === 'club') ? tabQuery : 'player';
  
  const [activeTab, setActiveTab] = useState<'player' | 'gameweek' | 'fixture' | 'club'>(initialTab);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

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
          setIsCheckingAuth(false);
        }
      } catch (err) {
        router.push('/');
      }
    };
    checkAdminStatus();
  }, [router]);
  
  const [clubs, setClubs] = useState<any[]>([]);
  const [gameweeks, setGameweeks] = useState<any[]>([]);
  const [players, setPlayers] = useState<any[]>([]);
  const [showClubDropdown, setShowClubDropdown] = useState(false);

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
    const fetchPlayers = async () => {
      try {
        const res = await fetch('/api/game/players');
        if (res.ok) {
          const data = await res.json();
          setPlayers(data.players || []);
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchClubs();
    fetchGameweeks();
    fetchPlayers();
  }, []);
  
  const latestGameweek = gameweeks.length > 0 ? gameweeks.reduce((prev, current) => (new Date(prev.end_time) > new Date(current.end_time)) ? prev : current) : null;
  const minAllowedDate = latestGameweek ? latestGameweek.end_time : undefined;

  // Status message
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Player State
  const [playerData, setPlayerData] = useState({
    name: '', club: '', position: 'FWD', price: 5.0,
  });

  // Club State
  const [clubData, setClubData] = useState({
    name: '', short_name: '', logo_url: ''
  });

  // Gameweek State
  const [gwData, setGwData] = useState({
    name: 'Gameweek 1', deadline_time: '', start_time: '', end_time: ''
  });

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

  // Fixture State
  const [fixtureData, setFixtureData] = useState({
    gameweek_id: 1, home_team_id: 1, away_team_id: 2, kickoff_time: '', home_score: 0, away_score: 0, is_finished: false
  });

  const handleSubmit = async (endpoint: string, payload: any): Promise<boolean> => {
    setLoading(true);
    setMessage('');
    setError('');

    try {
      const response = await fetch(`/api/admin/${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `Failed to create ${endpoint}`);
      }

      setMessage(`Successfully created ${endpoint}`);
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
    const success = await handleSubmit('players', { player: { ...playerData, price: Number(playerData.price), real_team_id: realTeamId } });
    if (success) {
      setPlayerData({ name: '', club: '', position: 'FWD', price: 5.0 });
      fetch('/api/game/players').then(res => res.json()).then(data => setPlayers(data.players || []));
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
      fetch('/api/game/gameweeks').then(res => res.json()).then(data => setGameweeks(data.gameweeks || []));
    }
  };

  const allFixtures = gameweeks.flatMap(gw => gw.fixtures || []);

  if (isCheckingAuth) {
    return <div className={styles.container} style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}><h2>Loading...</h2></div>;
  }

  return (
    <div className={styles.container}>
      <header className={styles.header} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>Admin Dashboard</h1>
        <Link href="/" className={styles.homeLink} style={{ color: '#8b949e', textDecoration: 'none', fontWeight: 500, fontSize: '0.95rem' }}>
          &larr; Back to Home
        </Link>
      </header>

      <div className={styles.nav}>
        <button 
          className={`${styles.navBtn} ${activeTab === 'player' ? styles.activeNavBtn : ''}`}
          onClick={() => {
            setActiveTab('player');
            setMessage('');
            setError('');
            router.push(`${pathname}?tab=player`);
          }}
        >
          Players
        </button>
        <button 
          className={`${styles.navBtn} ${activeTab === 'gameweek' ? styles.activeNavBtn : ''}`}
          onClick={() => {
            setActiveTab('gameweek');
            setMessage('');
            setError('');
            router.push(`${pathname}?tab=gameweek`);
          }}
        >
          Gameweeks
        </button>
        <button 
          className={`${styles.navBtn} ${activeTab === 'fixture' ? styles.activeNavBtn : ''}`}
          onClick={() => {
            setActiveTab('fixture');
            setMessage('');
            setError('');
            router.push(`${pathname}?tab=fixture`);
          }}
        >
          Fixtures
        </button>
        <button 
          className={`${styles.navBtn} ${activeTab === 'club' ? styles.activeNavBtn : ''}`}
          onClick={() => {
            setActiveTab('club');
            setMessage('');
            setError('');
            router.push(`${pathname}?tab=club`);
          }}
        >
          Clubs
        </button>
      </div>

      {message && <div className={styles.message}>{message}</div>}
      {error && <div className={styles.error}>{error}</div>}

      <div className={styles.contentWrapper}>
        <div className={styles.listPanel}>
          {activeTab === 'player' && (
            <>
              <h2>Players</h2>
              {players.length === 0 ? <p>No players found.</p> : null}
              {players.map(p => (
                <div key={p.id} className={styles.listItem}>
                  {p.name} - {p.club} ({p.position})
                </div>
              ))}
            </>
          )}
          {activeTab === 'gameweek' && (
            <>
              <h2>Gameweeks</h2>
              {gameweeks.length === 0 ? <p>No gameweeks found.</p> : null}
              {gameweeks.map(gw => (
                <div key={gw.id} className={styles.listItem}>
                  {gw.name}
                </div>
              ))}
            </>
          )}
          {activeTab === 'fixture' && (
            <>
              <h2>Fixtures</h2>
              {allFixtures.length === 0 ? <p>No fixtures found.</p> : null}
              {allFixtures.map(f => (
                <div key={f.id} className={styles.listItem}>
                  {f.home_team?.short_name} vs {f.away_team?.short_name} 
                </div>
              ))}
            </>
          )}
          {activeTab === 'club' && (
            <>
              <h2>Clubs</h2>
              {clubs.length === 0 ? <p>No clubs found.</p> : null}
              {clubs.map(c => (
                <div key={c.id} className={styles.listItem}>
                  {c.name} ({c.short_name})
                </div>
              ))}
            </>
          )}
        </div>

        <div className={styles.formPanel}>
          <div className={styles.card}>
        {activeTab === 'player' && (
          <form onSubmit={handlePlayerSubmit}>
            <h2>Create Player</h2>
            <div className={styles.formGroup}>
              <label>Name</label>
              <input type="text" className={styles.input} required 
                value={playerData.name} onChange={e => setPlayerData({...playerData, name: e.target.value})} 
                placeholder="e.g. Bukayo Saka" />
            </div>
            <div className={styles.formGroup} style={{ position: 'relative' }}>
              <label>Club</label>
              <input type="text" className={styles.input} required 
                value={playerData.club} 
                onChange={e => {
                  setPlayerData({...playerData, club: e.target.value});
                  setShowClubDropdown(true);
                }}
                onFocus={() => setShowClubDropdown(true)}
                onBlur={() => setTimeout(() => setShowClubDropdown(false), 200)}
                placeholder="Search and select a club" />
              
              {showClubDropdown && (
                <div className={styles.dropdownMenu}>
                  {clubs.filter(c => c.name.toLowerCase().includes(playerData.club.toLowerCase())).map(c => (
                    <div 
                      key={c.id} 
                      className={styles.dropdownItem}
                      onClick={() => {
                        setPlayerData({...playerData, club: c.name});
                        setShowClubDropdown(false);
                      }}
                    >
                      {c.name}
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className={styles.formGroup}>
              <label>Position</label>
              <select className={styles.select} value={playerData.position} onChange={e => setPlayerData({...playerData, position: e.target.value})}>
                <option value="FWD">Forward</option>
                <option value="MID">Midfielder</option>
                <option value="DEF">Defender</option>
                <option value="GK">Goalkeeper</option>
              </select>
            </div>
            <div className={styles.formGroup}>
              <label>Price (£m)</label>
              <input type="number" step="0.1" className={styles.input} required 
                value={playerData.price} onChange={e => setPlayerData({...playerData, price: parseFloat(e.target.value)})} />
            </div>
            <button type="submit" className={styles.submitBtn} disabled={loading}>
              {loading ? 'Creating...' : 'Create Player'}
            </button>
          </form>
        )}

        {activeTab === 'gameweek' && (
          <form onSubmit={handleGwSubmit}>
            <h2>Create Gameweek</h2>
            <div className={styles.formGroup}>
              <label>Name</label>
              <input type="text" className={styles.input} required 
                value={gwData.name} onChange={e => setGwData({...gwData, name: e.target.value})} />
            </div>
            <div className={styles.formGroup}>
              <label>Deadline Time</label>
              <DateTimePicker 
                value={gwData.deadline_time} 
                onChange={(val) => setGwData({...gwData, deadline_time: val})} 
                minDate={minAllowedDate}
              />
            </div>
            <div className={styles.formGroup}>
              <label>Start Time</label>
              <DateTimePicker 
                value={gwData.start_time} 
                onChange={(val) => setGwData({...gwData, start_time: val})} 
                minDate={minAllowedDate}
              />
            </div>
            <div className={styles.formGroup}>
              <label>End Time</label>
              <DateTimePicker 
                value={gwData.end_time} 
                onChange={(val) => setGwData({...gwData, end_time: val})} 
                minDate={gwData.start_time || minAllowedDate}
              />
            </div>
            <button type="submit" className={styles.submitBtn} disabled={loading}>
              {loading ? 'Creating...' : 'Create Gameweek'}
            </button>
          </form>
        )}

        {activeTab === 'fixture' && (
          <form onSubmit={handleFixtureSubmit}>
            <h2>Create Fixture</h2>
            <div className={styles.formGroup}>
              <label>Gameweek ID</label>
              <select className={styles.select} required
                value={fixtureData.gameweek_id} onChange={e => setFixtureData({...fixtureData, gameweek_id: parseInt(e.target.value)})}>
                <option value={0}>Select Gameweek</option>
                {gameweeks.map(gw => (
                  <option key={gw.id} value={gw.id}>{gw.name}</option>
                ))}
              </select>
            </div>
            <div className={styles.formGroup}>
              <label>Home Team ID</label>
              <select className={styles.select} required
                value={fixtureData.home_team_id} onChange={e => setFixtureData({...fixtureData, home_team_id: parseInt(e.target.value)})}>
                <option value={0}>Select Home Team</option>
                {clubs.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className={styles.formGroup}>
              <label>Away Team ID</label>
              <select className={styles.select} required
                value={fixtureData.away_team_id} onChange={e => setFixtureData({...fixtureData, away_team_id: parseInt(e.target.value)})}>
                <option value={0}>Select Away Team</option>
                {clubs.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className={styles.formGroup}>
              <label>Kickoff Time</label>
              <DateTimePicker 
                value={fixtureData.kickoff_time} 
                onChange={(val) => setFixtureData({...fixtureData, kickoff_time: val})} 
                minDate={gameweeks.find(gw => gw.id === fixtureData.gameweek_id)?.start_time}
                maxDate={gameweeks.find(gw => gw.id === fixtureData.gameweek_id)?.end_time}
              />
            </div>
            <button type="submit" className={styles.submitBtn} disabled={loading}>
              {loading ? 'Creating...' : 'Create Fixture'}
            </button>
          </form>
        )}

        {activeTab === 'club' && (
          <form onSubmit={handleClubSubmit}>
            <h2>Create Club</h2>
            <div className={styles.formGroup}>
              <label>Name</label>
              <input type="text" className={styles.input} required 
                value={clubData.name} onChange={e => setClubData({...clubData, name: e.target.value})} 
                placeholder="e.g. Arsenal" />
            </div>
            <div className={styles.formGroup}>
              <label>Short Name</label>
              <input type="text" className={styles.input} required 
                value={clubData.short_name} onChange={e => setClubData({...clubData, short_name: e.target.value})} 
                placeholder="e.g. ARS" />
            </div>
            <div className={styles.formGroup}>
              <label>Logo URL</label>
              <input type="text" className={styles.input} required 
                value={clubData.logo_url} onChange={e => setClubData({...clubData, logo_url: e.target.value})} 
                placeholder="https://example.com/logo.png" />
            </div>
            <button type="submit" className={styles.submitBtn} disabled={loading}>
              {loading ? 'Creating...' : 'Create Club'}
            </button>
          </form>
        )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  return (
    <Suspense fallback={<div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}><h2>Loading...</h2></div>}>
      <AdminDashboardContent />
    </Suspense>
  );
}
