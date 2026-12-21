import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import {
  Home, Activity, Users, Newspaper, BarChart2, Trophy, Scale,
  Star, Calendar, Globe, Lock, Sun, Moon, ChevronLeft, ChevronRight,
  Zap, Shield, X
} from 'lucide-react';

const navLinks = [
  {
    group: 'Main',
    items: [
      { to: '/', label: 'Home', icon: Home, end: true },
      { to: '/live-scores', label: 'Live Scores', icon: Activity, badge: 'LIVE', badgeColor: 'bg-red-500' },
    ]
  },
  {
    group: 'Cricket',
    items: [
      { to: '/players', label: 'Players', icon: Users },
      { to: '/rankings', label: 'ICC Rankings', icon: BarChart2 },
      { to: '/teams', label: 'Teams', icon: Shield },
      { to: '/tournaments', label: 'Tournaments', icon: Calendar },
      { to: '/news', label: 'News', icon: Newspaper },
    ]
  },
  {
    group: 'Features',
    items: [
      { to: '/compare', label: 'Compare Players', icon: Scale },
      { to: '/fantasy', label: 'Fantasy XI', icon: Trophy },
      { to: '/quiz', label: 'Cricket Quiz', icon: Star },
    ]
  },
  {
    group: 'System',
    items: [
      { to: '/admin', label: 'Admin Console', icon: Lock },
    ]
  }
];

