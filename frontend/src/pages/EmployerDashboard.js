import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const EmployerDashboard = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);

  const [form, setForm] = useState({
    title: "",
    description: "",
    company: "",
    location: "",
    salary: "",
    type: "Full-time",
  });

  const fetchData = async () => {
    try {
      const [jobsRes, appsRes] = await Promise.all([
        axios.get("/api/jobs/employer/my", {
          headers: { Authorization: `Bearer ${token}` },
        }),
        axios.get("/api/applications/employer/my", {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      setJobs(jobsRes.data || []);
      setApplications(appsRes.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token || user.role !== "employer") {
      navigate("/login");
      return;
    }
    fetchData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setPosting(true);

      await axios.post("/api/jobs", form, {
        headers: { Authorization: `Bearer ${token}` },
      });

      alert("✅ Job posted successfully!");

      setForm({
        title: "",
        description: "",
        company: "",
        location: "",
        salary: "",
        type: "Full-time",
      });

      fetchData();
    } catch (err) {
      console.error(err);
      alert("❌ Error posting job");
    } finally {
      setPosting(false);
    }
  };

  const updateApplication = async (id, status, reply) => {
    try {
      await axios.put(
        `/api/applications/${id}/status`,
        { status, reply },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert("✅ Reply sent successfully!");

      fetchData();
    } catch (err) {
      console.error("ERROR:", err.response?.data || err.message);
      alert("❌ Error updating application");
    }
  };

  const handleReplyChange = (id, value) => {
    setApplications((prev) =>
      prev.map((app) =>
        app._id === id ? { ...app, reply: value } : app
      )
    );
  };

  if (loading) return <div className="p-6">Loading...</div>;

  return (
    <div className="container mx-auto p-6 space-y-10">
      <h1 className="text-3xl font-bold">Employer Dashboard</h1>

      {/* POST JOB */}
      <div className="bg-white p-6 shadow rounded">
        <h2 className="text-2xl font-semibold mb-4">Post New Job</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            placeholder="Job Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="w-full border p-2 rounded"
            required
          />

          <input
            type="text"
            placeholder="Company"
            value={form.company}
            onChange={(e) => setForm({ ...form, company: e.target.value })}
            className="w-full border p-2 rounded"
            required
          />

          <input
            type="text"
            placeholder="Location"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            className="w-full border p-2 rounded"
            required
          />

          <textarea
            placeholder="Job Description"
            value={form.description}
            onChange={(e) =>
              setForm({ ...form, description: e.target.value })
            }
            className="w-full border p-2 rounded"
            rows="4"
            required
          />

          <button
            type="submit"
            disabled={posting}
            className="bg-blue-600 text-white px-6 py-2 rounded"
          >
            {posting ? "Posting..." : "Post Job"}
          </button>
        </form>
      </div>

      {/* APPLICATIONS */}
      <div className="bg-white p-6 shadow rounded">
        <h2 className="text-2xl font-semibold mb-4">
          Applications Received
        </h2>

        {applications.length === 0 ? (
          <p>No applications received yet.</p>
        ) : (
          applications.map((app) => (
            <div key={app._id} className="border p-4 rounded mb-4">
              <p><strong>Job:</strong> {app.job?.title}</p>
              <p><strong>Candidate:</strong> {app.candidate?.name}</p>
              <p><strong>Email:</strong> {app.candidate?.email}</p>
              <p><strong>Status:</strong> {app.status}</p>
              {app.resume && (
              <p>
                 <strong>Resume: </strong>
                 <a
                 href={`http://localhost:5000/${app.resume}`}
                 target="_blank"
                 rel="noopener noreferrer"
                 style={{ color: "blue", textDecoration: "underline" }}
    >
                 View Resume
                  </a>
                </p>
              )}


              <textarea
                placeholder="Write reply..."
                value={app.reply || ""}
                onChange={(e) =>
                  handleReplyChange(app._id, e.target.value)
                }
                className="w-full border p-2 mt-2 rounded"
              />

              <div className="mt-2">
                <button
                  onClick={() =>
                    updateApplication(app._id, app.status, app.reply || "")
                  }
                  className="bg-blue-600 text-white px-4 py-1 rounded mr-2"
                >
                  Send Reply
                </button>

                <button
                  onClick={() =>
                    updateApplication(app._id, "approved", app.reply || "")
                  }
                  className="bg-green-600 text-white px-4 py-1 rounded mr-2"
                >
                  Approve
                </button>

                <button
                  onClick={() =>
                    updateApplication(app._id, "rejected", app.reply || "")
                  }
                  className="bg-red-600 text-white px-4 py-1 rounded"
                >
                  Reject
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default EmployerDashboard;
