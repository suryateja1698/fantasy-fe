"use client";

import { useState, useEffect } from 'react';

export default function PlayersTab({ clubs, handleSubmit, loading, setLoading, setError, setMessage }: any) {
  const [players, setPlayers] = useState<any[]>([]);
  const [adminPositionFilter, setAdminPositionFilter] = useState('All');
  const [adminClubFilter, setAdminClubFilter] = useState('All');
  const [editingPlayerId, setEditingPlayerId] = useState<number | null>(null);
  const [playerData, setPlayerData] = useState({ name: '', club: '', position: 'FWD', price: 5.0 });
  const [showClubDropdown, setShowClubDropdown] = useState(false);

  useEffect(() => {
    const fetchPlayers = async () => {
      try {
        const res = await fetch(`/api/game/players?position=${encodeURIComponent(adminPositionFilter)}&club=${encodeURIComponent(adminClubFilter)}&limit=1000`);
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

  const handleEditPlayerClick = (player: any) => {
    setEditingPlayerId(player.id);
    setPlayerData({
      name: player.name,
      club: player.club,
      position: player.position,
      price: player.price,
    });
  };

  const handleDeletePlayerClick = async (id: number) => {
    if (!confirm('Are you sure you want to delete this player?')) return;
    const success = await handleSubmit(`players/${id}`, null, 'DELETE');
    if (success) {
      if (editingPlayerId === id) {
        setEditingPlayerId(null);
        setPlayerData({ name: '', club: '', position: 'FWD', price: 5.0 });
      }
      setPlayers(prev => prev.filter(p => p.id !== id));
    }
  };

  const handlePlayerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const endpoint = editingPlayerId ? `players/${editingPlayerId}` : 'players';
    const method = editingPlayerId ? 'PUT' : 'POST';
    
    const selectedClub = clubs.find((c: any) => c.name === playerData.club);
    const real_team_id = selectedClub ? selectedClub.id : 0;
    
    const payloadPlayer = { ...playerData, real_team_id };

    const success = await handleSubmit(endpoint, { player: payloadPlayer }, method);
    if (success) {
      setPlayerData({ name: '', club: '', position: 'FWD', price: 5.0 });
      setEditingPlayerId(null);
      fetch(`/api/game/players?position=${encodeURIComponent(adminPositionFilter)}&club=${encodeURIComponent(adminClubFilter)}&limit=1000`)
        .then(res => res.json())
        .then(data => setPlayers(data.players || []));
    }
  };

  return (
    <>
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
          {clubs.map((c: any) => <option key={c.id} value={c.name}>{c.name}</option>)}
        </select>
      </div>

      <div className="flex gap-8 items-start">
        <div className="flex-1 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-500 border-b border-gray-100">
              <tr>
                <th className="font-semibold py-3 px-6 w-16">#</th>
                <th className="font-semibold py-3 px-6">Player</th>
                <th className="font-semibold py-3 px-6">Club</th>
                <th className="font-semibold py-3 px-6">Position</th>
                <th className="font-semibold py-3 px-6">Price (£m)</th>
                <th className="font-semibold py-3 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {players.length === 0 && <tr><td colSpan={6} className="py-8 text-center text-gray-500">No players found.</td></tr>}
              {players.map((p, idx) => (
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
            </tbody>
          </table>
        </div>

        <div className="w-[380px] shrink-0 bg-white rounded-2xl shadow-sm border border-gray-100 p-6 self-start sticky top-6">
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
                    {clubs.filter((c: any) => c.name.toLowerCase().includes(playerData.club.toLowerCase())).map((c: any) => (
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
        </div>
      </div>
    </>
  );
}
