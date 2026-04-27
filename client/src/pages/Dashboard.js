import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api, { socket } from '../api';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user } = useAuth();
  const [workouts, setWorkouts] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [feedItems, setFeedItems] = useState([]);
  const [form, setForm] = useState({ title: '', type: 'Strength', duration: '', date: '', notes: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [editWorkout, setEditWorkout] = useState(null);

  useEffect(() => {
    fetchWorkouts();

    // WebSocket Event 1: listen for new workouts
    socket.on('workout:created', (data) => {
      setFeedItems(prev => [
        { id: Date.now(), text: `${data.userName} logged a new workout: ${data.workout.title}` },
        ...prev.slice(0, 4)
      ]);
      if (data.workout.createdBy === user?._id) {
        setWorkouts(prev => [data.workout, ...prev]);
      }
    });

    // WebSocket Event 2: listen for new exercises
    socket.on('exercise:added', (data) => {
      setFeedItems(prev => [
        { id: Date.now(), text: `${data.userName} added "${data.exercise.name}" to ${data.workoutTitle}` },
        ...prev.slice(0, 4)
      ]);
    });

    return () => {
      socket.off('workout:created');
      socket.off('exercise:added');
    };
  }, [user]);

  const fetchWorkouts = async () => {
    try {
      const res = await api.get('/api/workouts');
      setWorkouts(res.data);
    } catch (err) {
      console.error('Failed to fetch workouts');
    }
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const openCreate = () => {
    setEditWorkout(null);
    setForm({ title: '', type: 'Strength', duration: '', date: '', notes: '' });
    setError('');
    setShowModal(true);
  };

  const openEdit = (e, workout) => {
    e.preventDefault();
    e.stopPropagation();
    setEditWorkout(workout);
    setForm({
      title: workout.title,
      type: workout.type,
      duration: workout.duration,
      date: workout.date ? workout.date.slice(0, 10) : '',
      notes: workout.notes || ''
    });
    setError('');
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      if (editWorkout) {
        const res = await api.put(`/api/workouts/${editWorkout._id}`, form);
        setWorkouts(prev => prev.map(w => w._id === editWorkout._id ? res.data : w));
      } else {
        await api.post('/api/workouts', form);
        // socket will update workouts list via workout:created event
      }
      setShowModal(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (e, id) => {
    e.preventDefault();
    e.stopPropagation();
    if (!window.confirm('Delete this workout?')) return;
    try {
      await api.delete(`/api/workouts/${id}`);
      setWorkouts(prev => prev.filter(w => w._id !== id));
    } catch (err) {
      alert('Failed to delete workout');
    }
  };

  // Stats
  const totalMinutes = workouts.reduce((sum, w) => sum + w.duration, 0);
  const typeCounts = workouts.reduce((acc, w) => { acc[w.type] = (acc[w.type] || 0) + 1; return acc; }, {});
  const topType = Object.entries(typeCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || '—';

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <div>
          <h1>YOUR <span>GAINS</span></h1>
          <p style={{ color: 'var(--muted)' }}>Track every rep, every session.</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>+ Log Workout</button>
      </div>

      {/* Stats */}
      <div className="stats-row">
        <div className="stat-card">
          <div className="stat-value">{workouts.length}</div>
          <div className="stat-label">Total Workouts</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{totalMinutes}</div>
          <div className="stat-label">Total Minutes</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{topType}</div>
          <div className="stat-label">Top Type</div>
        </div>
      </div>

      {/* Live Feed */}
      <div className="live-feed">
        <h3>⚡ Live Activity Feed</h3>
        {feedItems.length === 0
          ? <div className="feed-item">No activity yet — log a workout to see it here!</div>
          : feedItems.map(item => (
            <div className="feed-item" key={item.id}>{item.text}</div>
          ))
        }
      </div>

      {/* Workouts Grid */}
      {workouts.length === 0 ? (
        <div className="empty-state">
          <p>No workouts yet. Log your first one!</p>
          <button className="btn btn-primary" onClick={openCreate}>+ Log Workout</button>
        </div>
      ) : (
        <div className="workouts-grid">
          {workouts.map(w => (
            <Link to={`/workouts/${w._id}`} className="workout-card" key={w._id}>
              <div className="workout-type-badge">{w.type}</div>
              <h3>{w.title}</h3>
              <div className="meta">
                ⏱ {w.duration} min &nbsp;•&nbsp; 📅 {new Date(w.date || w.createdAt).toLocaleDateString()}
              </div>
              {w.notes && <p style={{ color: 'var(--muted)', fontSize: '0.82rem', marginTop: '0.5rem' }}>{w.notes}</p>}
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                <button className="btn btn-secondary btn-sm" onClick={(e) => openEdit(e, w)}>Edit</button>
                <button className="btn btn-danger btn-sm" onClick={(e) => handleDelete(e, w._id)}>Delete</button>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>{editWorkout ? 'EDIT WORKOUT' : 'LOG WORKOUT'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Title</label>
                <input name="title" value={form.title} onChange={handleChange} required placeholder="e.g. Morning Run" />
              </div>
              <div className="form-group">
                <label>Type</label>
                <select name="type" value={form.type} onChange={handleChange}>
                  {['Strength', 'Cardio', 'Flexibility', 'HIIT', 'Other'].map(t => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Duration (minutes)</label>
                <input name="duration" type="number" min="1" value={form.duration} onChange={handleChange} required placeholder="45" />
              </div>
              <div className="form-group">
                <label>Date</label>
                <input name="date" type="date" value={form.date} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label>Notes (optional)</label>
                <textarea name="notes" value={form.notes} onChange={handleChange} rows={3} placeholder="How did it go?" />
              </div>
              {error && <p className="error-msg">{error}</p>}
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ width: 'auto' }} disabled={loading}>
                  {loading ? 'Saving...' : editWorkout ? 'Save Changes' : 'Log It'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
