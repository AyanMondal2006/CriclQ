import React, { createContext, useContext, useState, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Award, Bell, Flame, Trophy } from 'lucide-react';

const ToastContext = createContext();

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'info', duration = 4000) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    
    setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, duration);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const getToastStyles = (type) => {
    switch (type) {
      case 'six':
        return {
          bg: 'bg-gradient-to-r from-amber-500 to-yellow-500 text-white',
          border: 'border-yellow-400',
          icon: <Flame className="h-5 w-5 text-white animate-bounce" />
        };
      case 'four':
        return {
          bg: 'bg-gradient-to-r from-emerald-600 to-green-600 text-white',
          border: 'border-green-400',
          icon: <Flame className="h-5 w-5 text-white" />
        };
      case 'wicket':
        return {
          bg: 'bg-gradient-to-r from-red-600 to-rose-700 text-white',
          border: 'border-red-400',
          icon: <Award className="h-5 w-5 text-white animate-pulse" />
        };
      case 'milestone':
        return {
          bg: 'bg-gradient-to-r from-cricket-navy to-indigo-950 text-cricket-gold border border-cricket-gold/30',
          border: 'border-cricket-gold',
          icon: <Trophy className="h-5 w-5 text-cricket-gold animate-spin" style={{ animationDuration: '3s' }} />
        };
      default:
        return {
          bg: 'bg-slate-900/90 text-white border border-slate-700',
          border: 'border-slate-600',
          icon: <Bell className="h-5 w-5 text-cricket-gold" />
        };
    }
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-3 max-w-sm w-full pointer-events-none">
        <AnimatePresence>
          {toasts.map((toast) => {
            const styles = getToastStyles(toast.type);
            return (
              <motion.div
                key={toast.id}
                initial={{ opacity: 0, y: 50, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.85, transition: { duration: 0.2 } }}
                className={`flex items-start gap-3 p-4 rounded-xl shadow-xl pointer-events-auto border ${styles.bg}`}
              >
                <div className="p-1.5 rounded-lg bg-white/10 mt-0.5">
                  {styles.icon}
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-sm tracking-wide">
                    {toast.type === 'six' ? '💥 MAXIMUM!' : toast.type === 'four' ? '🏏 FOUR!' : toast.type === 'wicket' ? '☝️ OUT!' : toast.type === 'milestone' ? '🏆 MILESTONE!' : '📢 ALERT'}
                  </p>
                  <p className="text-xs opacity-90 mt-0.5 font-medium leading-relaxed">{toast.message}</p>
                </div>
                <button
                  onClick={() => removeToast(toast.id)}
                  className="text-white/60 hover:text-white font-semibold text-sm px-1.5 py-0.5 rounded-md hover:bg-white/10 transition-colors"
                >
                  ✕
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};
