"use client";

import Link from 'next/link';

export default function Topbar({ currentUser, onLogout }: { currentUser: any; onLogout: () => void }) {
  const navTabs = [
    { name: 'Home', href: '/' },
    { name: 'Fixtures', href: '/?tab=fixtures' },
    { name: 'Players', href: '/?tab=players' },
    { name: 'Clubs', href: '/?tab=clubs' },
    { name: 'Leaderboard', href: '/?tab=leaderboard' },
  ];

  return (
    <header className="h-16 bg-white border-b border-gray-100 flex items-center justify-between px-6 shrink-0 sticky top-0 z-30">
      {/* Left: Icon & Brand, and search bar immediately to the right */}
      <div className="flex items-center gap-5">
        <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
          <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold shadow-2xs group-hover:bg-emerald-100 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 01-1.043 3.296 3.745 3.745 0 01-3.296 1.043A3.745 3.745 0 0112 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 01-3.296-1.043 3.745 3.745 0 01-1.043-3.296A3.745 3.745 0 013 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 011.043-3.296 3.746 3.746 0 013.296-1.043A3.746 3.746 0 0112 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 013.296 1.043 3.746 3.746 0 011.043 3.296A3.745 3.745 0 0121 12z" />
            </svg>
          </div>
          <span className="font-bold text-gray-900 text-base tracking-tight hidden sm:inline">Fantasy FC</span>
        </Link>

        {/* Search bar directly to the right of icon */}
        <div className="relative w-52 md:w-64 lg:w-72">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
          </svg>
          <input 
            type="text" 
            placeholder="Search players, clubs, fixtures..." 
            className="w-full bg-gray-50 border border-gray-200/80 rounded-xl pl-9 pr-4 py-2 text-xs focus:ring-2 focus:ring-emerald-500 focus:bg-white focus:border-transparent outline-none transition-all text-gray-800 placeholder-gray-400" 
          />
        </div>
      </div>

      {/* Center: Tab Options across the top */}
      <nav className="flex items-center gap-1">
        {navTabs.map(tab => (
          <Link
            key={tab.name}
            href={tab.href}
            className="px-3.5 py-1.5 rounded-lg text-sm font-semibold text-gray-600 hover:text-gray-900 hover:bg-gray-100/70 transition-colors"
          >
            {tab.name}
          </Link>
        ))}
        {currentUser?.is_admin && (
          <Link
            href="/admin"
            className="px-3.5 py-1.5 rounded-lg text-sm font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/60 shadow-2xs transition-colors"
          >
            Admin
          </Link>
        )}
      </nav>

      {/* Right: Notifications & Profile */}
      <div className="flex items-center gap-5">
        <button className="relative text-gray-400 hover:text-emerald-500 transition-colors p-1">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
          </svg>
          <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
        </button>
        <div className="flex items-center gap-2.5 pl-4 border-l border-gray-100">
          <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs shadow-sm">
            {currentUser?.username?.charAt(0).toUpperCase()}
          </div>
          <select 
            className="text-xs font-semibold text-gray-700 bg-transparent outline-none cursor-pointer hover:text-gray-900" 
            onChange={(e) => { if(e.target.value === 'logout') onLogout(); }}
          >
            <option value="profile">{currentUser?.username}</option>
            <option value="logout">Logout</option>
          </select>
        </div>
      </div>
    </header>
  );
}
