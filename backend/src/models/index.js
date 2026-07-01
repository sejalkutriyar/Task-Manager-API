const sequelize = require('../config/db');
const User = require('./User');
const Task = require('./Task');

User.hasMany(Task, { foreignKey: 'userId', as: 'tasks', onDelete: 'CASCADE' });
Task.belongsTo(User, { foreignKey: 'userId', as: 'owner' });

module.exports = { sequelize, User, Task };