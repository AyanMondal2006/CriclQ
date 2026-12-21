import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { rankings } from '../data/mockData';
import { ChevronUp, ChevronDown, Award, Sparkles, BarChart2 } from 'lucide-react';

const Formats = ["Test", "ODI", "T20"];
const Categories = ["Batsmen", "Bowlers", "All-rounders"];

const Rankings = () => {
  const [activeFormat, setActiveFormat] = useState('Test');
  const [activeCategory, setActiveCategory] = useState('Batsmen');

  // Safely index rankings database
  const rankingsData = rankings.Men[activeFormat]?.[activeCategory] || [];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full"
    >
      {/* Title */}
      <div className="border-b border-slate-200 dark:border-slate-800 pb-5 mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white m-0 flex items-center gap-2">
          <BarChart2 className="h-7 w-7 text-cricket-green" />
          Official ICC Player Rankings
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1.5 text-sm">
          Check the official ICC standings for batsmen, bowlers, and all-rounders across Test, ODI, and T20 formats.
        </p>
      </div>

      {/* Tabs Row 1: Formats */}
      <div className="flex gap-2 mb-6 border-b border-slate-200 dark:border-slate-800/80 pb-3">
        {Formats.map((format) => (
          <button
            key={format}
            onClick={() => { setActiveFormat(format); }}
            className={`px-5 py-2.5 rounded-xl text-sm font-bold tracking-wide transition-all ${
              activeFormat === format
                ? 'bg-cricket-green text-white shadow-md shadow-cricket-green/20'
                : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-white'
            }`}
          >
            {format} Standing
          </button>
        ))}
      </div>

      {/* Tabs Row 2: Categories */}
      <div className="flex flex-wrap gap-2 mb-8 bg-slate-100 dark:bg-slate-950/40 p-1.5 rounded-2xl border border-slate-200/50 dark:border-slate-800/40">
        {Categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`flex-1 min-w-[100px] text-center px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
              activeCategory === cat
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Table Rankings Container */}
      <div className="glass-card rounded-3xl overflow-hidden shadow-lg border border-slate-200/50 dark:border-slate-800/50">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200/80 dark:border-slate-800/80 text-slate-500 dark:text-slate-400 font-bold uppercase text-[10px] tracking-wider">
                <th className="py-4 px-6 text-center w-20">Rank</th>
                <th className="py-4 px-6">Player</th>
                <th className="py-4 px-6">Country</th>
                <th className="py-4 px-6 text-center w-36">Rating</th>
                <th className="py-4 px-6 text-center w-28">Trend</th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence mode="popLayout">
                {rankingsData.map((row, idx) => (
                  <motion.tr
                    key={row.player}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="border-b border-slate-100 dark:border-slate-800/30 hover:bg-slate-50/50 dark:hover:bg-slate-900/10 font-semibold transition-colors duration-200"
                  >
                    {/* Rank Node */}
                    <td className="py-4 px-6 text-center">
                      <span className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-black font-mono ${
                        row.rank === 1
                          ? 'bg-cricket-gold text-slate-950'
                          : row.rank === 2
                          ? 'bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-300'
                          : row.rank === 3
                          ? 'bg-amber-600/20 text-amber-600'
                          : 'text-slate-500'
                      }`}>
                        {row.rank}
                      </span>
                    </td>

                    {/* Name */}
                    <td className="py-4 px-6 text-slate-950 dark:text-white font-extrabold flex items-center gap-2">
                      {row.rank === 1 && <Award className="h-4.5 w-4.5 text-cricket-gold animate-bounce" />}
                      {row.player}
                    </td>

                    {/* Country */}
                    <td className="py-4 px-6 text-slate-500 dark:text-slate-400 font-bold">
                      {row.country}
                    </td>

                    {/* Rating */}
                    <td className="py-4 px-6 text-center font-mono font-black text-cricket-green dark:text-emerald-400">
                      {row.rating}
                    </td>

                    {/* Change indicator */}
                    <td className="py-4 px-6 text-center">
                      <div className="flex items-center justify-center">
                        {row.change === 'up' ? (
                          <span className="inline-flex items-center gap-0.5 px-2 py-1 rounded-full bg-emerald-500/10 text-emerald-500 text-[10px] uppercase font-bold tracking-wider">
                            <ChevronUp className="h-3 w-3 stroke-[3px]" /> Up
                          </span>
                        ) : row.change === 'down' ? (
                          <span className="inline-flex items-center gap-0.5 px-2 py-1 rounded-full bg-red-500/10 text-red-500 text-[10px] uppercase font-bold tracking-wider">
                            <ChevronDown className="h-3 w-3 stroke-[3px]" /> Down
                          </span>
                        ) : (
                          <span className="text-slate-400 text-xs font-bold font-mono">-</span>
                        )}
                      </div>
                    </td>

                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      </div>

      {/* Standings detail info banner */}
      <div className="mt-8 p-4 rounded-2xl bg-indigo-950/20 border border-indigo-900/40 text-slate-400 text-xs font-semibold flex items-center gap-3">
        <Sparkles className="h-5 w-5 text-cricket-gold shrink-0 animate-pulse" />
        <span>Rankings are updated dynamically by the ICC Match Referees following each concluded series format in the calendar cycle.</span>
      </div>

    </motion.div>
  );
};

export default Rankings;
