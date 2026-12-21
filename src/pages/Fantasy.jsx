import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { players } from '../data/mockData';
import { useToast } from '../context/ToastContext';
import { useLanguage } from '../context/LanguageContext';
import { Trophy, Coins, UserCheck, Award, Star, Trash2, Crown, Shield, Info, ChevronRight } from 'lucide-react';

// Credit pricing based on player stats
const getPlayerCredits = (p) => {
  if (p.role === 'Batsman') return Math.max(7.0, Math.min(11.0, parseFloat((8.5 + ((p.stats.ODI?.avg || 40) - 40) / 10).toFixed(1))));
  if (p.role === 'Bowler') return Math.max(7.0, Math.min(10.5, parseFloat((8.5 + ((p.stats.Test?.wickets || 80) - 80) / 50).toFixed(1))));
  return 9.5; // All-rounder
};

const getPlayerProjectedPoints = (p, isCaptain, isVC) => {
  let base;
  if (p.role === 'Batsman') base = Math.round((p.stats.ODI?.avg || 40) * 1.2 + (p.stats.T20?.sr || 120) * 0.1);
  else if (p.role === 'Bowler') base = Math.round((p.stats.Test?.wickets || 100) * 0.4 + 40);
  else base = 90;
  if (isCaptain) return base * 2;
  if (isVC) return Math.round(base * 1.5);
  return base;
};

const ROLE_COLORS = {
  Batsman: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
  Bowler: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
  'All-rounder': 'bg-cricket-gold/10 text-cricket-gold border-cricket-gold/20'
};

