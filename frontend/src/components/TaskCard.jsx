import React from 'react';
import { motion } from 'framer-motion';
import { Calendar, AlertTriangle, ArrowRight, User2 } from 'lucide-react';

const TaskCard = ({ task, onEdit, onDragStart }) => {
  const priorityColors = {
    High: 'text-accent-rose bg-accent-rose/10 border-accent-rose/20',
    Medium: 'text-accent-amber bg-accent-amber/10 border-accent-amber/20',
    Low: 'text-accent-emerald bg-accent-emerald/10 border-accent-emerald/20',
  };

  const getInitials = (name) => {
    if (!name) return '';
    return name
      .split(' ')
      .map((part) => part[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const formatDueDate = (dateStr) => {
    if (!dateStr) return null;
    const date = new Date(dateStr);
    const options = { month: 'short', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
  };

  const formattedDate = formatDueDate(task.dueDate);

  return (
    <motion.div
      layout
      layoutId={task._id}
      whileHover={{ y: -2, scale: 1.01 }}
      dragTransition={{ bounceStiffness: 600, bounceDamping: 15 }}
      draggable
      onDragStart={(e) => onDragStart(e, task)}
      onClick={() => onEdit(task)}
      className="bg-zinc-900 border border-zinc-800/80 p-4 rounded-xl shadow-sm hover:border-zinc-700/60 hover:shadow-indigo-glow cursor-grab active:cursor-grabbing select-none transition-all duration-200 space-y-3.5 group relative overflow-hidden"
    >
      {/* Background card glow hover effect */}
      <div className="absolute inset-0 bg-gradient-to-r from-primary/0 via-primary/[0.01] to-primary/0 group-hover:via-primary/[0.02] opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

      {/* Priority Tag */}
      <div className="flex items-center justify-between">
        <span
          className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${
            priorityColors[task.priority] || 'text-zinc-400 bg-zinc-800/50'
          }`}
        >
          {task.priority} Priority
        </span>
      </div>

      {/* Title & Description */}
      <div className="space-y-1">
        <h4 className="font-bold text-sm text-zinc-100 group-hover:text-primary transition-colors leading-snug line-clamp-1">
          {task.title}
        </h4>
        {task.description && (
          <p className="text-xs text-zinc-500 font-light line-clamp-2 leading-relaxed">
            {task.description}
          </p>
        )}
      </div>

      {/* Divider */}
      <div className="h-px bg-zinc-900" />

      {/* Metadata Bottom Row */}
      <div className="flex items-center justify-between text-[11px] font-semibold text-zinc-500">
        {/* Due Date */}
        {formattedDate ? (
          <div className="flex items-center space-x-1">
            <Calendar size={12} className="text-zinc-600" />
            <span>{formattedDate}</span>
          </div>
        ) : (
          <div className="w-1" />
        )}

        {/* Assigned User */}
        {task.assignedUser ? (
          <div
            className="flex items-center space-x-1.5 bg-zinc-950 border border-zinc-900 pl-1.5 pr-2 py-0.5 rounded-full"
            title={`Assigned to ${task.assignedUser.name}`}
          >
            <div className="w-4.5 h-4.5 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center text-[8px] font-extrabold text-primary flex-shrink-0">
              {getInitials(task.assignedUser.name)}
            </div>
            <span className="truncate max-w-[64px] font-medium text-zinc-400">
              {task.assignedUser.name.split(' ')[0]}
            </span>
          </div>
        ) : (
          <div className="flex items-center space-x-1 text-zinc-600 hover:text-zinc-400 transition-colors" title="Unassigned">
            <User2 size={12} />
            <span className="font-medium text-[10px]">Unassigned</span>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default TaskCard;
