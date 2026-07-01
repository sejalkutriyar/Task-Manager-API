const express = require('express');
const { body, param, query } = require('express-validator');
const validate = require('../../middleware/validate');
const authenticate = require('../../middleware/auth');
const {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
} = require('../../controllers/taskController');

const router = express.Router();

router.use(authenticate);

/**
 * @swagger
 * /tasks:
 *   get:
 *     summary: List tasks (own tasks for users, all tasks for admins)
 *     tags: [Tasks]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer }
 *       - in: query
 *         name: limit
 *         schema: { type: integer }
 *       - in: query
 *         name: status
 *         schema: { type: string, enum: [pending, in_progress, completed] }
 *     responses:
 *       200: { description: List of tasks }
 */
router.get(
  '/',
  [
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 }),
    query('status').optional().isIn(['pending', 'in_progress', 'completed']),
  ],
  validate,
  getTasks
);

/**
 * @swagger
 * /tasks/{id}:
 *   get:
 *     summary: Get a single task by ID
 *     tags: [Tasks]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Task found }
 *       404: { description: Task not found }
 */
router.get('/:id', [param('id').isUUID().withMessage('Invalid task id')], validate, getTaskById);

/**
 * @swagger
 * /tasks:
 *   post:
 *     summary: Create a new task
 *     tags: [Tasks]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title]
 *             properties:
 *               title: { type: string }
 *               description: { type: string }
 *               status: { type: string, enum: [pending, in_progress, completed] }
 *     responses:
 *       201: { description: Task created }
 */
router.post(
  '/',
  [
    body('title').trim().notEmpty().withMessage('Title is required').isLength({ max: 200 }),
    body('description').optional().trim().isLength({ max: 5000 }),
    body('status').optional().isIn(['pending', 'in_progress', 'completed']),
  ],
  validate,
  createTask
);

/**
 * @swagger
 * /tasks/{id}:
 *   put:
 *     summary: Update an existing task (owner or admin only)
 *     tags: [Tasks]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Task updated }
 *       403: { description: Forbidden }
 *       404: { description: Task not found }
 */
router.put(
  '/:id',
  [
    param('id').isUUID().withMessage('Invalid task id'),
    body('title').optional().trim().notEmpty().isLength({ max: 200 }),
    body('description').optional().trim().isLength({ max: 5000 }),
    body('status').optional().isIn(['pending', 'in_progress', 'completed']),
  ],
  validate,
  updateTask
);

/**
 * @swagger
 * /tasks/{id}:
 *   delete:
 *     summary: Delete a task (owner or admin only)
 *     tags: [Tasks]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Task deleted }
 *       403: { description: Forbidden }
 *       404: { description: Task not found }
 */
router.delete('/:id', [param('id').isUUID().withMessage('Invalid task id')], validate, deleteTask);

module.exports = router;