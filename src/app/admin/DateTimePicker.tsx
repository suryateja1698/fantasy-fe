import React, { useState, useRef, useEffect } from 'react';

interface Props {
  value: string;
  onChange: (val: string) => void;
  minDate?: string;
  maxDate?: string;
}

export default function DateTimePicker({ value, onChange, minDate, maxDate }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  
  const getDefaultDate = () => {
    let d = new Date();
    if (value) {
      d = new Date(value);
    } else if (minDate) {
      d = new Date(new Date(minDate).getTime() + 60000);
    } else if (maxDate) {
      d = new Date(new Date(maxDate).getTime() - 60000);
    }
    return d;
  };

  const date = getDefaultDate();

  const [viewMonth, setViewMonth] = useState(date.getMonth());
  const [viewYear, setViewYear] = useState(date.getFullYear());
  
  const [selDay, setSelDay] = useState(date.getDate());
  const [selMonth, setSelMonth] = useState(date.getMonth());
  const [selYear, setSelYear] = useState(date.getFullYear());
  const [selHour, setSelHour] = useState(date.getHours());
  const [selMin, setSelMin] = useState(date.getMinutes());

  useEffect(() => {
    if (!isOpen) return;
    let d = getDefaultDate();
    setSelYear(d.getFullYear());
    setSelMonth(d.getMonth());
    setSelDay(d.getDate());
    setSelHour(d.getHours());
    setSelMin(d.getMinutes());
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
  }, [value, minDate, maxDate, isOpen]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleApply = (e: React.MouseEvent) => {
    e.preventDefault();
    const d = new Date(selYear, selMonth, selDay, selHour, selMin);
    const pad = (n: number) => n.toString().padStart(2, '0');
    onChange(`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`);
    setIsOpen(false);
  };

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDay = new Date(viewYear, viewMonth, 1).getDay();

  const days = [];
  for (let i = 0; i < firstDay; i++) days.push(null);
  for (let i = 1; i <= daysInMonth; i++) days.push(i);

  const changeMonth = (diff: number) => {
    let newM = viewMonth + diff;
    let newY = viewYear;
    if (newM > 11) { newM = 0; newY++; }
    if (newM < 0) { newM = 11; newY--; }
    setViewMonth(newM);
    setViewYear(newY);
  };
  
  const isDateDisabled = (day: number | null) => {
    if (!day) return false;
    const current = new Date(viewYear, viewMonth, day);
    if (minDate) {
      const minD = new Date(minDate);
      minD.setHours(0, 0, 0, 0);
      if (current.getTime() < minD.getTime()) return true;
    }
    if (maxDate) {
      const maxD = new Date(maxDate);
      maxD.setHours(23, 59, 59, 999);
      if (current.getTime() > maxD.getTime()) return true;
    }
    return false;
  };
  
  const minD = minDate ? new Date(minDate) : null;
  const maxD = maxDate ? new Date(maxDate) : null;
  const time = new Date(selYear, selMonth, selDay, selHour, selMin).getTime();
  const isTimeValid = (!minD || time >= minD.getTime()) && (!maxD || time <= maxD.getTime());

  const isHourValid = (h: number) => {
    if (minD && new Date(selYear, selMonth, selDay, h, 59, 59).getTime() < minD.getTime()) return false;
    if (maxD && new Date(selYear, selMonth, selDay, h, 0, 0).getTime() > maxD.getTime()) return false;
    return true;
  };

  const isMinValid = (m: number) => {
    if (minD && new Date(selYear, selMonth, selDay, selHour, m, 59).getTime() < minD.getTime()) return false;
    if (maxD && new Date(selYear, selMonth, selDay, selHour, m, 0).getTime() > maxD.getTime()) return false;
    return true;
  };

  const formattedValue = value ? new Date(value).toLocaleString() : '';

  return (
    <div className="relative w-full" ref={containerRef}>
      <input 
        type="text" 
        className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none cursor-pointer" 
        required 
        readOnly
        value={formattedValue} 
        onClick={() => setIsOpen(true)}
        placeholder="Select deadline..." 
      />
      
      {isOpen && (
        <div className="absolute top-full left-0 mt-2 bg-white border border-gray-100 rounded-xl shadow-xl z-50 p-4 w-[340px]">
          <div className="font-bold text-gray-800 mb-4 pb-2 border-b border-gray-100">Date & Time</div>
          <div className="flex gap-4">
            <div className="flex-1">
              <div className="flex justify-between items-center mb-4">
                <button type="button" onClick={() => changeMonth(-1)} className="p-1 hover:bg-gray-100 rounded text-gray-600">&lt;</button>
                <span className="font-medium text-sm text-gray-700">{new Date(viewYear, viewMonth).toLocaleString('default', { month: 'long', year: 'numeric' })}</span>
                <button type="button" onClick={() => changeMonth(1)} className="p-1 hover:bg-gray-100 rounded text-gray-600">&gt;</button>
              </div>
              <div className="grid grid-cols-7 gap-1 text-center text-xs text-gray-400 mb-2 font-medium">
                <span>Su</span><span>Mo</span><span>Tu</span><span>We</span><span>Th</span><span>Fr</span><span>Sa</span>
              </div>
              <div className="grid grid-cols-7 gap-1 text-sm">
                {days.map((d, i) => (
                  <div key={i} 
                       className={`h-8 w-8 flex items-center justify-center rounded-full cursor-pointer transition-colors
                         ${d === selDay && viewMonth === selMonth && viewYear === selYear ? 'bg-emerald-500 text-white font-bold shadow-md' : 'text-gray-700 hover:bg-gray-100'} 
                         ${isDateDisabled(d) ? 'opacity-30 pointer-events-none' : ''}`}
                       onClick={() => {
                         if (d && !isDateDisabled(d)) {
                           setSelDay(d);
                           setSelMonth(viewMonth);
                           setSelYear(viewYear);
                         }
                       }}>
                    {d || ''}
                  </div>
                ))}
              </div>
            </div>
            
            <div className="w-16 border-l border-gray-100 pl-4 flex flex-col items-center">
              <div className="text-xs font-bold text-gray-400 mb-3 uppercase tracking-wider">Time</div>
              <div className="flex gap-1 h-[180px]">
                <div className="flex-1 overflow-y-auto no-scrollbar pr-1 flex flex-col gap-1">
                  {[...Array(24)].map((_, h) => {
                    if (!isHourValid(h)) return null;
                    return (
                      <div key={h} className={`py-1 text-center text-sm rounded cursor-pointer transition-colors ${h === selHour ? 'bg-emerald-100 text-emerald-700 font-bold' : 'text-gray-600 hover:bg-gray-50'}`}
                           onClick={() => setSelHour(h)}>
                        {h.toString().padStart(2, '0')}
                      </div>
                    );
                  })}
                </div>
                <div className="flex-1 overflow-y-auto no-scrollbar pl-1 flex flex-col gap-1 border-l border-gray-50">
                  {[...Array(60)].map((_, m) => {
                    if (!isMinValid(m)) return null;
                    return (
                      <div key={m} className={`py-1 text-center text-sm rounded cursor-pointer transition-colors ${m === selMin ? 'bg-emerald-100 text-emerald-700 font-bold' : 'text-gray-600 hover:bg-gray-50'}`}
                           onClick={() => setSelMin(m)}>
                        {m.toString().padStart(2, '0')}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-2 mt-4 pt-4 border-t border-gray-100 items-center">
            {!isTimeValid && <span className="text-red-500 text-xs mr-auto font-medium">Invalid time</span>}
            <button type="button" className="px-4 py-1.5 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-lg transition-colors" onClick={() => setIsOpen(false)}>Cancel</button>
            <button type="button" className="px-4 py-1.5 text-sm font-medium bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 shadow-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed" onClick={handleApply} disabled={!isTimeValid}>Apply</button>
          </div>
        </div>
      )}
    </div>
  );
}
