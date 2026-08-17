import { useEffect, useState } from "react";
import "./App.css";

const API_URL = "http://localhost:5000";

function App() {
  const [applications, setApplications] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [showMatcher, setShowMatcher] = useState(false);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [matching, setMatching] = useState(false);

  const [error, setError] = useState("");
  const [aiResult, setAiResult] = useState(null);

  const [formData, setFormData] = useState({
    company: "",
    role: "",
    status: "Applied",
    appliedDate: new Date().toISOString().split("T")[0],
    jobUrl: "",
    notes: "",
  });

  const [matcherData, setMatcherData] = useState({
    resume: "",
    jobDescription: "",
  });

  // ============================================
  // GET APPLICATIONS
  // ============================================

  const fetchApplications = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("Authentication token not found. Please login.");
      }

      const response = await fetch(`${API_URL}/api/applications`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch applications");
      }

      setApplications(data.applications || []);
    } catch (err) {
      console.error("Fetch applications error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  // ============================================
  // HANDLE APPLICATION FORM
  // ============================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // ============================================
  // CREATE APPLICATION
  // ============================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.company.trim() || !formData.role.trim()) {
      setError("Company and role are required.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");

      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("Authentication token not found. Please login.");
      }

      const response = await fetch(`${API_URL}/api/applications`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to add application");
      }

      await fetchApplications();

      setShowForm(false);

      setFormData({
        company: "",
        role: "",
        status: "Applied",
        appliedDate: new Date().toISOString().split("T")[0],
        jobUrl: "",
        notes: "",
      });
    } catch (err) {
      console.error("Create application error:", err);
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // ============================================
  // DELETE APPLICATION
  // ============================================

  const handleDelete = async (applicationId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this application?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setDeletingId(applicationId);
      setError("");

      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("Authentication token not found. Please login.");
      }

      const response = await fetch(
        `${API_URL}/api/applications/${applicationId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to delete application"
        );
      }

      setApplications((prev) =>
        prev.filter((application) => application._id !== applicationId)
      );
    } catch (err) {
      console.error("Delete application error:", err);
      setError(err.message);
    } finally {
      setDeletingId(null);
    }
  };

  // ============================================
  // AI RESUME MATCHER
  // ============================================

  const handleMatcherChange = (e) => {
    const { name, value } = e.target;

    setMatcherData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleAIAnalysis = async (e) => {
    e.preventDefault();

    if (
      !matcherData.resume.trim() ||
      !matcherData.jobDescription.trim()
    ) {
      setError("Please provide both your resume and job description.");
      return;
    }

    try {
      setMatching(true);
      setError("");
      setAiResult(null);

      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("Authentication token not found. Please login.");
      }

      const response = await fetch(`${API_URL}/api/ai/match`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          resume: matcherData.resume,
          jobDescription: matcherData.jobDescription,
        }),
      });

      const data = await response.json();

      console.log("AI Matcher response:", data);

      if (!response.ok) {
        throw new Error(data.message || "AI analysis failed");
      }

      setAiResult(data.result || null);
    } catch (err) {
      console.error("AI Matcher error:", err);
      setError(err.message);
    } finally {
      setMatching(false);
    }
  };

  // ============================================
  // DASHBOARD STATISTICS
  // ============================================

  const totalApplications = applications.length;

  const interviews = applications.filter(
    (app) => app.status === "Interview"
  ).length;

  const offers = applications.filter(
    (app) => app.status === "Offer"
  ).length;

  const respondedApplications = applications.filter(
    (app) =>
      app.status === "Interview" ||
      app.status === "Offer" ||
      app.status === "Rejected"
  ).length;

  const responseRate =
    totalApplications > 0
      ? Math.round(
          (respondedApplications / totalApplications) * 100
        )
      : 0;

  // ============================================
  // OPEN AI MATCHER
  // ============================================

  const openMatcher = () => {
    setError("");
    setAiResult(null);
    setShowMatcher(true);
  };

  // ============================================
  // UI
  // ============================================

  return (
    <div className="app">

      {/* SIDEBAR */}

      <aside className="sidebar">

        <div className="logo">
          <span>☁</span>
          CloudHire
        </div>

        <nav className="nav">

          <a className="nav-item active">
            Dashboard
          </a>

          <a className="nav-item">
            Applications
          </a>

          <a className="nav-item">
            Resume
          </a>

          <a
            className="nav-item"
            onClick={openMatcher}
            style={{ cursor: "pointer" }}
          >
            AI Matcher
          </a>

          <a className="nav-item">
            Analytics
          </a>

        </nav>

        <div className="sidebar-bottom">

          <a className="nav-item">
            Settings
          </a>

          <a
            className="nav-item"
            onClick={() => {
              localStorage.removeItem("token");
              window.location.reload();
            }}
            style={{ cursor: "pointer" }}
          >
            Logout
          </a>

        </div>

      </aside>

      {/* MAIN */}

      <main className="main">

        {/* HEADER */}

        <header className="header">

          <div>
            <h1>
              Good evening, Sankalp 👋
            </h1>

            <p>
              Track your job applications and stay organized.
            </p>
          </div>

          <button
            className="primary-btn"
            onClick={() => {
              setError("");
              setShowForm(true);
            }}
          >
            + Add Application
          </button>

        </header>

        {/* ERROR */}

        {error && (
          <div
            style={{
              background: "#fee2e2",
              color: "#b91c1c",
              padding: "12px 16px",
              borderRadius: "8px",
              marginBottom: "20px",
            }}
          >
            {error}
          </div>
        )}

        {/* STATS */}

        <section className="stats">

          <div className="stat-card">
            <p>Total Applications</p>
            <h2>{totalApplications}</h2>
          </div>

          <div className="stat-card">
            <p>Interviews</p>
            <h2>{interviews}</h2>
          </div>

          <div className="stat-card">
            <p>Offers</p>
            <h2>{offers}</h2>
          </div>

          <div className="stat-card">
            <p>Response Rate</p>
            <h2>{responseRate}%</h2>
          </div>

        </section>

        {/* DASHBOARD */}

        <section className="dashboard-grid">

          {/* APPLICATIONS */}

          <div className="card applications-card">

            <div className="card-header">

              <div>
                <h2>Recent Applications</h2>
                <p>Your latest job applications</p>
              </div>

              <button className="text-btn">
                View all
              </button>

            </div>

            <div className="applications">

              {loading ? (
                <p>Loading applications...</p>
              ) : applications.length === 0 ? (
                <p>
                  No applications yet. Add your first application!
                </p>
              ) : (
                applications
                  .slice(0, 5)
                  .map((application) => (
                    <Application
                      key={application._id}
                      company={application.company}
                      role={application.role}
                      status={application.status}
                      date={application.appliedDate}
                      onDelete={() =>
                        handleDelete(application._id)
                      }
                      deleting={
                        deletingId === application._id
                      }
                    />
                  ))
              )}

            </div>

          </div>

          {/* AI CARD */}

          <div className="card ai-card">

            <div className="ai-icon">
              ✦
            </div>

            <h2>
              AI Resume Matcher
            </h2>

            <p>
              Compare your resume with any job description
              and discover missing skills using AI.
            </p>

            <button
              className="ai-btn"
              onClick={openMatcher}
            >
              Try AI Matcher →
            </button>

          </div>

        </section>

      </main>

      {/* ============================================
          ADD APPLICATION MODAL
      ============================================ */}

      {showForm && (
        <div style={modalOverlayStyle}>

          <div style={modalStyle}>

            <div style={modalHeaderStyle}>

              <div>

                <h2 style={{ margin: 0 }}>
                  Add Job Application
                </h2>

                <p
                  style={{
                    marginTop: "6px",
                    color: "#64748b",
                  }}
                >
                  Add a new application to your tracker.
                </p>

              </div>

              <button
                onClick={() => setShowForm(false)}
                style={closeButtonStyle}
              >
                ×
              </button>

            </div>

            <form onSubmit={handleSubmit}>

              <FormInput
                label="Company *"
                name="company"
                value={formData.company}
                onChange={handleChange}
                placeholder="e.g. Microsoft"
              />

              <FormInput
                label="Role *"
                name="role"
                value={formData.role}
                onChange={handleChange}
                placeholder="e.g. Software Engineer"
              />

              <div style={{ marginBottom: "18px" }}>

                <label style={labelStyle}>
                  Status
                </label>

                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  style={inputStyle}
                >
                  <option value="Applied">
                    Applied
                  </option>

                  <option value="Interview">
                    Interview
                  </option>

                  <option value="Offer">
                    Offer
                  </option>

                  <option value="Rejected">
                    Rejected
                  </option>
                </select>

              </div>

              <FormInput
                label="Applied Date"
                name="appliedDate"
                type="date"
                value={formData.appliedDate}
                onChange={handleChange}
              />

              <FormInput
                label="Job URL"
                name="jobUrl"
                type="url"
                value={formData.jobUrl}
                onChange={handleChange}
                placeholder="https://..."
              />

              <div style={{ marginBottom: "25px" }}>

                <label style={labelStyle}>
                  Notes
                </label>

                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  placeholder="Add any notes..."
                  rows="4"
                  style={{
                    ...inputStyle,
                    resize: "vertical",
                  }}
                />

              </div>

              <div style={buttonRowStyle}>

                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  style={cancelButtonStyle}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  style={submitButtonStyle}
                >
                  {submitting
                    ? "Adding..."
                    : "Add Application"}
                </button>

              </div>

            </form>

          </div>

        </div>
      )}

      {/* ============================================
          AI MATCHER MODAL
      ============================================ */}

      {showMatcher && (
        <div style={modalOverlayStyle}>

          <div
            style={{
              ...modalStyle,
              maxWidth: "850px",
            }}
          >

            {/* HEADER */}

            <div style={modalHeaderStyle}>

              <div>

                <h2 style={{ margin: 0 }}>
                  ✦ AI Resume Matcher
                </h2>

                <p
                  style={{
                    marginTop: "6px",
                    color: "#64748b",
                  }}
                >
                  Compare your resume with a job
                  description using Gemini AI.
                </p>

              </div>

              <button
                onClick={() => {
                  setShowMatcher(false);
                  setAiResult(null);
                  setError("");
                }}
                style={closeButtonStyle}
              >
                ×
              </button>

            </div>

            {/* AI FORM */}

            {!aiResult && (
              <form onSubmit={handleAIAnalysis}>

                <div style={{ marginBottom: "20px" }}>

                  <label style={labelStyle}>
                    Your Resume *
                  </label>

                  <textarea
                    name="resume"
                    value={matcherData.resume}
                    onChange={handleMatcherChange}
                    placeholder="Paste your resume text here..."
                    rows="10"
                    style={{
                      ...inputStyle,
                      resize: "vertical",
                    }}
                  />

                </div>

                <div style={{ marginBottom: "25px" }}>

                  <label style={labelStyle}>
                    Job Description *
                  </label>

                  <textarea
                    name="jobDescription"
                    value={matcherData.jobDescription}
                    onChange={handleMatcherChange}
                    placeholder="Paste the job description here..."
                    rows="10"
                    style={{
                      ...inputStyle,
                      resize: "vertical",
                    }}
                  />

                </div>

                <div style={buttonRowStyle}>

                  <button
                    type="button"
                    onClick={() => {
                      setShowMatcher(false);
                      setError("");
                    }}
                    style={cancelButtonStyle}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={matching}
                    style={{
                      ...submitButtonStyle,
                      minWidth: "150px",
                    }}
                  >
                    {matching
                      ? "Analyzing..."
                      : "Analyze Resume"}
                  </button>

                </div>

              </form>
            )}

            {/* ========================================
                AI RESULT
            ======================================== */}

            {aiResult && (
              <div>

                {/* MATCH SCORE */}

                <div
                  style={{
                    background: "#eff6ff",
                    border: "1px solid #bfdbfe",
                    borderRadius: "12px",
                    padding: "25px",
                    textAlign: "center",
                    marginBottom: "20px",
                  }}
                >

                  <p
                    style={{
                      margin: 0,
                      color: "#64748b",
                      fontWeight: "600",
                    }}
                  >
                    Resume Match Score
                  </p>

                  <h1
                    style={{
                      margin: "8px 0 0",
                      fontSize: "48px",
                      color: "#2563eb",
                    }}
                  >
                    {aiResult.matchScore ?? 0}%
                  </h1>

                </div>

                {/* MATCHING SKILLS */}

                <ResultSection
                  title="✅ Matching Skills"
                  items={aiResult.matchingSkills}
                  emptyMessage="No matching skills found."
                />

                {/* MISSING SKILLS */}

                <ResultSection
                  title="⚠️ Missing Skills"
                  items={aiResult.missingSkills}
                  emptyMessage="No major missing skills."
                />

                {/* STRENGTHS */}

                <ResultSection
                  title="💪 Strengths"
                  items={aiResult.strengths}
                  emptyMessage="No strengths returned."
                />

                {/* IMPROVEMENTS */}

                <ResultSection
                  title="🚀 Improvements"
                  items={aiResult.improvements}
                  emptyMessage="No improvements suggested."
                />

                {/* SUMMARY */}

                <div
                  style={{
                    background: "#f8fafc",
                    border: "1px solid #e2e8f0",
                    borderRadius: "12px",
                    padding: "20px",
                    marginBottom: "20px",
                  }}
                >

                  <h3 style={{ marginTop: 0 }}>
                    📝 Recruiter Summary
                  </h3>

                  <p
                    style={{
                      lineHeight: "1.7",
                      marginBottom: 0,
                    }}
                  >
                    {aiResult.summary ||
                      "No summary returned."}
                  </p>

                </div>

                {/* BUTTONS */}

                <div
                  style={{
                    display: "flex",
                    gap: "12px",
                    justifyContent: "flex-end",
                  }}
                >

                  <button
                    onClick={() => {
                      setAiResult(null);
                      setError("");
                    }}
                    style={cancelButtonStyle}
                  >
                    Analyze Again
                  </button>

                  <button
                    onClick={() => {
                      setShowMatcher(false);
                      setAiResult(null);
                      setError("");
                    }}
                    style={submitButtonStyle}
                  >
                    Done
                  </button>

                </div>

              </div>
            )}

          </div>

        </div>
      )}

    </div>
  );
}

// ============================================
// RESULT SECTION COMPONENT
// ============================================

function ResultSection({
  title,
  items,
  emptyMessage,
}) {
  return (
    <div
      style={{
        background: "#f8fafc",
        border: "1px solid #e2e8f0",
        borderRadius: "12px",
        padding: "20px",
        marginBottom: "15px",
      }}
    >

      <h3 style={{ marginTop: 0 }}>
        {title}
      </h3>

      {Array.isArray(items) && items.length > 0 ? (
        <ul
          style={{
            lineHeight: "1.8",
            marginBottom: 0,
          }}
        >
          {items.map((item, index) => (
            <li key={index}>
              {item}
            </li>
          ))}
        </ul>
      ) : (
        <p style={{ marginBottom: 0 }}>
          {emptyMessage}
        </p>
      )}

    </div>
  );
}

// ============================================
// APPLICATION COMPONENT
// ============================================

function Application({
  company,
  role,
  status,
  date,
  onDelete,
  deleting,
}) {
  const formattedDate = date
    ? new Date(date).toLocaleDateString("en-IN")
    : "—";

  return (
    <div
      className="application"
      style={{
        display: "flex",
        alignItems: "center",
        gap: "12px",
      }}
    >

      <div className="company-logo">
        {company?.charAt(0)?.toUpperCase() || "?"}
      </div>

      <div
        className="application-info"
        style={{ flex: 1 }}
      >

        <strong>
          {role}
        </strong>

        <span>
          {company}
        </span>

      </div>

      <span
        className={`status ${
          status?.toLowerCase() || ""
        }`}
      >
        {status}
      </span>

      <span className="date">
        {formattedDate}
      </span>

      <button
        onClick={onDelete}
        disabled={deleting}
        title="Delete application"
        style={{
          border: "none",
          background: "#fee2e2",
          color: "#dc2626",
          borderRadius: "7px",
          padding: "7px 10px",
          cursor: deleting
            ? "not-allowed"
            : "pointer",
          fontWeight: "600",
          opacity: deleting ? 0.6 : 1,
        }}
      >
        {deleting ? "..." : "Delete"}
      </button>

    </div>
  );
}

// ============================================
// FORM INPUT
// ============================================

function FormInput({
  label,
  name,
  type = "text",
  value,
  onChange,
  placeholder,
}) {
  return (
    <div style={{ marginBottom: "18px" }}>

      <label style={labelStyle}>
        {label}
      </label>

      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        style={inputStyle}
        required={label.includes("*")}
      />

    </div>
  );
}

// ============================================
// STYLES
// ============================================

const modalOverlayStyle = {
  position: "fixed",
  inset: 0,
  background: "rgba(0, 0, 0, 0.45)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  zIndex: 1000,
  padding: "20px",
};

const modalStyle = {
  background: "#ffffff",
  width: "100%",
  maxWidth: "600px",
  maxHeight: "90vh",
  overflowY: "auto",
  borderRadius: "16px",
  padding: "30px",
  boxShadow: "0 20px 50px rgba(0,0,0,0.2)",
};

const modalHeaderStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: "25px",
};

const closeButtonStyle = {
  border: "none",
  background: "#f1f5f9",
  borderRadius: "50%",
  width: "36px",
  height: "36px",
  fontSize: "20px",
  cursor: "pointer",
};

const labelStyle = {
  display: "block",
  marginBottom: "7px",
  fontWeight: "600",
};

const inputStyle = {
  width: "100%",
  boxSizing: "border-box",
  padding: "12px 14px",
  border: "1px solid #cbd5e1",
  borderRadius: "8px",
  fontSize: "15px",
  outline: "none",
  background: "#ffffff",
};

const buttonRowStyle = {
  display: "flex",
  gap: "12px",
  justifyContent: "flex-end",
};

const cancelButtonStyle = {
  padding: "12px 20px",
  borderRadius: "8px",
  border: "1px solid #cbd5e1",
  background: "#ffffff",
  cursor: "pointer",
  fontWeight: "600",
};

const submitButtonStyle = {
  padding: "12px 20px",
  borderRadius: "8px",
  border: "none",
  background: "#2563eb",
  color: "#ffffff",
  cursor: "pointer",
  fontWeight: "600",
};

export default App;