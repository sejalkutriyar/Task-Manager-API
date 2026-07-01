import { useState } from 'react';

export default function TaskForm({ onCreate }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('pending');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitting(true);
    try {
      await onCreate({ title, description, status });
      setTitle('');
      setDescription('');
      setStatus('pending');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="task-form-card" onSubmit={handleSubmit}>
      <div className="task-form-row">
        <div className="field">
          <label>Title</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Write project README"
            maxLength={200}
          />
        </div>
        <div className="field" style={{ maxWidth: 160 }}>
          <label>Status</label>
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="pending">Pending</option>
            <option value="in_progress">In progress</option>
            <option value="completed">Completed</option>
          </select>
        </div>
      </div>
      <div className="field">
        <label>Description (optional)</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Add details..."
        />
      </div>
      <button className="btn" type="submit" disabled={submitting || !title.trim()}>
        {submitting ? 'Adding...' : 'Add task'}
      </button>
    </form>
  );
}