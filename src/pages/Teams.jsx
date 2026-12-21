import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { teams } from '../data/mockData';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { Award, ChevronDown, ChevronUp, User, Globe, Trophy, GitCompare, Sparkles } from 'lucide-react';

const Teams = () => {
  const [expandedTeamId, setExpandedTeamId] = useState(null);
  
  // H2H state selection
  const [teamAId, setTeamAId] = useState('india');
  const [teamBId, setTeamBId] = useState('australia');

  const toggleExpand = (id) => {
    setExpandedTeamId(expandedTeamId === id ? null : id);
  };

  const teamA = useMemo(() => teams.find(t => t.id === teamAId), [teamAId]);
  const teamB = useMemo(() => teams.find(t => t.id === teamBId), [teamBId]);

  // Mock H2H data builder
  const h2hData = useMemo(() => {
    let aWins = 18;
    let bWins = 20;
    let draws = 2;

    const key = `${teamAId}-vs-${teamBId}`;
    const reverseKey = `${teamBId}-vs-${teamAId}`;

    if (key === 'india-vs-australia' || reverseKey === 'india-vs-australia') {
      aWins = teamAId === 'india' ? 68 : 82;
      bWins = teamBId === 'india' ? 68 : 82;
      draws = 10;
    } else if (key === 'india-vs-pakistan' || reverseKey === 'india-vs-pakistan') {
      aWins = teamAId === 'india' ? 57 : 73;
      bWins = teamBId === 'india' ? 57 : 73;
      draws = 5;
    } else if (key === 'england-vs-australia' || reverseKey === 'england-vs-australia') {
      aWins = teamAId === 'england' ? 112 : 154;
      bWins = teamBId === 'england' ? 112 : 154;
      draws = 96;
    }

    return [
      { name: `${teamA?.name} Wins`, value: aWins, color: '#1a6b3c' },
      { name: `${teamB?.name} Wins`, value: bWins, color: '#f0a500' },
      { name: 'Ties/Draws', value: draws, color: '#475569' }
    ];
  }, [teamAId, teamBId, teamA, teamB]);

  const totalH2HMatches = useMemo(() => {
    return h2hData.reduce((sum, item) => sum + item.value, 0);
  }, [h2hData]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full flex flex-col gap-12"
    >
      {/* Title */}
      <div className="border-b border-slate-200 dark:border-slate-800 pb-5">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white m-0">
          International Teams & Squads
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1.5 text-sm">
          Select an international cricket team to view recent match form sheets, ratings, captains, and squad rosters.
        </p>
      </div>

      {/* Feature 3: Head to Head Comparison Section */}
      <section className="glass-card p-6 rounded-3xl">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2 border-b border-slate-200/50 dark:border-slate-800/40 pb-4">
          <GitCompare className="h-5.5 w-5.5 text-cricket-green animate-pulse" />
          Rivalry Head-to-Head Statistics
        </h2>

        {/* Team Selectors */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 items-center bg-slate-50 dark:bg-slate-950/40 p-5 rounded-2xl border border-slate-200/20 dark:border-slate-800/40">
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Team A</label>
            <select
              value={teamAId}
              onChange={(e) => setTeamAId(e.target.value)}
              className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl py-2 px-3 text-sm focus:outline-none focus:border-cricket-green font-semibold"
            >
              {teams.map(t => <option key={t.id} value={t.id} disabled={t.id === teamBId}>{t.name}</option>)}
            </select>
          </div>

          <div className="text-center font-mono font-black text-slate-400">
            <span>VS</span>
            <span className="block text-[10px] font-sans font-semibold mt-1">Total Played: {totalH2HMatches}</span>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Team B</label>
            <select
              value={teamBId}
              onChange={(e) => setTeamBId(e.target.value)}
              className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl py-2 px-3 text-sm focus:outline-none focus:border-cricket-green font-semibold"
            >
              {teams.map(t => <option key={t.id} value={t.id} disabled={t.id === teamAId}>{t.name}</option>)}
            </select>
          </div>
        </div>

        {/* H2H Chart Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          
          {/* Chart Display */}
          <div className="h-64 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={h2hData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {h2hData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(10, 22, 40, 0.95)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '8px',
                    color: '#fff',
                    fontSize: 12
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* H2H Summaries */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Sparkles className="h-4.5 w-4.5 text-cricket-gold" />
              Rivalry Snapshot
            </h3>
            
            <div className="space-y-3.5 text-sm font-semibold">
              <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-800/30">
                <span className="text-slate-500 dark:text-slate-400">{teamA?.name} Winning %:</span>
                <span className="font-mono text-[#1a6b3c]">{Math.round((h2hData[0].value / totalH2HMatches) * 100)}%</span>
              </div>
              <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-800/30">
                <span className="text-slate-500 dark:text-slate-400">{teamB?.name} Winning %:</span>
                <span className="font-mono text-[#f0a500]">{Math.round((h2hData[1].value / totalH2HMatches) * 100)}%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 dark:text-slate-400">Draws/Ties %:</span>
                <span className="font-mono text-slate-600">{Math.round((h2hData[2].value / totalH2HMatches) * 100)}%</span>
              </div>
            </div>
          </div>

        </div>

      </section>

      {/* Teams Grid */}
      <section className="w-full">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6 border-b border-slate-200/50 dark:border-slate-800/40 pb-4">
          All International Standings
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {teams.map((team) => {
            const isExpanded = expandedTeamId === team.id;
            return (
              <div
                key={team.id}
                className="glass-card rounded-3xl p-6 transition-all duration-300 flex flex-col justify-between border border-slate-200/50 dark:border-slate-800/50 h-fit"
              >
                <div>
                  {/* Team Top Banner */}
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3.5">
                      <div className={`w-12 h-12 rounded-full bg-gradient-to-br ${team.color} border-2 border-slate-200 dark:border-slate-800 flex items-center justify-center font-black text-white text-sm shadow-md`}>
                        {team.countryCode}
                      </div>
                      <div>
                        <h2 className="text-lg font-black text-slate-900 dark:text-white m-0">{team.name}</h2>
                        <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold flex items-center gap-1 mt-0.5">
                          <Globe className="h-3 w-3" /> Captain: {team.captain}
                        </span>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">ICC Rating</span>
                      <span className="text-lg font-black font-mono text-cricket-gold">{team.rating}</span>
                    </div>
                  </div>

                  {/* Form guide indicator */}
                  <div className="flex items-center justify-between py-3.5 border-t border-b border-slate-100 dark:border-slate-800/30 text-xs font-semibold">
                    <span className="text-slate-400 font-bold uppercase tracking-wider">Recent Form</span>
                    <div className="flex items-center gap-1.5 font-mono">
                      {team.form.map((res, index) => (
                        <span
                          key={index}
                          className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-[10px] uppercase shadow-sm ${
                            res === 'W'
                              ? 'bg-emerald-500/15 text-emerald-500 border border-emerald-500/20'
                              : 'bg-rose-500/15 text-rose-500 border border-rose-500/20'
                          }`}
                        >
                          {res}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Expandable Squad Details */}
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/30"
                      >
                        <h3 className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider mb-3 flex items-center gap-1.5">
                          <Trophy className="h-3.5 w-3.5 text-cricket-gold" />
                          Roster Team Lineup ({team.squad.length} Players)
                        </h3>
                        
                        <div className="grid grid-cols-2 gap-2 text-xs font-medium">
                          {team.squad.map((member, idx) => (
                            <div
                              key={idx}
                              className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800/50 flex items-center gap-2"
                            >
                              <User className="h-3.5 w-3.5 text-slate-500" />
                              <div>
                                <span className="block font-bold text-slate-800 dark:text-slate-200">{member.name}</span>
                                <span className="text-[10px] text-slate-400">{member.role}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                </div>

                {/* Toggle Drawer Button */}
                <button
                  onClick={() => toggleExpand(team.id)}
                  className={`w-full mt-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors ${
                    isExpanded
                      ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                      : 'bg-cricket-green text-white hover:bg-cricket-green-light'
                  }`}
                >
                  {isExpanded ? (
                    <>
                      Hide Roster Lineup <ChevronUp className="h-4 w-4" />
                    </>
                  ) : (
                    <>
                      View Roster Lineup <ChevronDown className="h-4 w-4" />
                    </>
                  )}
                </button>

              </div>
            );
          })}
        </div>
      </section>

    </motion.div>
  );
};

export default Teams;
