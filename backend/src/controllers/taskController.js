const { Task, User } = require('../models');
const ApiError = require('../utils/ApiError');

const getTasks = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(parseInt(req.query.limit) || 10, 100);
    const offset = (page - 1) * limit;

    const where = {};
    if (req.user.role !== 'admin') {
      where.userId = req.user.id;
    } else if (req.query.userId) {
      where.userId = req.query.userId;
    }
    if (req.query.status) {
      where.status = req.query.status;
    }

    const { count, rows } = await Task.findAndCountAll({
      where,
      limit,
      offset,
      order: [['createdAt', 'DESC']],
      include: [{ model: User, as: 'owner', attributes: ['id', 'name', 'email'] }],
    });

    res.status(200).json({
      success: true,
      data: rows,
      pagination: { total: count, page, limit, totalPages: Math.ceil(count / limit) },
    });
  } catch (err) {
    next(err);
  }
};

const getTaskById = async (req, res, next) => {
  try {
    const task = await Task.findByPk(req.params.id, {
      include: [{ model: User, as: 'owner', attributes: ['id', 'name', 'email'] }],
    });
    if (!task) throw new ApiError(404, 'Task not found');

    if (req.user.role !== 'admin' && task.userId !== req.user.id) {
      throw new ApiError(403, 'You do not have access to this task');
    }

    res.status(200).json({ success: true, data: task });
  } catch (err) {
    next(err);
  }
};

const createTask = async (req, res, next) => {
  try {
    const { title, description, status } = req.body;
    const task = await Task.create({ title, description, status, userId: req.user.id });
    res.status(201).json({ success: true, message: 'Task created', data: task });
  } catch (err) {
    next(err);
  }
};

const updateTask = async (req, res, next) => {
  try {
    const task = await Task.findByPk(req.params.id);
    if (!task) throw new ApiError(404, 'Task not found');

    if (req.user.role !== 'admin' && task.userId !== req.user.id) {
      throw new ApiError(403, 'You do not have permission to modify this task');
    }

    const { title, description, status } = req.body;
    await task.update({
      ...(title !== undefined && { title }),
      ...(description !== undefined && { description }),
      ...(status !== undefined && { status }),
    });

    res.status(200).json({ success: true, message: 'Task updated', data: task });
  } catch (err) {
    next(err);
  }
};

const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findByPk(req.params.id);
    if (!task) throw new ApiError(404, 'Task not found');

    if (req.user.role !== 'admin' && task.userId !== req.user.id) {
      throw new ApiError(403, 'You do not have permission to delete this task');
    }

    await task.destroy();
    res.status(200).json({ success: true, message: 'Task deleted' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getTasks, getTaskById, createTask, updateTask, deleteTask };