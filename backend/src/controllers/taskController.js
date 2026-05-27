const Task = require('../models/Task');
const Project = require('../models/Project');

// @desc    Get all tasks for a project
// @route   GET /api/tasks/project/:projectId
// @access  Private
const getTasksByProject = async (req, res, next) => {
  try {
    const { projectId } = req.params;

    // Check if project exists and user has access
    const project = await Project.findById(projectId);
    if (!project) {
      res.status(404);
      throw new Error('Project not found');
    }

    const isOwner = project.owner.toString() === req.user._id.toString();
    const isMember = project.members.some(
      (m) => m.toString() === req.user._id.toString()
    );

    if (!isOwner && !isMember) {
      res.status(403);
      throw new Error('Not authorized to access tasks for this project');
    }

    const tasks = await Task.find({ projectId })
      .populate('assignedUser', 'name email')
      .sort({ updatedAt: -1 });

    res.json(tasks);
  } catch (error) {
    next(error);
  }
};

// @desc    Create a task
// @route   POST /api/tasks/project/:projectId
// @access  Private
const createTask = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const { title, description, status, priority, dueDate, assignedUser } = req.body;

    if (!title) {
      res.status(400);
      throw new Error('Task title is required');
    }

    // Check if project exists and user has access
    const project = await Project.findById(projectId);
    if (!project) {
      res.status(404);
      throw new Error('Project not found');
    }

    const isOwner = project.owner.toString() === req.user._id.toString();
    const isMember = project.members.some(
      (m) => m.toString() === req.user._id.toString()
    );

    if (!isOwner && !isMember) {
      res.status(403);
      throw new Error('Not authorized to add tasks to this project');
    }

    const task = await Task.create({
      title,
      description: description || '',
      status: status || 'Todo',
      priority: priority || 'Medium',
      dueDate: dueDate || null,
      projectId,
      assignedUser: assignedUser || null,
    });

    const populatedTask = await Task.findById(task._id).populate(
      'assignedUser',
      'name email'
    );

    // Emit live update over socket
    if (req.io) {
      req.io.to(projectId.toString()).emit('task_created', populatedTask);
    }

    res.status(201).json(populatedTask);
  } catch (error) {
    next(error);
  }
};

// @desc    Update a task
// @route   PUT /api/tasks/:id
// @access  Private
const updateTask = async (req, res, next) => {
  try {
    const { title, description, status, priority, dueDate, assignedUser } = req.body;

    const task = await Task.findById(req.params.id);
    if (!task) {
      res.status(404);
      throw new Error('Task not found');
    }

    // Check project authorization
    const project = await Project.findById(task.projectId);
    const isOwner = project.owner.toString() === req.user._id.toString();
    const isMember = project.members.some(
      (m) => m.toString() === req.user._id.toString()
    );

    if (!isOwner && !isMember) {
      res.status(403);
      throw new Error('Not authorized to update this task');
    }

    task.title = title || task.title;
    task.description = description !== undefined ? description : task.description;
    task.status = status || task.status;
    task.priority = priority || task.priority;
    task.dueDate = dueDate !== undefined ? dueDate : task.dueDate;
    task.assignedUser = assignedUser !== undefined ? assignedUser : task.assignedUser;

    const updatedTask = await task.save();

    const populatedTask = await Task.findById(updatedTask._id).populate(
      'assignedUser',
      'name email'
    );

    // Emit live update over socket
    if (req.io) {
      req.io.to(task.projectId.toString()).emit('task_updated', populatedTask);
    }

    res.json(populatedTask);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a task
// @route   DELETE /api/tasks/:id
// @access  Private
const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      res.status(404);
      throw new Error('Task not found');
    }

    // Check project authorization
    const project = await Project.findById(task.projectId);
    const isOwner = project.owner.toString() === req.user._id.toString();
    const isMember = project.members.some(
      (m) => m.toString() === req.user._id.toString()
    );

    if (!isOwner && !isMember) {
      res.status(403);
      throw new Error('Not authorized to delete this task');
    }

    const projectId = task.projectId.toString();
    const taskId = task._id.toString();

    await Task.deleteOne({ _id: task._id });

    // Emit live update over socket
    if (req.io) {
      req.io.to(projectId).emit('task_deleted', { _id: taskId });
    }

    res.json({ message: 'Task deleted successfully', _id: taskId });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTasksByProject,
  createTask,
  updateTask,
  deleteTask,
};
