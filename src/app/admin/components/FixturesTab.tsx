"use client";

import { useState, useEffect, useCallback } from 'react';


export default function FixturesTab({ gameweeks, clubs, handleSubmit, loading, setLoading, setActiveTab, setGlobalMessage, setGlobalError, setTabInterceptor }: any) {
  const [fixtures, setFixtures] = useState<any[]>([]);
  const [adminGameweekFilter, setAdminGameweekFilter] = useState<number>(0);
  const [fixtureData, setFixtureData] = useState({ gameweek_id: 1, home_team_id: 1, away_team_id: 2, kickoff_time: '' as any, home_score: 0, away_score: 0, is_finished: false });

  const [selectedFixtureForStats, setSelectedFixtureForStats] = useState<any>(null);
  const [statsTeamFilter, setStatsTeamFilter] = useState<'home' | 'away'>('home');
  const [fixtureStats, setFixtureStats] = useState<any[]>([]);
  const [originalStats, setOriginalStats] = useState<any[]>([]);
  const [statsPlayers, setStatsPlayers] = useState<any[]>([]);

  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null);
  const [showUnsavedModal, setShowUnsavedModal] = useState(false);

  // Score edit state
  const [editingScoreFixture, setEditingScoreFixture] = useState<any>(null);
  const [scoreForm, setScoreForm] = useState<{ home_score: number | string; away_score: number | string; is_finished: boolean }>({ home_score: 0, away_score: 0, is_finished: false });
  const [scoreSaving, setScoreSaving] = useState(false);

  useEffect(() => {
    if (gameweeks.length > 0 && adminGameweekFilter === 0) {
      const now = new Date();
      const currentOrUpcoming = gameweeks.find((gw: any) => new Date(gw.end_time) > now);
      setAdminGameweekFilter(currentOrUpcoming ? currentOrUpcoming.id : gameweeks[gameweeks.length - 1].id);
    }
  }, [gameweeks, adminGameweekFilter]);

  const fetchFixtures = useCallback(async () => {
    if (adminGameweekFilter === 0) return;
    try {
      const res = await fetch(`/api/game/fixtures?gameweek_id=${adminGameweekFilter}`);
      if (res.ok) {
        const data = await res.json();
        setFixtures(data.fixtures || []);
      }
    } catch (err) {
      console.error(err);
    }
  }, [adminGameweekFilter]);

  useEffect(() => {
    fetchFixtures();
  }, [fetchFixtures]);

  const handleOpenScoreModal = (fixture: any) => {
    setEditingScoreFixture(fixture);
    setScoreForm({
      home_score: fixture.home_score ?? 0,
      away_score: fixture.away_score ?? 0,
      is_finished: !!fixture.is_finished,
    });
  };

  const handleCloseScoreModal = () => {
    setEditingScoreFixture(null);
  };

  const handleScoreChange = (field: 'home_score' | 'away_score', delta: number) => {
    setScoreForm(prev => {
      const current = Number(prev[field]) || 0;
      const updated = Math.max(0, current + delta);
      return { ...prev, [field]: updated };
    });
  };

  const handleScoreInput = (field: 'home_score' | 'away_score', val: string) => {
    if (val === '') {
      setScoreForm(prev => ({ ...prev, [field]: '' }));
      return;
    }
    // Remove leading zeroes if user types after 0 (e.g. "03" -> 3)
    const cleaned = val.replace(/^0+(?=\d)/, '');
    const num = parseInt(cleaned, 10);
    setScoreForm(prev => ({ ...prev, [field]: isNaN(num) ? '' : Math.max(0, num) }));
  };

  const handleSaveScore = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!editingScoreFixture) return;
    setScoreSaving(true);
    try {
      const homeScore = scoreForm.home_score === '' ? 0 : Number(scoreForm.home_score);
      const awayScore = scoreForm.away_score === '' ? 0 : Number(scoreForm.away_score);
      const payload = {
        fixture: {
          gameweek_id: Number(editingScoreFixture.gameweek_id),
          home_team_id: Number(editingScoreFixture.home_team_id || editingScoreFixture.home_team?.id),
          away_team_id: Number(editingScoreFixture.away_team_id || editingScoreFixture.away_team?.id),
          kickoff_time: editingScoreFixture.kickoff_time,
          home_score: homeScore,
          away_score: awayScore,
          is_finished: scoreForm.is_finished,
        }
      };
      const success = await handleSubmit(`fixtures/${editingScoreFixture.id}`, payload, 'PUT');
      if (success) {
        setFixtures(prev => prev.map(f => f.id === editingScoreFixture.id ? {
          ...f,
          home_score: homeScore,
          away_score: awayScore,
          is_finished: scoreForm.is_finished,
        } : f));
        setEditingScoreFixture(null);
        fetchFixtures();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setScoreSaving(false);
    }
  };

  const checkUnsavedChanges = (action: () => void) => {
    if (selectedFixtureForStats && JSON.stringify(fixtureStats) !== JSON.stringify(originalStats)) {
      setPendingAction(() => action);
      setShowUnsavedModal(true);
    } else {
      action();
    }
  };

  useEffect(() => {
    if (setTabInterceptor) {
      setTabInterceptor(() => checkUnsavedChanges);
    }
    // Cleanup is optional but good practice
    return () => {
      if (setTabInterceptor) setTabInterceptor(null);
    }
  }, [selectedFixtureForStats, fixtureStats, originalStats, showUnsavedModal]);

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
          saves: 0,
          yellow_cards: 0,
          red_cards: 0,
        };
      });
      
      setFixtureStats(mergedStats);
      setOriginalStats(JSON.parse(JSON.stringify(mergedStats)));
    } catch (e) {
      console.error(e);
      setGlobalError('Failed to load stats');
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
    checkUnsavedChanges(() => {
      setStatsTeamFilter(newTeam);
      fetchStatsAndPlayers(selectedFixtureForStats, newTeam);
    });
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
      saves: s.saves === '' ? 0 : s.saves,
      yellow_cards: s.yellow_cards === '' ? 0 : s.yellow_cards,
      red_cards: s.red_cards === '' ? 0 : s.red_cards,
    }));
    const success = await handleSubmit(`fixtures/${selectedFixtureForStats.id}/stats`, { stats: sanitizedStats }, 'POST');
    if (success) {
      setOriginalStats(JSON.parse(JSON.stringify(sanitizedStats)));
    }
  };

  const handleStatChange = (playerId: number, field: string, value: string | boolean) => {
    let finalValue: any = value;
    if (typeof value === 'string') {
      finalValue = value === '' ? '' : parseInt(value, 10);
    }
    setFixtureStats(prev => prev.map(s => s.player_id === playerId ? { ...s, [field]: finalValue } : s));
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

  return (
    <>
      <div className="flex gap-8 items-start">
        {selectedFixtureForStats ? (
          <div className="flex-1 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <button onClick={() => checkUnsavedChanges(() => setSelectedFixtureForStats(null))} className="text-emerald-500 text-sm font-semibold hover:underline flex items-center gap-1 mb-2">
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
                    <th className="font-semibold py-3 px-4">Saves</th>
                    <th className="font-semibold py-3 px-4">Yellow</th>
                    <th className="font-semibold py-3 px-4">Red</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {statsPlayers.length === 0 && <tr><td colSpan={10} className="py-8 text-center text-gray-500">No players found for this team.</td></tr>}
                  {statsPlayers.map(p => {
                    const stat = fixtureStats.find(s => s.player_id === p.id) || {};
                    return (
                      <tr key={p.id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="py-3 px-4 font-bold text-gray-900">{p.name} <span className="text-xs text-gray-400 font-normal ml-1">({p.position})</span></td>
                        <td className="py-3 px-4"><input type="number" min="0" max="120" className="w-16 p-1 border rounded disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed" value={stat.minutes_played ?? ''} onChange={e => handleStatChange(p.id, 'minutes_played', e.target.value)} /></td>
                        <td className="py-3 px-4"><input type="number" min="0" className="w-12 p-1 border rounded disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed" value={stat.goals ?? ''} onChange={e => handleStatChange(p.id, 'goals', e.target.value)} /></td>
                        <td className="py-3 px-4"><input type="number" min="0" className="w-12 p-1 border rounded disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed" value={stat.assists ?? ''} onChange={e => handleStatChange(p.id, 'assists', e.target.value)} /></td>
                        <td className="py-3 px-4"><input type="number" min="0" className="w-12 p-1 border rounded disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed" value={stat.key_passes ?? ''} onChange={e => handleStatChange(p.id, 'key_passes', e.target.value)} /></td>
                        <td className="py-3 px-4"><input type="number" min="0" className="w-12 p-1 border rounded disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed" value={stat.tackles ?? ''} onChange={e => handleStatChange(p.id, 'tackles', e.target.value)} /></td>
                        <td className="py-3 px-4 text-center">
                          <input type="checkbox" className="w-4 h-4 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed" 
                            checked={!!stat.clean_sheet} 
                            onChange={e => handleStatChange(p.id, 'clean_sheet', e.target.checked)} 
                            disabled={p.position !== 'DEF' && p.position !== 'GK'} 
                            title={p.position !== 'DEF' && p.position !== 'GK' ? 'Only defenders and goalkeepers can get a clean sheet' : ''}
                          />
                        </td>
                        <td className="py-3 px-4"><input type="number" min="0" className="w-12 p-1 border rounded disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed" value={stat.saves ?? ''} onChange={e => handleStatChange(p.id, 'saves', e.target.value)} disabled={p.position !== 'GK'} title={p.position !== 'GK' ? 'Only goalkeepers can make saves' : ''} /></td>
                        <td className="py-3 px-4"><input type="number" min="0" className="w-12 p-1 border rounded disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed" value={stat.yellow_cards ?? ''} onChange={e => handleStatChange(p.id, 'yellow_cards', e.target.value)} /></td>
                        <td className="py-3 px-4"><input type="number" min="0" className="w-12 p-1 border rounded disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed" value={stat.red_cards ?? ''} onChange={e => handleStatChange(p.id, 'red_cards', e.target.value)} /></td>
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
              <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                <select className="bg-white border border-gray-200 text-gray-700 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none shadow-sm font-medium" value={adminGameweekFilter} onChange={(e) => setAdminGameweekFilter(Number(e.target.value))}>
                  <option value={0}>Select Gameweek</option>
                  {gameweeks.map((gw: any) => <option key={gw.id} value={gw.id}>{gw.name}</option>)}
                </select>
              </div>
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-gray-500 border-b border-gray-100">
                  <tr>
                    <th className="font-semibold py-3 px-6 w-16">#</th>
                    <th className="font-semibold py-3 px-6">Match</th>
                    <th className="font-semibold py-3 px-6">Score</th>
                    <th className="font-semibold py-3 px-6">Kickoff</th>
                    <th className="font-semibold py-3 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {fixtures.length === 0 && <tr><td colSpan={5} className="py-8 text-center text-gray-500">No fixtures found.</td></tr>}
                  {fixtures.map((f: any, idx: number) => (
                    <tr key={f.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="py-4 px-6 text-gray-500 font-medium">{idx + 1}</td>
                      <td className="py-4 px-6 font-bold text-gray-900">
                        <div className="flex items-center gap-1.5">
                          <span>{f.home_team?.name}</span>
                          <span className="text-xs font-normal text-gray-400">vs</span>
                          <span>{f.away_team?.name}</span>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <button
                          type="button"
                          onClick={() => handleOpenScoreModal(f)}
                          className="group inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gray-50 hover:bg-emerald-50 border border-gray-200 hover:border-emerald-300 transition-all cursor-pointer shadow-2xs"
                          title="Click to edit score"
                        >
                          <span className="font-extrabold text-gray-800 group-hover:text-emerald-700 tracking-wider">
                            {f.home_score} - {f.away_score}
                          </span>
                          {f.is_finished ? (
                            <span className="text-[10px] font-bold bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded uppercase tracking-wide">
                              FT
                            </span>
                          ) : (
                            <span className="text-[10px] font-medium bg-gray-200 text-gray-600 px-1.5 py-0.5 rounded uppercase tracking-wide">
                              Upcoming
                            </span>
                          )}
                          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5 text-gray-400 group-hover:text-emerald-500 transition-colors">
                            <path d="m5.433 13.917 1.262-3.155A4 4 0 0 1 7.58 9.42l6.92-6.918a2.121 2.121 0 0 1 3 3l-6.92 6.918c-.383.383-.84.685-1.343.886l-3.154 1.262a.5.5 0 0 1-.65-.65Z" />
                            <path d="M3.5 5.75c0-.69.56-1.25 1.25-1.25H10A.75.75 0 0 0 10 3H4.75A2.75 2.75 0 0 0 2 5.75v9.5A2.75 2.75 0 0 0 4.75 18h9.5A2.75 2.75 0 0 0 17 15.25V10a.75.75 0 0 0-1.5 0v5.25c0 .69-.56 1.25-1.25 1.25h-9.5c-.69 0-1.25-.56-1.25-1.25v-9.5Z" />
                          </svg>
                        </button>
                      </td>
                      <td className="py-4 px-6 text-gray-600">{new Date(f.kickoff_time).toLocaleString()}</td>
                      <td className="py-4 px-6 text-right flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleOpenScoreModal(f)}
                          className="text-gray-700 hover:text-emerald-600 font-semibold text-xs border border-gray-200 bg-white hover:bg-emerald-50 hover:border-emerald-300 px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 shadow-2xs"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5 text-gray-500">
                            <path d="m5.433 13.917 1.262-3.155A4 4 0 0 1 7.58 9.42l6.92-6.918a2.121 2.121 0 0 1 3 3l-6.92 6.918c-.383.383-.84.685-1.343.886l-3.154 1.262a.5.5 0 0 1-.65-.65Z" />
                            <path d="M3.5 5.75c0-.69.56-1.25 1.25-1.25H10A.75.75 0 0 0 10 3H4.75A2.75 2.75 0 0 0 2 5.75v9.5A2.75 2.75 0 0 0 4.75 18h9.5A2.75 2.75 0 0 0 17 15.25V10a.75.75 0 0 0-1.5 0v5.25c0 .69-.56 1.25-1.25 1.25h-9.5c-.69 0-1.25-.56-1.25-1.25v-9.5Z" />
                          </svg>
                          Edit Score
                        </button>
                        <button onClick={() => handleManageStatsClick(f)} className="text-emerald-500 hover:text-emerald-600 font-semibold text-xs border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1">
                          Manage Stats
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="w-[380px] shrink-0 bg-white rounded-2xl shadow-sm border border-gray-100 p-6 self-start sticky top-6">
              <form onSubmit={handleFixtureSubmit}>
                <h2 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-emerald-500"><path fillRule="evenodd" d="M12.516 2.17a.75.75 0 00-1.032 0 11.209 11.209 0 01-7.877 3.08.75.75 0 00-.722.515A12.74 12.74 0 002.25 9.75c0 5.942 4.064 10.933 9.563 12.348a.749.749 0 00.374 0c5.499-1.415 9.563-6.406 9.563-12.348 0-1.39-.223-2.73-.635-3.985a.75.75 0 00-.722-.516l-.143.001c-2.996 0-5.717-1.17-7.734-3.08z" clipRule="evenodd" /></svg>
                  Create Fixture
                </h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Gameweek</label>
                    <select className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all appearance-none" required
                      value={fixtureData.gameweek_id} onChange={e => setFixtureData({...fixtureData, gameweek_id: parseInt(e.target.value)})}>
                      {gameweeks.map((gw: any) => (
                        <option key={gw.id} value={gw.id}>{gw.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Home Team</label>
                    <select className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all appearance-none" required
                      value={fixtureData.home_team_id} onChange={e => setFixtureData({...fixtureData, home_team_id: parseInt(e.target.value)})}>
                      <option value={0}>Select Home Team</option>
                      {clubs.map((c: any) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Away Team</label>
                    <select className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all appearance-none" required
                      value={fixtureData.away_team_id} onChange={e => setFixtureData({...fixtureData, away_team_id: parseInt(e.target.value)})}>
                      <option value={0}>Select Away Team</option>
                      {clubs.map((c: any) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Kickoff Time</label>
                    <input type="datetime-local" className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all" required 
                      value={fixtureData.kickoff_time} onChange={e => setFixtureData({...fixtureData, kickoff_time: e.target.value})} />
                  </div>
                </div>
                <button type="submit" className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-3 px-4 rounded-xl mt-8 shadow-sm transition-colors" disabled={loading}>
                  {loading ? 'Creating...' : 'Create Fixture'}
                </button>
              </form>
            </div>
          </>
        )}
      </div>

      {showUnsavedModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-2">Unsaved Changes</h3>
            <p className="text-gray-600 mb-6">You have unsaved changes in the stats editor. Would you like to save them before leaving?</p>
            <div className="flex justify-end gap-3">
              <button 
                onClick={() => { setShowUnsavedModal(false); setPendingAction(null); }} 
                className="px-4 py-2 text-sm font-bold text-gray-500 hover:text-gray-700 transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={() => { 
                  setShowUnsavedModal(false); 
                  if (pendingAction) pendingAction(); 
                  setPendingAction(null); 
                }} 
                className="px-4 py-2 text-sm font-bold bg-red-50 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
              >
                Don't Save
              </button>
              <button 
                onClick={async () => { 
                  await handleSaveStats(); 
                  setShowUnsavedModal(false); 
                  if (pendingAction) pendingAction(); 
                  setPendingAction(null); 
                }} 
                className="px-4 py-2 text-sm font-bold bg-emerald-500 text-white hover:bg-emerald-600 rounded-lg transition-colors flex items-center gap-2"
                disabled={loading}
              >
                {loading && <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>}
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {editingScoreFixture && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-gray-100 animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-gray-50/70">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold text-lg shadow-2xs">
                  ⚽
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900 leading-snug">Edit Match Score</h3>
                  <p className="text-xs text-gray-500">
                    {gameweeks.find((g: any) => g.id === editingScoreFixture.gameweek_id)?.name || `Gameweek ${editingScoreFixture.gameweek_id}`} • {new Date(editingScoreFixture.kickoff_time).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
              <button 
                type="button"
                onClick={handleCloseScoreModal}
                className="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
                  <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
                </svg>
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSaveScore} className="p-6">
              {/* Score Card Banner */}
              <div className="bg-gradient-to-br from-gray-50 via-slate-50 to-emerald-50/40 rounded-2xl p-6 border border-gray-200/80 mb-6 shadow-inner">
                <div className="grid grid-cols-5 items-center gap-3">
                  {/* Home Team */}
                  <div className="col-span-2 flex flex-col items-center text-center">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md mb-2">
                      Home
                    </span>
                    <span className="font-extrabold text-gray-900 text-base line-clamp-1 mb-3">
                      {editingScoreFixture.home_team?.name}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleScoreChange('home_score', -1)}
                        className="w-8 h-8 rounded-lg bg-white border border-gray-200 text-gray-600 hover:bg-gray-100 hover:text-gray-900 font-bold flex items-center justify-center transition-colors shadow-2xs active:scale-95 cursor-pointer"
                      >
                        -
                      </button>
                      <input
                        type="number"
                        min="0"
                        value={scoreForm.home_score}
                        onFocus={(e) => e.target.select()}
                        onBlur={() => setScoreForm(prev => ({ ...prev, home_score: prev.home_score === '' ? 0 : Number(prev.home_score) }))}
                        onChange={(e) => handleScoreInput('home_score', e.target.value)}
                        className="w-14 h-12 text-center text-2xl font-black text-gray-900 bg-white border-2 border-emerald-500/30 rounded-xl focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none shadow-sm"
                      />
                      <button
                        type="button"
                        onClick={() => handleScoreChange('home_score', 1)}
                        className="w-8 h-8 rounded-lg bg-white border border-gray-200 text-gray-600 hover:bg-gray-100 hover:text-gray-900 font-bold flex items-center justify-center transition-colors shadow-2xs active:scale-95 cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* VS Divider */}
                  <div className="col-span-1 flex flex-col items-center justify-center">
                    <span className="text-xs font-black text-gray-400 bg-white border border-gray-200 px-2.5 py-1 rounded-full shadow-2xs">
                      VS
                    </span>
                  </div>

                  {/* Away Team */}
                  <div className="col-span-2 flex flex-col items-center text-center">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-blue-700 bg-blue-100 px-2 py-0.5 rounded-md mb-2">
                      Away
                    </span>
                    <span className="font-extrabold text-gray-900 text-base line-clamp-1 mb-3">
                      {editingScoreFixture.away_team?.name}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleScoreChange('away_score', -1)}
                        className="w-8 h-8 rounded-lg bg-white border border-gray-200 text-gray-600 hover:bg-gray-100 hover:text-gray-900 font-bold flex items-center justify-center transition-colors shadow-2xs active:scale-95 cursor-pointer"
                      >
                        -
                      </button>
                      <input
                        type="number"
                        min="0"
                        value={scoreForm.away_score}
                        onFocus={(e) => e.target.select()}
                        onBlur={() => setScoreForm(prev => ({ ...prev, away_score: prev.away_score === '' ? 0 : Number(prev.away_score) }))}
                        onChange={(e) => handleScoreInput('away_score', e.target.value)}
                        className="w-14 h-12 text-center text-2xl font-black text-gray-900 bg-white border-2 border-emerald-500/30 rounded-xl focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none shadow-sm"
                      />
                      <button
                        type="button"
                        onClick={() => handleScoreChange('away_score', 1)}
                        className="w-8 h-8 rounded-lg bg-white border border-gray-200 text-gray-600 hover:bg-gray-100 hover:text-gray-900 font-bold flex items-center justify-center transition-colors shadow-2xs active:scale-95 cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Match Status Option */}
              <div className="bg-gray-50/80 rounded-xl p-4 border border-gray-200/70 mb-6">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={scoreForm.is_finished}
                    onChange={(e) => setScoreForm(prev => ({ ...prev, is_finished: e.target.checked }))}
                    className="w-5 h-5 mt-0.5 rounded text-emerald-500 focus:ring-emerald-400 border-gray-300 cursor-pointer"
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-gray-900">Mark as Full Time (Finished)</span>
                      {scoreForm.is_finished ? (
                        <span className="text-[10px] font-extrabold bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full uppercase tracking-wide">
                          Finished
                        </span>
                      ) : (
                        <span className="text-[10px] font-semibold bg-gray-200 text-gray-600 px-2 py-0.5 rounded-full uppercase tracking-wide">
                          Upcoming / Live
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Completed matches display their official final score across public fixture views and team stats.
                    </p>
                  </div>
                </label>
              </div>

              {/* Modal Actions */}
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleCloseScoreModal}
                  className="px-4 py-2.5 text-sm font-semibold text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-xl transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={scoreSaving}
                  className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-2.5 px-6 rounded-xl shadow-sm transition-colors flex items-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  {scoreSaving ? (
                    <>
                      <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Saving...
                    </>
                  ) : (
                    'Save Score'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
