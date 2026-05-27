import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { KanbanSquare, Zap, Users, BarChart3, ChevronRight, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Button from '../components/Button';

const Landing = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 100 } }
  };

  return (
    <div className="min-h-screen bg-background relative overflow-hidden flex flex-col font-sans grid-bg">
      {/* Background radial glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full glow-gradient-indigo z-0" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full glow-gradient-purple z-0" />

      {/* Header */}
      <header className="h-20 max-w-7xl w-full mx-auto px-6 flex items-center justify-between relative z-10">
        <div className="flex items-center space-x-3">
          <div className="w-9.5 h-9.5 rounded-xl bg-gradient-to-tr from-primary to-accent-purple flex items-center justify-center text-white font-extrabold text-xl shadow-indigo-glow">
            D
          </div>
          <span className="font-extrabold text-xl text-zinc-100 tracking-tight">
            DevBoard
          </span>
        </div>

        <div className="flex items-center space-x-4">
          {user ? (
            <Button variant="glass" onClick={() => navigate('/dashboard')}>
              Go to Workspace
            </Button>
          ) : (
            <>
              <button
                onClick={() => navigate('/login')}
                className="text-sm font-semibold text-zinc-400 hover:text-zinc-100 transition-colors"
              >
                Sign In
              </button>
              <Button onClick={() => navigate('/register')} size="sm">
                Get Started
              </Button>
            </>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center text-center px-6 py-20 relative z-10 max-w-5xl mx-auto w-full">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="space-y-8 flex flex-col items-center"
        >
          {/* Tagline Badge */}
          <motion.div
            variants={itemVariants}
            className="inline-flex items-center space-x-2 bg-zinc-900/80 px-3.5 py-1.5 rounded-full border border-zinc-800 text-xs font-semibold text-zinc-400 tracking-wide"
          >
            <Zap size={12} className="text-primary" />
            <span>Introducing DevBoard 1.0</span>
          </motion.div>

          {/* Heading */}
          <motion.h1
            variants={itemVariants}
            className="text-4xl sm:text-6xl md:text-7xl font-extrabold text-zinc-100 tracking-tight font-sans max-w-4xl leading-[1.1] pb-1"
          >
            Streamline your sprints.{' '}
            <span className="bg-gradient-to-r from-primary via-indigo-400 to-accent-purple bg-clip-text text-transparent">
              Elevate your code.
            </span>
          </motion.h1>

          {/* Description */}
          <motion.p
            variants={itemVariants}
            className="text-zinc-400 text-base sm:text-xl max-w-2xl font-light font-sans"
          >
            A high-performance task management system styled for modern engineering teams. Powered by real-time updates and effortless drag-and-drop boards.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            variants={itemVariants}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4"
          >
            <Button
              onClick={() => navigate(user ? '/dashboard' : '/register')}
              size="lg"
              icon={<ChevronRight size={18} />}
            >
              Start for free
            </Button>
            <Button
              variant="glass"
              size="lg"
              onClick={() => {
                const target = document.getElementById('features');
                target?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              Explore features
            </Button>
          </motion.div>

          {/* Hero Board Mockup */}
          <motion.div
            variants={itemVariants}
            className="w-full pt-16 flex items-center justify-center"
          >
            <div className="w-full max-w-4xl p-2 rounded-2xl bg-zinc-900/40 border border-zinc-800/80 shadow-2xl relative">
              <div className="w-full h-[360px] md:h-[480px] rounded-xl bg-zinc-950/80 border border-zinc-900/60 overflow-hidden flex flex-col p-4">
                {/* Simulated Kanban Columns */}
                <div className="flex items-center space-x-3 mb-6 px-2">
                  <div className="w-3 h-3 rounded-full bg-zinc-800" />
                  <div className="w-3 h-3 rounded-full bg-zinc-800" />
                  <div className="w-3 h-3 rounded-full bg-zinc-800" />
                  <div className="h-4 bg-zinc-900 rounded w-48 ml-4 shimmer-bg animate-pulse" />
                </div>
                <div className="flex-1 grid grid-cols-3 gap-4">
                  {['Todo', 'In Progress', 'Done'].map((colName, index) => (
                    <div key={colName} className="bg-zinc-900/30 p-3 rounded-xl border border-zinc-900/60 flex flex-col space-y-3">
                      <div className="flex items-center justify-between pb-2 border-b border-zinc-900">
                        <span className="text-xs font-semibold text-zinc-500 uppercase tracking-widest">{colName}</span>
                        <div className="w-4 h-4 rounded-full bg-zinc-900 flex items-center justify-center text-[10px] text-zinc-600">
                          {4 - index}
                        </div>
                      </div>
                      
                      {/* Simulated Cards */}
                      {Array.from({ length: 4 - index }).map((_, cIdx) => (
                        <div key={cIdx} className="bg-zinc-900 p-3 rounded-lg border border-zinc-800/80 space-y-2 text-left">
                          <div className="h-3.5 bg-zinc-800 rounded w-4/5 shimmer-bg" />
                          <div className="h-2.5 bg-zinc-800 rounded w-full shimmer-bg" />
                          <div className="flex items-center justify-between pt-1">
                            <div className="h-5 bg-zinc-800 rounded w-12 shimmer-bg" />
                            <div className="w-5 h-5 rounded-full bg-zinc-800 shimmer-bg" />
                          </div>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </main>

      {/* Features Section */}
      <section id="features" className="py-32 bg-zinc-950/60 border-t border-zinc-900 relative z-10">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center space-y-4 mb-20">
            <h2 className="text-xs font-bold uppercase tracking-widest text-primary">Features</h2>
            <p className="text-3xl sm:text-4xl font-extrabold text-zinc-100 tracking-tight">
              Designed to optimize developers sprints
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="glass-panel p-8 rounded-2xl border border-border space-y-4 hover:border-primary/20 transition-all duration-300 group">
              <div className="w-12 h-12 rounded-xl bg-primary/10 border border-primary/25 flex items-center justify-center text-primary group-hover:scale-105 transition-transform">
                <KanbanSquare size={24} />
              </div>
              <h3 className="text-lg font-bold text-zinc-100">Frictionless Kanban</h3>
              <p className="text-zinc-400 text-sm font-light">
                Beautiful HTML5 drag-and-drop workspace powered by GPU-accelerated Framer Motion physics. Shift states instantly.
              </p>
            </div>

            <div className="glass-panel p-8 rounded-2xl border border-border space-y-4 hover:border-primary/20 transition-all duration-300 group">
              <div className="w-12 h-12 rounded-xl bg-accent-purple/10 border border-accent-purple/25 flex items-center justify-center text-accent-purple group-hover:scale-105 transition-transform">
                <Zap size={24} />
              </div>
              <h3 className="text-lg font-bold text-zinc-100">Real-Time Syncing</h3>
              <p className="text-zinc-400 text-sm font-light">
                Built on top of Socket.io rooms. Changes from team members replicate instantly across workspaces without refresh.
              </p>
            </div>

            <div className="glass-panel p-8 rounded-2xl border border-border space-y-4 hover:border-primary/20 transition-all duration-300 group">
              <div className="w-12 h-12 rounded-xl bg-accent-emerald/10 border border-accent-emerald/25 flex items-center justify-center text-accent-emerald group-hover:scale-105 transition-transform">
                <BarChart3 size={24} />
              </div>
              <h3 className="text-lg font-bold text-zinc-100">Actionable Metrics</h3>
              <p className="text-zinc-400 text-sm font-light">
                Gain insights into project velocity, team workloads, task distributions, and sprint progress bars on your dashboard.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-zinc-900 mt-auto relative z-10 px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between text-xs text-zinc-500 gap-4">
          <p>© 2026 DevBoard Inc. All rights reserved.</p>
          <div className="flex items-center space-x-6">
            <a href="#" className="hover:text-zinc-300">Privacy Policy</a>
            <a href="#" className="hover:text-zinc-300">Terms of Service</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
