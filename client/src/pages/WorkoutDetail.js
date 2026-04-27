import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api, { socket } from '../api';

export default function WorkoutDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [workout, setWorkout] = useState(null);
  const [exercises, setExercises] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editExercise, setEditExercise] = useState(null);
  const [form, setForm] = useState({ name: '', sets: '', reps: '', weight: '', duration: '', notes: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchWorkout();
    fetchExercises();

    socket.on('exercise:added', (data) => {
      if (data.exercise.workout === id) {
        setExercises(prev => [...prev, data.exercise]);
      }
    });

    return () => socket.off('exercise:added');
  }, [id]);

  const fetchWorkout = async () => {
    try {
      const res = await api.get(`/api/workouts/${id}`);
      setWorkout(res.data);
    } catch {
      navigate('/dashboard');
    }
  };

  const fetchExercises = async () => {
    try {
      const res = await api.get(`/api/exercises?workoutId=${id}`);
      setExercises(res.data);
    } catch (err) {
      console.error('Failed to fetch exercises');
    }
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const openCreate = () => {
    setEditExercise(null);
    setForm({ name: '', sets: '', reps: '', weight: '', duration: '', notes: '' });
    setError('');
    setShowModal(true);
  };

  const openEdit = (exercise) => {
    setEditExercise(exercise);
    setForm({
      name: exercise.name,
      sets: exercise.sets || '',
      reps: exercise.reps || '',
      weight: exercise.weight || '',
      duration: exercise.duration || '',
      notes: exercise.notes || ''
    });
    setError('');
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    const payload = { ...form, workout: id };
    try {
      if (editExercise) {
        const res = await api.put(`/api/exercises/${editExercise._id}`, payload);
        setExercises(prev => prev.map(ex => ex._id === editExercise._id ? res.data : ex));
      } else {
        await api.post('/api/exercises', payload);
        // socket event will update if same workout
      }
      setShowModal(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (exId) => {
    if (!window.confirm('Delete this exercise?')) return;
    try {
      await api.delete(`/api/exercises/${exId}`);
      setExercises(prev => prev.filter(ex => ex._id !== exId));
    } catch {
      alert('Failed to delete exercise');
    }
  };

  if (!workout) return <div className="loading">Loading...</div>;

  return (
    <div className="workout-detail">
      <button className="back-btn" onClick={() => navigate('/dashboard')}>← Back to Dashboard</button>

      <div className="workout-detail-header">
        <div>
          <div className="workout-type-badge">{workout.type}</div>
          <h1>{workout.title}</h1>
          <p style={{ color: 'var(--muted)', marginTop: '0.25rem' }}>
            ⏱ {workout.duration} min &nbsp;•&nbsp; 📅 {new Date(workout.date || workout.createdAt).toLocaleDateString()}
          </p>
          {workout.notes && <p style={{ color: 'var(--muted)', marginTop: '0.5rem', fontSize: '0.9rem' }}>{workout.notes}</p>}
        </div>
        <button className="btn btn-primary" onClick={openCreate}>+ Add Exercise</button>
      </div>

      <h2 style={{ fontSize: '2rem', marginBottom: '1rem' }}>EXERCISES ({exercises.length})</h2>

      {exercises.length === 0 ? (
        <div className="empty-state">
          <p>No exercises logged yet.</p>
          <button className="btn btn-primary" onClick={openCreate}>+ Add First Exercise</button>
        </div>
      ) : (
        <div className="exercises-list">
          {exercises.map(ex => (
            <div className="exercise-card" key={ex._id}>
              <div className="exercise-info">
                <h4>{ex.name}</h4>
                <div className="meta">
                  {ex.sets && `${ex.sets} sets`}
                  {ex.reps && ` × ${ex.reps} reps`}
                  {ex.weight && ` @ ${ex.weight} kg`}
                  {ex.duration && ` • ${ex.duration}s`}
                  {ex.notes && ` — ${ex.notes}`}
                </div>
              </div>
              <div className="exercise-actions">
                <button className="btn btn-secondary btn-sm" onClick={() => openEdit(ex)}>Edit</button>
                <button className="btn btn-danger btn-sm" onClick={() => handleDelete(ex._id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Exercise Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>{editExercise ? 'EDIT EXERCISE' : 'ADD EXERCISE'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Exercise Name</label>
                <input name="name" value={form.name} onChange={handleChange} required placeholder="e.g. Bench Press" />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label>Sets</label>
                  <input name="sets" type="number" min="1" value={form.sets} onChange={handleChange} placeholder="3" />
                </div>
                <div className="form-group">
                  <label>Reps</label>
                  <input name="reps" type="number" min="1" value={form.reps} onChange={handleChange} placeholder="10" />
                </div>
                <div className="form-group">
                  <label>Weight (kg)</label>
                  <input name="weight" type="number" min="0" step="0.5" value={form.weight} onChange={handleChange} placeholder="60" />
                </div>
                <div className="form-group">
                  <label>Duration (sec)</label>
                  <input name="duration" type="number" min="0" value={form.duration} onChange={handleChange} placeholder="30" />
                </div>
              </div>
              <div className="form-group">
                <label>Notes (optional)</label>
                <input name="notes" value={form.notes} onChange={handleChange} placeholder="e.g. Felt strong today" />
              </div>
              {error && <p className="error-msg">{error}</p>}
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ width: 'auto' }} disabled={loading}>
                  {loading ? 'Saving...' : editExercise ? 'Save Changes' : 'Add Exercise'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
