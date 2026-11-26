
import { useEffect, useState } from 'react';
import './App.css';
import MainContent from './component/MainContent';

export default function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem('prayer-theme') || 'dark');

  useEffect(() => {
    document.documentElement.lang = 'ar';
    document.documentElement.dir = 'rtl';
    localStorage.setItem('prayer-theme', theme);
  }, [theme]);

  return (
    <div className={`app-shell theme-${theme}`}>
      <MainContent theme={theme} onThemeChange={() => setTheme(theme === 'dark' ? 'light' : 'dark')} />
    </div>
  );
}


