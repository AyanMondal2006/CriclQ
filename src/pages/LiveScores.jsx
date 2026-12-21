import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useToast } from '../context/ToastContext';
import { initialLiveMatch } from '../data/mockData';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Activity, Flame, ShieldAlert, Award, Star, Zap, Play, Pause, Share2 } from 'lucide-react';
import { io } from 'socket.io-client';

const LiveScores = () => {
  const { showToast } = useToast();
  const [match, setMatch] = useState(initialLiveMatch);
  const [isSimulating, setIsSimulating] = useState(true);
  const [isConnected, setIsConnected] = useState(false);
  const simulationInterval = useRef(null);
  const socketRef = useRef(null);

  // HTML5 Canvas Scorecard exporter (Feature 9)
  const downloadScorecard = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 600;
    canvas.height = 400;
    const ctx = canvas.getContext('2d');

    // Navy Background
    ctx.fillStyle = '#0a1628';
    ctx.fillRect(0, 0, 600, 400);

    // Green Pitch Header Banner
    ctx.fillStyle = '#1a6b3c';
    ctx.fillRect(0, 0, 600, 60);

    // Gold border lines
    ctx.strokeStyle = '#f0a500';
    ctx.lineWidth = 6;
    ctx.strokeRect(0, 0, 600, 400);

    // Score details
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 22px Outfit, sans-serif';
    ctx.fillText('CRICPLUS MATCH SCORECARD', 30, 40);

    ctx.font = 'bold 36px Outfit, sans-serif';
    ctx.fillText(`${match.teams.homeCode} vs ${match.teams.awayCode}`, 50, 130);

    ctx.font = 'bold 44px Outfit, sans-serif';
    ctx.fillStyle = '#f0a500';
    ctx.fillText(`${match.homeScore.runs}/${match.homeScore.wickets}`, 50, 200);

    ctx.fillStyle = '#ffffff';
    ctx.font = '16px Inter, sans-serif';
    ctx.fillText(`Overs completed: ${match.overs}`, 50, 250);
    ctx.fillText(`Status: ${match.status}`, 50, 290);
    ctx.fillText(`Toss: ${match.toss}`, 50, 320);

    // Watermark branding
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.font = 'bold 64px Outfit, sans-serif';
    ctx.fillText('CricPulse', 260, 360);

    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `cricpulse_${match.teams.homeCode}_vs_${match.teams.awayCode}_scorecard.png`;
    link.href = dataUrl;
    link.click();
    showToast('Scorecard image downloaded successfully!', 'milestone');
  };

  // Ball events simulator
  const simulateBall = () => {
    setMatch((prev) => {
      // If target reached or overs complete, stop match
      if (prev.homeScore.runs >= prev.target) {
        setIsSimulating(false);
        showToast("Match Over! India won by 6 wickets!", "milestone");
        return {
          ...prev,
          status: "India won by 6 wickets!"
        };
      }
      if (prev.overs >= 20.0) {
        setIsSimulating(false);
        showToast("Match Over! Australia won!", "milestone");
        return {
          ...prev,
          status: "Australia won!"
        };
      }

      // Calculate next ball
      const ballOutcomes = [0, 1, 2, 4, 6, 'W', 'wd', 1];
      const outcome = ballOutcomes[Math.floor(Math.random() * ballOutcomes.length)];

      let newOvers = prev.overs;
      let newRuns = prev.homeScore.runs;
      let newWickets = prev.homeScore.wickets;
      let nextBall = prev.ballByBall;
      let nextBatsmen = [...prev.batsmen];
      let nextBowler = { ...prev.bowler };
      let newFallOfWickets = [...prev.fallOfWickets];
      let newPartnership = { ...prev.currentPartnership };
      let newStatus = prev.status;

      // Handle over count (0.1 increments up to 0.6, then wraps)
      let currentBallInOver = Math.round((prev.overs % 1) * 10);
      if (outcome !== 'wd' && outcome !== 'nb') {
        currentBallInOver += 1;
        if (currentBallInOver === 6) {
          newOvers = Math.floor(prev.overs) + 1.0;
          nextBowler.overs = Math.floor(nextBowler.overs) + 1.0;
        } else {
          newOvers = parseFloat((Math.floor(prev.overs) + currentBallInOver * 0.1).toFixed(1));
          nextBowler.overs = parseFloat((Math.floor(nextBowler.overs) + currentBallInOver * 0.1).toFixed(1));
        }
      }

      // Handle runs & updates
      if (outcome === 'W') {
        newWickets += 1;
        const outBatsman = nextBatsmen[0].isActive ? nextBatsmen[0].name : nextBatsmen[1].name;
        showToast(`WICKET! ${outBatsman} is OUT! Caught in the deep.`, 'wicket');
        
        newFallOfWickets.push({
          score: `${newRuns}/${newWickets}`,
          over: newOvers,
          batsman: outBatsman
        });

        // Swap out batsman with a mock substitute
        const substitutes = ["Suryakumar Yadav", "Ravindra Jadeja", "Axar Patel"];
        const substitute = substitutes[newWickets % substitutes.length];
        
        if (nextBatsmen[0].isActive) {
          nextBatsmen[0] = { name: substitute, runs: 0, balls: 0, fours: 0, sixes: 0, isActive: true };
        } else {
          nextBatsmen[1] = { name: substitute, runs: 0, balls: 0, fours: 0, sixes: 0, isActive: true };
        }

        // Reset partnership
        newPartnership = { runs: 0, balls: 0, player1: nextBatsmen[0].name, player2: nextBatsmen[1].name };
        nextBowler.wickets += 1;
        
      } else if (outcome === 'wd' || outcome === 'nb') {
        newRuns += 1;
        newPartnership.runs += 1;
        nextBowler.runs += 1;
      } else {
        newRuns += outcome;
        newPartnership.runs += outcome;
        newPartnership.balls += 1;
        nextBowler.runs += outcome;

        // Add batsman specific score
        if (nextBatsmen[0].isActive) {
          nextBatsmen[0].runs += outcome;
          nextBatsmen[0].balls += 1;
          if (outcome === 4) nextBatsmen[0].fours += 1;
          if (outcome === 6) nextBatsmen[0].sixes += 1;
        } else {
          nextBatsmen[1].runs += outcome;
          nextBatsmen[1].balls += 1;
          if (outcome === 4) nextBatsmen[1].fours += 1;
          if (outcome === 6) nextBatsmen[1].sixes += 1;
        }

        // Show Toast alert for boundaries
        if (outcome === 6) {
          const striker = nextBatsmen[0].isActive ? nextBatsmen[0].name : nextBatsmen[1].name;
          showToast(`💥 CRACKING SIX! ${striker} hits a massive maximum over long-on!`, 'six');
        } else if (outcome === 4) {
          const striker = nextBatsmen[0].isActive ? nextBatsmen[0].name : nextBatsmen[1].name;
          showToast(`🏏 FOUR! Beautiful cover drive by ${striker} straight to boundary.`, 'four');
        }

        // Randomly rotate strike on odd runs
        if (outcome === 1 || outcome === 3) {
          nextBatsmen[0].isActive = !nextBatsmen[0].isActive;
          nextBatsmen[1].isActive = !nextBatsmen[1].isActive;
        }
      }

      // Update ball-by-ball list
      nextBall = [...prev.ballByBall.slice(1), outcome];

      // Update remaining runs logic
      const runsNeeded = prev.target - newRuns;
      const ballsRemaining = Math.round((20.0 - newOvers) * 6); // Simple estimation
      if (runsNeeded <= 0) {
        newStatus = "India won by 6 wickets!";
      } else {
        newStatus = `India needs ${runsNeeded} runs in ${ballsRemaining} balls to win`;
      }

      // Check for century / half century milestone alert
      nextBatsmen.forEach(batsman => {
        if (batsman.runs === 50 && batsman.balls > 0 && outcome !== 'W') {
          showToast(`🏆 Milestone! ${batsman.name} scores a spectacular half-century!`, 'milestone');
        }
        if (batsman.runs === 100 && batsman.balls > 0 && outcome !== 'W') {
          showToast(`🏆 Milestone! ${batsman.name} slams a legendary century!`, 'milestone');
        }
      });

      // Update Run Rate Chart data points at end of overs
      let nextRunRateData = [...prev.runRateData];
      if (currentBallInOver === 6) {
        nextRunRateData.push({
          over: Math.floor(newOvers),
          IND: newRuns,
          AUS: Math.round(prev.awayScore.runs * (Math.floor(newOvers)/20.0)) // Mock comparative run trace
        });
      }

      return {
        ...prev,
        overs: newOvers,
        homeScore: { runs: newRuns, wickets: newWickets },
        batsmen: nextBatsmen,
        bowler: nextBowler,
        ballByBall: nextBall,
        fallOfWickets: newFallOfWickets,
        currentPartnership: newPartnership,
        status: newStatus,
        runRateData: nextRunRateData
      };
    });
  };

  // Connect to socket and manage fallback ticker (Feature 6 WebSocket integration)
  useEffect(() => {
    const socket = io('http://localhost:5000', {
      transports: ['websocket'],
      reconnectionAttempts: 2,
      timeout: 2000
    });
    socketRef.current = socket;

    socket.on('connect', () => {
      setIsConnected(true);
      setIsSimulating(false);
      showToast('📡 Live Score feed connected via WebSockets!', 'milestone');
    });

    socket.on('disconnect', () => {
      setIsConnected(false);
      setIsSimulating(true);
    });

    socket.on('connect_error', () => {
      setIsConnected(false);
      setIsSimulating(true);
    });

    socket.on('liveMatchUpdate', (data) => {
      setMatch(data);
    });

    socket.on('toastAlert', (data) => {
      showToast(data.message, data.type);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  // Tick interval loop (used when socket is offline)
  useEffect(() => {
    if (isSimulating && !isConnected) {
      simulationInterval.current = setInterval(simulateBall, 5000);
    } else {
      if (simulationInterval.current) clearInterval(simulationInterval.current);
    }

    return () => {
      if (simulationInterval.current) clearInterval(simulationInterval.current);
    };
  }, [isSimulating, isConnected]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full"
    >
      {/* Title with live dot */}
      <div className="flex flex-col md:flex-row items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-5 mb-8 gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className={`flex items-center justify-center w-3 h-3 rounded-full animate-pulse live-pulse ${isConnected ? 'bg-emerald-500' : 'bg-red-500'}`}></span>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white m-0">
            Live Score Match Centre
          </h1>
          <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase font-mono tracking-wider ${
            isConnected ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
          }`}>
            {isConnected ? 'WS Stream' : 'Local Simulator'}
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Share Card Button */}
          <button
            onClick={downloadScorecard}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-slate-900/50 hover:bg-slate-900 text-white border border-slate-700 font-bold text-xs uppercase rounded-xl shadow-md transition-all"
          >
            <Share2 className="h-4 w-4 text-cricket-gold" /> Share Card
          </button>

          {/* Play Pause Button */}
          <button
            onClick={() => setIsSimulating(!isSimulating)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold uppercase transition-all shadow-md ${
              isSimulating
                ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                : 'bg-cricket-green text-white hover:bg-cricket-green-light'
            }`}
          >
            {isSimulating ? (
              <>
                <Pause className="h-4 w-4" /> Pause Score Tick
              </>
            ) : (
              <>
                <Play className="h-4 w-4 fill-white" /> Resume Score Tick
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Scorecard View */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        
        {/* Left Side: Dynamic Score Card */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card p-6 rounded-3xl relative overflow-hidden">
            {/* Background design glow */}
            <div className="absolute top-0 right-0 w-60 h-60 bg-cricket-green/10 rounded-full blur-[100px] z-0"></div>

            <div className="relative z-10">
              
              {/* Header Info */}
              <div className="text-center border-b border-slate-200/50 dark:border-slate-800/40 pb-4 mb-4">
                <span className="text-[10px] font-bold text-cricket-gold uppercase tracking-widest block">T20 International Final</span>
                <span className="text-xs text-slate-400 mt-1 font-semibold">{match.toss}</span>
              </div>

              {/* Score breakdown */}
              <div className="flex items-center justify-between py-6">
                {/* Team Left: IND */}
                <div className="flex flex-col items-center flex-1">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-600 to-indigo-800 border-2 border-white/20 flex items-center justify-center font-black text-white text-xl shadow-lg">
                    {match.teams.homeCode}
                  </div>
                  <h3 className="font-extrabold text-base text-slate-800 dark:text-white mt-3">{match.teams.home}</h3>
                  <span className="text-[10px] text-slate-400 font-bold uppercase mt-0.5">2nd Innings</span>
                </div>

                {/* Over & Status */}
                <div className="flex flex-col items-center text-center gap-1.5 px-4">
                  <span className="text-sm font-bold text-slate-500 dark:text-slate-400">Overs</span>
                  <span className="text-3xl font-black font-mono text-slate-900 dark:text-white tracking-wide">{match.overs}</span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200/20 text-slate-400 font-bold font-mono">Target: {match.target}</span>
                </div>

                {/* Team Right: AUS */}
                <div className="flex flex-col items-center flex-1">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-yellow-400 to-amber-500 border-2 border-white/20 flex items-center justify-center font-black text-slate-900 text-xl shadow-lg">
                    {match.teams.awayCode}
                  </div>
                  <h3 className="font-extrabold text-base text-slate-800 dark:text-white mt-3">{match.teams.away}</h3>
                  <span className="text-[10px] text-slate-400 font-bold uppercase mt-0.5">183/7 (20 ov)</span>
                </div>
              </div>

              {/* Total Run Indicator */}
              <div className="bg-slate-100/50 dark:bg-slate-950/40 border border-slate-200/50 dark:border-slate-800/40 rounded-2xl p-5 text-center font-mono">
                <span className="block text-xs text-slate-500 dark:text-slate-400 font-sans uppercase font-bold tracking-wider mb-1">Current Score</span>
                <span className="text-4xl font-black text-slate-900 dark:text-white leading-none">
                  {match.homeScore.runs} <span className="text-slate-400 font-normal">/</span> {match.homeScore.wickets}
                </span>
                <span className="block text-sm text-cricket-gold font-sans font-semibold mt-2.5 tracking-wide">
                  {match.status}
                </span>
              </div>

              {/* Recent Balls Log */}
              <div className="mt-6">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest block mb-3">Recent Deliveries</span>
                <div className="flex flex-wrap items-center gap-2">
                  {match.ballByBall.map((ball, idx) => (
                    <span
                      key={idx}
                      className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-black font-mono border shadow-sm ${
                        ball === 6
                          ? 'bg-gradient-to-br from-amber-500 to-yellow-500 text-white border-yellow-400 animate-pulse'
                          : ball === 4
                          ? 'bg-emerald-600 text-white border-green-500'
                          : ball === 'W'
                          ? 'bg-red-600 text-white border-red-500 animate-bounce'
                          : ball === 'wd' || ball === 'nb'
                          ? 'bg-indigo-950 text-cricket-gold border-indigo-800'
                          : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      {ball}
                    </span>
                  ))}
                </div>
              </div>

            </div>
          </div>

          {/* Active Batsmen & Bowler Detail Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Batsmen table */}
            <div className="glass-card p-5 rounded-2xl">
              <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider mb-4 border-b border-slate-200/50 dark:border-slate-800/40 pb-2">
                Batting Stats
              </h3>
              <div className="space-y-3.5">
                {match.batsmen.map((batsman, idx) => (
                  <div key={idx} className="flex justify-between items-center text-sm">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-slate-900 dark:text-white">
                        {batsman.name}
                      </span>
                      {batsman.isActive && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>}
                    </div>
                    <span className="font-mono text-slate-800 dark:text-slate-200 font-semibold">
                      {batsman.runs} <span className="text-xs text-slate-400 font-normal">({batsman.balls}b) • {batsman.fours}x4 / {batsman.sixes}x6</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Bowler table */}
            <div className="glass-card p-5 rounded-2xl flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider mb-4 border-b border-slate-200/50 dark:border-slate-800/40 pb-2">
                  Active Bowler
                </h3>
                <div className="flex justify-between items-center text-sm">
                  <span className="font-bold text-slate-900 dark:text-white">{match.bowler.name}</span>
                  <span className="font-mono text-slate-800 dark:text-slate-200 font-semibold">
                    {match.bowler.wickets} <span className="text-xs text-slate-400 font-normal">for</span> {match.bowler.runs} <span className="text-xs text-slate-400 font-normal">({match.bowler.overs} ov)</span>
                  </span>
                </div>
              </div>
              <div className="text-[10px] font-semibold text-slate-400 tracking-wider uppercase mt-4">
                Economy Rate: {match.bowler.economy} rpo
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Partnership & Fall of Wickets */}
        <div className="lg:col-span-1 space-y-6">
          {/* Partnership stats */}
          <div className="glass-card p-5 rounded-2xl">
            <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider mb-4 border-b border-slate-200/50 dark:border-slate-800/40 pb-2 flex items-center gap-1.5">
              <Zap className="h-4 w-4 text-cricket-gold" />
              Active Partnership
            </h3>
            <div className="text-center py-4">
              <p className="text-3xl font-black font-mono text-slate-800 dark:text-white leading-none">
                {match.currentPartnership.runs}
              </p>
              <p className="text-[10px] text-slate-400 uppercase font-semibold mt-1 font-mono">Runs off {match.currentPartnership.balls} balls</p>
            </div>
            <div className="border-t border-slate-200/50 dark:border-slate-800/40 pt-3 flex justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
              <span>{match.currentPartnership.player1}</span>
              <span>{match.currentPartnership.player2}</span>
            </div>
          </div>

          {/* Fall of Wickets */}
          <div className="glass-card p-5 rounded-2xl">
            <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider mb-4 border-b border-slate-200/50 dark:border-slate-800/40 pb-2">
              Fall of Wickets
            </h3>
            {match.fallOfWickets.length > 0 ? (
              <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                {match.fallOfWickets.map((wkt, idx) => (
                  <div key={idx} className="flex justify-between items-center text-xs text-slate-600 dark:text-slate-400">
                    <span className="font-bold">{wkt.score}</span>
                    <span className="text-[10px] text-slate-400 font-mono">Over: {wkt.over}</span>
                    <span className="font-semibold text-slate-500 truncate max-w-[120px]">{wkt.batsman}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 text-center py-4 font-medium">No wickets fallen yet.</p>
            )}
          </div>
        </div>

      </div>

      {/* Section: Run Rate Progression Chart (Area Chart) */}
      <section className="glass-card p-6 rounded-3xl">
        <h2 className="text-lg font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-2">
          <Activity className="h-5 w-5 text-cricket-green" />
          Live Run Rate Comparison Tracker
        </h2>
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={match.runRateData}>
              <defs>
                <linearGradient id="colorInd" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#1a6b3c" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#1a6b3c" stopOpacity={0.0}/>
                </linearGradient>
                <linearGradient id="colorAus" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f0a500" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#f0a500" stopOpacity={0.0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="over" label={{ value: 'Overs', position: 'insideBottom', offset: -5, style: { fill: '#94a3b8', fontSize: 11 } }} stroke="#94a3b8" fontSize={11} />
              <YAxis label={{ value: 'Runs', angle: -90, position: 'insideLeft', style: { fill: '#94a3b8', fontSize: 11 } }} stroke="#94a3b8" fontSize={11} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(10, 22, 40, 0.95)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '8px',
                  color: '#fff',
                  fontSize: 12
                }}
              />
              <Area name="IND (India)" type="monotone" dataKey="IND" stroke="#1a6b3c" strokeWidth={3} fillOpacity={1} fill="url(#colorInd)" />
              <Area name="AUS (Australia)" type="monotone" dataKey="AUS" stroke="#f0a500" strokeWidth={2} fillOpacity={1} fill="url(#colorAus)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

    </motion.div>
  );
};

export default LiveScores;
