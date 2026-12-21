import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useToast } from '../context/ToastContext';
import { useLanguage } from '../context/LanguageContext';
import { Trophy, Timer, Award, RotateCcw, CheckCircle, XCircle, Zap, Star, BookOpen } from 'lucide-react';

const QUIZ_QUESTIONS = [
  {
    id: 1,
    category: 'Records',
    question: "Who scored the first double century in ODI cricket history?",
    options: ["Sachin Tendulkar", "Virender Sehwag", "Rohit Sharma", "Chris Gayle"],
    answer: "Sachin Tendulkar"
  },
  {
    id: 2,
    category: 'World Cup',
    question: "Which country won the inaugural ICC T20 World Cup in 2007?",
    options: ["Pakistan", "India", "Australia", "South Africa"],
    answer: "India"
  },
  {
    id: 3,
    category: 'Rules',
    question: "What is the maximum number of overs a bowler can bowl in an ODI match?",
    options: ["8 overs", "10 overs", "12 overs", "6 overs"],
    answer: "10 overs"
  },
  {
    id: 4,
    category: 'Venues',
    question: "Where is the legendary Melbourne Cricket Ground (MCG) located?",
    options: ["New Zealand", "England", "Australia", "South Africa"],
    answer: "Australia"
  },
  {
    id: 5,
    category: 'Records',
    question: "Which bowler has taken the most wickets in Test Match history?",
    options: ["Shane Warne", "Anil Kumble", "Muttiah Muralitharan", "James Anderson"],
    answer: "Muttiah Muralitharan"
  },
  {
    id: 6,
    category: 'Records',
    question: "Who holds the record for the highest individual score in Test cricket?",
    options: ["Don Bradman", "Brian Lara", "Virender Sehwag", "Matthew Hayden"],
    answer: "Brian Lara"
  },
  {
    id: 7,
    category: 'World Cup',
    question: "Which team won the 2019 ICC Cricket World Cup?",
    options: ["India", "Australia", "England", "New Zealand"],
    answer: "England"
  },
  {
    id: 8,
    category: 'Players',
    question: "Who is known as 'The Wall' of Indian cricket?",
    options: ["Sunil Gavaskar", "Rahul Dravid", "VVS Laxman", "Anil Kumble"],
    answer: "Rahul Dravid"
  },
  {
    id: 9,
    category: 'Records',
    question: "Which batsman has scored the most centuries in international cricket?",
    options: ["Ricky Ponting", "Virat Kohli", "Sachin Tendulkar", "Brian Lara"],
    answer: "Sachin Tendulkar"
  },
  {
    id: 10,
    category: 'Rules',
    question: "In cricket, what is a 'Duck'?",
    options: ["A boundary hit", "A dismissal for 0 runs", "A no-ball delivery", "A fielding position"],
    answer: "A dismissal for 0 runs"
  },
  {
    id: 11,
    category: 'History',
    question: "In which year was the first ever Cricket World Cup held?",
    options: ["1971", "1975", "1979", "1983"],
    answer: "1975"
  },
  {
    id: 12,
    category: 'Players',
    question: "Who was the first cricketer to take 800 Test wickets?",
    options: ["Shane Warne", "Muttiah Muralitharan", "Anil Kumble", "Glenn McGrath"],
    answer: "Muttiah Muralitharan"
  },
  {
    id: 13,
    category: 'Records',
    question: "What is the maximum score achievable from a single delivery in cricket?",
    options: ["6 runs", "7 runs", "8 runs", "10 runs"],
    answer: "8 runs"
  },
  {
    id: 14,
    category: 'Teams',
    question: "Which country has won the most Test matches in cricket history?",
    options: ["India", "England", "Australia", "West Indies"],
    answer: "Australia"
  },
  {
    id: 15,
    category: 'Players',
    question: "Which India captain led them to their first T20 World Cup win?",
    options: ["Virat Kohli", "Rohit Sharma", "MS Dhoni", "Sourav Ganguly"],
    answer: "MS Dhoni"
  }
];

