import React, { useState, useRef, useEffect } from 'react';
import styles from './DateTimePicker.module.css';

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

  // state for current view month/year
  const [viewMonth, setViewMonth] = useState(date.getMonth());
  const [viewYear, setViewYear] = useState(date.getFullYear());
  
  // selected date state
  const [selDay, setSelDay] = useState(date.getDate());
  const [selMonth, setSelMonth] = useState(date.getMonth());
  const [selYear, setSelYear] = useState(date.getFullYear());
  const [selHour, setSelHour] = useState(date.getHours());
  const [selMin, setSelMin] = useState(date.getMinutes());

  useEffect(() => {
    if (!isOpen) return; // Only sync when opening to avoid jumpiness while editing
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
  const firstDay = new Date(viewYear, viewMonth, 1).getDay(); // 0 is Sun

  const days = [];
  for (let i = 0; i < firstDay; i++) {
    days.push(null);
  }
  for (let i = 1; i <= daysInMonth; i++) {
    days.push(i);
  }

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
    <div className={styles.pickerContainer} ref={containerRef}>
      <input type="text" className={styles.input} required readOnly
             value={formattedValue} 
             onClick={() => setIsOpen(true)}
             placeholder="Select deadline..." />
      
      {isOpen && (
        <div className={styles.dropdown}>
          <div className={styles.header}>Date-Time Picker</div>
          <div className={styles.body}>
            <div className={styles.calendarSection}>
              <div className={styles.monthNav}>
                <button type="button" onClick={() => changeMonth(-1)}>{"<"}</button>
                <span>{new Date(viewYear, viewMonth).toLocaleString('default', { month: 'long', year: 'numeric' })}</span>
                <button type="button" onClick={() => changeMonth(1)}>{">"}</button>
              </div>
              <div className={styles.gridHeader}>
                <span>Su</span><span>Mo</span><span>Tu</span><span>We</span><span>Th</span><span>Fr</span><span>Sa</span>
              </div>
              <div className={styles.grid}>
                {days.map((d, i) => (
                  <div key={i} 
                       className={`${styles.day} ${d === selDay && viewMonth === selMonth && viewYear === selYear ? styles.selectedDay : ''} ${isDateDisabled(d) ? styles.disabledDay : ''}`}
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
            
            <div className={styles.timeSection}>
              <div className={styles.timeHeader}>Time</div>
              <div className={styles.timeColumns}>
                <div className={styles.scrollCol}>
                  {[...Array(24)].map((_, h) => {
                    if (!isHourValid(h)) return null;
                    return (
                      <div key={h} className={`${styles.timeItem} ${h === selHour ? styles.selectedTime : ''}`}
                           onClick={() => setSelHour(h)}>
                        {h.toString().padStart(2, '0')}
                      </div>
                    );
                  })}
                </div>
                <div className={styles.scrollCol}>
                  {[...Array(60)].map((_, m) => {
                    if (!isMinValid(m)) return null;
                    return (
                      <div key={m} className={`${styles.timeItem} ${m === selMin ? styles.selectedTime : ''}`}
                           onClick={() => setSelMin(m)}>
                        {m.toString().padStart(2, '0')}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
          <div className={styles.footer}>
            {!isTimeValid && <span style={{color: '#ff7b72', fontSize: '0.8rem', marginRight: 'auto', alignSelf: 'center'}}>Invalid time</span>}
            <button type="button" className={styles.cancelBtn} onClick={() => setIsOpen(false)}>Cancel</button>
            <button type="button" className={styles.applyBtn} onClick={handleApply} disabled={!isTimeValid} style={{ opacity: isTimeValid ? 1 : 0.5, cursor: isTimeValid ? 'pointer' : 'not-allowed' }}>Apply</button>
          </div>
        </div>
      )}
    </div>
  );
}
