import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { news } from '../data/mockData';
import { Search, Calendar, Heart, Share2, ChevronLeft, ChevronRight, BookOpen } from 'lucide-react';
import { useToast } from '../context/ToastContext';

const Categories = ["All", "Match Report", "Player News", "Series Update"];

const News = () => {
  const { showToast } = useToast();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const itemsPerPage = 3;

  // Simulate skeleton loaders on tab filter click
  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
    setCurrentPage(1);
    setIsLoading(true);
  };

  useEffect(() => {
    if (isLoading) {
      const timer = setTimeout(() => {
        setIsLoading(false);
      }, 700);
      return () => clearTimeout(timer);
    }
  }, [isLoading]);

  // Search and filter logic
  const filteredNews = useMemo(() => {
    return news.filter((article) => {
      const matchesSearch = article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            article.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            article.content.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === 'All' || article.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [selectedCategory, searchQuery]);

  // Pagination calculation
  const totalPages = Math.ceil(filteredNews.length / itemsPerPage) || 1;
  const paginatedNews = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredNews.slice(start, start + itemsPerPage);
  }, [filteredNews, currentPage]);

  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Mock interaction handlers
  const handleLike = (title) => {
    showToast(`Liked article: "${title.substring(0, 25)}..."`, 'info');
  };

  const handleShare = (title) => {
    showToast(`Shared link copied for: "${title.substring(0, 25)}..."`, 'info');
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
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white m-0">
          CricPulse Newsroom & Reports
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1.5 text-sm">
          Get current editorials, match write-ups, series schedule timelines, and exclusive player discussions.
        </p>
      </div>

      {/* Search & Category Filter Navigation */}
      <div className="flex flex-col lg:flex-row gap-5 items-stretch lg:items-center justify-between mb-8">
        {/* Category Tabs */}
        <div className="flex gap-1.5 overflow-x-auto pb-1.5 lg:pb-0 scrollbar-none shrink-0">
          {Categories.map((cat) => (
            <button
              key={cat}
              onClick={() => handleCategoryChange(cat)}
              className={`px-4.5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-cricket-green text-white shadow-md shadow-cricket-green/20'
                  : 'text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-900/50 hover:bg-slate-200 dark:hover:bg-slate-800/80'
              }`}
            >
              {cat === 'All' ? 'All Stories' : cat}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative w-full lg:max-w-sm">
          <Search className="absolute left-3.5 top-3 h-4.5 w-4.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search news..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-100 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800/60 rounded-xl py-2 pl-10 pr-4 text-xs focus:outline-none focus:border-cricket-green focus:ring-1 focus:ring-cricket-green transition-all"
          />
        </div>
      </div>

      {/* Main Articles Stream */}
      <div className="space-y-6">
        {isLoading ? (
          // Skeleton Loader Cards (rendered during mock fetch loads)
          Array.from({ length: itemsPerPage }).map((_, idx) => (
            <div key={idx} className="glass-card p-6 rounded-2xl animate-pulse space-y-4">
              <div className="flex items-center gap-3">
                <div className="h-5 bg-slate-300 dark:bg-slate-800 rounded w-20"></div>
                <div className="h-5 bg-slate-300 dark:bg-slate-800 rounded w-24"></div>
              </div>
              <div className="h-7 bg-slate-300 dark:bg-slate-800 rounded w-3/4"></div>
              <div className="space-y-2">
                <div className="h-4 bg-slate-300 dark:bg-slate-800 rounded w-full"></div>
                <div className="h-4 bg-slate-300 dark:bg-slate-800 rounded w-5/6"></div>
              </div>
              <div className="h-5 bg-slate-300 dark:bg-slate-800 rounded w-40 pt-2"></div>
            </div>
          ))
        ) : paginatedNews.length > 0 ? (
          <AnimatePresence mode="popLayout">
            {paginatedNews.map((article) => (
              <motion.article
                key={article.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
                className="glass-card p-6 rounded-3xl flex flex-col justify-between hover:scale-[1.005] hover:shadow-md transition-all group"
              >
                <div>
                  {/* Category Pill and Date */}
                  <div className="flex items-center gap-2.5 text-xs font-bold text-slate-500 dark:text-slate-400 mb-3.5">
                    <span className="px-2 py-0.5 rounded bg-cricket-green/10 text-cricket-green dark:text-emerald-400 font-bold uppercase tracking-wider">
                      {article.category}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {article.date}
                    </span>
                  </div>

                  {/* Title & Body */}
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white leading-snug group-hover:text-cricket-gold transition-colors m-0">
                    {article.title}
                  </h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-3.5 leading-relaxed m-0 font-medium">
                    {article.content}
                  </p>
                </div>

                {/* Footer bar: Author & quick actions */}
                <div className="mt-6 pt-4 border-t border-slate-200/50 dark:border-slate-800/40 flex flex-wrap items-center justify-between gap-4 text-xs font-bold text-slate-500">
                  <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
                    <BookOpen className="h-4 w-4" />
                    <span>Reported by {article.author} ({article.readTime})</span>
                  </div>

                  <div className="flex items-center gap-3">
                    {/* Like Action */}
                    <button
                      onClick={() => handleLike(article.title)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-900/60 hover:bg-red-500/10 hover:text-red-500 transition-colors focus:outline-none"
                    >
                      <Heart className="h-3.5 w-3.5 fill-current" />
                      <span>{article.likes} Likes</span>
                    </button>
                    {/* Share Action */}
                    <button
                      onClick={() => handleShare(article.title)}
                      className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-900/60 hover:bg-cricket-green/10 hover:text-cricket-green transition-colors focus:outline-none"
                      aria-label="Share"
                    >
                      <Share2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        ) : (
          <div className="glass-card rounded-2xl p-12 text-center border border-dashed border-slate-300 dark:border-slate-800">
            <BookOpen className="h-10 w-10 text-slate-400 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">No Stories Found</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
              No matching editorial articles trace to your current keywords. Check spelling or select another tab.
            </p>
          </div>
        )}
      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 mt-10">
          <button
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="p-2 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-xl text-slate-600 dark:text-slate-400 disabled:opacity-50 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
            Page {currentPage} of {totalPages}
          </span>

          <button
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="p-2 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-xl text-slate-600 dark:text-slate-400 disabled:opacity-50 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}

    </motion.div>
  );
};

export default News;
