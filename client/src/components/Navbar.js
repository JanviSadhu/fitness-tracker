import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <nav className="navbar">
      <Link to="/dashboard" className="navbar-brand">💪 FitTrack</Link>
      <div className="navbar-user">
        <span>Hey, {user?.name}!</span>
        <button className="btn btn-secondary btn-sm" onClick={logout}>Logout</button>
      </div>
    </nav>
  );
}