const CATEGORIES = ['All', 'Records', 'World Cup', 'Players', 'Rules', 'History', 'Venues', 'Teams'];

const Quiz = () => {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activeQuestions, setActiveQuestions] = useState(QUIZ_QUESTIONS);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [timeLeft, setTimeLeft] = useState(20);
  const [quizFinished, setQuizFinished] = useState(false);
  const [quizStarted, setQuizStarted] = useState(false);
  const timerRef = useRef(null);

  const [leaderboard, setLeaderboard] = useState([
    { name: "Rahul Dravid", score: 1420, correct: 13, date: "Today" },
    { name: "M.S. Dhoni", score: 1280, correct: 11, date: "Yesterday" },
    { name: "Kane W.", score: 1050, correct: 9, date: "2 days ago" }
  ]);

  const currentQuestion = activeQuestions[currentIdx];

  const filteredQuestions = (cat) => {
    if (cat === 'All') return [...QUIZ_QUESTIONS].sort(() => Math.random() - 0.5).slice(0, 10);
    return QUIZ_QUESTIONS.filter(q => q.category === cat).sort(() => Math.random() - 0.5);
  };

  const handleStartQuiz = () => {
    const questions = filteredQuestions(selectedCategory);
    if (questions.length === 0) {
      showToast('No questions available for this category!', 'info');
      return;
    }
    setActiveQuestions(questions);
    setCurrentIdx(0);
    setScore(0);
    setCorrectCount(0);
    setSelectedOption(null);
    setIsAnswered(false);
    setQuizFinished(false);
    setQuizStarted(true);
  };

  const startTimer = () => {
    setTimeLeft(20);
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          handleTimeOut();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleTimeOut = () => {
    setIsAnswered(true);
    setSelectedOption('__timeout__');
    showToast("⏰ Time's Up! Moving on...", "info");
  };

  useEffect(() => {
    if (quizStarted && !quizFinished) {
      startTimer();
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [currentIdx, quizStarted, quizFinished]);

  const handleAnswerSubmit = (option) => {
    if (isAnswered) return;
    if (timerRef.current) clearInterval(timerRef.current);
    setSelectedOption(option);
    setIsAnswered(true);

    if (option === currentQuestion.answer) {
      const points = timeLeft * 10 + 50;
      setScore(prev => prev + points);
      setCorrectCount(prev => prev + 1);
      showToast(`✅ Correct! +${points} points`, 'four');
    } else {
      showToast(`❌ Wrong! Answer: ${currentQuestion.answer}`, 'wicket');
    }
  };

  const handleNextQuestion = () => {
    setSelectedOption(null);
    setIsAnswered(false);
    if (currentIdx < activeQuestions.length - 1) {
      setCurrentIdx(prev => prev + 1);
    } else {
      setQuizFinished(true);
      const finalScore = score;
      const finalCorrect = correctCount;
      setLeaderboard(prev => {
        const list = [...prev, { name: "You", score: finalScore, correct: finalCorrect, date: "Just now" }];
        return list.sort((a, b) => b.score - a.score).slice(0, 5);
      });
      showToast(`🏆 Quiz Complete! You scored ${finalScore} points!`, 'milestone');
    }
  };

  const handleRestart = () => {
    setQuizStarted(false);
    setQuizFinished(false);
    setCurrentIdx(0);
    setScore(0);
    setCorrectCount(0);
    setSelectedOption(null);
    setIsAnswered(false);
    setSelectedCategory('All');
  };

  const timerPercent = (timeLeft / 20) * 100;
  const timerColor = timeLeft > 10 ? '#1a6b3c' : timeLeft > 5 ? '#f0a500' : '#ef4444';

  // Pre-quiz screen
  if (!quizStarted) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full"
      >
        <div className="border-b border-slate-200 dark:border-slate-800 pb-5 mb-8">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white m-0 flex items-center gap-2">
            <Trophy className="h-7 w-7 text-cricket-gold animate-bounce" />
            {t('quiz')}
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1.5 text-sm">
            Test your cricket knowledge! Answer fast to earn maximum score points.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="glass-card p-8 rounded-3xl text-center relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-cricket-gold/5 rounded-full blur-[80px]" />
              <div className="relative z-10">
                <div className="w-24 h-24 bg-gradient-to-br from-cricket-green to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl shadow-cricket-green/30">
                  <Trophy className="h-12 w-12 text-white" />
                </div>
                <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-2">Cricket Trivia Challenge</h2>
                <p className="text-slate-500 dark:text-slate-400 text-sm mb-8 max-w-md mx-auto">
                  {QUIZ_QUESTIONS.length} questions across records, players, World Cup history, rules, and venues. 20 seconds per question!
                </p>

                <div className="mb-8">
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Select Category</label>
                  <div className="flex flex-wrap gap-2 justify-center">
                    {CATEGORIES.map(cat => (
                      <button
                        key={cat}
                        onClick={() => setSelectedCategory(cat)}
                        className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
                          selectedCategory === cat
                            ? 'bg-cricket-green text-white shadow-md'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  onClick={handleStartQuiz}
                  className="px-10 py-4 bg-gradient-to-r from-cricket-green to-emerald-500 hover:from-cricket-green-light hover:to-emerald-400 text-white font-black rounded-2xl text-sm uppercase tracking-widest shadow-xl shadow-cricket-green/30 hover:scale-105 transition-all flex items-center gap-2 mx-auto"
                >
                  <Zap className="h-5 w-5 fill-white" />
                  Start Quiz Challenge
                </button>
              </div>
            </div>
          </div>

          {/* Leaderboard */}
          <div className="lg:col-span-1">
            <div className="glass-card p-5 rounded-3xl">
              <h2 className="text-base font-bold text-slate-900 dark:text-white border-b border-slate-200/50 dark:border-slate-800/40 pb-3 mb-4 flex items-center gap-1.5">
                <Award className="h-5 w-5 text-cricket-gold" />
                Hall of Fame
              </h2>
              <div className="space-y-3.5">
                {leaderboard.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center text-xs font-bold border-b border-slate-100 dark:border-slate-800/20 pb-2.5">
                    <div className="flex items-center gap-2.5">
                      <span className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-[10px] ${
                        idx === 0 ? 'bg-cricket-gold text-slate-950' :
                        idx === 1 ? 'bg-slate-300 dark:bg-slate-600 text-slate-800 dark:text-white' :
                        idx === 2 ? 'bg-amber-600/20 text-amber-600' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                      }`}>{idx + 1}</span>
                      <div>
                        <span className="text-slate-900 dark:text-white font-extrabold block">{item.name}</span>
                        <span className="text-[9px] text-slate-400 font-medium">{item.correct || '-'} correct • {item.date}</span>
                      </div>
                    </div>
                    <span className="font-mono text-cricket-green dark:text-emerald-400 font-black">{item.score}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-card p-5 rounded-2xl mt-4">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-1.5">
                <BookOpen className="h-4 w-4 text-cricket-green" />
                Scoring Rules
              </h3>
              <div className="space-y-2 text-xs text-slate-500 dark:text-slate-400 font-medium">
                <div className="flex justify-between"><span>Correct answer:</span><span className="text-cricket-green font-bold">+50 base pts</span></div>
                <div className="flex justify-between"><span>Speed bonus:</span><span className="text-cricket-gold font-bold">+10 per second left</span></div>
                <div className="flex justify-between"><span>Max per question:</span><span className="font-mono font-bold text-slate-800 dark:text-slate-200">250 pts</span></div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full"
    >
      <div className="border-b border-slate-200 dark:border-slate-800 pb-5 mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white m-0 flex items-center gap-2">
          <Trophy className="h-7 w-7 text-cricket-gold animate-bounce" />
          {t('quiz')}
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Quiz Game */}
        <div className="lg:col-span-2">
          <AnimatePresence mode="wait">
            {!quizFinished ? (
              <motion.div
                key={currentIdx}
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -30 }}
                className="glass-card p-6 md:p-8 rounded-3xl flex flex-col justify-between min-h-[440px]"
              >
                <div>
                  {/* Progress & Timer Header */}
                  <div className="mb-5">
                    <div className="flex justify-between items-center mb-2 text-xs font-bold">
                      <span className="text-slate-400">QUESTION {currentIdx + 1} / {activeQuestions.length}</span>
                      <span className={`font-mono text-sm flex items-center gap-1 ${timeLeft <= 5 ? 'text-red-500 animate-pulse' : 'text-slate-800 dark:text-white'}`}>
                        <Timer className="h-4 w-4" />
                        {timeLeft}s
                      </span>
                    </div>
                    {/* Timer bar */}
                    <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-1000"
                        style={{ width: `${timerPercent}%`, backgroundColor: timerColor }}
                      />
                    </div>
                  </div>

                  {/* Progress dots */}
                  <div className="flex gap-1.5 mb-5">
                    {activeQuestions.map((_, i) => (
                      <div
                        key={i}
                        className={`h-1.5 flex-1 rounded-full transition-all ${
                          i < currentIdx ? 'bg-cricket-green' :
                          i === currentIdx ? 'bg-cricket-gold' :
                          'bg-slate-200 dark:bg-slate-800'
                        }`}
                      />
                    ))}
                  </div>

                  {/* Category tag */}
                  <span className="inline-block px-2 py-0.5 rounded bg-cricket-green/10 text-cricket-green dark:text-emerald-400 text-[10px] font-bold uppercase tracking-widest mb-4">
                    {currentQuestion?.category}
                  </span>

                  {/* Question */}
                  <h2 className="text-lg md:text-xl font-extrabold text-slate-900 dark:text-white mb-6 leading-snug">
                    {currentQuestion?.question}
                  </h2>

                  {/* Options */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {currentQuestion?.options.map((opt) => {
                      const isCorrectOpt = opt === currentQuestion.answer;
                      const isSelectedOpt = opt === selectedOption;
                      
                      let btnStyle = "bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-cricket-green hover:bg-cricket-green/5 text-slate-800 dark:text-slate-200";
                      
                      if (isAnswered) {
                        if (isCorrectOpt) {
                          btnStyle = "bg-emerald-500/15 border-emerald-500 text-emerald-700 dark:text-emerald-400";
                        } else if (isSelectedOpt) {
                          btnStyle = "bg-rose-500/15 border-rose-500 text-rose-600 dark:text-rose-400";
                        } else {
                          btnStyle = "opacity-40 bg-slate-50 dark:bg-slate-900 border-slate-200/40 text-slate-400 cursor-not-allowed";
                        }
                      }

                      return (
                        <button
                          key={opt}
                          onClick={() => handleAnswerSubmit(opt)}
                          disabled={isAnswered}
                          className={`p-4 rounded-2xl text-sm font-bold text-left border-2 flex items-center justify-between transition-all ${btnStyle}`}
                        >
                          <span>{opt}</span>
                          {isAnswered && isCorrectOpt && <CheckCircle className="h-5 w-5 text-emerald-500 shrink-0" />}
                          {isAnswered && isSelectedOpt && !isCorrectOpt && <XCircle className="h-5 w-5 text-rose-500 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Footer bar */}
                <div className="mt-8 pt-4 border-t border-slate-200/50 dark:border-slate-800/40 flex justify-between items-center">
                  <div className="text-sm font-bold flex items-center gap-3">
                    <span className="text-slate-400">SCORE</span>
                    <span className="font-mono text-xl text-cricket-gold font-black">{score}</span>
                  </div>
                  {isAnswered && (
                    <button
                      onClick={handleNextQuestion}
                      className="px-5 py-2.5 bg-cricket-green hover:bg-cricket-green-light text-white font-bold text-xs uppercase rounded-xl transition-all flex items-center gap-1.5"
                    >
                      {currentIdx === activeQuestions.length - 1 ? '🏆 Finish Quiz' : 'Next →'}
                    </button>
                  )}
                </div>
              </motion.div>
            ) : (
              // Finished Screen
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="glass-card p-8 rounded-3xl text-center flex flex-col items-center justify-center min-h-[440px] relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-cricket-green/5 via-transparent to-cricket-gold/5" />
                <div className="relative z-10">
                  <div className="w-20 h-20 rounded-full bg-cricket-gold/20 flex items-center justify-center text-cricket-gold border-2 border-cricket-gold mb-6 animate-bounce mx-auto shadow-xl shadow-cricket-gold/20">
                    <Trophy className="h-10 w-10" />
                  </div>
                  <h2 className="text-3xl font-black text-slate-900 dark:text-white mb-2">Quiz Complete!</h2>
                  <p className="text-slate-500 dark:text-slate-400 text-sm mb-6">
                    You got <span className="font-bold text-cricket-green">{correctCount}</span> out of <span className="font-bold">{activeQuestions.length}</span> correct!
                  </p>

                  <div className="grid grid-cols-2 gap-4 max-w-xs mx-auto mb-8">
                    <div className="glass-card p-4 rounded-2xl text-center">
                      <span className="block text-3xl font-black text-cricket-gold font-mono">{score}</span>
                      <span className="text-[10px] text-slate-400 uppercase font-bold mt-1 block">Total Points</span>
                    </div>
                    <div className="glass-card p-4 rounded-2xl text-center">
                      <span className="block text-3xl font-black text-cricket-green font-mono">{Math.round((correctCount / activeQuestions.length) * 100)}%</span>
                      <span className="text-[10px] text-slate-400 uppercase font-bold mt-1 block">Accuracy</span>
                    </div>
                  </div>

                  <div className="flex gap-3 justify-center">
                    <button
                      onClick={handleRestart}
                      className="px-6 py-3 bg-cricket-green hover:bg-cricket-green-light text-white font-bold rounded-xl text-xs uppercase tracking-wider transition-all flex items-center gap-1.5"
                    >
                      <RotateCcw className="h-4 w-4" /> Play Again
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Leaderboard */}
        <div className="lg:col-span-1">
          <div className="glass-card p-5 rounded-3xl sticky top-24">
            <h2 className="text-base font-bold text-slate-900 dark:text-white border-b border-slate-200/50 dark:border-slate-800/40 pb-3 mb-4 flex items-center gap-1.5">
              <Award className="h-5 w-5 text-cricket-gold" />
              Live Leaderboard
            </h2>
            <div className="space-y-3.5">
              {leaderboard.map((item, idx) => (
                <div key={idx} className={`flex justify-between items-center text-xs font-bold border-b border-slate-100 dark:border-slate-800/20 pb-2.5 ${item.name === 'You' ? 'text-cricket-green dark:text-emerald-400' : ''}`}>
                  <div className="flex items-center gap-2.5">
                    <span className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-[10px] ${
                      idx === 0 ? 'bg-cricket-gold text-slate-950' :
                      idx === 1 ? 'bg-slate-300 dark:bg-slate-600 text-slate-800 dark:text-white' :
                      'bg-slate-100 dark:bg-slate-800 text-slate-400'
                    }`}>{idx + 1}</span>
                    <div>
                      <span className={`font-extrabold block ${item.name === 'You' ? 'text-cricket-green dark:text-emerald-400' : 'text-slate-900 dark:text-white'}`}>
                        {item.name === 'You' ? '⭐ You' : item.name}
                      </span>
                      <span className="text-[9px] text-slate-400 font-medium">{item.date}</span>
                    </div>
                  </div>
                  <span className="font-mono font-black">{item.score} pts</span>
                </div>
              ))}
            </div>

            {/* Score counter during quiz */}
            {!quizFinished && (
              <div className="mt-5 pt-4 border-t border-slate-200/50 dark:border-slate-800/40">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400 font-bold">Your current score:</span>
                  <span className="font-mono font-black text-cricket-gold text-base">{score}</span>
                </div>
                <div className="flex justify-between items-center text-xs mt-1">
                  <span className="text-slate-400 font-bold">Correct answers:</span>
                  <span className="font-mono font-bold text-cricket-green">{correctCount} / {currentIdx}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default Quiz;
