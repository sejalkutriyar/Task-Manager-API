const express = require('express');
const authenticate = require('../../middleware/auth');
const authorize = require('../../middleware/roleCheck');
const { User } = require('../../models');
const ApiError = require('../../utils/ApiError');

const router = express.Router();

/**
 * @swagger
 * /users:
 *   get:
 *     summary: List all users (admin only)
 *     tags: [Users]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: List of users }
 *       403: { description: Forbidden - admin only }
 */
router.get('/', authenticate, authorize('admin'), async (req, res, next) => {
  try {
    const users = await User.findAll({ order: [['createdAt', 'DESC']] });
    res.status(200).json({ success: true, data: users });
  } catch (err) {
    next(err);
  }
});

/**
 * @swagger
 * /users/{id}/role:
 *   patch:
 *     summary: Update a user's role (admin only)
 *     tags: [Users]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               role: { type: string, enum: [user, admin] }
 *     responses:
 *       200: { description: Role updated }
 *       403: { description: Forbidden - admin only }
 */
router.patch('/:id/role', authenticate, authorize('admin'), async (req, res, next) => {
  try {
    const { role } = req.body;
    if (!['user', 'admin'].includes(role)) {
      throw new ApiError(422, 'Role must be either "user" or "admin"');
    }
    const user = await User.findByPk(req.params.id);
    if (!user) throw new ApiError(404, 'User not found');

    user.role = role;
    await user.save();
    res.status(200).json({ success: true, message: 'Role updated', data: user });
  } catch (err) {
    next(err);
  }
});

module.exports = router;