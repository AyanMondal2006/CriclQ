import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { tournaments } from '../data/mockData';
import { Calendar, Trophy, ListCollapse, Award, MapPin } from 'lucide-react';

const Tournaments = () => {
  const [activeSeries, setActiveSeries] = useState(tournaments.active[0].id);

  // Safely index active or upcoming selection
  const selectedSeries = tournaments.active.find(t => t.id === activeSeries) || tournaments.active[0];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full"
    >
      {/* Title */}
      <div className="border-b border-slate-200 dark:border-slate-800 pb-5 mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white m-0">
          Tournaments & Series Centre
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1.5 text-sm">
          Follow active series schedules, track qualifications group points tables, and inspect stadium venues.
        </p>
      </div>

      {/* Main Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Columns: Series Details & Points Table */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Active Tournament Detail */}
          <div className="glass-card p-6 rounded-3xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-48 h-48 bg-cricket-green/5 rounded-full blur-[80px]"></div>
            
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between border-b border-slate-200/50 dark:border-slate-800/40 pb-4 mb-5 gap-3">
              <div>
                <span className="px-2 py-0.5 rounded bg-cricket-green/10 text-cricket-green dark:text-emerald-400 text-[10px] uppercase font-bold tracking-widest">
                  {selectedSeries.status} Tournament
                </span>
                <h2 className="text-xl font-black text-slate-900 dark:text-white mt-1.5 m-0">
                  {selectedSeries.name}
                </h2>
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-bold flex items-center gap-1">
                <Calendar className="h-4 w-4" /> {selectedSeries.duration}
              </span>
            </div>

            {/* Points Table */}
            {selectedSeries.pointsTable && (
              <div>
                <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider mb-4 flex items-center gap-1.5">
                  <Trophy className="h-4 w-4 text-cricket-gold" />
                  Tournament Group Standings
                </h3>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs font-semibold">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-950/40 text-slate-400 border-b border-slate-200/40 dark:border-slate-800/40 uppercase text-[9px] tracking-wider">
                        <th className="py-3 px-4">Team</th>
                        <th className="py-3 px-4 text-center">Played</th>
                        <th className="py-3 px-4 text-center">Won</th>
                        <th className="py-3 px-4 text-center">Lost</th>
                        <th className="py-3 px-4 text-center">Points</th>
                        <th className="py-3 px-4 text-center">Net Run Rate</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/30">
                      {selectedSeries.pointsTable.map((row) => (
                        <tr key={row.team} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/10 font-bold transition-colors">
                          <td className="py-3.5 px-4 text-slate-950 dark:text-white font-extrabold flex items-center gap-2">
                            <span className="w-2.5 h-2.5 rounded-full bg-slate-400"></span>
                            {row.team}
                          </td>
                          <td className="py-3.5 px-4 text-center font-mono text-slate-700 dark:text-slate-300">{row.matches}</td>
                          <td className="py-3.5 px-4 text-center font-mono text-emerald-500">{row.won}</td>
                          <td className="py-3.5 px-4 text-center font-mono text-rose-500">{row.lost}</td>
                          <td className="py-3.5 px-4 text-center font-mono font-black text-cricket-green dark:text-emerald-400 text-sm">{row.points}</td>
                          <td className="py-3.5 px-4 text-center font-mono text-slate-500 dark:text-slate-400">{row.nrr}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          {/* Fixtures list grid */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
              <ListCollapse className="h-4.5 w-4.5 text-cricket-green" />
              Scheduled Fixtures & Venues
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {selectedSeries.fixtures.map((fixture) => (
                <div key={fixture.id} className="glass-card p-4.5 rounded-2xl flex flex-col justify-between hover:scale-[1.01] transition-transform">
                  <div className="flex justify-between items-center text-[10px] font-bold border-b border-slate-200/40 dark:border-slate-800/30 pb-2 mb-3">
                    <span className="text-slate-400 uppercase tracking-widest">{fixture.match}</span>
                    <span className="px-2 py-0.5 rounded bg-cricket-gold/15 text-cricket-gold uppercase">{fixture.status}</span>
                  </div>

                  <div className="flex items-center justify-between py-1 text-sm font-extrabold">
                    <span className="text-slate-900 dark:text-white">{fixture.team1}</span>
                    <span className="text-slate-400 text-xs font-normal">vs</span>
                    <span className="text-slate-900 dark:text-white">{fixture.team2}</span>
                  </div>

                  <div className="mt-4 pt-3.5 border-t border-slate-200/40 dark:border-slate-800/30 space-y-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    <div className="flex items-center gap-1 leading-none">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" />
                      <span>{fixture.venue}</span>
                    </div>
                    <div className="flex justify-between leading-none pt-0.5">
                      <span>{fixture.date}</span>
                      <span className="text-cricket-green dark:text-emerald-400">{fixture.time}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Columns: Upcoming series overview list */}
        <div className="lg:col-span-1 space-y-6">
          <div className="glass-card p-5 rounded-3xl">
            <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider mb-5 border-b border-slate-200/50 dark:border-slate-800/40 pb-2 flex items-center gap-1.5">
              <Award className="h-4.5 w-4.5 text-cricket-gold" />
              Scheduled Upcoming Series
            </h3>

            <div className="space-y-4">
              {tournaments.upcoming.map((up) => (
                <div
                  key={up.id}
                  className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800/50 space-y-2.5"
                >
                  <div>
                    <h4 className="font-extrabold text-sm text-slate-900 dark:text-white leading-tight">{up.name}</h4>
                    <span className="text-[10px] text-slate-400 font-bold block mt-1">{up.duration}</span>
                  </div>
                  
                  <div className="flex justify-between items-center text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase pt-2 border-t border-dashed border-slate-200 dark:border-slate-800/80">
                    <span>{up.matchesCount} Matches</span>
                    <span className="text-cricket-green dark:text-emerald-400">{up.fixtures.length} Fixtures listed</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </motion.div>
  );
};

export default Tournaments;
