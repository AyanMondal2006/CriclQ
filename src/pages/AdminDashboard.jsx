import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useToast } from '../context/ToastContext';
import { useLanguage } from '../context/LanguageContext';
import { players, news, tournaments } from '../data/mockData';
import { Lock, FileText, UserPlus, CalendarPlus, LogOut, CheckCircle, Trash2, Edit } from 'lucide-react';

const AdminDashboard = () => {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [activeTab, setActiveTab] = useState('players');

  // Admin states
  const [adminPlayers, setAdminPlayers] = useState([...players]);
  const [adminNews, setAdminNews] = useState([...news]);

  // Form states
  const [playerName, setPlayerName] = useState('');
  const [playerCountry, setPlayerCountry] = useState('India');
  const [playerRole, setPlayerRole] = useState('Batsman');
  const [newsTitle, setNewsTitle] = useState('');
  const [newsContent, setNewsContent] = useState('');
  const [newsCategory, setNewsCategory] = useState('Match Report');

  const handleLogin = (e) => {
    e.preventDefault();
    if (email === 'admin@cricpulse.com' && password === 'admin123') {
      setIsAuthenticated(true);
      showToast("Access Granted. Signed in as administrator.", "milestone");
    } else {
      showToast("Invalid credentials. Try: admin@cricpulse.com / admin123", "wicket");
    }
  };

  const handleAddPlayer = (e) => {
    e.preventDefault();
    if (!playerName) {
      showToast("Please enter player name.", "info");
      return;
    }
    const newP = {
      id: playerName.toLowerCase().replace(/\s+/g, '-'),
      name: playerName,
      country: playerCountry,
      role: playerRole,
      avatarColor: 'from-purple-600 to-indigo-800',
      formats: ['ODI', 'T20'],
      stats: {
        Test: { matches: 0, runs: 0, avg: 0, sr: 0, hs: '-', centuries: 0, fifties: 0, wickets: 0, economy: 0 },
        ODI: { matches: 1, runs: 45, avg: 45.0, sr: 95.0, hs: '45', centuries: 0, fifties: 0, wickets: 0, economy: 6.0 },
        T20: { matches: 0, runs: 0, avg: 0, sr: 0, hs: '-', centuries: 0, fifties: 0, wickets: 0, economy: 0 }
      },
      careerTimeline: [{ year: '2026', event: 'First Callup', description: 'Selected by selectors for international tours.' }],
      recentScores: []
    };

    setAdminPlayers(prev => [newP, ...prev]);
    setPlayerName('');
    showToast(`Successfully recruited: ${playerName}`, 'four');
  };

  const handleAddNews = (e) => {
    e.preventDefault();
    if (!newsTitle || !newsContent) {
      showToast("Please enter title and content.", "info");
      return;
    }
    const newArticle = {
      id: Date.now(),
      title: newsTitle,
      category: newsCategory,
      summary: newsContent.substring(0, 100) + '...',
      content: newsContent,
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
      readTime: '3 min read',
      likes: 0,
      author: 'Admin Editor'
    };

    setAdminNews(prev => [newArticle, ...prev]);
    setNewsTitle('');
    setNewsContent('');
    showToast(`Published article: "${newsTitle.substring(0, 20)}..."`, 'milestone');
  };

  const handleDeletePlayer = (id) => {
    setAdminPlayers(prev => prev.filter(p => p.id !== id));
    showToast("Player removed from catalog.", "info");
  };

  const handleDeleteNews = (id) => {
    setAdminNews(prev => prev.filter(n => n.id !== id));
    showToast("Article deleted from feeds.", "info");
  };

  if (!isAuthenticated) {
    return (
      <div className="max-w-md mx-auto my-20 px-6 py-10 glass-card rounded-3xl shadow-2xl border border-slate-200/50 dark:border-slate-800/50">
        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-cricket-green/10 rounded-full flex items-center justify-center text-cricket-green mx-auto mb-3">
            <Lock className="h-6 w-6" />
          </div>
          <h2 className="text-xl font-black text-slate-900 dark:text-white">Admin Authentication</h2>
          <p className="text-xs text-slate-400 mt-1">Access restricted to tournament officers</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Username</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@cricpulse.com"
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl py-2 px-3 text-sm focus:outline-none focus:border-cricket-green"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl py-2 px-3 text-sm focus:outline-none focus:border-cricket-green"
              required
            />
          </div>
          <button
            type="submit"
            className="w-full py-3 bg-cricket-green hover:bg-cricket-green-light text-white font-bold rounded-xl text-xs uppercase tracking-widest shadow-md transition-all mt-4"
          >
            Authenticate Token
          </button>
        </form>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full"
    >
      {/* Header bar */}
      <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-800 pb-5 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white m-0">Admin Management Portal</h1>
          <p className="text-xs text-slate-400 mt-1">Manage database objects, players lists, and news articles feeds.</p>
        </div>
        <button
          onClick={() => setIsAuthenticated(false)}
          className="flex items-center gap-1 px-4 py-2 bg-rose-500/10 hover:bg-rose-500 hover:text-white text-rose-500 font-bold text-xs uppercase rounded-xl transition-all border border-rose-500/10"
        >
          <LogOut className="h-4 w-4" /> Revoke Auth
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-200 dark:border-slate-800 pb-3 mb-6">
        <button
          onClick={() => setActiveTab('players')}
          className={`px-4.5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
            activeTab === 'players' ? 'bg-cricket-green text-white shadow-sm' : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          Recruit Players
        </button>
        <button
          onClick={() => setActiveTab('news')}
          className={`px-4.5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
            activeTab === 'news' ? 'bg-cricket-green text-white shadow-sm' : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          Publish News
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left column: CRUD list */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-base font-bold text-slate-950 dark:text-white uppercase tracking-wider border-b border-slate-200/50 dark:border-slate-800/40 pb-3 mb-4">
            Catalogs Database Listings
          </h2>

          {activeTab === 'players' ? (
            <div className="space-y-3">
              {adminPlayers.map((player) => (
                <div key={player.id} className="glass-card p-4 rounded-xl flex items-center justify-between border border-slate-200/20 dark:border-slate-800/20">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${player.avatarColor} flex items-center justify-center font-bold text-white text-xs`}>
                      {player.name[0]}
                    </div>
                    <div>
                      <span className="font-extrabold text-sm text-slate-900 dark:text-white">{player.name}</span>
                      <span className="block text-[10px] text-slate-400 font-bold">{player.role} • {player.country}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDeletePlayer(player.id)}
                    className="p-2 bg-rose-500/10 text-rose-500 rounded-xl hover:bg-rose-500 hover:text-white transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {adminNews.map((article) => (
                <div key={article.id} className="glass-card p-4 rounded-xl flex items-center justify-between border border-slate-200/20 dark:border-slate-800/20">
                  <div>
                    <span className="font-extrabold text-sm text-slate-900 dark:text-white line-clamp-1">{article.title}</span>
                    <span className="block text-[10px] text-slate-400 font-bold mt-0.5">{article.category} • {article.date}</span>
                  </div>
                  <button
                    onClick={() => handleDeleteNews(article.id)}
                    className="p-2 bg-rose-500/10 text-rose-500 rounded-xl hover:bg-rose-500 hover:text-white transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right column: Editor CRUD Form */}
        <div className="lg:col-span-1">
          {activeTab === 'players' ? (
            <div className="glass-card p-5 rounded-3xl">
              <h2 className="text-sm font-bold text-slate-950 dark:text-white uppercase tracking-wider mb-4 border-b border-slate-200/50 dark:border-slate-800/40 pb-2 flex items-center gap-1.5">
                <UserPlus className="h-5 w-5 text-cricket-green" /> Recruitment form
              </h2>
              <form onSubmit={handleAddPlayer} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Player Full Name</label>
                  <input
                    type="text"
                    value={playerName}
                    onChange={(e) => setPlayerName(e.target.value)}
                    placeholder="E.g. Rishabh Pant"
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl py-2 px-3 text-xs focus:outline-none focus:border-cricket-green"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Country</label>
                  <select
                    value={playerCountry}
                    onChange={(e) => setPlayerCountry(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl py-2 px-3 text-xs focus:outline-none focus:border-cricket-green font-semibold"
                  >
                    <option value="India">India</option>
                    <option value="Australia">Australia</option>
                    <option value="England">England</option>
                    <option value="Pakistan">Pakistan</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Role Type</label>
                  <select
                    value={playerRole}
                    onChange={(e) => setPlayerRole(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl py-2 px-3 text-xs focus:outline-none focus:border-cricket-green font-semibold"
                  >
                    <option value="Batsman">Batsman</option>
                    <option value="Bowler">Bowler</option>
                    <option value="All-rounder">All-rounder</option>
                  </select>
                </div>
                <button type="submit" className="w-full py-2.5 bg-cricket-green hover:bg-cricket-green-light text-white font-bold rounded-xl text-xs uppercase transition-all shadow-sm">
                  Add Player Profile
                </button>
              </form>
            </div>
          ) : (
            <div className="glass-card p-5 rounded-3xl">
              <h2 className="text-sm font-bold text-slate-950 dark:text-white uppercase tracking-wider mb-4 border-b border-slate-200/50 dark:border-slate-800/40 pb-2 flex items-center gap-1.5">
                <FileText className="h-5 w-5 text-cricket-gold animate-pulse" /> News Editor
              </h2>
              <form onSubmit={handleAddNews} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Article Headline</label>
                  <input
                    type="text"
                    value={newsTitle}
                    onChange={(e) => setNewsTitle(e.target.value)}
                    placeholder="Enter headline..."
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl py-2 px-3 text-xs focus:outline-none focus:border-cricket-green"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-2">News Category</label>
                  <select
                    value={newsCategory}
                    onChange={(e) => setNewsCategory(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl py-2 px-3 text-xs focus:outline-none focus:border-cricket-green font-semibold"
                  >
                    <option value="Match Report">Match Report</option>
                    <option value="Player News">Player News</option>
                    <option value="Series Update">Series Update</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Content Editor (Mock Rich-Text)</label>
                  <textarea
                    value={newsContent}
                    onChange={(e) => setNewsContent(e.target.value)}
                    placeholder="Type article content..."
                    className="w-full h-32 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl py-2.5 px-3 text-xs focus:outline-none focus:border-cricket-green"
                  />
                </div>
                <button type="submit" className="w-full py-2.5 bg-cricket-green hover:bg-cricket-green-light text-white font-bold rounded-xl text-xs uppercase transition-all shadow-sm">
                  Publish News Article
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default AdminDashboard;
