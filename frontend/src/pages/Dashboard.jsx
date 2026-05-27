import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FolderOpen,
  CheckCircle2,
  ListTodo,
  Clock,
  ArrowRight,
  TrendingUp,
  Users,
  Plus
} from 'lucide-react';
import api from '../services/api';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import Button from '../components/Button';
import Skeleton from '../components/Skeleton';

const Dashboard = () => {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [projectStats, setProjectStats] = useState({});
  const [stats, setStats] = useState({
    totalProjects: 0,
    todoTasks: 0,
    inProgressTasks: 0,
    doneTasks: 0,
  });

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      // 1. Fetch Projects
      const { data: projectList } = await api.get('/projects');
      setProjects(projectList);

      // 2. Fetch tasks for each project to calculate stats
      let todoCount = 0;
      let inProgressCount = 0;
      let doneCount = 0;
      const statsMap = {};

      await Promise.all(
        projectList.map(async (project) => {
          try {
            const { data: tasks } = await api.get(`/tasks/project/${project._id}`);
            const projTodo = tasks.filter((t) => t.status === 'Todo').length;
            const projInProgress = tasks.filter((t) => t.status === 'In Progress').length;
            const projDone = tasks.filter((t) => t.status === 'Done').length;

            todoCount += projTodo;
            inProgressCount += projInProgress;
            doneCount += projDone;

            statsMap[project._id] = {
              total: tasks.length,
              todo: projTodo,
              inProgress: projInProgress,
              done: projDone,
              progress: tasks.length > 0 ? Math.round((projDone / tasks.length) * 100) : 0,
            };
          } catch (err) {
            console.error(`Failed to fetch tasks for project ${project._id}`, err);
          }
        })
      );

      setProjectStats(statsMap);
      setStats({
        totalProjects: projectList.length,
        todoTasks: todoCount,
        inProgressTasks: inProgressCount,
        doneTasks: doneCount,
      });
    } catch (error) {
      console.error('Failed to load dashboard data', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();

    // Listen for custom refetch events (e.g. from Sidebar)
    const handleRefetch = () => {
      fetchDashboardData();
    };

    window.addEventListener('refetch_projects', handleRefetch);
    return () => {
      window.removeEventListener('refetch_projects', handleRefetch);
    };
  }, []);

  const totalTasks = stats.todoTasks + stats.inProgressTasks + stats.doneTasks;
  const overallProgress = totalTasks > 0 ? Math.round((stats.doneTasks / totalTasks) * 100) : 0;

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.08 }
    }
  };

  const itemVariants = {
    hidden: { y: 15, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 120 } }
  };

  return (
    <div className="flex h-screen bg-background overflow-hidden font-sans">
      <Sidebar />

      <div className="flex-1 flex flex-col h-full overflow-hidden">
        <Navbar title="Dashboard" />

        {/* Scrollable Content */}
        <main className="flex-1 overflow-y-auto px-8 py-8">
          {loading ? (
            <div className="space-y-8 animate-pulse">
              {/* Stats Skeleton */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <Skeleton variant="rect" className="h-28" count={4} />
              </div>
              {/* Projects Grid Skeleton */}
              <div className="space-y-4">
                <Skeleton variant="title" />
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <Skeleton variant="rect" className="h-44" count={3} />
                </div>
              </div>
            </div>
          ) : (
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="space-y-10"
            >
              {/* Stats Row */}
              <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {/* Projects Stat */}
                <div className="glass-panel p-5.5 rounded-2xl border border-border flex items-center justify-between">
                  <div>
                    <span className="text-xs font-semibold text-zinc-500 uppercase tracking-widest">Active Projects</span>
                    <h3 className="text-3xl font-extrabold text-zinc-100 mt-1">{stats.totalProjects}</h3>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
                    <FolderOpen size={22} />
                  </div>
                </div>

                {/* Todo Stat */}
                <div className="glass-panel p-5.5 rounded-2xl border border-border flex items-center justify-between">
                  <div>
                    <span className="text-xs font-semibold text-zinc-500 uppercase tracking-widest">To Do</span>
                    <h3 className="text-3xl font-extrabold text-zinc-100 mt-1">{stats.todoTasks}</h3>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-accent-purple/10 border border-accent-purple/20 flex items-center justify-center text-accent-purple">
                    <ListTodo size={22} />
                  </div>
                </div>

                {/* In Progress Stat */}
                <div className="glass-panel p-5.5 rounded-2xl border border-border flex items-center justify-between">
                  <div>
                    <span className="text-xs font-semibold text-zinc-500 uppercase tracking-widest">In Progress</span>
                    <h3 className="text-3xl font-extrabold text-zinc-100 mt-1">{stats.inProgressTasks}</h3>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-accent-amber/10 border border-accent-amber/20 flex items-center justify-center text-accent-amber">
                    <Clock size={22} />
                  </div>
                </div>

                {/* Done Stat */}
                <div className="glass-panel p-5.5 rounded-2xl border border-border flex items-center justify-between">
                  <div>
                    <span className="text-xs font-semibold text-zinc-500 uppercase tracking-widest">Completed</span>
                    <h3 className="text-3xl font-extrabold text-zinc-100 mt-1">{stats.doneTasks}</h3>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-accent-emerald/10 border border-accent-emerald/20 flex items-center justify-center text-accent-emerald">
                    <CheckCircle2 size={22} />
                  </div>
                </div>
              </motion.div>

              {/* Progress Panel */}
              <motion.div variants={itemVariants} className="glass-panel p-6 rounded-2xl border border-border relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-sm">
                <div className="space-y-2">
                  <div className="flex items-center space-x-2 text-primary font-semibold text-sm">
                    <TrendingUp size={16} />
                    <span>Workspace Performance</span>
                  </div>
                  <h2 className="text-2xl font-bold text-zinc-100 tracking-tight">
                    Overall Sprint Completion is at {overallProgress}%
                  </h2>
                  <p className="text-xs text-zinc-400 font-light max-w-xl">
                    Across all projects, your team has completed {stats.doneTasks} tasks out of {totalTasks}. Keep up the great velocity!
                  </p>
                </div>
                
                {/* Progress Bar Container */}
                <div className="w-full md:w-80 flex flex-col justify-center">
                  <div className="flex justify-between text-xs font-semibold text-zinc-500 mb-1.5">
                    <span>Task Completion</span>
                    <span className="text-zinc-200">{overallProgress}%</span>
                  </div>
                  <div className="w-full h-3 bg-zinc-900 border border-zinc-800 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${overallProgress}%` }}
                      transition={{ duration: 1, ease: 'easeOut' }}
                      className="h-full bg-gradient-to-r from-primary to-accent-purple rounded-full"
                    />
                  </div>
                </div>
              </motion.div>

              {/* Projects Grid */}
              <motion.div variants={itemVariants} className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-zinc-100 tracking-tight">Active Projects</h2>
                  {projects.length > 0 && (
                    <Button
                      size="sm"
                      variant="glass"
                      icon={<Plus size={14} />}
                      onClick={() => {
                        // Dispatch event to open sidebar's modal
                        const sidebarAddBtn = document.querySelector('button[onClick*="setIsModalOpen(true)"]');
                        if (sidebarAddBtn) sidebarAddBtn.click();
                      }}
                    >
                      New Project
                    </Button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {projects.map((project) => {
                    const pStat = projectStats[project._id] || { total: 0, progress: 0, todo: 0, inProgress: 0, done: 0 };
                    
                    return (
                      <motion.div
                        key={project._id}
                        whileHover={{ y: -4 }}
                        onClick={() => navigate(`/project/${project._id}`)}
                        className="glass-panel p-6 rounded-2xl border border-border cursor-pointer flex flex-col justify-between hover:border-primary/20 hover:shadow-indigo-glow transition-all duration-300 relative group min-h-[190px]"
                      >
                        <div className="space-y-3">
                          {/* Project Header */}
                          <div className="flex items-start justify-between">
                            <h3 className="font-bold text-base text-zinc-100 group-hover:text-primary transition-colors truncate max-w-[80%]">
                              {project.title}
                            </h3>
                            <div className="text-[10px] px-2 py-0.5 bg-zinc-900 border border-zinc-800 rounded-md text-zinc-500 font-semibold uppercase tracking-wider">
                              Active
                            </div>
                          </div>

                          {/* Description */}
                          <p className="text-xs text-zinc-400 font-light line-clamp-2 h-8 leading-relaxed">
                            {project.description || 'No description provided.'}
                          </p>
                        </div>

                        {/* Progress */}
                        <div className="space-y-3 mt-4">
                          <div className="flex items-center justify-between text-[11px] font-semibold text-zinc-500">
                            <span className="flex items-center space-x-1.5">
                              <Users size={12} className="text-zinc-600" />
                              <span>{project.members.length + 1} Member{project.members.length !== 0 ? 's' : ''}</span>
                            </span>
                            <span className="text-zinc-300">{pStat.progress}% done</span>
                          </div>
                          
                          {/* Shifting Progress Bar */}
                          <div className="w-full h-1.5 bg-zinc-900 rounded-full overflow-hidden flex">
                            <div
                              style={{ width: `${pStat.progress}%` }}
                              className="h-full bg-primary transition-all duration-500"
                            />
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}

                  {projects.length === 0 && (
                    <div className="col-span-full py-16 flex flex-col items-center justify-center text-center border border-dashed border-zinc-800 rounded-2xl bg-zinc-900/10">
                      <FolderOpen size={48} className="text-zinc-700 mb-4" />
                      <h3 className="font-bold text-zinc-300 mb-1">No projects found</h3>
                      <p className="text-xs text-zinc-500 font-light max-w-sm mb-6">
                        Get started by creating your very first sprint board workspace.
                      </p>
                      <Button
                        onClick={() => {
                          // Dispatch custom event to trigger sidebar modal open
                          window.dispatchEvent(new Event('refetch_projects'));
                          const sidebarAddBtn = document.querySelector('button[onClick*="setIsModalOpen(true)"]');
                          if (sidebarAddBtn) sidebarAddBtn.click();
                        }}
                      >
                        Create Project
                      </Button>
                    </div>
                  )}
                </div>
              </motion.div>
            </motion.div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
