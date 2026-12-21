import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useToast } from '../context/ToastContext';
import { Award, ShieldAlert, Mail, Send, Sparkles } from 'lucide-react';

const Footer = () => {
  const { showToast } = useToast();
  const [email, setEmail] = useState('');

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email) {
      showToast('Please enter a valid email address.', 'info');
      return;
    }
    showToast(`Successfully subscribed: ${email}. Welcome to CricPulse!`, 'milestone');
    setEmail('');
  };

  return (
    <footer className="w-full bg-[#070e1a] text-slate-400 border-t border-slate-800 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Brand Info */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <div className="flex items-center justify-center w-8 h-8 rounded-full bg-cricket-green text-white font-bold border border-cricket-gold">
                C
              </div>
              <span className="text-white text-lg font-extrabold tracking-tight">
                CRIC<span className="text-cricket-gold">PULSE</span>
              </span>
            </div>
            <p className="text-sm leading-relaxed">
              CricPulse delivers the fastest ball-by-ball score coverage, real-time statistics analysis, current news feeds, and player rankings. Made for cricket fans globally.
            </p>
            <div className="flex items-center gap-3 mt-2">
              <a href="#" className="p-2 bg-slate-900 rounded-lg hover:bg-cricket-green hover:text-white transition-colors" aria-label="Twitter">
                <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
              </a>
              <a href="#" className="p-2 bg-slate-900 rounded-lg hover:bg-cricket-green hover:text-white transition-colors" aria-label="Facebook">
                <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24"><path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z"/></svg>
              </a>
              <a href="#" className="p-2 bg-slate-900 rounded-lg hover:bg-cricket-green hover:text-white transition-colors" aria-label="GitHub">
                <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24"><path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.464-1.11-1.464-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.579.688.481C19.137 20.164 22 16.418 22 12c0-5.523-4.477-10-10-10z"/></svg>
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-bold text-sm tracking-widest uppercase mb-4">Navigation</h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/" className="hover:text-cricket-gold transition-colors">Home</Link></li>
              <li><Link to="/live-scores" className="hover:text-cricket-gold transition-colors">Live Match Scores</Link></li>
              <li><Link to="/players" className="hover:text-cricket-gold transition-colors">Players Index</Link></li>
              <li><Link to="/news" className="hover:text-cricket-gold transition-colors">Latest News & Articles</Link></li>
            </ul>
          </div>

          {/* ICC Series & Standings */}
          <div>
            <h3 className="text-white font-bold text-sm tracking-widest uppercase mb-4">Resources</h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/rankings" className="hover:text-cricket-gold transition-colors">ICC Player Rankings</Link></li>
              <li><Link to="/teams" className="hover:text-cricket-gold transition-colors">International Teams</Link></li>
              <li><Link to="/tournaments" className="hover:text-cricket-gold transition-colors">Tournaments & Series</Link></li>
              <li>
                <a href="#" onClick={(e) => { e.preventDefault(); showToast("Policy files coming soon!", "info"); }} className="hover:text-cricket-gold transition-colors flex items-center gap-1.5">
                  <ShieldAlert className="h-3.5 w-3.5 text-slate-500" />
                  Privacy Policy
                </a>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h3 className="text-white font-bold text-sm tracking-widest uppercase mb-4">Get Matches Alerts</h3>
            <p className="text-sm mb-4 leading-relaxed">
              Subscribe to get daily cricket digests, tournament updates, and match alerts directly to your inbox.
            </p>
            <form onSubmit={handleSubscribe} className="flex gap-2">
              <div className="relative flex-1">
                <Mail className="absolute left-3 top-3 h-4.5 w-4.5 text-slate-500" />
                <input
                  type="email"
                  placeholder="Your email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cricket-green focus:ring-1 focus:ring-cricket-green transition-all"
                />
              </div>
              <button
                type="submit"
                className="p-2.5 bg-cricket-green hover:bg-cricket-green-light text-white rounded-lg transition-colors flex items-center justify-center focus:outline-none"
                aria-label="Subscribe"
              >
                <Send className="h-4.5 w-4.5" />
              </button>
            </form>
            <div className="flex items-center gap-1.5 mt-3 text-xs text-cricket-gold font-medium">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Real-time score warnings available!</span>
            </div>
          </div>

        </div>

        <div className="border-t border-slate-800 mt-12 pt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs">
          <p>© {new Date().getFullYear()} CricPulse Inc. All rights reserved.</p>
          <p className="flex items-center gap-1">
            Developed with <span className="text-red-500">❤️</span> for Cricket Fans around the world.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
