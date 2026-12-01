
import { useEffect, useState } from 'react';
import './App.css';
import MainContent from './component/MainContent';

export default function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem('prayer-theme') || 'dark');
  const [language, setLanguage] = useState(() => localStorage.getItem('prayer-language') || 'ar');

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    localStorage.setItem('prayer-theme', theme);
    localStorage.setItem('prayer-language', language);
  }, [language, theme]);

  return (
    <div className={`app-shell theme-${theme}`}>
      <MainContent
        theme={theme}
        language={language}
        onThemeChange={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        onLanguageChange={() => setLanguage(language === 'ar' ? 'en' : 'ar')}
      />
    </div>
  );
}


