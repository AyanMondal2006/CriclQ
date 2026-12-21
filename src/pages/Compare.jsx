import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { players } from '../data/mockData';
import { useLanguage } from '../context/LanguageContext';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Legend, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import { Scale, Users, Star, Award, TrendingUp } from 'lucide-react';

const Compare = () => {
  const { t } = useLanguage();
  const [player1Id, setPlayer1Id] = useState(players[0].id);
  const [player2Id, setPlayer2Id] = useState(players[1].id);
  const [format, setFormat] = useState('ODI');

  const p1 = useMemo(() => players.find(p => p.id === player1Id), [player1Id]);
  const p2 = useMemo(() => players.find(p => p.id === player2Id), [player2Id]);

  // Transform stat properties for Radar & Bar comparison
  const comparisonData = useMemo(() => {
    const s1 = p1.stats[format] || {};
    const s2 = p2.stats[format] || {};

    return [
      { subject: 'Batting Avg', A: s1.avg || 0, B: s2.avg || 0, fullMark: 100 },
      { subject: 'Strike Rate', A: (s1.sr || 0) / 2, B: (s2.sr || 0) / 2, fullMark: 100 }, // Scale down SR for visual harmony
      { subject: 'Centuries', A: (s1.centuries || 0) * 5, B: (s2.centuries || 0) * 5, fullMark: 100 }, // Scale milestones
      { subject: 'Half-Centuries', A: (s1.fifties || 0) * 2, B: (s2.fifties || 0) * 2, fullMark: 100 },
      { subject: 'Wickets', A: (s1.wickets || 0) * 1.5, B: (s2.wickets || 0) * 1.5, fullMark: 100 }
    ];
  }, [p1, p2, format]);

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
          <Scale className="h-7 w-7 text-cricket-green" />
          {t('compare')}
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1.5 text-sm">
          Select two players side-by-side and compare their career profiles across Test, ODI, and T20 matches.
        </p>
      </div>

      {/* Select Box Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 items-center bg-slate-100 dark:bg-slate-950/40 p-5 rounded-3xl border border-slate-200/50 dark:border-slate-800/40">
        
        {/* Player 1 Select */}
        <div>
          <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-2">First Player</label>
          <select
            value={player1Id}
            onChange={(e) => setPlayer1Id(e.target.value)}
            className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl py-2.5 px-3 text-sm focus:outline-none focus:border-cricket-green transition-all font-semibold"
          >
            {players.map(p => <option key={p.id} value={p.id}>{p.name} ({p.country})</option>)}
          </select>
        </div>

        {/* Format Select */}
        <div className="text-center">
          <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-2">Match Format</label>
          <div className="inline-flex gap-1 bg-white dark:bg-slate-900 p-1.5 rounded-xl border border-slate-200 dark:border-slate-800">
            {['Test', 'ODI', 'T20'].map((f) => (
              <button
                key={f}
                onClick={() => setFormat(f)}
                className={`px-4 py-2 rounded-lg text-xs font-bold uppercase transition-all ${
                  format === f
                    ? 'bg-cricket-green text-white shadow-sm'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Player 2 Select */}
        <div>
          <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-2">Second Player</label>
          <select
            value={player2Id}
            onChange={(e) => setPlayer2Id(e.target.value)}
            className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl py-2.5 px-3 text-sm focus:outline-none focus:border-cricket-green transition-all font-semibold"
          >
            {players.map(p => <option key={p.id} value={p.id}>{p.name} ({p.country})</option>)}
          </select>
        </div>

      </div>

      {/* Main Comparisons Dashboard */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Radar Metric Chart */}
        <div className="glass-card p-6 rounded-3xl">
          <h2 className="text-lg font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-2 border-b border-slate-200/50 dark:border-slate-800/40 pb-3">
            <Star className="h-5 w-5 text-cricket-gold" />
            Radar Metrics Overview
          </h2>
          <div className="h-[360px] w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="75%" data={comparisonData}>
                <PolarGrid stroke="rgba(255,255,255,0.05)" />
                <PolarAngleAxis dataKey="subject" stroke="#94a3b8" fontSize={11} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#64748b" fontSize={9} />
                <Radar name={p1.name} dataKey="A" stroke="#1a6b3c" fill="#1a6b3c" fillOpacity={0.25} />
                <Radar name={p2.name} dataKey="B" stroke="#f0a500" fill="#f0a500" fillOpacity={0.25} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Career Records Side-by-side Table */}
        <div className="glass-card p-6 rounded-3xl flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-2 border-b border-slate-200/50 dark:border-slate-800/40 pb-3">
              <Award className="h-5 w-5 text-cricket-green" />
              Side-by-Side {format} Statistics
            </h2>

            <div className="space-y-4">
              {/* Row: Name */}
              <div className="flex justify-between items-center text-sm font-bold border-b border-slate-100 dark:border-slate-800/30 pb-3">
                <span className="text-[#1a6b3c] font-black">{p1.name}</span>
                <span className="text-slate-400 text-xs uppercase font-bold tracking-wider">Metrics</span>
                <span className="text-[#f0a500] font-black">{p2.name}</span>
              </div>

              {/* Row: Role */}
              <div className="flex justify-between items-center text-xs font-semibold">
                <span className="text-slate-800 dark:text-slate-300">{p1.role}</span>
                <span className="text-slate-400 uppercase font-semibold text-[10px]">Role</span>
                <span className="text-slate-800 dark:text-slate-300">{p2.role}</span>
              </div>

              {/* Row: Country */}
              <div className="flex justify-between items-center text-xs font-semibold">
                <span className="text-slate-800 dark:text-slate-300">{p1.country}</span>
                <span className="text-slate-400 uppercase font-semibold text-[10px]">Country</span>
                <span className="text-slate-800 dark:text-slate-300">{p2.country}</span>
              </div>

              {/* Row: Runs */}
              <div className="flex justify-between items-center text-sm font-mono font-bold">
                <span className="text-slate-800 dark:text-slate-200">{p1.stats[format]?.runs || 0}</span>
                <span className="text-slate-400 font-sans uppercase font-bold text-[10px] tracking-wider">Runs</span>
                <span className="text-slate-800 dark:text-slate-200">{p2.stats[format]?.runs || 0}</span>
              </div>

              {/* Row: Avg */}
              <div className="flex justify-between items-center text-sm font-mono font-bold">
                <span className="text-slate-800 dark:text-slate-200">{p1.stats[format]?.avg || '0.00'}</span>
                <span className="text-slate-400 font-sans uppercase font-bold text-[10px] tracking-wider">Average</span>
                <span className="text-slate-800 dark:text-slate-200">{p2.stats[format]?.avg || '0.00'}</span>
              </div>

              {/* Row: SR */}
              <div className="flex justify-between items-center text-sm font-mono font-bold">
                <span className="text-slate-800 dark:text-slate-200">{p1.stats[format]?.sr || '0.00'}</span>
                <span className="text-slate-400 font-sans uppercase font-bold text-[10px] tracking-wider">Strike Rate</span>
                <span className="text-slate-800 dark:text-slate-200">{p2.stats[format]?.sr || '0.00'}</span>
              </div>

              {/* Row: Wickets */}
              <div className="flex justify-between items-center text-sm font-mono font-bold">
                <span className="text-slate-800 dark:text-slate-200">{p1.stats[format]?.wickets || 0}</span>
                <span className="text-slate-400 font-sans uppercase font-bold text-[10px] tracking-wider">Wickets</span>
                <span className="text-slate-800 dark:text-slate-200">{p2.stats[format]?.wickets || 0}</span>
              </div>

              {/* Row: Centuries */}
              <div className="flex justify-between items-center text-sm font-mono font-bold">
                <span className="text-slate-800 dark:text-slate-200">{p1.stats[format]?.centuries || 0}</span>
                <span className="text-slate-400 font-sans uppercase font-bold text-[10px] tracking-wider">Centuries</span>
                <span className="text-slate-800 dark:text-slate-200">{p2.stats[format]?.centuries || 0}</span>
              </div>

            </div>
          </div>

          <div className="mt-8 p-4 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-slate-200/20 dark:border-slate-800/40 text-xs text-slate-500 font-semibold flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-cricket-green" />
            <span>Select different formats to dynamically re-evaluate strike rates, averages, and wicket records.</span>
          </div>

        </div>

      </div>
    </motion.div>
  );
};

export default Compare;
