import { Link, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';

const Navbar = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);

  useEffect(() => {
    const savedToken = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    setToken(savedToken);
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setToken(null);
    navigate('/');
  };

  return (
    <nav className="bg-gradient-to-r from-blue-600 to-blue-800 text-white p-4 shadow-lg">
      <div className="container mx-auto flex justify-between items-center">
        <Link to="/" className="text-2xl font-bold hover:text-blue-200 transition">
          💼 Job Board
        </Link>
        <div className="flex items-center space-x-6">
          <Link to="/jobs" className="hover:text-blue-200 transition font-semibold">
            Browse Jobs
          </Link>
          
          {token ? (
            <>
              <span className="text-sm bg-blue-700 px-3 py-1 rounded-full">
                {user?.role === 'employer' ? '👔 Employer' : '👨‍💼 Job Seeker'}
              </span>
              
              {user?.role === 'employer' ? (
                <Link to="/employer" className="hover:text-blue-200 transition font-semibold bg-green-600 px-4 py-2 rounded-lg hover:bg-green-700">
                  My Dashboard
                </Link>
              ) : (
                <Link to="/candidate" className="hover:text-blue-200 transition font-semibold bg-green-600 px-4 py-2 rounded-lg hover:bg-green-700">
                  My Applications
                </Link>
              )}
              
              <button 
                onClick={handleLogout} 
                className="hover:text-blue-200 transition font-semibold bg-red-600 px-4 py-2 rounded-lg hover:bg-red-700"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="hover:text-blue-200 transition font-semibold">
                Login
              </Link>
              <Link to="/register" className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition font-semibold">
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;