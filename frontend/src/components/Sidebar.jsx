import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  FolderOpen,
  FolderPlus,
  LogOut,
  ChevronLeft,
  ChevronRight,
  KanbanSquare,
  Hash,
  Activity,
  Plus
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import Modal from './Modal';
import Input from './Input';
import Button from './Button';

const Sidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [projects, setProjects] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newProject, setNewProject] = useState({ title: '', description: '' });
  const [createLoading, setCreateLoading] = useState(false);
  const [createError, setCreateError] = useState('');

  const fetchProjects = async () => {
    try {
      const { data } = await api.get('/projects');
      setProjects(data);
    } catch (err) {
      console.error('Failed to load projects', err);
    }
  };

  useEffect(() => {
    fetchProjects();

    const handleRefetch = () => {
      fetchProjects();
    };

    window.addEventListener('refetch_projects', handleRefetch);
    return () => {
      window.removeEventListener('refetch_projects', handleRefetch);
    };
  }, []);

  const handleCreateProject = async (e) => {
    e.preventDefault();
    if (!newProject.title.trim()) return;

    setCreateLoading(true);
    setCreateError('');
    try {
      const { data } = await api.post('/projects', newProject);
      setNewProject({ title: '', description: '' });
      setIsModalOpen(false);
      
      // Notify other components (including myself) to refetch
      window.dispatchEvent(new Event('refetch_projects'));
      
      navigate(`/project/${data._id}`);
    } catch (err) {
      setCreateError(err.response?.data?.message || 'Failed to create project');
    } finally {
      setCreateLoading(false);
    }
  };

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard size={20} /> },
  ];

  return (
    <>
      <motion.div
        animate={{ width: isCollapsed ? 72 : 260 }}
        transition={{ type: 'spring', stiffness: 200, damping: 25 }}
        className="h-screen bg-zinc-950 border-r border-zinc-900 flex flex-col relative z-20 text-zinc-400 select-none flex-shrink-0"
      >
        {/* Toggle Button */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute -right-3 top-6 w-6 h-6 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-zinc-100 flex items-center justify-center cursor-pointer transition-colors"
        >
          {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>

        {/* Logo Section */}
        <div className="h-16 flex items-center px-6 border-b border-zinc-900/60 flex-shrink-0">
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => navigate('/dashboard')}>
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-primary to-accent-purple flex items-center justify-center text-white font-extrabold text-lg shadow-indigo-glow">
              D
            </div>
            {!isCollapsed && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="font-bold text-lg text-zinc-100 tracking-tight font-sans bg-clip-text"
              >
                DevBoard
              </motion.span>
            )}
          </div>
        </div>

        {/* Navigation Items */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-7">
          <div className="space-y-1">
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center space-x-3 px-3 py-2 rounded-xl transition-all duration-200 group ${
                    isActive
                      ? 'bg-zinc-900 text-zinc-100 border border-zinc-800 shadow-sm'
                      : 'hover:bg-zinc-900/40 hover:text-zinc-200'
                  }`
                }
              >
                <div className="group-hover:scale-105 transition-transform">{item.icon}</div>
                {!isCollapsed && <span className="text-sm font-medium">{item.name}</span>}
              </NavLink>
            ))}
          </div>

          {/* Projects Submenu */}
          <div>
            <div className="flex items-center justify-between px-3 mb-2">
              {!isCollapsed ? (
                <span className="text-xs font-semibold text-zinc-500 uppercase tracking-widest">
                  Projects
                </span>
              ) : (
                <div className="h-px bg-zinc-900 w-full" />
              )}
              {!isCollapsed && (
                <button
                  onClick={() => setIsModalOpen(true)}
                  className="text-zinc-500 hover:text-primary transition-colors cursor-pointer p-0.5 rounded hover:bg-zinc-900"
                >
                  <Plus size={14} />
                </button>
              )}
            </div>

            <div className="space-y-1 mt-1">
              {projects.map((project) => {
                const isProjectActive = location.pathname === `/project/${project._id}`;
                return (
                  <NavLink
                    key={project._id}
                    to={`/project/${project._id}`}
                    className={`flex items-center space-x-3 px-3 py-2 rounded-xl transition-all duration-200 group ${
                      isProjectActive
                        ? 'bg-zinc-900 text-zinc-100 border border-zinc-800 shadow-sm'
                        : 'hover:bg-zinc-900/40 hover:text-zinc-200'
                    }`}
                  >
                    <FolderOpen size={16} className={isProjectActive ? 'text-primary' : 'text-zinc-500 group-hover:text-zinc-300'} />
                    {!isCollapsed && (
                      <span className="text-sm font-medium truncate flex-1">
                        {project.title}
                      </span>
                    )}
                  </NavLink>
                );
              })}

              {projects.length === 0 && !isCollapsed && (
                <div className="px-3 py-2 text-xs text-zinc-600">
                  No active projects
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer Account Section */}
        <div className="p-3 border-t border-zinc-900 flex-shrink-0 bg-zinc-950/80">
          {!isCollapsed ? (
            <div className="flex items-center justify-between bg-zinc-900/40 p-2.5 rounded-xl border border-zinc-900">
              <div className="flex items-center space-x-3 truncate">
                <div className="w-8 h-8 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center font-bold text-zinc-300 text-sm flex-shrink-0">
                  {user?.name?.charAt(0).toUpperCase()}
                </div>
                <div className="truncate">
                  <p className="text-xs font-semibold text-zinc-200 truncate">{user?.name}</p>
                  <p className="text-[10px] text-zinc-500 truncate">{user?.email}</p>
                </div>
              </div>
              <button
                onClick={logout}
                className="text-zinc-500 hover:text-accent-rose p-1.5 rounded-lg hover:bg-zinc-800 transition-colors"
                title="Logout"
              >
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center space-y-2">
              <div
                className="w-8 h-8 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center font-bold text-zinc-300 text-sm cursor-pointer"
                onClick={() => navigate('/dashboard')}
                title={user?.name}
              >
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              <button
                onClick={logout}
                className="text-zinc-500 hover:text-accent-rose p-1.5 rounded-lg hover:bg-zinc-800 transition-colors"
                title="Logout"
              >
                <LogOut size={16} />
              </button>
            </div>
          )}
        </div>
      </motion.div>

      {/* Create Project Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Create New Project"
        size="md"
      >
        <form onSubmit={handleCreateProject} className="space-y-4">
          <Input
            id="proj-title"
            label="Project Title"
            value={newProject.title}
            onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
            placeholder="e.g. Sprint Alpha, DevBoard Redesign"
            required
            autoFocus
          />
          <Input
            id="proj-desc"
            label="Description"
            value={newProject.description}
            onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
            placeholder="What is this project about?"
            textarea
            rows={4}
          />
          
          {createError && (
            <div className="p-3 rounded-lg bg-accent-rose/10 border border-accent-rose/20 text-accent-rose text-xs">
              {createError}
            </div>
          )}

          <div className="flex items-center justify-end space-x-3 pt-2">
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={createLoading} disabled={!newProject.title.trim()}>
              Create Project
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
};

export default Sidebar;
