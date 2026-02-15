import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';

const JobDetail = () => {
  const { id } = useParams();
  const [job, setJob] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [applied, setApplied] = useState(false);

  useEffect(() => {
    axios.get(`/api/jobs/${id}`)
      .then(res => {
        setJob(res.data);
        setLoading(false);
      })
      .catch((error) => {
        console.error('Error fetching job:', error);
        setLoading(false);
      });

    const token = localStorage.getItem('token');
    if (token) {
      const userData = JSON.parse(localStorage.getItem('user'));
      setUser(userData);
    }
  }, [id]);

  const handleApply = async (e) => {
    e.preventDefault();

    if (!user) {
      alert('Please login as a candidate to apply');
      return;
    }

    if (user.role !== 'candidate') {
      alert('Only candidates can apply for jobs');
      return;
    }

    const resumeFile = e.target.resume.files[0];

    if (!resumeFile) {
      alert('Please select a resume file');
      return;
    }

    const formData = new FormData();
    formData.append('jobId', id);
    formData.append('resume', resumeFile);

    try {
      setApplying(true);

      await axios.post('/api/applications', formData, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      });

      setApplied(true);
      alert('Application submitted successfully!');
      e.target.reset();

    } catch (err) {
      console.error('Error submitting application:', err.response?.data || err.message);
      alert(err.response?.data?.message || 'Error submitting application');
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto p-6 text-center">
        <div className="text-xl text-gray-600">Loading job details...</div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="container mx-auto p-6 text-center">
        <div className="text-xl text-red-600">Job not found.</div>
        <Link to="/jobs" className="text-blue-600 hover:underline mt-4">Back to jobs</Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">
      <Link to="/jobs" className="text-blue-600 hover:underline mb-6 inline-block">
        ← Back to Jobs
      </Link>

      <div className="bg-white p-8 rounded-lg shadow-md">
        <h1 className="text-4xl font-bold text-gray-800 mb-4">{job.title}</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="space-y-2">
            <p><strong>Company:</strong> {job.company}</p>
            <p><strong>Location:</strong> {job.location}</p>
            <p><strong>Position Type:</strong> {job.type}</p>
          </div>
          <div className="space-y-2">
            <p><strong>Salary:</strong> {job.salary || 'Not specified'}</p>
            <p><strong>Posted by:</strong> {job.employer?.name || 'Unknown'}</p>
            <p><strong>Posted on:</strong> {new Date(job.createdAt).toLocaleDateString()}</p>
          </div>
        </div>

        <div className="mb-8 border-t-2 border-b-2 py-6">
          <h2 className="text-2xl font-semibold mb-4">Job Description</h2>
          <p className="whitespace-pre-wrap">{job.description}</p>
        </div>

        {user && user.role === 'candidate' ? (
          <div className="bg-blue-50 p-8 rounded-lg border-2 border-blue-200">
            <h2 className="text-2xl font-semibold mb-4">Apply for this Job</h2>

            {applied ? (
              <div className="bg-green-100 text-green-700 p-4 rounded">
                Application submitted successfully!
              </div>
            ) : (
              <form onSubmit={handleApply}>
                <div className="mb-6">
                  <label className="block font-semibold mb-2">
                    Upload Your Resume (PDF)
                  </label>
                  <input
                    type="file"
                    name="resume"
                    accept=".pdf"
                    required
                    className="w-full p-3 border rounded"
                  />
                </div>

                <button
                  type="submit"
                  disabled={applying}
                  className="bg-green-600 text-white px-6 py-3 rounded disabled:opacity-50"
                >
                  {applying ? 'Submitting Application...' : 'Submit Application'}
                </button>
              </form>
            )}
          </div>
        ) : (
          <div className="bg-yellow-50 p-8 rounded-lg border-2 border-yellow-200">
            <p>Please login as a candidate to apply.</p>
            <Link to="/login" className="text-blue-600 underline">
              Go to Login
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default JobDetail;
