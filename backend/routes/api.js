import express from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import rateLimit from 'express-rate-limit';
import Fuse from 'fuse.js';
import mongoose from 'mongoose';
import { Player, Match, News, Team, Ranking, User } from '../models/Schemas.js';
import * as mockData from '../../src/data/mockData.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'cricpulse_super_secret_key_2026';

// --- Rate Limiting ---
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per window
  message: { error: 'Too many requests from this IP, please try again after 15 minutes' }
});
router.use(apiLimiter);

// --- Simple In-Memory Redis Caching Fallback ---
const cache = new Map();
const cacheMiddleware = (keyPrefix) => {
  return (req, res, next) => {
    const key = keyPrefix + (req.params.format || '') + (req.params.category || '') + (req.params.id || '');
    const cachedItem = cache.get(key);
    
    if (cachedItem && cachedItem.expiry > Date.now()) {
      console.log(`⚡ Caching Hit for: ${key}`);
      return res.json(cachedItem.data);
    }
    
    // Assign response wrapper to cache on success
    res.sendResponse = res.json;
    res.json = (data) => {
      cache.set(key, {
        data,
        expiry: Date.now() + 60 * 60 * 1000 // 1 hour TTL
      });
      res.sendResponse(data);
    };
    next();
  };
};

// --- Auth Middleware ---
const authenticateAdmin = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access denied. Admin token missing.' });
  }

  try {
    const verified = jwt.verify(token, JWT_SECRET);
    req.adminUser = verified;
    next();
  } catch (err) {
    res.status(403).json({ error: 'Invalid or expired authentication token.' });
  }
};

