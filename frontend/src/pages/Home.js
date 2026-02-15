import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const Home = () => {
  const [featuredJobs, setFeaturedJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('/api/jobs')
      .then(res => {
        setFeaturedJobs((res.data || []).slice(0, 6));
        setLoading(false);
      })
      .catch((error) => {
        console.error('Error fetching jobs:', error);
        setLoading(false);
      });
  }, []);

  return (
    <div>
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white py-20">
        <div className="container mx-auto px-6 text-center">
          <h1 className="text-5xl font-bold mb-4">Find Your Dream Job</h1>
          <p className="text-xl mb-8">Discover thousands of job opportunities with all the information you need</p>
          <div className="space-x-4">
            <Link to="/jobs" className="bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 inline-block">
              Browse All Jobs
            </Link>
            <Link to="/register" className="bg-green-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-green-700 inline-block">
              Post a Job (Employers)
            </Link>
          </div>
        </div>
      </div>

      <div className="container mx-auto p-6 py-12">
        <h2 className="text-3xl font-bold text-gray-800 mb-8">Featured Jobs</h2>
        
        {loading ? (
          <div className="text-center text-gray-600">Loading featured jobs...</div>
        ) : featuredJobs.length === 0 ? (
          <div className="bg-white p-8 rounded-lg shadow-md text-center">
            <p className="text-gray-600 text-lg">No jobs available yet. Check back soon!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredJobs.map(job => (
              <div key={job._id} className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow border-t-4 border-blue-600">
                <h3 className="text-xl font-semibold text-gray-800 mb-2">{job.title}</h3>
                <p className="text-gray-600 mb-1"><span className="font-semibold">Company:</span> {job.company}</p>
                <p className="text-gray-600 mb-1"><span className="font-semibold">Location:</span> {job.location}</p>
                <p className="text-gray-600 mb-3"><span className="font-semibold">Type:</span> {job.type}</p>
                <p className="text-gray-500 mb-4 h-12 overflow-hidden">{job.description}</p>
                <Link to={`/jobs/${job._id}`} className="text-blue-600 hover:text-blue-800 font-semibold hover:underline">
                  View Details →
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-gray-100 py-12">
        <div className="container mx-auto px-6">
          <h2 className="text-3xl font-bold text-gray-800 text-center mb-8">How It Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-6 rounded-lg shadow-md text-center">
              <div className="bg-blue-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-blue-600">1</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">For Job Seekers</h3>
              <p className="text-gray-600">Browse thousands of job openings, apply with your resume, and track your applications in real-time.</p>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-md text-center">
              <div className="bg-green-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-green-600">2</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">For Employers</h3>
              <p className="text-gray-600">Post job openings, review applications, approve or reject candidates, and build your team.</p>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-md text-center">
              <div className="bg-purple-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-purple-600">3</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Get Connected</h3>
              <p className="text-gray-600">Connect with top talent or find your perfect job match through our intuitive platform.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;