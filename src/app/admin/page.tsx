"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import styles from './page.module.css';
import DateTimePicker from './DateTimePicker';

export default function AdminDashboard() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'player' | 'gameweek' | 'fixture' | 'club'>('player');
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
    fetchClubs();
    fetchGameweeks();
  }, []);
  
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
    name: 'Gameweek 1', deadline_time: '',
  });

  // Fixture State
  const [fixtureData, setFixtureData] = useState({
    gameweek_id: 1, home_team_id: 1, away_team_id: 2, kickoff_time: '', home_score: 0, away_score: 0, is_finished: false
  });

  const handleSubmit = async (endpoint: string, payload: any) => {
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
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePlayerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const selectedClub = clubs.find(c => c.name === playerData.club);
    const realTeamId = selectedClub ? selectedClub.id : 0;
    handleSubmit('players', { player: { ...playerData, price: Number(playerData.price), real_team_id: realTeamId } });
  };

  const handleClubSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSubmit('clubs', { real_team: clubData });
  };

  const handleGwSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const formattedData = {
      ...gwData,
      deadline_time: new Date(gwData.deadline_time).toISOString()
    };
    handleSubmit('gameweeks', { gameweek: formattedData });
  };

  const handleFixtureSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const formattedData = {
      ...fixtureData,
      gameweek_id: Number(fixtureData.gameweek_id),
      kickoff_time: new Date(fixtureData.kickoff_time).toISOString(),
      home_team: { id: Number(fixtureData.home_team_id) }, // This depends on your DB model relations, simplified for now
      away_team: { id: Number(fixtureData.away_team_id) },
    };
    handleSubmit('fixtures', { fixture: formattedData });
  };

  if (isCheckingAuth) {
    return <div className={styles.container} style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}><h2>Loading...</h2></div>;
  }

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1>Admin Dashboard</h1>
      </header>

      <div className={styles.nav}>
        <button 
          className={`${styles.navBtn} ${activeTab === 'player' ? styles.activeNavBtn : ''}`}
          onClick={() => { setActiveTab('player'); setMessage(''); setError(''); }}
        >
          Add Player
        </button>
        <button 
          className={`${styles.navBtn} ${activeTab === 'gameweek' ? styles.activeNavBtn : ''}`}
          onClick={() => { setActiveTab('gameweek'); setMessage(''); setError(''); }}
        >
          Add Gameweek
        </button>
        <button 
          className={`${styles.navBtn} ${activeTab === 'fixture' ? styles.activeNavBtn : ''}`}
          onClick={() => { setActiveTab('fixture'); setMessage(''); setError(''); }}
        >
          Add Fixture
        </button>
        <button 
          className={`${styles.navBtn} ${activeTab === 'club' ? styles.activeNavBtn : ''}`}
          onClick={() => { setActiveTab('club'); setMessage(''); setError(''); }}
        >
          Add Club
        </button>
      </div>

      {message && <div className={styles.message}>{message}</div>}
      {error && <div className={styles.error}>{error}</div>}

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
  );
}
