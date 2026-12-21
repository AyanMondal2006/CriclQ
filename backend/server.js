import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import apiRouter from './routes/api.js';
import { initialLiveMatch } from '../src/data/mockData.js';
import { scrapeLiveScores } from './services/scraper.js';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

const PORT = process.env.PORT || 5000;

// Connect to MongoDB
connectDB();

// Global middlewares
app.use(cors());
app.use(express.json());

// API Routes
app.use('/api', apiRouter);

// Basic health check route
app.get('/', (req, res) => {
  res.json({ message: 'CricPulse API is online and healthy!' });
});

// Global state for live match
global.currentLiveMatch = { ...initialLiveMatch };
let simulationInterval = null;

// Simulate match logic centrally on server (broadcasts to all frontend sockets)
const startMatchSimulation = () => {
  if (simulationInterval) clearInterval(simulationInterval);
  
  simulationInterval = setInterval(async () => {
    const prev = global.currentLiveMatch;
    
    // Check if match over
    if (prev.homeScore.runs >= prev.target || prev.overs >= 20.0) {
      global.currentLiveMatch.status = prev.homeScore.runs >= prev.target 
        ? "Match Over! India won by 6 wickets!"
        : "Match Over! Australia won!";
      io.emit('liveMatchUpdate', global.currentLiveMatch);
      return;
    }

    const ballOutcomes = [0, 1, 2, 4, 6, 'W', 'wd', 1];
    const outcome = ballOutcomes[Math.floor(Math.random() * ballOutcomes.length)];

    let newOvers = prev.overs;
    let newRuns = prev.homeScore.runs;
    let newWickets = prev.homeScore.wickets;
    let nextBall = [...prev.ballByBall];
    let nextBatsmen = [...prev.batsmen];
    let nextBowler = { ...prev.bowler };
    let newFallOfWickets = [...prev.fallOfWickets];
    let newPartnership = { ...prev.currentPartnership };
    let newStatus = prev.status;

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

    if (outcome === 'W') {
      newWickets += 1;
      const outBatsman = nextBatsmen[0].isActive ? nextBatsmen[0].name : nextBatsmen[1].name;
      
      // Emit toast notification across socket channel
      io.emit('toastAlert', {
        message: `☝️ OUT! ${outBatsman} is caught in the deep!`,
        type: 'wicket'
      });

      newFallOfWickets.push({
        score: `${newRuns}/${newWickets}`,
        over: newOvers,
        batsman: outBatsman
      });

      const substitutes = ["Suryakumar Yadav", "Ravindra Jadeja", "Axar Patel"];
      const substitute = substitutes[newWickets % substitutes.length];
      
      if (nextBatsmen[0].isActive) {
        nextBatsmen[0] = { name: substitute, runs: 0, balls: 0, fours: 0, sixes: 0, isActive: true };
      } else {
        nextBatsmen[1] = { name: substitute, runs: 0, balls: 0, fours: 0, sixes: 0, isActive: true };
      }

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

      // Emit boundary alerts
      if (outcome === 6) {
        const striker = nextBatsmen[0].isActive ? nextBatsmen[0].name : nextBatsmen[1].name;
        io.emit('toastAlert', {
          message: `💥 MAXIMUM! ${striker} hits a massive six!`,
          type: 'six'
        });
      } else if (outcome === 4) {
        const striker = nextBatsmen[0].isActive ? nextBatsmen[0].name : nextBatsmen[1].name;
        io.emit('toastAlert', {
          message: `🏏 FOUR! Outstanding boundary by ${striker}!`,
          type: 'four'
        });
      }

      if (outcome === 1 || outcome === 3) {
        nextBatsmen[0].isActive = !nextBatsmen[0].isActive;
        nextBatsmen[1].isActive = !nextBatsmen[1].isActive;
      }
    }

    nextBall = [...prev.ballByBall.slice(1), outcome];

    const runsNeeded = prev.target - newRuns;
    const ballsRemaining = Math.round((20.0 - newOvers) * 6);
    if (runsNeeded <= 0) {
      newStatus = "India won by 6 wickets!";
    } else {
      newStatus = `India needs ${runsNeeded} runs in ${ballsRemaining} balls to win`;
    }

    // Cent/50 milestones checks
    nextBatsmen.forEach(batsman => {
      if (batsman.runs === 50 && batsman.balls > 0 && outcome !== 'W') {
        io.emit('toastAlert', { message: `🏆 HALF CENTURY! ${batsman.name} reaches 50!`, type: 'milestone' });
      }
      if (batsman.runs === 100 && batsman.balls > 0 && outcome !== 'W') {
        io.emit('toastAlert', { message: `🏆 CENTURY! ${batsman.name} slams a spectacular 100!`, type: 'milestone' });
      }
    });

    let nextRunRateData = [...prev.runRateData];
    if (currentBallInOver === 6) {
      nextRunRateData.push({
        over: Math.floor(newOvers),
        IND: newRuns,
        AUS: Math.round(prev.awayScore.runs * (Math.floor(newOvers)/20.0))
      });
    }

    global.currentLiveMatch = {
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

    // Broadcast updated state to all connected sockets
    io.emit('liveMatchUpdate', global.currentLiveMatch);

  }, 5000);
};

// Start simulation on server startup
startMatchSimulation();

// WebSockets Connection Handler
io.on('connection', (socket) => {
  console.log(`🔌 Client connected: ${socket.id}`);
  
  // Immediately send current live score state to newly connected client
  socket.emit('liveMatchUpdate', global.currentLiveMatch);

  socket.on('disconnect', () => {
    console.log(`🔌 Client disconnected: ${socket.id}`);
  });
});

// Run server
httpServer.listen(PORT, () => {
  console.log(`🚀 CricPulse Backend server running on port ${PORT}`);
  // Try a dry run scraper fetch on load
  scrapeLiveScores();
});
