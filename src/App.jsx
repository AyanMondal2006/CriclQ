import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';

// Context Providers
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { LanguageProvider } from './context/LanguageContext';

// Components
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Footer from './components/Footer';

// Pages
import Home from './pages/Home';
import LiveScores from './pages/LiveScores';
import Players from './pages/Players';
import PlayerProfile from './pages/PlayerProfile';
import News from './pages/News';
import Rankings from './pages/Rankings';
import Teams from './pages/Teams';
import Tournaments from './pages/Tournaments';

// Advanced Feature Pages
import Compare from './pages/Compare';
import Fantasy from './pages/Fantasy';
import Quiz from './pages/Quiz';
import AdminDashboard from './pages/AdminDashboard';

// Animated Wrapper for Pages
const PageTransition = ({ children }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.28, ease: 'easeInOut' }}
      className="flex-1 min-h-0"
    >
      {children}
    </motion.div>
  );
};

// Internal content component to access router location
const AppContent = () => {
  const location = useLocation();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen">
      {/* ── LEFT SIDEBAR ── */}
      <Sidebar
        collapsed={sidebarCollapsed}
        setCollapsed={setSidebarCollapsed}
        mobileOpen={mobileSidebarOpen}
        setMobileOpen={setMobileSidebarOpen}
      />

      {/* ── RIGHT: Top Navbar + Content + Footer ── */}
      <div className="flex flex-col flex-1 min-w-0">
        {/* Top Navbar — hamburger button controls mobile sidebar */}
        <Navbar onMenuClick={() => setMobileSidebarOpen(true)} />

        {/* Page Content */}
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<PageTransition><Home /></PageTransition>} />
            <Route path="/live-scores" element={<PageTransition><LiveScores /></PageTransition>} />
            <Route path="/players" element={<PageTransition><Players /></PageTransition>} />
            <Route path="/players/:id" element={<PageTransition><PlayerProfile /></PageTransition>} />
            <Route path="/news" element={<PageTransition><News /></PageTransition>} />
            <Route path="/rankings" element={<PageTransition><Rankings /></PageTransition>} />
            <Route path="/teams" element={<PageTransition><Teams /></PageTransition>} />
            <Route path="/tournaments" element={<PageTransition><Tournaments /></PageTransition>} />

            {/* Advanced Routes */}
            <Route path="/compare" element={<PageTransition><Compare /></PageTransition>} />
            <Route path="/fantasy" element={<PageTransition><Fantasy /></PageTransition>} />
            <Route path="/quiz" element={<PageTransition><Quiz /></PageTransition>} />
            <Route path="/admin" element={<PageTransition><AdminDashboard /></PageTransition>} />
          </Routes>
        </AnimatePresence>

        <Footer />
      </div>
    </div>
  );
};

function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <ToastProvider>
          <BrowserRouter>
            <AppContent />
          </BrowserRouter>
        </ToastProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}

export default App;