const Sidebar = ({ collapsed, setCollapsed, mobileOpen, setMobileOpen }) => {
  const { theme, toggleTheme } = useTheme();
  const { lang, setLang } = useLanguage();
  const navigate = useNavigate();

  const handleMobileNavClick = () => setMobileOpen(false);

  return (
    <>
      {/* Sidebar Panel */}
      <motion.aside
        initial={false}
        animate={{ width: collapsed ? 68 : 220 }}
        transition={{ duration: 0.25, ease: 'easeInOut' }}
        className="hidden lg:flex flex-col shrink-0 h-screen sticky top-0 z-30 overflow-hidden
          bg-[#070e1a] border-r border-slate-800/60 shadow-xl shadow-black/20"
      >
        {/* Logo */}
        <div className={`flex items-center h-16 border-b border-slate-800/60 px-3 ${collapsed ? 'justify-center' : 'gap-3 px-4'}`}>
          <NavLink to="/" className="flex items-center gap-3 group shrink-0">
            <div className="relative flex-shrink-0 w-9 h-9 rounded-full bg-gradient-to-br from-cricket-green to-cricket-green-dark
              border-2 border-cricket-gold flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
              <span className="text-white font-black text-base leading-none">C</span>
              <div className="absolute inset-0 border border-white/20 rounded-full scale-75 border-dashed animate-spin-slow"></div>
            </div>
            {!collapsed && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2 }}
                className="flex flex-col leading-none"
              >
                <span className="text-base font-extrabold tracking-tight text-white leading-none">
                  CRIC<span className="text-cricket-gold">PULSE</span>
                </span>
                <span className="text-[9px] text-slate-500 uppercase tracking-widest font-semibold mt-0.5">
                  Live Cricket
                </span>
              </motion.div>
            )}
          </NavLink>
        </div>

        {/* Nav Groups */}
        <nav className="flex-1 overflow-y-auto overflow-x-hidden py-3 scrollbar-none">
          {navLinks.map((group) => (
            <div key={group.group} className="mb-1">
              {/* Group Label */}
              {!collapsed && (
                <p className="px-4 pt-3 pb-1.5 text-[9px] font-bold uppercase tracking-[0.12em] text-slate-600 select-none">
                  {group.group}
                </p>
              )}
              {collapsed && <div className="my-2 mx-3 h-px bg-slate-800/60" />}

              {group.items.map(({ to, label, icon: Icon, end: isEnd, badge, badgeColor }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={isEnd}
                  title={collapsed ? label : undefined}
                  className={({ isActive }) =>
                    `relative flex items-center gap-3 mx-2 my-0.5 rounded-xl text-[13px] font-semibold
                    transition-all duration-200 group
                    ${collapsed ? 'justify-center px-0 py-2.5' : 'px-3 py-2.5'}
                    ${isActive
                      ? 'bg-cricket-green/15 text-cricket-green border border-cricket-green/20 shadow-sm'
                      : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-100 border border-transparent'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {/* Active left accent */}
                      {isActive && (
                        <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-cricket-green rounded-r-full" />
                      )}

                      <Icon className={`shrink-0 h-[18px] w-[18px] transition-colors ${isActive ? 'text-cricket-green' : 'text-slate-500 group-hover:text-slate-300'}`} />

                      {!collapsed && (
                        <motion.span
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="truncate flex-1"
                        >
                          {label}
                        </motion.span>
                      )}

                      {/* Badge (e.g. LIVE) */}
                      {!collapsed && badge && (
                        <span className={`text-[8px] px-1.5 py-0.5 rounded-full font-black tracking-wider text-white ${badgeColor} animate-pulse`}>
                          {badge}
                        </span>
                      )}

                      {/* Collapsed tooltip */}
                      {collapsed && (
                        <span className="absolute left-full ml-3 px-2 py-1 text-xs font-semibold bg-slate-900 text-white
                          rounded-lg border border-slate-700 whitespace-nowrap opacity-0 pointer-events-none
                          group-hover:opacity-100 transition-opacity z-50 shadow-xl">
                          {label}
                          {badge && <span className={`ml-1 px-1 rounded text-[8px] font-black text-white ${badgeColor}`}>{badge}</span>}
                        </span>
                      )}
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        {/* Bottom Controls */}
        <div className={`border-t border-slate-800/60 py-3 space-y-1 ${collapsed ? 'px-2' : 'px-3'}`}>
          {/* Language Selector */}
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center gap-2 px-2 py-1.5 rounded-xl"
            >
              <Globe className="h-4 w-4 text-slate-500 shrink-0" />
              <select
                value={lang}
                onChange={(e) => setLang(e.target.value)}
                className="bg-transparent text-xs font-semibold text-slate-400 focus:outline-none flex-1 cursor-pointer"
                aria-label="Language"
              >
                <option value="en">English</option>
                <option value="hi">हिन्दी</option>
                <option value="bn">বাংলা</option>
                <option value="ta">தமிழ்</option>
              </select>
            </motion.div>
          )}

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            title={theme === 'dark' ? 'Switch to Light' : 'Switch to Dark'}
            className={`w-full flex items-center gap-3 px-2 py-2.5 rounded-xl text-slate-400
              hover:bg-slate-800/60 hover:text-slate-100 transition-all text-[13px] font-semibold
              ${collapsed ? 'justify-center' : ''}`}
          >
            {theme === 'dark'
              ? <Sun className="h-[18px] w-[18px] text-cricket-gold shrink-0" />
              : <Moon className="h-[18px] w-[18px] text-slate-500 shrink-0" />
            }
            {!collapsed && (
              <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="truncate">
                {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
              </motion.span>
            )}
          </button>

          {/* Collapse Toggle */}
          <button
            onClick={() => setCollapsed(!collapsed)}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className={`w-full flex items-center gap-3 px-2 py-2.5 rounded-xl text-slate-500
              hover:bg-slate-800/40 hover:text-slate-300 transition-all text-[13px] font-semibold
              ${collapsed ? 'justify-center' : ''}`}
          >
            {collapsed
              ? <ChevronRight className="h-[18px] w-[18px] shrink-0" />
              : <ChevronLeft className="h-[18px] w-[18px] shrink-0" />
            }
            {!collapsed && (
              <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="truncate text-xs">
                Collapse sidebar
              </motion.span>
            )}
          </button>
        </div>
      </motion.aside>
      {/* ── MOBILE SLIDE-OVER DRAWER ── */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              key="mobile-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="lg:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
              onClick={() => setMobileOpen(false)}
            />

            {/* Drawer Panel */}
            <motion.aside
              key="mobile-drawer"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.28, ease: 'easeInOut' }}
              className="lg:hidden fixed top-0 left-0 z-50 h-full w-64 flex flex-col
                bg-[#070e1a] border-r border-slate-800/60 shadow-2xl shadow-black/40"
            >
              {/* Logo */}
              <div className="flex items-center gap-3 h-16 px-4 border-b border-slate-800/60">
                <NavLink to="/" onClick={handleMobileNavClick} className="flex items-center gap-3 group">
                  <div className="relative flex-shrink-0 w-9 h-9 rounded-full bg-gradient-to-br from-cricket-green to-cricket-green-dark
                    border-2 border-cricket-gold flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
                    <span className="text-white font-black text-base leading-none">C</span>
                    <div className="absolute inset-0 border border-white/20 rounded-full scale-75 border-dashed animate-spin-slow"></div>
                  </div>
                  <div className="flex flex-col leading-none">
                    <span className="text-base font-extrabold tracking-tight text-white leading-none">
                      CRIC<span className="text-cricket-gold">PULSE</span>
                    </span>
                    <span className="text-[9px] text-slate-500 uppercase tracking-widest font-semibold mt-0.5">Live Cricket</span>
                  </div>
                </NavLink>

                {/* Close button */}
                <button
                  onClick={() => setMobileOpen(false)}
                  className="ml-auto p-1.5 rounded-lg text-slate-500 hover:text-slate-200 hover:bg-slate-800/60 transition-all"
                  aria-label="Close menu"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Nav Groups */}
              <nav className="flex-1 overflow-y-auto overflow-x-hidden py-3 scrollbar-none">
                {navLinks.map((group) => (
                  <div key={group.group} className="mb-1">
                    <p className="px-4 pt-3 pb-1.5 text-[9px] font-bold uppercase tracking-[0.12em] text-slate-600 select-none">
                      {group.group}
                    </p>
                    {group.items.map(({ to, label, icon: Icon, end: isEnd, badge, badgeColor }) => (
                      <NavLink
                        key={to}
                        to={to}
                        end={isEnd}
                        onClick={handleMobileNavClick}
                        className={({ isActive }) =>
                          `relative flex items-center gap-3 mx-2 my-0.5 px-3 py-2.5 rounded-xl text-[13px] font-semibold
                          transition-all duration-200 group
                          ${isActive
                            ? 'bg-cricket-green/15 text-cricket-green border border-cricket-green/20 shadow-sm'
                            : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-100 border border-transparent'
                          }`
                        }
                      >
                        {({ isActive }) => (
                          <>
                            {isActive && (
                              <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-cricket-green rounded-r-full" />
                            )}
                            <Icon className={`shrink-0 h-[18px] w-[18px] transition-colors ${isActive ? 'text-cricket-green' : 'text-slate-500 group-hover:text-slate-300'}`} />
                            <span className="truncate flex-1">{label}</span>
                            {badge && (
                              <span className={`text-[8px] px-1.5 py-0.5 rounded-full font-black tracking-wider text-white ${badgeColor} animate-pulse`}>
                                {badge}
                              </span>
                            )}
                          </>
                        )}
                      </NavLink>
                    ))}
                  </div>
                ))}
              </nav>

              {/* Bottom Controls */}
              <div className="border-t border-slate-800/60 py-3 px-3 space-y-1">
                <div className="flex items-center gap-2 px-2 py-1.5 rounded-xl">
                  <Globe className="h-4 w-4 text-slate-500 shrink-0" />
                  <select
                    value={lang}
                    onChange={(e) => setLang(e.target.value)}
                    className="bg-transparent text-xs font-semibold text-slate-400 focus:outline-none flex-1 cursor-pointer"
                    aria-label="Language"
                  >
                    <option value="en">English</option>
                    <option value="hi">हिन्दी</option>
                    <option value="bn">বাংলা</option>
                    <option value="ta">தமிழ்</option>
                  </select>
                </div>
                <button
                  onClick={toggleTheme}
                  className="w-full flex items-center gap-3 px-2 py-2.5 rounded-xl text-slate-400
                    hover:bg-slate-800/60 hover:text-slate-100 transition-all text-[13px] font-semibold"
                >
                  {theme === 'dark'
                    ? <Sun className="h-[18px] w-[18px] text-cricket-gold shrink-0" />
                    : <Moon className="h-[18px] w-[18px] text-slate-500 shrink-0" />
                  }
                  <span className="truncate">{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default Sidebar;
