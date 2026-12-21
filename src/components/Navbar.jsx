import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { players, news, teams } from '../data/mockData';
import {
  Menu, X, Sun, Moon, Award, Calendar, Activity, Newspaper,
  Users, Home, Trophy, BarChart2, Globe, Search, Star, Shield
} from 'lucide-react';
import Fuse from 'fuse.js';

const Navbar = ({ onMenuClick }) => {
  const { theme, toggleTheme } = useTheme();
  const { lang, setLang, t } = useLanguage();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [autocompleteResults, setAutocompleteResults] = useState([]);
  const [showAutocomplete, setShowAutocomplete] = useState(false);

  // Mobile nav links
  const navLinks = [
    { to: '/',            label: 'Home',            icon: <Home className="h-4 w-4" />,                          end: true },
    { to: '/live-scores', label: 'Live Scores',     icon: <Activity className="h-4 w-4 text-red-500 animate-pulse" /> },
    { to: '/players',     label: 'Players',         icon: <Users className="h-4 w-4" /> },
    { to: '/compare',     label: 'Compare',         icon: <Award className="h-4 w-4" /> },
    { to: '/fantasy',     label: 'Fantasy XI',      icon: <Trophy className="h-4 w-4" /> },
    { to: '/quiz',        label: 'Cricket Quiz',    icon: <Star className="h-4 w-4 text-cricket-gold" /> },
    { to: '/news',        label: 'News',            icon: <Newspaper className="h-4 w-4" /> },
    { to: '/rankings',    label: 'ICC Rankings',    icon: <BarChart2 className="h-4 w-4" /> },
    { to: '/teams',       label: 'Teams',           icon: <Users className="h-4 w-4" /> },
    { to: '/tournaments', label: 'Tournaments',     icon: <Calendar className="h-4 w-4" /> },
    { to: '/admin',       label: 'Admin Console',   icon: <Globe className="h-4 w-4 text-slate-400" /> },
  ];

  // Autocomplete via Fuse.js
  useEffect(() => {
    if (!searchQuery.trim()) { setAutocompleteResults([]); return; }
    const pool = [
      ...players.map(p => ({ title: p.name, category: 'Player', link: `/players/${p.id}` })),
      ...teams.map(tm => ({ title: tm.name, category: 'Team', link: `/teams` })),
      ...news.map(n => ({ title: n.title, category: 'News', link: `/news` })),
      { title: 'Live Scores Centre', category: 'Match', link: '/live-scores' },
      { title: 'Cricket Quiz', category: 'Quiz', link: '/quiz' },
      { title: 'Fantasy XI Builder', category: 'Fantasy', link: '/fantasy' },
      { title: 'ICC Player Rankings', category: 'Rankings', link: '/rankings' },
      { title: 'Player Comparison', category: 'Compare', link: '/compare' },
    ];
    const fuse = new Fuse(pool, { keys: ['title', 'category'], threshold: 0.4 });
    setAutocompleteResults(fuse.search(searchQuery).slice(0, 6).map(r => r.item));
  }, [searchQuery]);

  const handleSelectItem = (item) => {
    navigate(item.link);
    setSearchQuery('');
    setShowAutocomplete(false);
    setIsOpen(false);
  };

  return (
    <nav className="sticky top-0 z-40 w-full glass-panel border-b border-slate-200/50 dark:border-slate-800/50 transition-colors duration-300">
      <div className="px-4 sm:px-6">
        <div className="flex items-center h-16 gap-3">

          {/* Logo — shown on mobile only (desktop sidebar has it) */}
          <NavLink to="/" className="lg:hidden flex items-center gap-2 shrink-0 group">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-cricket-green to-cricket-green-dark border-2 border-cricket-gold
              flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
              <span className="text-white font-black text-base leading-none">C</span>
            </div>
            <span className="font-extrabold text-base tracking-tight text-slate-900 dark:text-white leading-none">
              CRIC<span className="text-cricket-gold">PULSE</span>
            </span>
          </NavLink>

          {/* Search bar — full width on desktop since nav links are in sidebar */}
          <div className="relative flex-1 max-w-xl">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
            <input
              type="text"
              id="global-search"
              placeholder="Search players, news, teams…"
              value={searchQuery}
              onFocus={() => setShowAutocomplete(true)}
              onBlur={() => setTimeout(() => setShowAutocomplete(false), 200)}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800
                rounded-xl py-2 pl-9 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-cricket-green/30
                focus:border-cricket-green transition-all placeholder:text-slate-400"
            />

            {/* Autocomplete dropdown */}
            {showAutocomplete && autocompleteResults.length > 0 && (
              <div className="absolute top-12 left-0 z-50 w-full bg-white dark:bg-slate-900 border border-slate-200
                dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden text-sm">
                {autocompleteResults.map((item, idx) => (
                  <div
                    key={idx}
                    onMouseDown={() => handleSelectItem(item)}
                    className="px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/80 border-b border-slate-100
                      dark:border-slate-800 last:border-none cursor-pointer flex justify-between items-center gap-2"
                  >
                    <span className="font-semibold text-slate-800 dark:text-slate-100 truncate">{item.title}</span>
                    <span className="text-[9px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 font-bold uppercase shrink-0">
                      {item.category}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right controls */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Language — desktop */}
            <div className="hidden lg:block">
              <select
                value={lang}
                onChange={(e) => setLang(e.target.value)}
                className="bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800
                  rounded-xl py-2 px-2.5 text-xs font-bold focus:outline-none cursor-pointer"
                aria-label="Language"
              >
                <option value="en">EN</option>
                <option value="hi">हिन्दी</option>
                <option value="bn">বাংলা</option>
                <option value="ta">தமிழ்</option>
              </select>
            </div>

            {/* Theme toggle — desktop */}
            <button
              onClick={toggleTheme}
              className="hidden lg:flex p-2 rounded-xl border border-slate-200 dark:border-slate-800
                hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-all"
              aria-label="Toggle theme"
            >
              {theme === 'dark'
                ? <Sun className="h-4 w-4 text-cricket-gold" />
                : <Moon className="h-4 w-4" />
              }
            </button>

            {/* Mobile hamburger — opens sidebar drawer */}
            <button
              onClick={onMenuClick}
              className="lg:hidden p-2 rounded-xl border border-slate-200 dark:border-slate-800
                hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-all"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile drawer is now handled by Sidebar component */}
    </nav>
  );
};

export default Navbar;
