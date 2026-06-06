import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { clinicName, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white shadow-sm px-6 py-4 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <span className="text-xl">🐾</span>
        <span className="text-lg font-bold text-blue-600">VetCare</span>
      </div>

      <div className="flex gap-6">
        <Link to="/"
          className="text-gray-600 hover:text-blue-600 font-medium transition">
          Dashboard
        </Link>
        <Link to="/patients"
          className="text-gray-600 hover:text-blue-600 font-medium transition">
          Patients
        </Link>
        <Link to="/new-visit"
          className="text-gray-600 hover:text-blue-600 font-medium transition">
          New Visit
        </Link>
      </div>

      <div className="flex items-center gap-4">
        <span className="text-sm text-gray-500">{clinicName}</span>
        <button
          onClick={handleLogout}
          className="text-sm text-red-500 hover:text-red-700 font-medium transition">
          Logout
        </button>
      </div>
    </nav>
  );
}