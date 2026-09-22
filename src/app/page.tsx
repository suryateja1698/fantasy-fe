"use client";
import React, { useState, useEffect } from 'react';
import styles from './page.module.css';
import { useRouter } from 'next/navigation';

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

export default function Home() {
  const router = useRouter();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'fixtures' | 'players'>('fixtures');
  
  const [gameweeks, setGameweeks] = useState<Gameweek[]>([]);
  const [players, setPlayers] = useState<Player[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const [gwRes, plRes] = await Promise.all([
        fetch('/api/game/gameweeks'),
        fetch('/api/game/players')
      ]);

      if (!gwRes.ok || !plRes.ok) {
        throw new Error('Failed to fetch data');
      }

      const gwData = await gwRes.json();
      const plData = await plRes.json();

      setGameweeks(gwData.gameweeks || []);
      setPlayers(plData.players || []);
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

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.logo}>Fantasy</div>
        <div className={styles.profileContainer}>
          <button 
            className={styles.profileBtn} 
            onClick={() => setDropdownOpen(!dropdownOpen)}
            aria-label="Profile menu"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
              <circle cx="12" cy="7" r="4"></circle>
            </svg>
          </button>
          
          {dropdownOpen && (
            <div className={styles.dropdown}>
              <button className={styles.dropdownItem} onClick={handleLogout}>
                Logout
              </button>
            </div>
          )}
        </div>
      </header>

      <main className={styles.main}>
        <div className={styles.contentCard}>
          <div className={styles.tabs}>
            <button 
              className={`${styles.tabBtn} ${activeTab === 'fixtures' ? styles.activeTab : ''}`}
              onClick={() => setActiveTab('fixtures')}
            >
              Fixtures
            </button>
            <button 
              className={`${styles.tabBtn} ${activeTab === 'players' ? styles.activeTab : ''}`}
              onClick={() => setActiveTab('players')}
            >
              Players
            </button>
          </div>

          {error && <div className={styles.error}>{error}</div>}

          {loading ? (
            <div className={styles.loading}>Loading data...</div>
          ) : (
            <>
              {activeTab === 'fixtures' && (
                <div>
                  {gameweeks.map((gw) => (
                    <div key={gw.id} className={styles.gameweekSection}>
                      <h3 className={styles.gameweekTitle}>{gw.name}</h3>
                      {gw.fixtures.length === 0 ? (
                        <p style={{ color: '#8b949e' }}>No fixtures scheduled.</p>
                      ) : (
                        gw.fixtures.map((f) => (
                          <div key={f.id} className={styles.fixtureItem}>
                            <div className={styles.fixtureTeams}>
                              {f.home_team.name} vs {f.away_team.name}
                            </div>
                            <div className={styles.fixtureTime}>
                              {formatDate(f.kickoff_time)}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'players' && (
                <div className={styles.tableWrapper}>
                  <table className={styles.playersTable}>
                    <thead>
                      <tr>
                        <th>Player Name</th>
                        <th>Position</th>
                        <th>Club</th>
                        <th>Total Points</th>
                        <th>Avg Points/Match</th>
                        <th>Price</th>
                      </tr>
                    </thead>
                    <tbody>
                      {players.map((p) => (
                        <tr key={p.id}>
                          <td>{p.name}</td>
                          <td>{p.position}</td>
                          <td>{p.club}</td>
                          <td>{p.total_points}</td>
                          <td>{p.average_points.toFixed(1)}</td>
                          <td>£{p.price.toFixed(1)}m</td>
                        </tr>
                      ))}
                      {players.length === 0 && (
                        <tr>
                          <td colSpan={6} style={{ textAlign: 'center', color: '#8b949e' }}>
                            No players found.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}