// --- ADMIN API Auth Endpoint ---
router.post('/admin/login', async (req, res) => {
  const { email, password } = req.body;
  
  if (!email || !password) {
    return res.status(400).json({ error: 'Please provide email and password' });
  }

  // Simple mock login fallback for development ease
  if (email === 'admin@cricpulse.com' && password === 'admin123') {
    const token = jwt.sign({ email, role: 'admin' }, JWT_SECRET, { expiresIn: '24h' });
    return res.json({ token, user: { email, role: 'admin' } });
  }

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ error: 'Invalid login credentials.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid login credentials.' });
    }

    const token = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: '24h' });
    res.json({ token, user: { email: user.email, role: user.role } });
  } catch (err) {
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// --- PLAYER API ---
router.get('/players', async (req, res) => {
  const { role, country, q, format, page = 1, limit = 10 } = req.query;
  const skip = (page - 1) * limit;

  try {
    let playersList = [];
    
    // Attempt load from DB
    const dbPlayersCount = await Player.countDocuments();
    if (dbPlayersCount > 0) {
      let query = {};
      if (role && role !== 'All') query.role = role;
      if (country && country !== 'All') query.country = country;
      if (format && format !== 'All') query.formats = format;

      playersList = await Player.find(query).skip(skip).limit(Number(limit));
    } else {
      // Database is empty, fallback to mock data
      playersList = [...mockData.players];
      if (role && role !== 'All') {
        playersList = playersList.filter(p => p.role === role);
      }
      if (country && country !== 'All') {
        playersList = playersList.filter(p => p.country === country);
      }
      if (format && format !== 'All') {
        playersList = playersList.filter(p => p.formats.includes(format));
      }
    }

    // Fuzzy Matching with Fuse.js
    if (q) {
      const fuse = new Fuse(playersList, {
        keys: ['name', 'country'],
        threshold: 0.35
      });
      const results = fuse.search(q);
      playersList = results.map(r => r.item);
    }

    // Return slice based on pagination if mock
    if (dbPlayersCount === 0 && !q) {
      playersList = playersList.slice(skip, skip + Number(limit));
    }

    res.json({
      players: playersList,
      page: Number(page),
      limit: Number(limit),
      total: dbPlayersCount > 0 ? dbPlayersCount : mockData.players.length
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/players/:id', cacheMiddleware('player-'), async (req, res) => {
  const { id } = req.params;

  try {
    let player = await Player.findById(mongoose.isValidObjectId(id) ? id : null);
    if (!player) {
      player = mockData.players.find(p => p.id === id || p.name.toLowerCase() === id.replace('-', ' ').toLowerCase());
    }

    if (!player) return res.status(404).json({ error: 'Player profile not found.' });
    res.json(player);
  } catch (err) {
    // Return mock data fallback on db failures
    const mock = mockData.players.find(p => p.id === id);
    if (mock) return res.json(mock);
    res.status(404).json({ error: 'Player profile not found.' });
  }
});

// --- MATCHES API ---
router.get('/matches/live', async (req, res) => {
  // Return current dynamic match state (which receives websocket updates too)
  // In server.js we will keep matching updates in global state
  const liveMatch = global.currentLiveMatch || mockData.initialLiveMatch;
  res.json(liveMatch);
});

router.get('/matches/recent', async (req, res) => {
  try {
    const dbRecent = await Match.find({ type: 'recent' }).limit(10);
    if (dbRecent.length > 0) return res.json(dbRecent);

    // Mock response fallback
    const mockRecent = [
      {
        id: "rec1",
        teams: { home: "India", away: "New Zealand", homeCode: "IND", awayCode: "NZ" },
        homeScore: { runs: 242, wickets: 3 },
        awayScore: { runs: 240, wickets: 10 },
        status: "India won by 7 wickets",
        venue: "Wankhede Stadium, Mumbai",
        date: "June 05, 2026",
        type: "recent"
      },
      {
        id: "rec2",
        teams: { home: "Australia", away: "England", homeCode: "AUS", awayCode: "ENG" },
        homeScore: { runs: 325, wickets: 8 },
        awayScore: { runs: 210, wickets: 10 },
        status: "Australia won by 115 runs",
        venue: "MCG, Melbourne",
        date: "June 03, 2026",
        type: "recent"
      }
    ];
    res.json(mockRecent);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/matches/upcoming', async (req, res) => {
  try {
    const dbUpcoming = await Match.find({ type: 'upcoming' });
    if (dbUpcoming.length > 0) return res.json(dbUpcoming);

    // Mock response fallback
    res.json(mockData.tournaments.active[0].fixtures);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- NEWS API ---
router.get('/news', async (req, res) => {
  const { category, page = 1, limit = 5 } = req.query;
  const skip = (page - 1) * limit;

  try {
    const dbCount = await News.countDocuments();
    let newsList = [];

    if (dbCount > 0) {
      let query = {};
      if (category && category !== 'All') query.category = category;
      newsList = await News.find(query).skip(skip).limit(Number(limit));
    } else {
      newsList = [...mockData.news];
      if (category && category !== 'All') {
        newsList = newsList.filter(n => n.category === category);
      }
      newsList = newsList.slice(skip, skip + Number(limit));
    }

    res.json({
      articles: newsList,
      page: Number(page),
      limit: Number(limit),
      total: dbCount > 0 ? dbCount : mockData.news.length
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/news/:id', async (req, res) => {
  const { id } = req.params;
  try {
    let article = await News.findById(id);
    if (!article) {
      article = mockData.news.find(n => n.id.toString() === id);
    }
    if (!article) return res.status(404).json({ error: 'Article not found.' });
    res.json(article);
  } catch (err) {
    const mock = mockData.news.find(n => n.id.toString() === id);
    if (mock) return res.json(mock);
    res.status(404).json({ error: 'Article not found.' });
  }
});

// --- RANKINGS API ---
router.get('/rankings/:format/:category', cacheMiddleware('ranking-'), async (req, res) => {
  const { format, category } = req.params;

  try {
    const standings = await Ranking.findOne({ format, category });
    if (standings) return res.json(standings.standings);

    // Mock standin response
    const mockStandings = mockData.rankings.Men[format]?.[category] || [];
    res.json(mockStandings);
  } catch (err) {
    const mock = mockData.rankings.Men[format]?.[category] || [];
    res.json(mock);
  }
});

// --- TEAMS API ---
router.get('/teams', async (req, res) => {
  try {
    const dbTeams = await Team.find();
    if (dbTeams.length > 0) return res.json(dbTeams);
    res.json(mockData.teams);
  } catch (err) {
    res.json(mockData.teams);
  }
});

router.get('/teams/:id', async (req, res) => {
  const { id } = req.params;
  try {
    let team = await Team.findOne({ name: new RegExp(id, 'i') });
    if (!team) {
      team = mockData.teams.find(t => t.id === id || t.name.toLowerCase() === id.toLowerCase());
    }
    if (!team) return res.status(404).json({ error: 'Team not found.' });
    res.json(team);
  } catch (err) {
    const mock = mockData.teams.find(t => t.id === id);
    if (mock) return res.json(mock);
    res.status(404).json({ error: 'Team not found.' });
  }
});

// --- ADMIN SECURED CRUD POST ENDPOINTS ---
router.post('/admin/players', authenticateAdmin, async (req, res) => {
  try {
    const newPlayer = new Player(req.body);
    const saved = await newPlayer.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/admin/news', authenticateAdmin, async (req, res) => {
  try {
    const newArticle = new News(req.body);
    const saved = await newArticle.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// --- AUTOCOMPLETE ENDPOINT (Feature 5) ---
router.get('/search/autocomplete', async (req, res) => {
  const { q } = req.query;
  if (!q) return res.json([]);

  const searchPool = [
    ...mockData.players.map(p => ({ title: p.name, category: 'Player', link: `/players/${p.id}` })),
    ...mockData.teams.map(t => ({ title: t.name, category: 'Team', link: `/teams` })),
    ...mockData.news.map(n => ({ title: n.title, category: 'News', link: `/news` })),
    { title: "Live Cricket Scorecard", category: 'Match', link: `/live-scores` },
    { title: "ICC Rankings Test/ODI/T20", category: 'Rankings', link: `/rankings` }
  ];

  const fuse = new Fuse(searchPool, {
    keys: ['title', 'category'],
    threshold: 0.4
  });

  const results = fuse.search(q).slice(0, 5).map(r => r.item);
  res.json(results);
});

export default router;
