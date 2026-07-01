import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import TaskForm from '../components/TaskForm';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 10 };
      if (statusFilter) params.status = statusFilter;
      const { data } = await api.get('/tasks', { params });
      setTasks(data.data);
      setTotalPages(data.pagination.totalPages || 1);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load tasks.');
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleCreate = async (taskData) => {
    setError('');
    setSuccess('');
    try {
      await api.post('/tasks', taskData);
      setSuccess('Task created successfully.');
      setPage(1);
      fetchTasks();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create task.');
      throw err;
    }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    setError('');
    try {
      await api.put(`/tasks/${taskId}`, { status: newStatus });
      fetchTasks();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update task.');
    }
  };

  const handleDelete = async (taskId) => {
    if (!window.confirm('Delete this task?')) return;
    setError('');
    setSuccess('');
    try {
      await api.delete(`/tasks/${taskId}`);
      setSuccess('Task deleted.');
      fetchTasks();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete task.');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="app-shell">
      <div className="topbar">
        <div className="brand">
          <span className="brand-dot" />
          Task Manager
        </div>
        <div className="topbar-right">
          <span>{user?.name}</span>
          <span className={`role-badge ${user?.role}`}>{user?.role}</span>
          <button className="btn-link" onClick={handleLogout}>Log out</button>
        </div>
      </div>

      <div className="main">
        <div className="dashboard">
          <div className="dashboard-header">
            <div>
              <h1>Your tasks</h1>
              <p>{user?.role === 'admin' ? 'Viewing all users\' tasks' : 'Manage your personal tasks'}</p>
            </div>
          </div>

          {error && <div className="alert alert-error">{error}</div>}
          {success && <div className="alert alert-success">{success}</div>}

          <TaskForm onCreate={handleCreate} />

          <div className="filters">
            <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}>
              <option value="">All statuses</option>
              <option value="pending">Pending</option>
              <option value="in_progress">In progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          {loading ? (
            <p style={{ color: 'var(--text-dim)', fontSize: 13 }}>Loading tasks...</p>
          ) : tasks.length === 0 ? (
            <div className="empty-state">No tasks yet. Add your first task above.</div>
          ) : (
            <div className="task-list">
              {tasks.map((task) => (
                <div className="task-item" key={task.id}>
                  <div className="task-item-main">
                    <h3>{task.title}</h3>
                    {task.description && <p>{task.description}</p>}
                    <div className="task-meta">
                      <span className={`status-pill status-${task.status}`}>{task.status.replace('_', ' ')}</span>
                      {user?.role === 'admin' && task.owner && <span>by {task.owner.name}</span>}
                    </div>
                  </div>
                  <div className="task-actions">
                    <select
                      className="select-inline"
                      value={task.status}
                      onChange={(e) => handleStatusChange(task.id, e.target.value)}
                    >
                      <option value="pending">Pending</option>
                      <option value="in_progress">In progress</option>
                      <option value="completed">Completed</option>
                    </select>
                    <button className="btn-danger" onClick={() => handleDelete(task.id)}>Delete</button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <div className="pagination">
              <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Prev</button>
              <span>Page {page} of {totalPages}</span>
              <button disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>Next</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}