import { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const JobListings = () => {
  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('/api/jobs')
      .then(res => {
        setJobs(res.data || []);
        setLoading(false);
      })
      .catch((error) => {
        console.error('Error fetching jobs:', error);
        setLoading(false);
      });
  }, []);

  const filteredJobs = jobs.filter(job => {
    const matchesSearch = 
      job.title.toLowerCase().includes(search.toLowerCase()) ||
      job.company.toLowerCase().includes(search.toLowerCase()) ||
      job.location.toLowerCase().includes(search.toLowerCase());
    
    const matchesFilter = filter === '' || job.type === filter;
    
    return matchesSearch && matchesFilter;
  });

  if (loading) return <div className="container mx-auto p-6 text-center text-xl">Loading jobs...</div>;

  return (
    <div className="container mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Find Your Dream Job</h1>
        
        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div>
              <label className="block text-gray-700 font-semibold mb-2">Search by Title, Company, or Location</label>
              <input
                type="text"
                placeholder="e.g., Software Engineer, Google, NYC"
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <div>
              <label className="block text-gray-700 font-semibold mb-2">Job Type</label>
              <select
                value={filter}
                onChange={e => setFilter(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Types</option>
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Contract">Contract</option>
              </select>
            </div>
            
            <div className="flex items-end">
              <button 
                onClick={() => {
                  setSearch('');
                  setFilter('');
                }}
                className="w-full bg-gray-600 text-white px-6 py-3 rounded-lg hover:bg-gray-700"
              >
                Clear Filters
              </button>
            </div>
          </div>
          
          <p className="text-gray-600">
            Found <span className="font-bold text-blue-600">{filteredJobs.length}</span> {filteredJobs.length === 1 ? 'job' : 'jobs'}
          </p>
        </div>
      </div>

      {filteredJobs.length === 0 ? (
        <div className="bg-white p-8 rounded-lg shadow-md text-center">
          <p className="text-gray-600 text-xl">No jobs found matching your search criteria.</p>
          <p className="text-gray-500 mt-2">Try adjusting your search or filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredJobs.map(job => (
            <div key={job._id} className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow border-l-4 border-blue-600">
              <h2 className="text-xl font-semibold text-gray-800 mb-2">{job.title}</h2>
              
              <div className="space-y-2 mb-4">
                <p className="text-gray-600"><span className="font-semibold">Company:</span> {job.company}</p>
                <p className="text-gray-600"><span className="font-semibold">Location:</span> {job.location}</p>
                <p className="text-gray-600"><span className="font-semibold">Type:</span> <span className="bg-blue-100 text-blue-800 text-sm px-2 py-1 rounded">{job.type}</span></p>
                {job.salary && <p className="text-gray-600"><span className="font-semibold">Salary:</span> {job.salary}</p>}
              </div>
              
              <p className="text-gray-500 text-sm mb-4 line-clamp-2">{job.description}</p>
              
              <Link to={`/jobs/${job._id}`} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 inline-block transition-colors">
                View Details & Apply
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default JobListings;