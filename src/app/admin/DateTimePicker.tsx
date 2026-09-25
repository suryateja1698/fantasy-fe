import React, { useState, useRef, useEffect } from 'react';
import styles from './DateTimePicker.module.css';

interface Props {
  value: string;
  onChange: (val: string) => void;
}

export default function DateTimePicker({ value, onChange }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  
  const date = value ? new Date(value) : new Date();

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
                       className={`${styles.day} ${d === selDay && viewMonth === selMonth && viewYear === selYear ? styles.selectedDay : ''}`}
                       onClick={() => {
                         if (d) {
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
                  {[...Array(24)].map((_, h) => (
                    <div key={h} className={`${styles.timeItem} ${h === selHour ? styles.selectedTime : ''}`}
                         onClick={() => setSelHour(h)}>
                      {h.toString().padStart(2, '0')}
                    </div>
                  ))}
                </div>
                <div className={styles.scrollCol}>
                  {[...Array(60)].map((_, m) => (
                    <div key={m} className={`${styles.timeItem} ${m === selMin ? styles.selectedTime : ''}`}
                         onClick={() => setSelMin(m)}>
                      {m.toString().padStart(2, '0')}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <div className={styles.footer}>
            <button type="button" className={styles.cancelBtn} onClick={() => setIsOpen(false)}>Cancel</button>
            <button type="button" className={styles.applyBtn} onClick={handleApply}>Apply</button>
          </div>
        </div>
      )}
    </div>
  );
}
