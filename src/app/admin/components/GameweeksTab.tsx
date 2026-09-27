"use client";

import { useState } from 'react';


export default function GameweeksTab({ gameweeks, setGameweeks, handleSubmit, loading }: any) {
  const latestGameweek = gameweeks.length > 0 ? gameweeks.reduce((prev: any, current: any) => (new Date(prev.end_time) > new Date(current.end_time)) ? prev : current) : null;
  const minAllowedDate = latestGameweek ? new Date(latestGameweek.end_time) : undefined;

  const getNextGwName = () => {
    if (gameweeks.length > 0) {
      const highestNum = gameweeks.reduce((max: number, gw: any) => {
        const match = gw.name.match(/Gameweek (\d+)/);
        if (match) {
          return Math.max(max, parseInt(match[1], 10));
        }
        return max;
      }, 0);
      return `Gameweek ${highestNum + 1}`;
    }
    return 'Gameweek 1';
  };

  const [gwData, setGwData] = useState({ 
    name: getNextGwName(), 
    deadline_time: '' as any, 
    start_time: '' as any, 
    end_time: '' as any 
  });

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

  return (
    <div className="flex gap-8 items-start">
      <div className="flex-1 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-gray-500 border-b border-gray-100">
            <tr>
              <th className="font-semibold py-3 px-6 w-16">#</th>
              <th className="font-semibold py-3 px-6">Name</th>
              <th className="font-semibold py-3 px-6">Start Time</th>
              <th className="font-semibold py-3 px-6">End Time</th>
              <th className="font-semibold py-3 px-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {gameweeks.length === 0 && <tr><td colSpan={5} className="py-8 text-center text-gray-500">No gameweeks found.</td></tr>}
            {gameweeks.map((gw: any, idx: number) => (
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
          </tbody>
        </table>
      </div>

      <div className="w-[380px] shrink-0 bg-white rounded-2xl shadow-sm border border-gray-100 p-6 self-start sticky top-6">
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
              <input type="datetime-local" className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all" required 
                value={gwData.deadline_time} onChange={e => setGwData({...gwData, deadline_time: e.target.value})} />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Start Time</label>
              <input type="datetime-local" className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all" required 
                value={gwData.start_time} onChange={e => setGwData({...gwData, start_time: e.target.value})} />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">End Time</label>
              <input type="datetime-local" className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all" required 
                value={gwData.end_time} onChange={e => setGwData({...gwData, end_time: e.target.value})} />
            </div>
          </div>
          <button type="submit" className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-3 px-4 rounded-xl mt-8 shadow-sm transition-colors" disabled={loading}>
            {loading ? 'Creating...' : 'Create Gameweek'}
          </button>
        </form>
      </div>
    </div>
  );
}
