import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, ListTodo, Clock, CheckCircle2 } from 'lucide-react';
import TaskCard from './TaskCard';

const KanbanBoard = ({ tasks, onEditTask, onAddTask, onStatusChange }) => {
  const columns = [
    { id: 'Todo', name: 'To Do', icon: <ListTodo size={16} className="text-accent-purple" />, glow: 'group-hover:border-accent-purple/20' },
    { id: 'In Progress', name: 'In Progress', icon: <Clock size={16} className="text-accent-amber" />, glow: 'group-hover:border-accent-amber/20' },
    { id: 'Done', name: 'Done', icon: <CheckCircle2 size={16} className="text-accent-emerald" />, glow: 'group-hover:border-accent-emerald/20' },
  ];

  // Keep track of which column is actively dragged over
  const [activeCol, setActiveCol] = useState(null);

  const handleDragStart = (e, task) => {
    e.dataTransfer.setData('taskId', task._id);
    e.dataTransfer.setData('originStatus', task.status);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e, colId) => {
    e.preventDefault();
  };

  const handleDragEnter = (e, colId) => {
    e.preventDefault();
    setActiveCol(colId);
  };

  const handleDragLeave = (colId) => {
    if (activeCol === colId) {
      setActiveCol(null);
    }
  };

  const handleDrop = (e, colId) => {
    e.preventDefault();
    setActiveCol(null);

    const taskId = e.dataTransfer.getData('taskId');
    const originStatus = e.dataTransfer.getData('originStatus');

    if (taskId && originStatus !== colId) {
      onStatusChange(taskId, colId);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 flex-1 h-full select-none">
      {columns.map((column) => {
        const colTasks = tasks.filter((t) => t.status === column.id);
        const isDraggedOver = activeCol === column.id;

        return (
          <div
            key={column.id}
            onDragOver={(e) => handleDragOver(e, column.id)}
            onDragEnter={(e) => handleDragEnter(e, column.id)}
            onDragLeave={() => handleDragLeave(column.id)}
            onDrop={(e) => handleDrop(e, column.id)}
            className={`flex flex-col h-full bg-zinc-950/20 p-4.5 rounded-2xl border ${
              isDraggedOver
                ? 'border-primary bg-primary/[0.02] shadow-indigo-glow'
                : 'border-zinc-900/80 bg-zinc-950/10'
            } transition-all duration-300 group max-h-[72vh] overflow-hidden`}
          >
            {/* Column Header */}
            <div className="flex items-center justify-between pb-3 border-b border-zinc-900 flex-shrink-0">
              <div className="flex items-center space-x-2.5">
                {column.icon}
                <span className="font-bold text-sm text-zinc-100 tracking-tight">
                  {column.name}
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 bg-zinc-900 border border-zinc-800 text-zinc-500 rounded-md">
                  {colTasks.length}
                </span>
              </div>
              <button
                onClick={() => onAddTask(column.id)}
                className="text-zinc-500 hover:text-zinc-200 transition-colors p-1 hover:bg-zinc-900 rounded-lg cursor-pointer"
                title={`Add task to ${column.name}`}
              >
                <Plus size={15} />
              </button>
            </div>

            {/* Column Body / Cards Stack */}
            <div className="flex-1 overflow-y-auto pt-4 space-y-3.5 scrollbar-thin">
              <AnimatePresence mode="popLayout">
                {colTasks.map((task) => (
                  <TaskCard
                    key={task._id}
                    task={task}
                    onEdit={onEditTask}
                    onDragStart={handleDragStart}
                  />
                ))}
              </AnimatePresence>

              {colTasks.length === 0 && (
                <div className="h-28 flex flex-col items-center justify-center text-center border border-dashed border-zinc-900/60 rounded-xl py-6 text-zinc-600">
                  <span className="text-xs font-light">No tasks in this stage</span>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default KanbanBoard;
