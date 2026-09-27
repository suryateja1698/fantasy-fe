"use client";

import { useState } from 'react';
import { Input } from './ui/Input';
import { Button } from './ui/Button';

export default function ClubsTab({ clubs, setClubs, handleSubmit, loading }: any) {
  const [clubData, setClubData] = useState({ name: '', short_name: '', logo_url: '' });

  const handleClubSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await handleSubmit('clubs', { club: clubData });
    if (success) {
      setClubData({ name: '', short_name: '', logo_url: '' });
      fetch('/api/game/clubs').then(res => res.json()).then(data => setClubs(data.clubs || []));
    }
  };

  return (
    <div className="flex gap-8 items-start">
      <div className="flex-1 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-gray-500 border-b border-gray-100">
            <tr>
              <th className="font-semibold py-3 px-6 w-16">Logo</th>
              <th className="font-semibold py-3 px-6">Name</th>
              <th className="font-semibold py-3 px-6">Short Name</th>
              <th className="font-semibold py-3 px-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {clubs.length === 0 && <tr><td colSpan={4} className="py-8 text-center text-gray-500">No clubs found.</td></tr>}
            {clubs.map((c: any) => (
              <tr key={c.id} className="hover:bg-gray-50/50 transition-colors">
                <td className="py-4 px-6 text-gray-500 font-medium">
                  {c.logo_url ? <img src={c.logo_url} alt={c.name} className="w-8 h-8 rounded-full border border-gray-200" /> : <div className="w-8 h-8 bg-gray-100 rounded-full"></div>}
                </td>
                <td className="py-4 px-6 font-bold text-gray-900">{c.name}</td>
                <td className="py-4 px-6 text-gray-600">{c.short_name}</td>
                <td className="py-4 px-6 text-right">
                   <button className="text-gray-400 hover:text-emerald-500 transition-colors mx-1"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4"><path d="M2.695 14.763l-1.262 3.154a.5.5 0 00.65.65l3.155-1.262a4 4 0 001.343-.885L17.5 5.5a2.121 2.121 0 00-3-3L3.58 13.42a4 4 0 00-.885 1.343z" /></svg></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="w-[380px] shrink-0 bg-white rounded-2xl shadow-sm border border-gray-100 p-6 self-start sticky top-6">
        <form onSubmit={handleClubSubmit}>
          <h2 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-emerald-500"><path fillRule="evenodd" d="M12.516 2.17a.75.75 0 00-1.032 0 11.209 11.209 0 01-7.877 3.08.75.75 0 00-.722.515A12.74 12.74 0 002.25 9.75c0 5.942 4.064 10.933 9.563 12.348a.749.749 0 00.374 0c5.499-1.415 9.563-6.406 9.563-12.348 0-1.39-.223-2.73-.635-3.985a.75.75 0 00-.722-.516l-.143.001c-2.996 0-5.717-1.17-7.734-3.08zm3.094 8.016a.75.75 0 10-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 00-1.06 1.06l2.25 2.25a.75.75 0 001.14-.094l3.75-5.25z" clipRule="evenodd" /></svg>
            Create Club
          </h2>
          <div className="space-y-4">
            <Input 
              label="Name"
              required 
              value={clubData.name} 
              onChange={e => setClubData({...clubData, name: e.target.value})} 
              placeholder="e.g. Arsenal" 
            />
            <Input 
              label="Short Name"
              required 
              value={clubData.short_name} 
              onChange={e => setClubData({...clubData, short_name: e.target.value})} 
              placeholder="e.g. ARS" 
            />
            <Input 
              label="Logo URL"
              required 
              value={clubData.logo_url} 
              onChange={e => setClubData({...clubData, logo_url: e.target.value})} 
              placeholder="https://example.com/logo.png" 
            />
          </div>
          <Button type="submit" isLoading={loading} className="mt-8">
            Create Club
          </Button>
        </form>
      </div>
    </div>
  );
}
