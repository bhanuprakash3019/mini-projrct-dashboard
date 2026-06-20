const Task = require('../models/Task');

// Helper validation function
const validateTaskInput = (title, description, status) => {
  const errors = {};
  
  if (!title || !title.trim()) {
    errors.title = 'Task title is required';
  }

  if (!description || !description.trim()) {
    errors.description = 'Description is required';
  } else if (description.trim().length < 20) {
    errors.description = 'Description must be at least 20 characters long';
  }

  if (status && !['Pending', 'In Progress', 'Completed'].includes(status)) {
    errors.status = 'Invalid status value';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

// @route   GET /tasks
// @desc    Get all tasks with filters, search, sort, and pagination
exports.getTasks = async (req, res) => {
  try {
    const userId = req.user.id;
    const { status, search, sortBy = 'created_at', sortOrder = 'desc', page = 1, limit = 10 } = req.query;

    const parsedPage = parseInt(page, 10) || 1;
    const parsedLimit = parseInt(limit, 10) || 10;
    const skip = (parsedPage - 1) * parsedLimit;

    // Build filter query object
    const filter = { user_id: userId };

    if (status) {
      filter.status = status;
    }

    if (search) {
      const searchRegex = new RegExp(search, 'i');
      filter.$or = [
        { title: searchRegex },
        { description: searchRegex }
      ];
    }

    // Build sort options
    const sort = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    // Fetch tasks and total count
    const tasks = await Task.find(filter, { sort, skip, limit: parsedLimit });
    const totalTasks = await Task.countDocuments(filter);
    const totalPages = Math.ceil(totalTasks / parsedLimit);

    res.json({
      success: true,
      tasks,
      pagination: {
        page: parsedPage,
        limit: parsedLimit,
        totalPages,
        totalTasks
      }
    });
  } catch (err) {
    console.error('Get tasks error:', err.message);
    res.status(500).json({ success: false, message: 'Server error retrieving tasks' });
  }
};

// @route   POST /tasks
// @desc    Create a new task
exports.createTask = async (req, res) => {
  const { title, description, status = 'Pending' } = req.body;
  const userId = req.user.id;

  // Validate inputs
  const { isValid, errors } = validateTaskInput(title, description, status);
  if (!isValid) {
    return res.status(400).json({ success: false, errors, message: 'Validation failed' });
  }

  try {
    const newTask = await Task.create({
      title: title.trim(),
      description: description.trim(),
      status,
      user_id: userId
    });

    res.status(201).json({
      success: true,
      task: newTask,
      message: 'Task created successfully'
    });
  } catch (err) {
    console.error('Create task error:', err.message);
    res.status(500).json({ success: false, message: 'Server error creating task' });
  }
};

// @route   PUT /tasks/:id
// @desc    Update an existing task
exports.updateTask = async (req, res) => {
  const { title, description, status } = req.body;
  const taskId = req.params.id;
  const userId = req.user.id;

  try {
    let task = await Task.findById(taskId);

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    // Check ownership
    // MongoDB _id might be an object, convert to string. SQLite is a number/string.
    const taskUserId = task.user_id ? task.user_id.toString() : '';
    if (taskUserId !== userId.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this task' });
    }

    // Update fields if provided
    const updateData = {};
    if (title !== undefined) updateData.title = title.trim();
    if (description !== undefined) updateData.description = description.trim();
    if (status !== undefined) updateData.status = status;

    // Validate inputs if title or description are being updated
    if (updateData.title !== undefined || updateData.description !== undefined) {
      const checkTitle = updateData.title !== undefined ? updateData.title : task.title;
      const checkDesc = updateData.description !== undefined ? updateData.description : task.description;
      const checkStatus = updateData.status !== undefined ? updateData.status : task.status;
      
      const { isValid, errors } = validateTaskInput(checkTitle, checkDesc, checkStatus);
      if (!isValid) {
        return res.status(400).json({ success: false, errors, message: 'Validation failed' });
      }
    }

    const updatedTask = await Task.findByIdAndUpdate(taskId, updateData);

    res.json({
      success: true,
      task: updatedTask,
      message: 'Task updated successfully'
    });
  } catch (err) {
    console.error('Update task error:', err.message);
    res.status(500).json({ success: false, message: 'Server error updating task' });
  }
};

// @route   DELETE /tasks/:id
// @desc    Delete a task
exports.deleteTask = async (req, res) => {
  const taskId = req.params.id;
  const userId = req.user.id;

  try {
    const task = await Task.findById(taskId);

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    // Check ownership
    const taskUserId = task.user_id ? task.user_id.toString() : '';
    if (taskUserId !== userId.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this task' });
    }

    await Task.findByIdAndDelete(taskId);

    res.json({
      success: true,
      message: 'Task deleted successfully'
    });
  } catch (err) {
    console.error('Delete task error:', err.message);
    res.status(500).json({ success: false, message: 'Server error deleting task' });
  }
};

// @route   GET /tasks/stats
// @desc    Get counts of tasks by status for the dashboard
exports.getStats = async (req, res) => {
  try {
    const userId = req.user.id;

    // Query all tasks for the logged in user
    const tasks = await Task.find({ user_id: userId });

    const total = tasks.length;
    let pending = 0;
    let inProgress = 0;
    let completed = 0;

    tasks.forEach(t => {
      if (t.status === 'Completed') completed++;
      else if (t.status === 'In Progress') inProgress++;
      else pending++;
    });

    res.json({
      success: true,
      stats: {
        total,
        pending,
        inProgress,
        completed
      }
    });
  } catch (err) {
    console.error('Get task stats error:', err.message);
    res.status(500).json({ success: false, message: 'Server error retrieving statistics' });
  }
};
