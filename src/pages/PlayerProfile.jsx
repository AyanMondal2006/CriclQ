import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { players } from '../data/mockData';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, LineChart, Line, CartesianGrid } from 'recharts';
import { ArrowLeft, Award, Calendar, BookOpen, Star, Sparkles, TrendingUp, Info, Flame, Trophy } from 'lucide-react';

const PlayerProfile = () => {
  const { id } = useParams();
  const player = players.find(p => p.id === id) || players[0];

  const [activeTab, setActiveTab] = useState(player.formats[0]);

  const stats = player.stats[activeTab] || {};

  // Formats data for Recharts Bar Chart
  const formatsChartData = player.performanceData;

  // Recent scores for Recharts Line Chart
  const recentScoresData = player.recentScores;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full"
    >
      {/* Back button */}
      <div className="mb-6">
        <Link
          to="/players"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-cricket-green dark:hover:text-emerald-400 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Players Directory
        </Link>
      </div>

      {/* Hero Profile Block */}
      <section className="glass-card rounded-3xl p-6 md:p-8 mb-8 relative overflow-hidden">
        {/* Glow backdrop */}
        <div className={`absolute top-0 right-0 w-80 h-full bg-gradient-to-l ${player.avatarColor} opacity-10 blur-[80px]`}></div>

        <div className="flex flex-col md:flex-row items-center md:items-start gap-8 z-10 relative">
          {/* Avatar Graphic */}
          <div className={`w-28 h-28 md:w-36 md:h-36 rounded-2xl bg-gradient-to-br ${player.avatarColor} flex items-center justify-center shadow-lg`}>
            <span className="text-5xl md:text-6xl font-extrabold text-white/20 select-none uppercase tracking-wider">
              {player.name.split(' ').map(n=>n[0]).join('')}
            </span>
          </div>

          {/* Player details */}
          <div className="flex-1 text-center md:text-left flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5">
              <span className="px-3 py-1.5 rounded-full bg-cricket-green/20 border border-cricket-green text-cricket-green-light dark:text-emerald-400 text-xs font-bold uppercase tracking-wider">
                {player.role}
              </span>
              <span className="px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-bold">
                🏏 {player.battingHand}
              </span>
            </div>

            <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight m-0 leading-tight">
              {player.name}
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm font-semibold tracking-wider uppercase m-0">
              National Player • {player.country}
            </p>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-2 max-w-md text-left text-xs font-medium text-slate-500 dark:text-slate-400">
              <div>
                <span className="block text-slate-400 uppercase font-semibold text-[10px]">Bowling Style</span>
                <span className="text-slate-800 dark:text-slate-200">{player.bowlingStyle}</span>
              </div>
              <div>
                <span className="block text-slate-400 uppercase font-semibold text-[10px]">Birthplace</span>
                <span className="text-slate-800 dark:text-slate-200">{player.birthPlace}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stat Format Navigation Tabs */}
      <div className="flex gap-2 border-b border-slate-200 dark:border-slate-800/80 pb-3 mb-6">
        {player.formats.map((format) => (
          <button
            key={format}
            onClick={() => setActiveTab(format)}
            className={`px-5 py-2.5 rounded-xl text-sm font-bold tracking-wide transition-all ${
              activeTab === format
                ? 'bg-cricket-green text-white shadow-sm shadow-cricket-green/30'
                : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-white'
            }`}
          >
            {format} Stats
          </button>
        ))}
      </div>

      {/* Grid: Stat Cards (Glassmorphism Cards) */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        
        {/* Runs Card */}
        <div className="glass-card p-5 rounded-2xl flex flex-col justify-between">
          <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest block mb-2">Matches Played</span>
          <span className="text-3xl font-black font-mono text-slate-800 dark:text-white leading-none">{stats.matches || '0'}</span>
          <span className="text-[10px] text-slate-400 mt-2 font-semibold flex items-center gap-1">
            <Calendar className="h-3 w-3" /> Career matches in {activeTab}
          </span>
        </div>

        {/* Avg / Wickets Card */}
        <div className="glass-card p-5 rounded-2xl flex flex-col justify-between">
          {player.role === 'Bowler' ? (
            <>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest block mb-2">Wickets Taken</span>
              <span className="text-3xl font-black font-mono text-cricket-green dark:text-emerald-400 leading-none">{stats.wickets || '0'}</span>
              <span className="text-[10px] text-slate-400 mt-2 font-semibold flex items-center gap-1">
                <Award className="h-3 w-3" /> Wkt Average: {stats.avg}
              </span>
            </>
          ) : (
            <>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest block mb-2">Batting Average</span>
              <span className="text-3xl font-black font-mono text-cricket-green dark:text-emerald-400 leading-none">{stats.avg || '0.00'}</span>
              <span className="text-[10px] text-slate-400 mt-2 font-semibold flex items-center gap-1">
                <TrendingUp className="h-3 w-3" /> Consistent performance
              </span>
            </>
          )}
        </div>

        {/* Strike Rate / Economy Card */}
        <div className="glass-card p-5 rounded-2xl flex flex-col justify-between">
          {player.role === 'Bowler' ? (
            <>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest block mb-2">Economy Rate</span>
              <span className="text-3xl font-black font-mono text-slate-800 dark:text-white leading-none">{stats.economy || '0.00'}</span>
              <span className="text-[10px] text-slate-400 mt-2 font-semibold flex items-center gap-1">
                <Info className="h-3 w-3" /> Runs per over conceded
              </span>
            </>
          ) : (
            <>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest block mb-2">Strike Rate</span>
              <span className="text-3xl font-black font-mono text-slate-800 dark:text-white leading-none">{stats.sr || '0.00'}</span>
              <span className="text-[10px] text-slate-400 mt-2 font-semibold flex items-center gap-1">
                <Flame className="h-3 w-3" /> Runs per 100 balls faced
              </span>
            </>
          )}
        </div>

        {/* Centuries / Milestones Card */}
        <div className="glass-card p-5 rounded-2xl flex flex-col justify-between">
          {player.role === 'Bowler' ? (
            <>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest block mb-2">Best Bowl (BBI)</span>
              <span className="text-3xl font-black font-mono text-cricket-gold leading-none">{stats.hs || 'N/A'}</span>
              <span className="text-[10px] text-slate-400 mt-2 font-semibold flex items-center gap-1">
                <Star className="h-3 w-3" /> Career best figure
              </span>
            </>
          ) : (
            <>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest block mb-2">Centuries / 50s</span>
              <span className="text-3xl font-black font-mono text-cricket-gold leading-none">
                {stats.centuries} <span className="text-slate-400 text-lg font-normal">/</span> {stats.fifties}
              </span>
              <span className="text-[10px] text-slate-400 mt-2 font-semibold flex items-center gap-1">
                <Trophy className="h-3 w-3" /> Major milestones crossed
              </span>
            </>
          )}
        </div>

      </section>

      {/* Grid: Charts Section */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        
        {/* Chart 1: Format Performance Comparison (Bar Chart) */}
        <div className="glass-card p-6 rounded-2xl">
          <h2 className="text-lg font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-cricket-green" />
            Format Performance Metrics
          </h2>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={formatsChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="format" stroke="#94a3b8" fontSize={12} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(10, 22, 40, 0.95)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '8px',
                    color: '#fff'
                  }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                {player.role === 'Bowler' ? (
                  <>
                    <Bar name="Wickets Taken" dataKey="wickets" fill="#1a6b3c" radius={[4, 4, 0, 0]} />
                    <Bar name="Economy Rate" dataKey="economy" fill="#f0a500" radius={[4, 4, 0, 0]} />
                  </>
                ) : (
                  <>
                    <Bar name="Batting Average" dataKey="average" fill="#1a6b3c" radius={[4, 4, 0, 0]} />
                    <Bar name="Centuries Scored" dataKey="centuries" fill="#f0a500" radius={[4, 4, 0, 0]} />
                  </>
                )}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Recent Performance Timeline (Line Chart) */}
        <div className="glass-card p-6 rounded-2xl">
          <h2 className="text-lg font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-cricket-gold" />
            Recent Match Performance Trace
          </h2>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={recentScoresData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="match" stroke="#94a3b8" fontSize={12} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(10, 22, 40, 0.95)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '8px',
                    color: '#fff'
                  }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                {player.role === 'Bowler' ? (
                  <>
                    <Line name="Wickets Captured" type="monotone" dataKey="wickets" stroke="#1a6b3c" strokeWidth={3} activeDot={{ r: 6 }} />
                    <Line name="Runs Conceded" type="monotone" dataKey="runsConceded" stroke="#f0a500" strokeWidth={2} />
                  </>
                ) : (
                  <Line name="Runs Scored" type="monotone" dataKey="runs" stroke="#1a6b3c" strokeWidth={3} activeDot={{ r: 6 }} />
                )}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

      </section>

      {/* Career Timeline Section */}
      <section className="glass-card p-6 md:p-8 rounded-3xl">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-8 flex items-center gap-2 border-b border-slate-200/50 dark:border-slate-800/40 pb-4">
          <BookOpen className="h-5.5 w-5.5 text-cricket-green" />
          Career Milestones & Timeline
        </h2>
        
        {/* Timeline Trace */}
        <div className="relative border-l border-slate-200 dark:border-slate-800 ml-4 space-y-8">
          {player.careerTimeline.map((item, idx) => (
            <div key={idx} className="relative pl-8">
              {/* Wicket Node Icon */}
              <div className="absolute -left-3.5 top-1.5 flex items-center justify-center w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-900 border-2 border-cricket-gold text-cricket-gold shadow-md">
                <span className="text-[10px] font-black">{item.year}</span>
              </div>
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white text-base leading-none">{item.event}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 max-w-3xl leading-relaxed">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

    </motion.div>
  );
};

export default PlayerProfile;
