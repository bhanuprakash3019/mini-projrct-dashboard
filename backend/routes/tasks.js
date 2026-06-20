const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');
const authMiddleware = require('../middleware/auth');

// All task routes require JWT Authentication
router.use(authMiddleware);

// @route   GET api/tasks/stats
// @desc    Get dashboard metrics (Total, Pending, Completed, In Progress)
router.get('/stats', taskController.getStats);

// @route   GET api/tasks
// @desc    Retrieve user tasks (supports search, sort, filter, paginate)
router.get('/', taskController.getTasks);

// @route   POST api/tasks
// @desc    Create a new task
router.post('/', taskController.createTask);

// @route   PUT api/tasks/:id
// @desc    Update a task (title, description, or status)
router.put('/:id', taskController.updateTask);

// @route   DELETE api/tasks/:id
// @desc    Delete a task
router.delete('/:id', taskController.deleteTask);

module.exports = router;
