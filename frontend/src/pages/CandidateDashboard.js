import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const CandidateDashboard = () => {
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    if (!token || user.role !== 'candidate') {
      navigate('/login');
      return;
    }

    axios
      .get('/api/applications/candidate/my', {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        setApplications(res.data || []);
        setLoading(false);
      })
      .catch((error) => {
        console.error('Error fetching applications:', error);
        setLoading(false);
      });
  }, [navigate]);

  if (loading)
    return (
      <div className="container mx-auto p-6 text-center">
        Loading...
      </div>
    );

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">
        Candidate Dashboard
      </h1>

      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-2xl font-semibold text-gray-800 mb-4">
          Your Applications
        </h2>

        {applications.length === 0 ? (
          <p className="text-gray-600">
            You haven't applied to any jobs yet.
          </p>
        ) : (
          <div className="space-y-4">
            {applications.map((app) => (
              <div
                key={app._id}
                className="border border-gray-200 p-4 rounded-lg"
              >
                <h3 className="text-lg font-semibold text-gray-800">
                  {app.job?.title}
                </h3>

                <p className="text-gray-600">
                  {app.job?.company} - {app.job?.location}
                </p>

                <p className="text-gray-500">
                  Status:{' '}
                  <span
                    className={`font-semibold ${
                      app.status === 'pending'
                        ? 'text-yellow-600'
                        : app.status === 'approved'
                        ? 'text-green-600'
                        : 'text-red-600'
                    }`}
                  >
                    {app.status}
                  </span>
                </p>

                <p className="text-gray-500">
                  Applied on:{' '}
                  {new Date(app.appliedAt).toLocaleDateString()}
                </p>

                {/* ✅ EMPLOYER REPLY SECTION */}
                {app.reply && app.reply.trim() !== "" && (
                  <div className="mt-3 bg-blue-50 border border-blue-200 p-3 rounded">
                    <p className="font-semibold text-blue-800">
                      Employer Message:
                    </p>
                    <p className="text-gray-700 mt-1">
                      {app.reply}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CandidateDashboard;
