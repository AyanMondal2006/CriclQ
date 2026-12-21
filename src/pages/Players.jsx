import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { players } from '../data/mockData';
import { Search, User, Filter, RefreshCw, ChevronRight } from 'lucide-react';

const Countries = ["All", "India", "Australia", "England", "Pakistan", "New Zealand", "Afghanistan"];
const Roles = ["All", "Batsman", "Bowler", "All-rounder"];
const Formats = ["All", "Test", "ODI", "T20"];

const Players = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCountry, setSelectedCountry] = useState('All');
  const [selectedRole, setSelectedRole] = useState('All');
  const [selectedFormat, setSelectedFormat] = useState('All');

  // Clear filters
  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCountry('All');
    setSelectedRole('All');
    setSelectedFormat('All');
  };

  // Filter logic
  const filteredPlayers = useMemo(() => {
    return players.filter((player) => {
      const matchesSearch = player.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            player.country.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCountry = selectedCountry === 'All' || player.country === selectedCountry;
      const matchesRole = selectedRole === 'All' || player.role === selectedRole;
      const matchesFormat = selectedFormat === 'All' || player.formats.includes(selectedFormat);
      
      return matchesSearch && matchesCountry && matchesRole && matchesFormat;
    });
  }, [searchQuery, selectedCountry, selectedRole, selectedFormat]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full"
    >
      {/* Title */}
      <div className="border-b border-slate-200 dark:border-slate-800 pb-5 mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white m-0">
          World Players Directory
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1.5 text-sm">
          Browse rosters, search by country, filter roles, and explore detailed careers stats dashboards.
        </p>
      </div>

      {/* Filters & Search Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
        
        {/* Left Side: Sidebar Filters (desktop) / Top Filters (mobile) */}
        <div className="lg:col-span-1 space-y-5">
          <div className="glass-card p-5 rounded-2xl">
            <div className="flex items-center justify-between border-b border-slate-200/50 dark:border-slate-800/40 pb-3 mb-4">
              <span className="font-bold text-sm tracking-wider uppercase text-slate-800 dark:text-white flex items-center gap-1.5">
                <Filter className="h-4.5 w-4.5 text-cricket-green" />
                Refine Search
              </span>
              <button
                onClick={resetFilters}
                className="text-xs text-cricket-green dark:text-emerald-400 hover:text-cricket-gold font-bold flex items-center gap-1"
              >
                <RefreshCw className="h-3 w-3" />
                Reset
              </button>
            </div>

            {/* Filter by Country */}
            <div className="space-y-2 mb-4.5">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest block">Country</label>
              <select
                value={selectedCountry}
                onChange={(e) => setSelectedCountry(e.target.value)}
                className="w-full bg-slate-100 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 rounded-xl py-2 px-3 text-sm focus:outline-none focus:border-cricket-green transition-all"
              >
                {Countries.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            {/* Filter by Role */}
            <div className="space-y-2 mb-4.5">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest block">Role</label>
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
                className="w-full bg-slate-100 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 rounded-xl py-2 px-3 text-sm focus:outline-none focus:border-cricket-green transition-all"
              >
                {Roles.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>

            {/* Filter by Format */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest block">Preferred Format</label>
              <select
                value={selectedFormat}
                onChange={(e) => setSelectedFormat(e.target.value)}
                className="w-full bg-slate-100 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 rounded-xl py-2 px-3 text-sm focus:outline-none focus:border-cricket-green transition-all"
              >
                {Formats.map(f => <option key={f} value={f}>{f}</option>)}
              </select>
            </div>

          </div>
        </div>

        {/* Right Side: Search & Cards Grid */}
        <div className="lg:col-span-3 flex flex-col gap-6">
          
          {/* Search Box */}
          <div className="relative w-full">
            <Search className="absolute left-4 top-3.5 h-5 w-5 text-slate-400" />
            <input
              type="text"
              placeholder="Search players by name or country..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800/60 rounded-2xl py-3 pl-12 pr-4 text-sm focus:outline-none focus:border-cricket-green focus:ring-1 focus:ring-cricket-green transition-all shadow-sm shadow-slate-100 dark:shadow-none"
            />
          </div>

          {/* Cards Grid */}
          {filteredPlayers.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredPlayers.map((player) => (
                <div
                  key={player.id}
                  className="glass-card p-5 rounded-2xl flex flex-col justify-between hover:scale-[1.02] hover:shadow-lg transition-all border border-slate-200/40 dark:border-slate-800/40 group"
                >
                  <div>
                    {/* Header: country flag & role */}
                    <div className="flex justify-between items-center text-xs font-bold mb-3.5">
                      <span className="px-2 py-0.5 rounded bg-cricket-green/10 text-cricket-green dark:text-emerald-400 font-bold uppercase tracking-wide">
                        {player.role}
                      </span>
                      <span className="text-slate-500 dark:text-slate-400 font-bold tracking-wider">{player.country}</span>
                    </div>

                    {/* Avatar Banner */}
                    <div className={`w-full h-28 rounded-xl bg-gradient-to-br ${player.avatarColor} relative overflow-hidden flex items-center justify-center`}>
                      <span className="text-5xl font-extrabold text-white/10 uppercase tracking-widest select-none">
                        {player.name.split(' ').map(n=>n[0]).join('')}
                      </span>
                      <User className="absolute bottom-2 left-2 text-white/30 h-8 w-8" />
                    </div>

                    <h3 className="font-extrabold text-lg text-slate-900 dark:text-white mt-4 group-hover:text-cricket-gold transition-colors">
                      {player.name}
                    </h3>
                    
                    {/* Match Formats pills */}
                    <div className="flex gap-1.5 mt-2">
                      {player.formats.map(format => (
                        <span key={format} className="text-[10px] font-bold px-1.5 py-0.5 bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-md">
                          {format}
                        </span>
                      ))}
                    </div>

                    {/* Quick Stats Grid */}
                    <div className="grid grid-cols-2 gap-2.5 mt-4 text-center">
                      <div className="p-2 bg-slate-100/50 dark:bg-slate-900/30 rounded-xl border border-slate-200/20 dark:border-slate-800/30">
                        <span className="block text-[9px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">Test Wickets</span>
                        <span className="font-mono font-bold text-sm text-slate-800 dark:text-slate-200">
                          {player.stats.Test?.wickets || '0'}
                        </span>
                      </div>
                      <div className="p-2 bg-slate-100/50 dark:bg-slate-900/30 rounded-xl border border-slate-200/20 dark:border-slate-800/30">
                        <span className="block text-[9px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">ODI Runs</span>
                        <span className="font-mono font-bold text-sm text-slate-800 dark:text-slate-200">
                          {player.stats.ODI?.runs || '-'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 pt-3.5 border-t border-slate-200/50 dark:border-slate-800/40 text-center">
                    <Link
                      to={`/players/${player.id}`}
                      className="text-xs font-bold text-cricket-green dark:text-emerald-400 hover:text-cricket-gold dark:hover:text-cricket-gold transition-colors flex items-center justify-center gap-1 group/btn"
                    >
                      View Career Dashboard
                      <ChevronRight className="h-4 w-4 group-hover/btn:translate-x-1 transition-transform" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="glass-card rounded-2xl p-12 text-center border border-dashed border-slate-300 dark:border-slate-800">
              <User className="h-12 w-12 text-slate-400 mx-auto mb-4" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">No Players Found</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
                No matching cricket stars align with your current search query and filter selection. Try modifying the settings.
              </p>
              <button
                onClick={resetFilters}
                className="mt-4 px-4 py-2 bg-cricket-green hover:bg-cricket-green-light text-white font-bold text-xs rounded-lg transition-colors"
              >
                Clear All Filters
              </button>
            </div>
          )}

        </div>

      </div>
    </motion.div>
  );
};

export default Players;
