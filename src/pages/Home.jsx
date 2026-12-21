import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { initialLiveMatch, news, players, tournaments } from '../data/mockData';
import { ArrowRight, Calendar, Flame, Play, Trophy, Users, Scale, Star, BarChart2, Shield, Zap } from 'lucide-react';

const Home = () => {
  const featuredNews = news.slice(0, 3);
  const topPlayers = players.slice(0, 4);
  const nextMatch = tournaments.active[0].fixtures[0];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex flex-col w-full pb-16"
    >
      {/* Live Match Ticker */}
      <div className="w-full bg-slate-900 border-y border-slate-800 py-2.5 overflow-hidden select-none transition-colors duration-300">
        <div className="animate-marquee flex gap-12 text-sm font-semibold text-white items-center">
          {/* Ticker Item 1 */}
          <Link to="/live-scores" className="flex items-center gap-3 hover:text-cricket-gold transition-colors shrink-0">
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-red-600 text-[10px] uppercase font-bold text-white tracking-widest live-pulse">
              Live
            </span>
            <span className="text-slate-300">T20 Match:</span>
            <span>{initialLiveMatch.teams.homeCode} {initialLiveMatch.homeScore.runs}/{initialLiveMatch.homeScore.wickets} vs {initialLiveMatch.teams.awayCode} {initialLiveMatch.awayScore.runs}/{initialLiveMatch.awayScore.wickets} ({initialLiveMatch.awayScore.overs} ov)</span>
            <span className="text-cricket-gold text-xs font-semibold">{initialLiveMatch.status}</span>
          </Link>
          
          {/* Ticker Item 2 */}
          <div className="flex items-center gap-2 text-slate-400 shrink-0">
            <Trophy className="h-4 w-4 text-cricket-gold" />
            <span>T20 World Cup 2026: Points Table active</span>
          </div>

          {/* Ticker Item 3 */}
          <div className="flex items-center gap-3 shrink-0">
            <span className="px-1.5 py-0.5 rounded bg-slate-800 text-[10px] uppercase font-bold text-slate-300">Info</span>
            <span>Upcoming: IND vs AUS - June 12, 19:30 IST</span>
            <span className="text-emerald-400 font-semibold">Live stream starts soon</span>
          </div>

          {/* Duplicate for infinite loop effect */}
          <Link to="/live-scores" className="flex items-center gap-3 hover:text-cricket-gold transition-colors shrink-0">
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-red-600 text-[10px] uppercase font-bold text-white tracking-widest live-pulse">
              Live
            </span>
            <span className="text-slate-300">T20 Match:</span>
            <span>{initialLiveMatch.teams.homeCode} {initialLiveMatch.homeScore.runs}/{initialLiveMatch.homeScore.wickets} vs {initialLiveMatch.teams.awayCode} {initialLiveMatch.awayScore.runs}/{initialLiveMatch.awayScore.wickets} ({initialLiveMatch.awayScore.overs} ov)</span>
            <span className="text-cricket-gold text-xs font-semibold">{initialLiveMatch.status}</span>
          </Link>

          <div className="flex items-center gap-2 text-slate-400 shrink-0">
            <Trophy className="h-4 w-4 text-cricket-gold" />
            <span>T20 World Cup 2026: Points Table active</span>
          </div>
        </div>
      </div>

      {/* Hero Section */}
      <section className="relative w-full overflow-hidden min-h-[460px] md:min-h-[540px] flex items-center bg-[#0a1628] border-b border-slate-200/10 transition-all">
        {/* Stadium lighting bg */}
        <div className="absolute inset-0 stadium-overlay z-0"></div>
        <div className="absolute top-[-20%] left-[10%] w-[500px] h-[500px] rounded-full bg-cricket-green/10 blur-[120px]"></div>
        <div className="absolute bottom-[-10%] right-[5%] w-[500px] h-[500px] rounded-full bg-cricket-gold/10 blur-[120px]"></div>

        {/* Floating cricket balls */}
        <div className="absolute right-[8%] top-[12%] opacity-30 animate-float">
          <svg viewBox="0 0 80 80" className="w-16 h-16" fill="none">
            <circle cx="40" cy="40" r="38" fill="#c0392b" stroke="#922b21" strokeWidth="2"/>
            <path d="M40 4 Q55 20 55 40 Q55 60 40 76" stroke="#f5cba7" strokeWidth="2.5" fill="none"/>
            <path d="M40 4 Q25 20 25 40 Q25 60 40 76" stroke="#f5cba7" strokeWidth="2.5" fill="none"/>
            <path d="M4 40 Q20 55 40 55 Q60 55 76 40" stroke="#f5cba7" strokeWidth="2.5" fill="none"/>
          </svg>
        </div>
        <div className="absolute left-[6%] bottom-[18%] opacity-20 animate-float-slow">
          <svg viewBox="0 0 60 60" className="w-12 h-12" fill="none">
            <circle cx="30" cy="30" r="28" fill="#c0392b" stroke="#922b21" strokeWidth="1.5"/>
            <path d="M30 3 Q43 15 43 30 Q43 45 30 57" stroke="#f5cba7" strokeWidth="2" fill="none"/>
            <path d="M30 3 Q17 15 17 30 Q17 45 30 57" stroke="#f5cba7" strokeWidth="2" fill="none"/>
          </svg>
        </div>

        {/* Stadium light flares */}
        <div className="absolute top-8 left-[10%] md:left-[22%] flex gap-6 opacity-20">
          <div className="w-14 h-2.5 bg-white blur-md transform -rotate-45"></div>
          <div className="w-14 h-2.5 bg-white blur-md transform -rotate-45"></div>
          <div className="w-14 h-2.5 bg-white blur-md transform -rotate-45"></div>
        </div>
        <div className="absolute top-8 right-[10%] md:right-[22%] flex gap-6 opacity-20">
          <div className="w-14 h-2.5 bg-white blur-md transform rotate-45"></div>
          <div className="w-14 h-2.5 bg-white blur-md transform rotate-45"></div>
          <div className="w-14 h-2.5 bg-white blur-md transform rotate-45"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 z-10 w-full text-center md:text-left py-12">
          <div className="grid grid-cols-1 md:grid-cols-2 items-center gap-10">
            
            {/* Hero Left */}
            <motion.div
              initial={{ x: -30, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.1, duration: 0.5 }}
              className="flex flex-col gap-6"
            >
              <div className="inline-flex self-center md:self-start items-center gap-2 px-3 py-1.5 rounded-full bg-cricket-green/20 border border-cricket-green text-cricket-green-light dark:text-emerald-400 font-bold text-xs uppercase tracking-wider">
                <Flame className="h-4 w-4" />
                Champions Trophy Coming Soon
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-tight m-0">
                Experience Cricket <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-cricket-gold via-yellow-400 to-emerald-400">
                  Like Never Before
                </span>
              </h1>
              <p className="text-slate-300 text-base md:text-lg max-w-lg leading-relaxed m-0">
                Live match updates, in-depth player statistics, analytics dashboards, upcoming tournaments, and real-time alerts. All in one place.
              </p>
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-4">
                <Link
                  to="/live-scores"
                  className="px-6 py-3.5 bg-cricket-green hover:bg-cricket-green-light text-white font-bold rounded-xl shadow-lg shadow-cricket-green/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2 text-sm tracking-wide"
                >
                  <Play className="h-4 w-4 fill-white text-white" />
                  Watch Live Match
                </Link>
                <Link
                  to="/players"
                  className="px-6 py-3.5 bg-slate-900/50 hover:bg-slate-900 border border-slate-700 text-white font-bold rounded-xl hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2 text-sm tracking-wide"
                >
                  <Users className="h-4 w-4" />
                  Explore Players
                </Link>
              </div>
            </motion.div>

            {/* Hero Right: Interactive Live Match Preview Block */}
            <motion.div
              initial={{ x: 30, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="w-full max-w-md mx-auto"
            >
              <div className="glass-card border border-white/10 text-white p-6 rounded-2xl shadow-2xl relative overflow-hidden backdrop-blur-md">
                {/* Glowing status */}
                <div className="absolute top-0 right-0 p-3">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-red-500/20 text-red-500 border border-red-500/30 text-[10px] uppercase font-bold tracking-widest live-pulse">
                    Live
                  </span>
                </div>

                <div className="text-center border-b border-white/10 pb-4 mb-4">
                  <span className="text-[11px] font-semibold uppercase tracking-widest text-cricket-gold">
                    ICC Men's T20 World Cup
                  </span>
                  <p className="text-xs text-slate-300 mt-1">Kensington Oval, Barbados</p>
                </div>

                {/* Score Grid */}
                <div className="flex justify-between items-center gap-4 py-4">
                  {/* Home Team */}
                  <div className="flex flex-col items-center flex-1">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-600 to-indigo-800 border-2 border-white/20 flex items-center justify-center font-bold text-white shadow-md">
                      IND
                    </div>
                    <span className="font-bold text-sm mt-2">India</span>
                    <span className="text-slate-400 text-xs mt-0.5">2nd Innings</span>
                  </div>

                  {/* Versus Area */}
                  <div className="flex flex-col items-center">
                    <span className="text-2xl font-black bg-gradient-to-br from-white to-slate-500 bg-clip-text text-transparent">VS</span>
                    <span className="text-xs px-2 py-0.5 rounded bg-slate-800 border border-white/5 text-slate-400 mt-2 font-mono">Overs: {initialLiveMatch.overs}</span>
                  </div>

                  {/* Away Team */}
                  <div className="flex flex-col items-center flex-1">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-yellow-400 to-amber-500 border-2 border-white/20 flex items-center justify-center font-bold text-slate-900 shadow-md">
                      AUS
                    </div>
                    <span className="font-bold text-sm mt-2">Australia</span>
                    <span className="text-slate-400 text-xs mt-0.5">183/7 (20 ov)</span>
                  </div>
                </div>

                {/* Active Scores */}
                <div className="bg-slate-950/40 border border-white/5 rounded-xl p-3.5 text-center mt-3 font-mono">
                  <p className="text-2xl font-extrabold text-white">
                    {initialLiveMatch.homeScore.runs} - {initialLiveMatch.homeScore.wickets}
                  </p>
                  <p className="text-xs text-cricket-gold mt-1 font-sans font-semibold">
                    {initialLiveMatch.status}
                  </p>
                </div>

                {/* Quick Link Button */}
                <div className="mt-5 text-center">
                  <Link
                    to="/live-scores"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-cricket-gold hover:text-white transition-all group"
                  >
                    View Ball-by-Ball Commentary
                    <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>

              </div>
            </motion.div>

          </div>
        </div>
      </section>

      {/* Main Content Sections */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 w-full flex flex-col gap-16">
        
        {/* Section: Upcoming Matches Grid */}
        <section className="w-full">
          <div className="flex items-center justify-between mb-8 border-b border-slate-200 dark:border-slate-800/80 pb-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
                <Calendar className="h-5 w-5 text-cricket-green" />
                Featured Upcoming Matches
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">Official tournament schedules and venue dates</p>
            </div>
            <Link to="/tournaments" className="text-sm font-bold text-cricket-green dark:text-emerald-400 hover:underline flex items-center gap-1.5">
              All Fixtures <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {tournaments.active[0].fixtures.map((fixture) => (
              <div
                key={fixture.id}
                className="glass-card p-5 rounded-2xl flex flex-col justify-between hover:scale-[1.01] transition-transform"
              >
                <div className="flex justify-between items-center text-xs border-b border-slate-200/50 dark:border-slate-800/40 pb-3 mb-3">
                  <span className="font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">{fixture.match}</span>
                  <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-500 font-bold uppercase">{fixture.status}</span>
                </div>

                <div className="flex justify-between items-center py-2">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center font-bold text-xs">
                      {fixture.team1[0]}
                    </div>
                    <span className="font-bold text-slate-800 dark:text-white">{fixture.team1}</span>
                  </div>
                  <span className="font-extrabold text-slate-400 text-xs">VS</span>
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-slate-800 dark:text-white">{fixture.team2}</span>
                    <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center font-bold text-xs">
                      {fixture.team2[0]}
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200/50 dark:border-slate-800/40 flex justify-between items-center text-xs text-slate-500 dark:text-slate-400 font-semibold">
                  <span>{fixture.venue}</span>
                  <span className="text-cricket-green dark:text-emerald-400">{fixture.date} • {fixture.time}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Section: Top Performers Carousel */}
        <section className="w-full">
          <div className="flex items-center justify-between mb-8 border-b border-slate-200 dark:border-slate-800/80 pb-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
                <Users className="h-5 w-5 text-cricket-green" />
                Featured Players
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">Current top performers globally</p>
            </div>
            <Link to="/players" className="text-sm font-bold text-cricket-green dark:text-emerald-400 hover:underline flex items-center gap-1.5">
              View All Players <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Horizontal scroll container with custom scrollbar styling */}
          <div className="flex gap-6 overflow-x-auto pb-4 pt-1 snap-x scrollbar-thin">
            {topPlayers.map((player) => (
              <div
                key={player.id}
                className="glass-card p-5 rounded-2xl w-72 shrink-0 snap-start flex flex-col justify-between group cursor-pointer hover:border-slate-400/30 dark:hover:border-slate-700/60"
              >
                <div>
                  {/* Avatar Banner */}
                  <div className={`w-full h-24 rounded-xl bg-gradient-to-br ${player.avatarColor} relative overflow-hidden flex items-center justify-center shadow-inner`}>
                    <span className="text-4xl font-extrabold text-white/20 select-none uppercase tracking-widest">{player.name.split(' ').map(n=>n[0]).join('')}</span>
                    <span className="absolute bottom-2 right-2 text-white font-extrabold text-sm tracking-wide bg-slate-900/60 px-2 py-0.5 rounded-full">{player.country}</span>
                  </div>

                  <h3 className="font-bold text-lg text-slate-900 dark:text-white mt-4 group-hover:text-cricket-gold transition-colors">{player.name}</h3>
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 tracking-wider uppercase mt-0.5">{player.role}</p>

                  <div className="grid grid-cols-2 gap-3 mt-4 text-center">
                    <div className="p-2 bg-slate-100/50 dark:bg-slate-900/40 rounded-xl border border-slate-200/30 dark:border-slate-800/40 font-mono">
                      <span className="block text-[10px] text-slate-500 dark:text-slate-400 font-sans uppercase font-semibold">Bat Avg</span>
                      <span className="font-bold text-sm text-slate-800 dark:text-slate-200">{player.stats.ODI?.avg || player.stats.T20?.avg || '-'}</span>
                    </div>
                    <div className="p-2 bg-slate-100/50 dark:bg-slate-900/40 rounded-xl border border-slate-200/30 dark:border-slate-800/40 font-mono">
                      <span className="block text-[10px] text-slate-500 dark:text-slate-400 font-sans uppercase font-semibold">{player.role === 'Bowler' ? 'Wickets' : 'ODI Runs'}</span>
                      <span className="font-bold text-sm text-slate-800 dark:text-slate-200">
                        {player.role === 'Bowler' ? player.stats.Test.wickets : player.stats.ODI.runs}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-200/50 dark:border-slate-800/40 text-center">
                  <Link
                    to={`/players/${player.id}`}
                    className="text-xs font-bold text-cricket-green dark:text-emerald-400 hover:text-cricket-gold dark:hover:text-cricket-gold transition-colors flex items-center justify-center gap-1"
                  >
                    View Stats Dashboard <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Section: Quick Actions */}
        <section className="w-full">
          <div className="flex items-center justify-between mb-8 border-b border-slate-200 dark:border-slate-800/80 pb-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
                <Zap className="h-5 w-5 text-cricket-gold" />
                Quick Actions
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">Jump straight into what you love</p>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { to: '/compare', icon: <Scale className="h-7 w-7" />, label: 'Compare Players', color: 'from-indigo-600 to-purple-700', bg: 'bg-indigo-500/10 dark:bg-indigo-900/20', border: 'border-indigo-200/50 dark:border-indigo-800/30', text: 'text-indigo-600 dark:text-indigo-400' },
              { to: '/fantasy', icon: <Trophy className="h-7 w-7" />, label: 'Fantasy XI', color: 'from-cricket-gold to-amber-500', bg: 'bg-amber-500/10 dark:bg-amber-900/20', border: 'border-amber-200/50 dark:border-amber-800/30', text: 'text-amber-600 dark:text-amber-400' },
              { to: '/quiz', icon: <Star className="h-7 w-7" />, label: 'Cricket Quiz', color: 'from-rose-500 to-pink-600', bg: 'bg-rose-500/10 dark:bg-rose-900/20', border: 'border-rose-200/50 dark:border-rose-800/30', text: 'text-rose-600 dark:text-rose-400' },
              { to: '/rankings', icon: <BarChart2 className="h-7 w-7" />, label: 'ICC Rankings', color: 'from-cricket-green to-emerald-600', bg: 'bg-emerald-500/10 dark:bg-emerald-900/20', border: 'border-emerald-200/50 dark:border-emerald-800/30', text: 'text-cricket-green dark:text-emerald-400' },
              { to: '/teams', icon: <Users className="h-7 w-7" />, label: 'Teams & Squads', color: 'from-sky-500 to-cyan-600', bg: 'bg-sky-500/10 dark:bg-sky-900/20', border: 'border-sky-200/50 dark:border-sky-800/30', text: 'text-sky-600 dark:text-sky-400' },
              { to: '/tournaments', icon: <Shield className="h-7 w-7" />, label: 'Tournaments', color: 'from-teal-500 to-green-600', bg: 'bg-teal-500/10 dark:bg-teal-900/20', border: 'border-teal-200/50 dark:border-teal-800/30', text: 'text-teal-600 dark:text-teal-400' },
            ].map(({ to, icon, label, color, bg, border, text }) => (
              <Link
                key={to}
                to={to}
                className={`glass-card p-5 rounded-2xl flex flex-col items-center gap-3 text-center border hover:scale-[1.04] transition-all cursor-pointer group ${bg} ${border}`}
              >
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${color} flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform`}>
                  {icon}
                </div>
                <span className={`text-xs font-bold ${text} leading-tight`}>{label}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* Section: Featured News */}
        <section className="w-full">
          <div className="flex items-center justify-between mb-8 border-b border-slate-200 dark:border-slate-800/80 pb-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
                <Trophy className="h-5 w-5 text-cricket-green" />
                Featured Editorial News
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">Match reports and professional insights</p>
            </div>
            <Link to="/news" className="text-sm font-bold text-cricket-green dark:text-emerald-400 hover:underline flex items-center gap-1.5">
              All News <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredNews.map((article) => (
              <article
                key={article.id}
                className="glass-card rounded-2xl flex flex-col justify-between hover:scale-[1.02] hover:shadow-lg transition-all"
              >
                <div className="p-5">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-500 dark:text-slate-400 mb-3">
                    <span className="px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800 font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wide">
                      {article.category}
                    </span>
                    <span>•</span>
                    <span>{article.date}</span>
                  </div>

                  <h3 className="font-bold text-base text-slate-900 dark:text-white line-clamp-2 hover:text-cricket-gold transition-colors">
                    <Link to="/news">{article.title}</Link>
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-2.5 line-clamp-3 leading-relaxed">
                    {article.summary}
                  </p>
                </div>

                <div className="px-5 py-4 border-t border-slate-200/50 dark:border-slate-800/40 flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-500 dark:text-slate-400">By {article.author}</span>
                  <span className="text-cricket-green dark:text-emerald-400">{article.readTime}</span>
                </div>
              </article>
            ))}
          </div>
        </section>

      </div>
    </motion.div>
  );
};

export default Home;
