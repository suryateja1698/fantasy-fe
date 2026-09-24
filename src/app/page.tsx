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
  const [activeTab, setActiveTab] = useState<'home' | 'fixtures' | 'players'>('home');
  const [sortBy, setSortBy] = useState('total_points');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');
  const [positionFilter, setPositionFilter] = useState('All Positions');
  const [clubFilter, setClubFilter] = useState('All Clubs');
  const [uniqueClubs, setUniqueClubs] = useState<string[]>([]);
  
  const [gameweeks, setGameweeks] = useState<Gameweek[]>([]);
  const [players, setPlayers] = useState<Player[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [activeGameweek, setActiveGameweek] = useState<Gameweek | null>(null);
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    if (gameweeks.length > 0) {
      const nextGw = gameweeks.find(gw => !gw.is_finished) || gameweeks[gameweeks.length - 1];
      setActiveGameweek(nextGw);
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

    calculateTimeLeft(); // Initial call
    const timer = setInterval(calculateTimeLeft, 1000);

    return () => clearInterval(timer);
  }, [activeGameweek]);

  useEffect(() => {
    fetchData(sortBy, sortOrder, positionFilter, clubFilter);
  }, [sortBy, sortOrder, positionFilter, clubFilter]);

  const fetchData = async (currentSortBy: string, currentSortOrder: string, currentPosition: string, currentClub: string) => {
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

      let gwRes = await fetch('/api/game/gameweeks');
      let plRes = await fetch(`/api/game/players${query}`);
      let userRes = await fetch('/api/users/me');

      if (gwRes.status === 401 || plRes.status === 401 || userRes.status === 401) {
        // Try to refresh token
        const refreshRes = await fetch('/api/users/refresh', { method: 'POST' });
        if (refreshRes.ok) {
          // Retry fetches
          gwRes = await fetch('/api/game/gameweeks');
          plRes = await fetch(`/api/game/players${query}`);
          userRes = await fetch('/api/users/me');
        } else {
          router.push('/login');
          return;
        }
      }

      if (!gwRes.ok || !plRes.ok) {
        if (gwRes.status === 401 || plRes.status === 401) {
          router.push('/login');
          return;
        }
        throw new Error('Failed to fetch data');
      }

      const gwData = await gwRes.json();
      const plData = await plRes.json();
      if (userRes.ok) {
        const userData = await userRes.json();
        setCurrentUser(userData.user);
      }

      const gws = gwData.gameweeks || [];
      setGameweeks(gws);
      setPlayers(plData.players || []);

      // Extract unique clubs from fixtures if not already done
      if (uniqueClubs.length === 0 && gws.length > 0) {
        const clubsSet = new Set<string>();
        gws.forEach((gw: Gameweek) => {
          gw.fixtures.forEach(f => {
            clubsSet.add(f.home_team.name);
            clubsSet.add(f.away_team.name);
          });
        });
        setUniqueClubs(Array.from(clubsSet).sort());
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

  // Helper for dummy images
  const getDummyAvatar = (id: number) => `https://i.pravatar.cc/150?u=${id}`;
  const getDummyClubLogo = (clubName: string) => `https://ui-avatars.com/api/?name=${clubName.replace(' ', '+')}&background=random&color=fff&size=64&bold=true`;

  const getBadgeClass = (pos: string) => {
    switch(pos.toUpperCase()) {
      case 'FWD': return styles.badgeFWD;
      case 'MID': return styles.badgeMID;
      case 'DEF': return styles.badgeDEF;
      case 'GK': return styles.badgeGK;
      default: return '';
    }
  };

  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSortBy(e.target.value);
  };

  const toggleSortOrder = () => {
    setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc');
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.logoArea}>
          <svg className={styles.logoIcon} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
          </svg>
          Fantasy FC
        </div>
        
        <nav className={styles.navLinks}>
          <a href="#" className={`${styles.navLink} ${activeTab === 'home' ? styles.navLinkActive : ''}`} onClick={(e) => { e.preventDefault(); setActiveTab('home'); }}>Home</a>
          <a href="#" className={`${styles.navLink} ${activeTab === 'fixtures' ? styles.navLinkActive : ''}`} onClick={(e) => { e.preventDefault(); setActiveTab('fixtures'); }}>Fixtures</a>
          <a href="#" className={`${styles.navLink} ${activeTab === 'players' ? styles.navLinkActive : ''}`} onClick={(e) => { e.preventDefault(); setActiveTab('players'); }}>Players</a>
          <a href="#" className={styles.navLink}>Leagues</a>
          <a href="#" className={styles.navLink}>My Team</a>
          <a href="#" className={styles.navLink}>Stats</a>
          {currentUser?.is_admin && (
            <a href="/admin" className={styles.navLink} style={{ color: '#10b981' }}>Admin</a>
          )}
        </nav>

        <div className={styles.navActions}>
          <div className={styles.searchBar}>
            <svg className={styles.searchIcon} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <input type="text" className={styles.searchInputHeader} placeholder="Search players, teams..." />
          </div>
          
          <div className={styles.notificationIcon}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
              <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
            </svg>
          </div>

          <div className={styles.profileContainer} onClick={() => setDropdownOpen(!dropdownOpen)}>
            <div className={styles.profileAvatar}>{currentUser ? currentUser.username.charAt(0).toUpperCase() : 'S'}</div>
            <span className={styles.profileName}>{currentUser ? currentUser.username : 'Surya'}</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{color: '#8b949e'}}>
              <polyline points="6 9 12 15 18 9"></polyline>
            </svg>
            {dropdownOpen && (
              <div className={styles.dropdown} style={{ position: 'absolute', top: '100%', right: '0', marginTop: '0.5rem', zIndex: 10 }}>
                <button className={styles.dropdownItem} onClick={handleLogout} style={{ padding: '0.5rem 1rem', background: '#161b22', border: '1px solid #30363d', color: '#fff', cursor: 'pointer', width: '100%' }}>
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className={styles.main}>
        
        <div className={styles.hero}>
          <div className={styles.heroContent}>
            <h1>{activeTab === 'home' ? 'Welcome to Fantasy FC' : activeTab === 'players' ? 'Players' : 'Fixtures'}</h1>
            <p>{activeTab === 'home' ? 'Build your ultimate squad, compete with friends, and dominate the league.' : activeTab === 'players' ? 'Find the best players, analyze stats and make smarter decisions for your team.' : 'View upcoming fixtures and results for your fantasy team.'}</p>
          </div>
          
          <div className={styles.gameweekWidget}>
            <div className={styles.gameweekTitle}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                <line x1="16" y1="2" x2="16" y2="6"></line>
                <line x1="8" y1="2" x2="8" y2="6"></line>
                <line x1="3" y1="10" x2="21" y2="10"></line>
              </svg>
              {activeGameweek ? activeGameweek.name : 'Gameweek'}
            </div>
            <div className={styles.countdown}>
              <div className={styles.countdownItem}>
                <span className={styles.countdownValue}>{timeLeft.days}</span>
                <span className={styles.countdownLabel}>Days</span>
              </div>
              <div className={styles.countdownItem}>
                <span className={styles.countdownValue}>{timeLeft.hours.toString().padStart(2, '0')}</span>
                <span className={styles.countdownLabel}>Hrs</span>
              </div>
              <div className={styles.countdownItem}>
                <span className={styles.countdownValue}>{timeLeft.minutes.toString().padStart(2, '0')}</span>
                <span className={styles.countdownLabel}>Mins</span>
              </div>
              <div className={styles.countdownItem}>
                <span className={styles.countdownValue}>{timeLeft.seconds.toString().padStart(2, '0')}</span>
                <span className={styles.countdownLabel}>Secs</span>
              </div>
            </div>
          </div>
        </div>

        <div className={styles.contentCard}>
          {/* Sub-tabs removed as requested by user */}

          {error && <div className={styles.error}>{error}</div>}

          {loading ? (
            <div className={styles.loading}>Loading data...</div>
          ) : (
            <>
              {activeTab === 'home' && (
                <div className={styles.homeCardsContainer}>
                  <div className={styles.homeCard} onClick={() => setActiveTab('fixtures')}>
                    <div className={styles.homeCardIcon}>
                      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                        <line x1="16" y1="2" x2="16" y2="6"></line>
                        <line x1="8" y1="2" x2="8" y2="6"></line>
                        <line x1="3" y1="10" x2="21" y2="10"></line>
                      </svg>
                    </div>
                    <h3>View Fixtures</h3>
                    <p>Check upcoming match schedules and plan your team accordingly.</p>
                  </div>
                  <div className={styles.homeCard} onClick={() => setActiveTab('players')}>
                    <div className={styles.homeCardIcon}>
                      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="8" r="5"></circle>
                        <path d="M20 21a8 8 0 0 0-16 0"></path>
                      </svg>
                    </div>
                    <h3>Player Points</h3>
                    <p>Analyze player statistics, points, and performances to make the best transfers.</p>
                  </div>
                </div>
              )}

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
                <>
                  <div className={styles.toolbar}>
                    <div className={styles.filters}>
                      <div className={styles.searchBox}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <circle cx="11" cy="11" r="8"></circle>
                          <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                        </svg>
                        <input type="text" placeholder="Search players (e.g. Saka, Haaland, Salah...)" />
                      </div>
                      
                      <div className={styles.filterGroup}>
                        <span className={styles.filterLabel}>Position</span>
                        <select className={styles.filterSelect} value={positionFilter} onChange={(e) => setPositionFilter(e.target.value)}>
                          <option>All Positions</option>
                          <option>Forward (FWD)</option>
                          <option>Midfielder (MID)</option>
                          <option>Defender (DEF)</option>
                          <option>Goalkeeper (GK)</option>
                        </select>
                      </div>

                      <div className={styles.filterGroup}>
                        <span className={styles.filterLabel}>Club</span>
                        <select className={styles.filterSelect} value={clubFilter} onChange={(e) => setClubFilter(e.target.value)}>
                          <option>All Clubs</option>
                          {uniqueClubs.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                      </div>

                      <div className={styles.filterGroup}>
                        <span className={styles.filterLabel}>Price</span>
                        <select className={styles.filterSelect}>
                          <option>All Prices</option>
                        </select>
                      </div>
                    </div>

                    <div className={styles.toolbarActions}>
                      <div className={styles.sortGroup}>
                        <span className={styles.filterLabel}>Sort by</span>
                        <div className={styles.sortControls}>
                          <select className={styles.filterSelect} value={sortBy} onChange={handleSortChange}>
                            <option value="name">Name</option>
                            <option value="club">Club</option>
                            <option value="total_points">Total Points</option>
                            <option value="avg_points">Avg Points</option>
                            <option value="price">Price</option>
                          </select>
                          <button 
                            className={`${styles.iconBtn} ${sortOrder === 'desc' ? styles.iconBtnActive : ''}`} 
                            onClick={toggleSortOrder} 
                            title="Toggle order"
                          >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              {sortOrder === 'desc' ? (
                                <path d="M12 5v14M19 12l-7 7-7-7" />
                              ) : (
                                <path d="M12 19V5M5 12l7-7 7 7" />
                              )}
                            </svg>
                          </button>
                        </div>
                      </div>

                      <button className={styles.btnSecondary}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                          <line x1="9" y1="3" x2="9" y2="21"></line>
                        </svg>
                        Compare Players
                      </button>
                      <button className={styles.btnPrimary}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <line x1="12" y1="5" x2="12" y2="19"></line>
                          <line x1="5" y1="12" x2="19" y2="12"></line>
                        </svg>
                        Add to Watchlist
                      </button>
                    </div>
                  </div>

                  <div className={styles.tableWrapper}>
                    <table className={styles.playersTable}>
                      <thead>
                        <tr>
                          <th style={{ width: '40px' }}><input type="checkbox" className={styles.checkbox} /></th>
                          <th style={{ width: '40px' }}>#</th>
                          <th>Player</th>
                          <th>Position</th>
                          <th>Club</th>
                          <th>Total Points</th>
                          <th>Avg Points</th>
                          <th>Price</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {players.map((p, idx) => (
                          <tr key={p.id}>
                            <td><input type="checkbox" className={styles.checkbox} /></td>
                            <td style={{ color: '#8b949e' }}>{idx + 1}</td>
                            <td>
                              <div className={styles.playerCell}>
                                <img src={getDummyAvatar(p.id)} alt={p.name} className={styles.avatar} />
                                <span className={styles.playerName}>{p.name}</span>
                              </div>
                            </td>
                            <td>
                              <span className={`${styles.badge} ${getBadgeClass(p.position)}`}>
                                {p.position}
                              </span>
                            </td>
                            <td>
                              <div className={styles.clubCell}>
                                <img src={getDummyClubLogo(p.club)} alt={p.club} className={styles.clubLogo} />
                                {p.club}
                              </div>
                            </td>
                            <td style={{ fontWeight: 600 }}>{p.total_points}</td>
                            <td>{p.average_points.toFixed(1)}</td>
                            <td>£{p.price.toFixed(1)}m</td>
                            <td>
                              <div className={styles.actionCell}>
                                <button className={styles.statsBtn} title="View Stats">
                                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <line x1="18" y1="20" x2="18" y2="10"></line>
                                    <line x1="12" y1="20" x2="12" y2="4"></line>
                                    <line x1="6" y1="20" x2="6" y2="14"></line>
                                  </svg>
                                </button>
                                <button className={styles.addBtn} title="Add to Team">
                                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <line x1="12" y1="5" x2="12" y2="19"></line>
                                    <line x1="5" y1="12" x2="19" y2="12"></line>
                                  </svg>
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                        {players.length === 0 && (
                          <tr>
                            <td colSpan={9} style={{ textAlign: 'center', color: '#8b949e', padding: '2rem' }}>
                              No players found.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}