const Fantasy = () => {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const [selectedIds, setSelectedIds] = useState([]);
  const [captainId, setCaptainId] = useState(null);
  const [viceCaptainId, setViceCaptainId] = useState(null);
  const [roleFilter, setRoleFilter] = useState('All');

  // Enrich player listings with credit costs
  const fantasyPool = useMemo(() => {
    return players.map(p => ({
      ...p,
      credits: getPlayerCredits(p),
    }));
  }, []);

  const filteredPool = useMemo(() => {
    if (roleFilter === 'All') return fantasyPool;
    return fantasyPool.filter(p => p.role === roleFilter);
  }, [fantasyPool, roleFilter]);

  const selectedPlayers = useMemo(() => {
    return fantasyPool.filter(p => selectedIds.includes(p.id));
  }, [selectedIds, fantasyPool]);

  const totalCreditsUsed = useMemo(() => {
    return parseFloat(selectedPlayers.reduce((sum, p) => sum + p.credits, 0).toFixed(1));
  }, [selectedPlayers]);

  const projectedTotalPoints = useMemo(() => {
    return selectedPlayers.reduce((sum, p) => {
      return sum + getPlayerProjectedPoints(p, p.id === captainId, p.id === viceCaptainId);
    }, 0);
  }, [selectedPlayers, captainId, viceCaptainId]);

  const roleCounts = useMemo(() => {
    const counts = { Batsman: 0, Bowler: 0, 'All-rounder': 0 };
    selectedPlayers.forEach(p => { counts[p.role] = (counts[p.role] || 0) + 1; });
    return counts;
  }, [selectedPlayers]);

  const isTeamValid = selectedIds.length === 11 && captainId && viceCaptainId &&
    roleCounts.Batsman >= 3 && roleCounts.Bowler >= 3;

  const handleTogglePlayer = (player) => {
    if (selectedIds.includes(player.id)) {
      setSelectedIds(prev => prev.filter(id => id !== player.id));
      if (captainId === player.id) setCaptainId(null);
      if (viceCaptainId === player.id) setViceCaptainId(null);
      showToast(`Removed ${player.name} from squad.`, 'info');
    } else {
      if (selectedIds.length >= 11) {
        showToast("Maximum 11 players allowed in a squad.", "info");
        return;
      }
      if (totalCreditsUsed + player.credits > 100.0) {
        showToast("Credit limit exceeded! Remove another player first.", "info");
        return;
      }
      setSelectedIds(prev => [...prev, player.id]);
      showToast(`Added ${player.name} to squad! 🏏`, 'four');
    }
  };

  const handleSetCaptain = (e, playerId) => {
    e.stopPropagation();
    if (!selectedIds.includes(playerId)) return;
    if (captainId === playerId) {
      setCaptainId(null);
    } else {
      if (viceCaptainId === playerId) setViceCaptainId(null);
      setCaptainId(playerId);
      showToast('Captain (C) selected — earns 2x points!', 'milestone');
    }
  };

  const handleSetVC = (e, playerId) => {
    e.stopPropagation();
    if (!selectedIds.includes(playerId)) return;
    if (viceCaptainId === playerId) {
      setViceCaptainId(null);
    } else {
      if (captainId === playerId) setCaptainId(null);
      setViceCaptainId(playerId);
      showToast('Vice-Captain (VC) selected — earns 1.5x points!', 'four');
    }
  };

  const handleClearSquad = () => {
    setSelectedIds([]);
    setCaptainId(null);
    setViceCaptainId(null);
    showToast("Fantasy squad reset.", "info");
  };

  const handleSubmitTeam = () => {
    if (!isTeamValid) {
      showToast("Select 11 players with valid roles + C + VC to submit.", "info");
      return;
    }
    showToast(`🏆 Team Submitted! Projected ${projectedTotalPoints} points!`, 'milestone');
  };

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
          <Trophy className="h-7 w-7 text-cricket-gold" />
          {t('fantasy')}
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1.5 text-sm">
          Build your Dream XI — pick 11 players under 100 credits, then select Captain (2x) and Vice-Captain (1.5x).
        </p>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="glass-card p-5 rounded-2xl flex flex-col justify-between">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">Squad Count</span>
          <span className="text-3xl font-black font-mono text-slate-800 dark:text-white leading-none">
            {selectedIds.length} <span className="text-slate-400 text-lg">/ 11</span>
          </span>
          <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full mt-3 overflow-hidden">
            <div className="h-full bg-cricket-green rounded-full transition-all" style={{ width: `${(selectedIds.length / 11) * 100}%` }} />
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl flex flex-col justify-between">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">Credits Spent</span>
          <span className={`text-3xl font-black font-mono leading-none ${totalCreditsUsed > 100.0 ? 'text-red-500' : 'text-cricket-green dark:text-emerald-400'}`}>
            {totalCreditsUsed} <span className="text-slate-400 text-lg">/ 100</span>
          </span>
          <span className="text-[9px] text-slate-400 mt-2 font-semibold">
            {parseFloat((100.0 - totalCreditsUsed).toFixed(1))} credits remaining
          </span>
        </div>

        <div className="glass-card p-5 rounded-2xl flex flex-col justify-between">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">Projected Points</span>
          <span className="text-3xl font-black font-mono text-cricket-gold leading-none">{projectedTotalPoints}</span>
          <span className="text-[9px] text-slate-400 mt-2 font-semibold">incl. captain multiplier</span>
        </div>

        <div className="glass-card p-5 rounded-2xl flex flex-col justify-between">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-2">Leadership</span>
          <div className="space-y-1.5 text-xs font-semibold">
            <div className="flex items-center gap-1.5">
              <Crown className="h-3.5 w-3.5 text-cricket-gold" />
              <span className="text-slate-500">C:</span>
              <span className="text-slate-900 dark:text-white font-bold truncate">
                {captainId ? selectedPlayers.find(p => p.id === captainId)?.name || '—' : '—'}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <Shield className="h-3.5 w-3.5 text-cricket-green" />
              <span className="text-slate-500">VC:</span>
              <span className="text-slate-900 dark:text-white font-bold truncate">
                {viceCaptainId ? selectedPlayers.find(p => p.id === viceCaptainId)?.name || '—' : '—'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Recruitment Pool */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Coins className="h-5 w-5 text-cricket-green" />
              Recruitment Pool
            </h2>
            <div className="flex gap-2">
              {['All', 'Batsman', 'Bowler', 'All-rounder'].map(role => (
                <button
                  key={role}
                  onClick={() => setRoleFilter(role)}
                  className={`px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all ${
                    roleFilter === role ? 'bg-cricket-green text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredPool.map((player) => {
              const isSelected = selectedIds.includes(player.id);
              const isCap = captainId === player.id;
              const isVC = viceCaptainId === player.id;
              const pts = getPlayerProjectedPoints(player, isCap, isVC);
              return (
                <div
                  key={player.id}
                  onClick={() => handleTogglePlayer(player)}
                  className={`glass-card p-4 rounded-2xl cursor-pointer hover:scale-[1.01] transition-all flex flex-col gap-3 border-2 ${
                    isSelected
                      ? 'border-cricket-green bg-cricket-green/5 dark:border-emerald-500 dark:bg-emerald-500/5'
                      : 'border-transparent hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${player.avatarColor} flex items-center justify-center font-bold text-white text-xs shrink-0 shadow-md`}>
                        {player.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <h3 className="font-extrabold text-sm text-slate-900 dark:text-white leading-tight flex items-center gap-1.5">
                          {player.name}
                          {isCap && <Crown className="h-3.5 w-3.5 text-cricket-gold" />}
                          {isVC && <Shield className="h-3.5 w-3.5 text-cricket-green dark:text-emerald-400" />}
                        </h3>
                        <span className="text-[10px] text-slate-400 font-bold block mt-0.5">{player.country}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full border text-[10px] font-bold ${ROLE_COLORS[player.role]}`}>
                        {player.role}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-500/10 text-amber-500 font-black text-xs">
                      🪙 {player.credits} Cr
                    </span>
                    <span className="text-[10px] text-slate-500 font-bold font-mono">
                      ~{pts} pts{isCap ? ' (2x)' : isVC ? ' (1.5x)' : ''}
                    </span>
                  </div>

                  {/* C/VC Selector buttons (only when selected) */}
                  {isSelected && (
                    <div className="flex gap-2 pt-1 border-t border-slate-200/50 dark:border-slate-800/40">
                      <button
                        onClick={(e) => handleSetCaptain(e, player.id)}
                        className={`flex-1 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-wider flex items-center justify-center gap-1 transition-all ${
                          isCap ? 'bg-cricket-gold text-slate-950' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-cricket-gold/20 hover:text-cricket-gold'
                        }`}
                      >
                        <Crown className="h-3 w-3" /> {isCap ? 'Captain ✓' : 'Set C'}
                      </button>
                      <button
                        onClick={(e) => handleSetVC(e, player.id)}
                        className={`flex-1 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-wider flex items-center justify-center gap-1 transition-all ${
                          isVC ? 'bg-cricket-green text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-cricket-green/20 hover:text-cricket-green'
                        }`}
                      >
                        <Shield className="h-3 w-3" /> {isVC ? 'VC ✓' : 'Set VC'}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* My Draft XI */}
        <div className="lg:col-span-1">
          <div className="glass-card p-5 rounded-3xl sticky top-24 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200/50 dark:border-slate-800/40 pb-3">
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <UserCheck className="h-5 w-5 text-cricket-gold" />
                My Draft XI ({selectedIds.length}/11)
              </h2>
              {selectedIds.length > 0 && (
                <button onClick={handleClearSquad} className="text-rose-500 hover:text-rose-600 text-xs font-bold flex items-center gap-0.5 transition-colors">
                  <Trash2 className="h-3.5 w-3.5" /> Clear
                </button>
              )}
            </div>

            {selectedPlayers.length > 0 ? (
              <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
                {selectedPlayers.map((player) => {
                  const isCap = captainId === player.id;
                  const isVC = viceCaptainId === player.id;
                  return (
                    <div key={player.id} className={`flex items-center justify-between text-xs rounded-xl px-3 py-2.5 border ${
                      isCap ? 'bg-cricket-gold/10 border-cricket-gold/20' :
                      isVC ? 'bg-cricket-green/10 border-cricket-green/20' :
                      'bg-slate-50 dark:bg-slate-900/60 border-slate-100 dark:border-slate-800/40'
                    }`}>
                      <div className="flex items-center gap-2">
                        <span className="text-base">🏏</span>
                        <div>
                          <span className="font-extrabold text-slate-900 dark:text-white flex items-center gap-1">
                            {player.name}
                            {isCap && <Crown className="h-3 w-3 text-cricket-gold" />}
                            {isVC && <Shield className="h-3 w-3 text-cricket-green dark:text-emerald-400" />}
                          </span>
                          <span className="text-[9px] text-slate-400 font-medium block">{player.role} • {player.credits} Cr</span>
                        </div>
                      </div>
                      <button
                        onClick={(e) => { e.stopPropagation(); handleTogglePlayer(player); }}
                        className="text-slate-400 hover:text-rose-500 transition-colors p-1 rounded-lg hover:bg-rose-500/10"
                      >
                        ✕
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-10 text-slate-400">
                <Star className="h-10 w-10 text-slate-300 mx-auto mb-3 animate-pulse" />
                <p className="text-xs">Draft squad is empty.</p>
                <p className="text-[10px] mt-1 text-slate-500">Click players to recruit them.</p>
              </div>
            )}

            {/* Validation */}
            <div className="border-t border-slate-200/50 dark:border-slate-800/40 pt-4 space-y-2 text-[10px] font-semibold text-slate-500">
              <div className="flex justify-between">
                <span>Batsmen (min 3):</span>
                <span className={`font-mono font-bold ${roleCounts.Batsman >= 3 ? 'text-cricket-green' : 'text-rose-500'}`}>{roleCounts.Batsman}</span>
              </div>
              <div className="flex justify-between">
                <span>Bowlers (min 3):</span>
                <span className={`font-mono font-bold ${roleCounts.Bowler >= 3 ? 'text-cricket-green' : 'text-rose-500'}`}>{roleCounts.Bowler}</span>
              </div>
              <div className="flex justify-between">
                <span>All-rounders:</span>
                <span className="font-mono font-bold text-slate-700 dark:text-slate-300">{roleCounts['All-rounder']}</span>
              </div>
              <div className="flex justify-between">
                <span>Captain set:</span>
                <span className={`font-mono font-bold ${captainId ? 'text-cricket-gold' : 'text-rose-500'}`}>{captainId ? '✓' : '✗'}</span>
              </div>
              <div className="flex justify-between">
                <span>Vice-Captain set:</span>
                <span className={`font-mono font-bold ${viceCaptainId ? 'text-cricket-green' : 'text-rose-500'}`}>{viceCaptainId ? '✓' : '✗'}</span>
              </div>
            </div>

            <button
              onClick={handleSubmitTeam}
              disabled={!isTeamValid}
              className={`w-full py-3 rounded-xl text-xs font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-1.5 ${
                isTeamValid
                  ? 'bg-gradient-to-r from-cricket-green to-emerald-500 text-white shadow-lg shadow-cricket-green/20 hover:scale-[1.02]'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
              }`}
            >
              <Trophy className="h-4 w-4" />
              {isTeamValid ? `Submit Team (${projectedTotalPoints} pts)` : 'Complete Your XI First'}
            </button>

            {!isTeamValid && selectedIds.length > 0 && (
              <p className="text-[9px] text-slate-400 text-center flex items-center gap-1 justify-center">
                <Info className="h-3 w-3" />
                Need 11 players, C, VC, min 3 batsmen & 3 bowlers
              </p>
            )}
          </div>
        </div>

      </div>
    </motion.div>
  );
};

export default Fantasy;
