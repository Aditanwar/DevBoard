import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Users, FolderEdit, Trash2, UserPlus, Plus, Sparkles, LogOut, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import api from '../services/api';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import KanbanBoard from '../components/KanbanBoard';
import Modal from '../components/Modal';
import Input from '../components/Input';
import Button from '../components/Button';
import Skeleton from '../components/Skeleton';

const ProjectDetails = () => {
  const { id: projectId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { socket, joinProject, leaveProject } = useSocket();

  // Project & Task States
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [allUsers, setAllUsers] = useState([]);

  // Modals & Active Edit Entities
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [isMembersModalOpen, setIsMembersModalOpen] = useState(false);
  const [activeTask, setActiveTask] = useState(null);
  const [taskForm, setTaskForm] = useState({
    title: '',
    description: '',
    status: 'Todo',
    priority: 'Medium',
    dueDate: '',
    assignedUser: ''
  });

  // Project Forms
  const [projectForm, setProjectForm] = useState({ title: '', description: '' });
  const [memberSelect, setMemberSelect] = useState('');
  const [projectLoading, setProjectLoading] = useState(false);
  const [taskLoading, setTaskLoading] = useState(false);

  // Fetch Project details
  const fetchProjectDetails = async () => {
    try {
      const { data: proj } = await api.get(`/projects/${projectId}`);
      setProject(proj);
      setProjectForm({ title: proj.title, description: proj.description });
    } catch (err) {
      console.error(err);
      navigate('/dashboard');
    }
  };

  // Fetch Tasks
  const fetchTasks = async () => {
    try {
      const { data: tList } = await api.get(`/tasks/project/${projectId}`);
      setTasks(tList);
    } catch (err) {
      console.error(err);
    }
  };

  // Fetch all users for membership assignments
  const fetchUsers = async () => {
    try {
      const { data: users } = await api.get('/auth/users');
      setAllUsers(users);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (!projectId) return;
    setLoading(true);

    const initWorkspace = async () => {
      await Promise.all([fetchProjectDetails(), fetchTasks(), fetchUsers()]);
      setLoading(false);
    };

    initWorkspace();
  }, [projectId]);

  // Real-Time Socket Connection & Scoping
  useEffect(() => {
    if (!projectId || !socket) return;

    // Join Project Room
    joinProject(projectId);

    // Socket Event Registrations
    const handleTaskCreated = (newTask) => {
      setTasks((prev) => [newTask, ...prev]);
    };

    const handleTaskUpdated = (updatedTask) => {
      setTasks((prev) =>
        prev.map((t) => (t._id === updatedTask._id ? updatedTask : t))
      );
    };

    const handleTaskDeleted = ({ _id }) => {
      setTasks((prev) => prev.filter((t) => t._id !== _id));
    };

    socket.on('task_created', handleTaskCreated);
    socket.on('task_updated', handleTaskUpdated);
    socket.on('task_deleted', handleTaskDeleted);

    // Cleanup
    return () => {
      socket.off('task_created', handleTaskCreated);
      socket.off('task_updated', handleTaskUpdated);
      socket.off('task_deleted', handleTaskDeleted);
      leaveProject(projectId);
    };
  }, [projectId, socket]);

  const isOwner = project?.owner?._id === user?._id;

  // Task Mutations
  const handleOpenAddTask = (colId) => {
    setActiveTask(null);
    setTaskForm({
      title: '',
      description: '',
      status: colId || 'Todo',
      priority: 'Medium',
      dueDate: '',
      assignedUser: ''
    });
    setIsTaskModalOpen(true);
  };

  const handleOpenEditTask = (task) => {
    setActiveTask(task);
    setTaskForm({
      title: task.title,
      description: task.description || '',
      status: task.status,
      priority: task.priority,
      dueDate: task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : '',
      assignedUser: task.assignedUser?._id || ''
    });
    setIsTaskModalOpen(true);
  };

  const handleTaskSubmit = async (e) => {
    e.preventDefault();
    if (!taskForm.title.trim()) return;

    setTaskLoading(true);
    try {
      const payload = {
        ...taskForm,
        assignedUser: taskForm.assignedUser || null,
        dueDate: taskForm.dueDate || null,
      };

      if (activeTask) {
        // Edit Mode
        await api.put(`/tasks/${activeTask._id}`, payload);
      } else {
        // Create Mode
        await api.post(`/tasks/project/${projectId}`, payload);
      }
      setIsTaskModalOpen(false);
    } catch (err) {
      console.error(err);
    } finally {
      setTaskLoading(false);
    }
  };

  const handleTaskDelete = async () => {
    if (!activeTask) return;
    if (!window.confirm('Are you sure you want to delete this task?')) return;

    setTaskLoading(true);
    try {
      await api.delete(`/tasks/${activeTask._id}`);
      setIsTaskModalOpen(false);
    } catch (err) {
      console.error(err);
    } finally {
      setTaskLoading(false);
    }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    // Optimistic Update locally
    setTasks((prev) =>
      prev.map((t) => (t._id === taskId ? { ...t, status: newStatus } : t))
    );

    try {
      await api.put(`/tasks/${taskId}`, { status: newStatus });
    } catch (err) {
      // Revert if error
      console.error(err);
      fetchTasks();
    }
  };

  // Project Settings Mutations
  const handleUpdateProject = async (e) => {
    e.preventDefault();
    setProjectLoading(true);
    try {
      const { data } = await api.put(`/projects/${projectId}`, projectForm);
      setProject(data);
      setIsProjectModalOpen(false);
      window.dispatchEvent(new Event('refetch_projects'));
    } catch (err) {
      console.error(err);
    } finally {
      setProjectLoading(false);
    }
  };

  const handleDeleteProject = async () => {
    if (!window.confirm('CAUTION: Deleting this project will wipe all tasks forever. Proceed?')) return;

    setProjectLoading(true);
    try {
      await api.delete(`/projects/${projectId}`);
      window.dispatchEvent(new Event('refetch_projects'));
      navigate('/dashboard');
    } catch (err) {
      console.error(err);
    } finally {
      setProjectLoading(false);
    }
  };

  // Member Management Mutations
  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!memberSelect) return;

    const exists = project.members.some((m) => m._id === memberSelect);
    if (exists || project.owner._id === memberSelect) {
      alert('User is already in this project!');
      return;
    }

    setProjectLoading(true);
    try {
      const updatedMembers = [...project.members.map((m) => m._id), memberSelect];
      const { data } = await api.put(`/projects/${projectId}`, { members: updatedMembers });
      setProject(data);
      setMemberSelect('');
    } catch (err) {
      console.error(err);
    } finally {
      setProjectLoading(false);
    }
  };

  const handleRemoveMember = async (memberId) => {
    if (!window.confirm('Remove this member from the project?')) return;

    setProjectLoading(true);
    try {
      const updatedMembers = project.members.filter((m) => m._id !== memberId).map((m) => m._id);
      const { data } = await api.put(`/projects/${projectId}`, { members: updatedMembers });
      setProject(data);
    } catch (err) {
      console.error(err);
    } finally {
      setProjectLoading(false);
    }
  };

  // Helper to compile all possible task assignees
  const getWorkspaceAssignees = () => {
    if (!project) return [];
    return [project.owner, ...project.members];
  };

  return (
    <div className="flex h-screen bg-background overflow-hidden font-sans">
      <Sidebar />

      <div className="flex-1 flex flex-col h-full overflow-hidden">
        <Navbar title={project?.title || 'Project Board'} />

        {/* Board Operations Row */}
        <div className="h-14 bg-zinc-950/20 border-b border-zinc-900 px-8 flex items-center justify-between flex-shrink-0 z-10">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => navigate('/dashboard')}
              className="text-zinc-500 hover:text-zinc-300 p-1.5 hover:bg-zinc-900 rounded-lg transition-colors flex md:hidden"
            >
              <ArrowLeft size={16} />
            </button>
            <div className="flex items-center space-x-1 text-xs text-zinc-500 font-semibold tracking-wider uppercase">
              <span>Sprint Kanban</span>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            {/* Members View Toggle */}
            <button
              onClick={() => setIsMembersModalOpen(true)}
              className="px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-zinc-200 text-xs font-semibold flex items-center space-x-2 transition-colors cursor-pointer"
            >
              <Users size={13} />
              <span>Members ({project?.members?.length ? project.members.length + 1 : 1})</span>
            </button>

            {/* Project Settings (Owner Only) */}
            {isOwner && (
              <button
                onClick={() => setIsProjectModalOpen(true)}
                className="px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-zinc-200 text-xs font-semibold flex items-center space-x-2 transition-colors cursor-pointer"
              >
                <FolderEdit size={13} />
                <span>Settings</span>
              </button>
            )}

            {/* Quick Add Task Button */}
            <Button
              size="sm"
              icon={<Plus size={14} />}
              onClick={() => handleOpenAddTask('Todo')}
            >
              Add Task
            </Button>
          </div>
        </div>

        {/* Workspace Body */}
        <main className="flex-1 overflow-y-auto px-8 py-6 h-full flex flex-col">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-pulse flex-1">
              <Skeleton variant="rect" className="h-[60vh]" count={3} />
            </div>
          ) : (
            <KanbanBoard
              tasks={tasks}
              onEditTask={handleOpenEditTask}
              onAddTask={handleOpenAddTask}
              onStatusChange={handleStatusChange}
            />
          )}
        </main>
      </div>

      {/* Task Creation & Modification Modal */}
      <Modal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        title={activeTask ? 'Modify Task Details' : 'Create New Task'}
        size="md"
      >
        <form onSubmit={handleTaskSubmit} className="space-y-4">
          <Input
            id="t-title"
            label="Task Title"
            value={taskForm.title}
            onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
            placeholder="What needs to be done?"
            required
            autoFocus
          />

          <Input
            id="t-desc"
            label="Task Description"
            value={taskForm.description}
            onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
            placeholder="Add descriptive bullet points or criteria..."
            textarea
            rows={4}
          />

          <div className="grid grid-cols-2 gap-4">
            {/* Status Selector */}
            <div className="flex flex-col space-y-1.5">
              <label htmlFor="t-status" className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                Status
              </label>
              <select
                id="t-status"
                value={taskForm.status}
                onChange={(e) => setTaskForm({ ...taskForm, status: e.target.value })}
                className="w-full px-4 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-zinc-100 font-sans focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
              >
                <option value="Todo">To Do</option>
                <option value="In Progress">In Progress</option>
                <option value="Done">Done</option>
              </select>
            </div>

            {/* Priority Selector */}
            <div className="flex flex-col space-y-1.5">
              <label htmlFor="t-prio" className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                Priority
              </label>
              <select
                id="t-prio"
                value={taskForm.priority}
                onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}
                className="w-full px-4 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-zinc-100 font-sans focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Due Date */}
            <Input
              id="t-date"
              label="Due Date"
              type="date"
              value={taskForm.dueDate}
              onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })}
            />

            {/* Assignee */}
            <div className="flex flex-col space-y-1.5">
              <label htmlFor="t-assign" className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                Assignee
              </label>
              <select
                id="t-assign"
                value={taskForm.assignedUser}
                onChange={(e) => setTaskForm({ ...taskForm, assignedUser: e.target.value })}
                className="w-full px-4 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-zinc-100 font-sans focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
              >
                <option value="">Unassigned</option>
                {getWorkspaceAssignees().map((member) => (
                  <option key={member?._id} value={member?._id}>
                    {member?.name} {member?._id === user?._id ? '(You)' : ''}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Action Row */}
          <div className="flex items-center justify-between pt-4 border-t border-zinc-900">
            <div>
              {activeTask && (
                <Button variant="danger" size="sm" onClick={handleTaskDelete} loading={taskLoading}>
                  <Trash2 size={14} className="mr-1.5" />
                  Delete Task
                </Button>
              )}
            </div>
            <div className="flex items-center space-x-3">
              <Button variant="secondary" onClick={() => setIsTaskModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" loading={taskLoading} disabled={!taskForm.title.trim()}>
                {activeTask ? 'Save Changes' : 'Create Task'}
              </Button>
            </div>
          </div>
        </form>
      </Modal>

      {/* Project Settings Modal (Owner Only) */}
      {isOwner && (
        <Modal
          isOpen={isProjectModalOpen}
          onClose={() => setIsProjectModalOpen(false)}
          title="Project Board Settings"
          size="md"
        >
          <form onSubmit={handleUpdateProject} className="space-y-4">
            <Input
              id="sett-title"
              label="Project Title"
              value={projectForm.title}
              onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })}
              required
            />
            <Input
              id="sett-desc"
              label="Project Description"
              value={projectForm.description}
              onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })}
              textarea
              rows={4}
            />

            <div className="flex items-center justify-between pt-4 border-t border-zinc-900">
              <Button variant="danger" size="sm" onClick={handleDeleteProject} loading={projectLoading}>
                <Trash2 size={14} className="mr-1.5" />
                Delete Project
              </Button>
              <div className="flex items-center space-x-3">
                <Button variant="secondary" onClick={() => setIsProjectModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" loading={projectLoading}>
                  Save Settings
                </Button>
              </div>
            </div>
          </form>
        </Modal>
      )}

      {/* Project Members Modal */}
      <Modal
        isOpen={isMembersModalOpen}
        onClose={() => setIsMembersModalOpen(false)}
        title="Project Members Workspace"
        size="md"
      >
        <div className="space-y-5">
          {/* Members List */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold text-zinc-500 uppercase tracking-widest">Workspace Staff</h4>
            
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {/* Owner */}
              <div className="flex items-center justify-between bg-zinc-900/40 p-2.5 rounded-xl border border-zinc-900">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center font-bold text-primary text-xs">
                    {project?.owner?.name?.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-zinc-200">{project?.owner?.name}</p>
                    <p className="text-[10px] text-zinc-500">{project?.owner?.email}</p>
                  </div>
                </div>
                <div className="text-[9px] px-2 py-0.5 bg-zinc-900 border border-zinc-800 rounded-md text-zinc-400 font-bold uppercase tracking-wider">
                  Owner
                </div>
              </div>

              {/* Members */}
              {project?.members?.map((member) => (
                <div key={member._id} className="flex items-center justify-between bg-zinc-900/40 p-2.5 rounded-xl border border-zinc-900">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center font-bold text-zinc-400 text-xs">
                      {member.name?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-zinc-200">{member.name}</p>
                      <p className="text-[10px] text-zinc-500">{member.email}</p>
                    </div>
                  </div>
                  
                  {isOwner && (
                    <button
                      onClick={() => handleRemoveMember(member._id)}
                      className="text-zinc-500 hover:text-accent-rose p-1.5 rounded-lg hover:bg-zinc-800 transition-colors"
                      title="Remove Member"
                    >
                      <LogOut size={14} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Add Member Form (Owner Only) */}
          {isOwner && (
            <form onSubmit={handleAddMember} className="space-y-3.5 pt-4 border-t border-zinc-900">
              <h4 className="text-xs font-semibold text-zinc-500 uppercase tracking-widest">Invite Collaborators</h4>
              
              <div className="flex space-x-3">
                <select
                  value={memberSelect}
                  onChange={(e) => setMemberSelect(e.target.value)}
                  className="flex-1 px-4 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-zinc-100 font-sans focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors text-xs font-medium"
                >
                  <option value="">Select a user to invite...</option>
                  {allUsers
                    .filter((u) => u._id !== project.owner._id && !project.members.some((m) => m._id === u._id))
                    .map((u) => (
                      <option key={u._id} value={u._id}>
                        {u.name} ({u.email})
                      </option>
                    ))}
                </select>
                <Button type="submit" size="sm" loading={projectLoading} disabled={!memberSelect}>
                  <UserPlus size={14} className="mr-1.5" />
                  Invite
                </Button>
              </div>
            </form>
          )}
        </div>
      </Modal>
    </div>
  );
};

export default ProjectDetails;
