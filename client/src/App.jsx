
import { useState, useEffect } from "react";
import api from "./api";
import "./App.css";

function App() {
  const [incidents, setIncidents] = useState([]);
  const [deployments, setDeployments] = useState([]);
  const [currentPage, setCurrentPage] = useState("Incidents");

  const [token, setToken] = useState(localStorage.getItem("token"));
  const [authPage, setAuthPage] = useState("login");
  const [authForm, setAuthForm] = useState({ name: "", email: "", password: "" });
  const [activityLogs, setActivityLogs] = useState([]);

  const [search, setSearch] = useState("");
  const [severityFilter, setSeverityFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  // Deployment search and filters
  const [deploymentSearch, setDeploymentSearch] = useState("");
  const [deploymentEnvironmentFilter, setDeploymentEnvironmentFilter] = useState("All");
  const [deploymentStatusFilter, setDeploymentStatusFilter] = useState("All");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showModal, setShowModal] = useState(false);

  const [form, setForm] = useState({
    title: "",
    service: "",
    severity: "Medium",
    description: "",
  });

  const [deploymentForm, setDeploymentForm] = useState({
    service: "",
    version: "",
    environment: "Development",
    deployedBy: "Atharva",
    description: "",
  });

  // Fetch incidents
  const fetchIncidents = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/incidents");
      setIncidents(response.data.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to fetch incidents. Check backend connection."
      );
    } finally {
      setLoading(false);
    }
  };

  // Fetch deployments
  const fetchDeployments = async () => {
    try {
      const response = await api.get("/deployments");
      setDeployments(response.data.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to fetch deployments. Check backend connection."
      );
    }
  };

  const fetchActivityLogs = async () => {
    try {
      const response = await api.get("/activity");
      setActivityLogs(response.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to fetch activity logs.");
    }
  };

  // Load protected data after login
  useEffect(() => {
    if (token) {
      fetchIncidents();
      fetchDeployments();
      fetchActivityLogs();
    } else {
      setLoading(false);
    }
  }, [token]);

  const handleAuthChange = (e) => setAuthForm({ ...authForm, [e.target.name]: e.target.value });

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      const endpoint = authPage === "login" ? "/auth/login" : "/auth/register";
      const payload = authPage === "login" ? { email: authForm.email, password: authForm.password } : authForm;
      const response = await api.post(endpoint, payload);
      if (authPage === "register") {
        setSuccess("Account created. Please log in.");
        setAuthPage("login");
        setAuthForm({ name: "", email: authForm.email, password: "" });
        return;
      }
      const receivedToken = response.data.token;
      if (!receivedToken) throw new Error("Login response did not include a token.");
      localStorage.setItem("token", receivedToken);
      setToken(receivedToken);
      setSuccess("Logged in successfully.");
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Authentication failed.");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setIncidents([]);
    setDeployments([]);
    setActivityLogs([]);
    setCurrentPage("Incidents");
    setError("");
    setSuccess("");
  };

  if (!token) {
    return (
      <div className="app-container" style={{ minHeight: "100vh", display: "grid", placeItems: "center" }}>
        <div className="table-card" style={{ width: "min(440px, 92vw)", padding: "32px" }}>
          <div className="brand" style={{ marginBottom: "24px" }}><div className="brand-logo">C</div><div><h2>CloudOps</h2><p>Infrastructure Platform</p></div></div>
          <h1>{authPage === "login" ? "Welcome back" : "Create your account"}</h1>
          <p className="page-description">{authPage === "login" ? "Sign in to manage incidents and deployments." : "Register to access your CloudOps workspace."}</p>
          {error && <div className="error-message">{error}</div>}
          {success && <div className="success-message">{success}</div>}
          <form onSubmit={handleAuthSubmit}>
            {authPage === "register" && <><label>Name</label><input name="name" required value={authForm.name} onChange={handleAuthChange} placeholder="Your name" /></>}
            <label>Email</label><input name="email" type="email" required value={authForm.email} onChange={handleAuthChange} placeholder="you@example.com" />
            <label>Password</label><input name="password" type="password" required minLength="6" value={authForm.password} onChange={handleAuthChange} placeholder="Password" />
            <button type="submit" className="primary-button" style={{ width: "100%", marginTop: "18px" }}>{authPage === "login" ? "Login" : "Register"}</button>
          </form>
          <p style={{ marginTop: "18px" }}>{authPage === "login" ? "Don't have an account? " : "Already registered? "}<button type="button" className="secondary-button" onClick={() => { setAuthPage(authPage === "login" ? "register" : "login"); setError(""); setSuccess(""); }}>{authPage === "login" ? "Register" : "Login"}</button></p>
        </div>
      </div>
    );
  }

  // Incident statistics
  const totalIncidents = incidents.length;

  const activeIncidents = incidents.filter(
    (incident) => incident.status !== "Resolved"
  ).length;

  const criticalIncidents = incidents.filter(
    (incident) => incident.severity === "Critical"
  ).length;

  const resolvedIncidents = incidents.filter(
    (incident) => incident.status === "Resolved"
  ).length;

  // Deployment statistics
  const totalDeployments = deployments.length;

  const successfulDeployments = deployments.filter(
    (deployment) => deployment.status === "Successful"
  ).length;

  const failedDeployments = deployments.filter(
    (deployment) => deployment.status === "Failed"
  ).length;

  const activeDeployments = deployments.filter(
    (deployment) =>
      deployment.status === "Pending" ||
      deployment.status === "In Progress"
  ).length;

  // Incident search and filters
  const filteredIncidents = incidents.filter((incident) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      incident.title?.toLowerCase().includes(searchText) ||
      incident.service?.toLowerCase().includes(searchText) ||
      incident._id?.toLowerCase().includes(searchText);

    const matchesSeverity =
      severityFilter === "All" ||
      incident.severity === severityFilter;

    const matchesStatus =
      statusFilter === "All" ||
      incident.status === statusFilter;

    return matchesSearch && matchesSeverity && matchesStatus;
  });

  // Deployment search and filters
  const filteredDeployments = deployments.filter((deployment) => {
    const searchText = deploymentSearch.trim().toLowerCase();

    const matchesSearch =
      deployment.service?.toLowerCase().includes(searchText) ||
      deployment.version?.toLowerCase().includes(searchText) ||
      deployment._id?.toLowerCase().includes(searchText);

    const matchesEnvironment =
      deploymentEnvironmentFilter === "All" ||
      deployment.environment === deploymentEnvironmentFilter;

    const matchesStatus =
      deploymentStatusFilter === "All" ||
      deployment.status === deploymentStatusFilter;

    return matchesSearch && matchesEnvironment && matchesStatus;
  });

  const clearDeploymentFilters = () => {
    setDeploymentSearch("");
    setDeploymentEnvironmentFilter("All");
    setDeploymentStatusFilter("All");
  };

  // Create incident
  const createIncident = async (e) => {
    e.preventDefault();

    try {
      setError("");
      setSuccess("");

      const response = await api.post("/incidents", {
        ...form,
        status: "Open",
        assignedTo: "Unassigned",
      });

      setIncidents((prev) => [response.data.data, ...prev]);

      setForm({
        title: "",
        service: "",
        severity: "Medium",
        description: "",
      });

      setShowModal(false);
      setSuccess("Incident created successfully!");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to create incident. Please check your inputs."
      );
    }
  };

  // Update incident status
  const updateStatus = async (id, currentStatus) => {
    const statusFlow = {
      Open: "Investigating",
      Investigating: "Monitoring",
      Monitoring: "Resolved",
      Resolved: "Resolved",
    };

    const nextStatus = statusFlow[currentStatus];

    if (!nextStatus || nextStatus === currentStatus) {
      return;
    }

    try {
      setError("");
      setSuccess("");

      const response = await api.patch(`/incidents/${id}`, {
      status: nextStatus,
      });

      setIncidents((prev) =>
        prev.map((incident) =>
          incident._id === id ? response.data.data : incident
        )
      );

      setSuccess(`Incident moved to ${nextStatus}.`);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to update incident status."
      );
    }
  };

  // Delete incident
  const deleteIncident = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this incident? This action cannot be undone."
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await api.delete(`/incidents/${id}`);

      setIncidents((prev) =>
        prev.filter((incident) => incident._id !== id)
      );

      setSuccess("Incident deleted successfully!");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to delete incident."
      );
    }
  };

  // Create deployment
  const createDeployment = async (e) => {
    e.preventDefault();

    try {
      setError("");
      setSuccess("");

      const response = await api.post("/deployments", {
  ...deploymentForm,
  status: "Pending",
});

      setDeployments((prev) => [response.data.data, ...prev]);

      setDeploymentForm({
        service: "",
        version: "",
        environment: "Development",
        deployedBy: "Atharva",
        description: "",
      });

      setShowModal(false);
      setSuccess("Deployment created successfully!");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to create deployment. Please check your inputs."
      );
    }
  };

  // Update deployment status
  const updateDeploymentStatus = async (id, status) => {
    try {
      setError("");
      setSuccess("");

      const response = await api.patch(
  `/deployments/${id}`,
  { status }
);

      setDeployments((prev) =>
        prev.map((deployment) =>
          deployment._id === id ? response.data.data : deployment
        )
      );

      setSuccess(`Deployment status changed to ${status}.`);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to update deployment status."
      );
    }
  };

  // Delete deployment
  const deleteDeployment = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this deployment?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await api.delete(`/deployments/${id}`);

      setDeployments((prev) =>
        prev.filter((deployment) => deployment._id !== id)
      );

      setSuccess("Deployment deleted successfully!");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to delete deployment."
      );
    }
  };

  // Format date
  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const isIncidentPage =
    currentPage === "Incidents" || currentPage === "Overview";

  const isDeploymentPage = currentPage === "Deployments";

  return (
    <div className="app-container">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-logo">C</div>
          <div>
            <h2>CloudOps</h2>
            <p>Infrastructure Platform</p>
          </div>
        </div>

        <div className="sidebar-section">
          <p className="section-label">WORKSPACE</p>

          {[
            "Overview",
            "Incidents",
            "Deployments",
            "Services",
            "Activity Logs",
          ].map((page) => (
            <button
              key={page}
              className={`nav-item ${
                currentPage === page ? "active" : ""
              }`}
              onClick={() => {
                setCurrentPage(page);
                setError("");
                setSuccess("");
              }}
            >
              <span>
                {page === "Overview"
                  ? "▦"
                  : page === "Incidents"
                  ? "⚠"
                  : page === "Deployments"
                  ? "⇧"
                  : page === "Services"
                  ? "◇"
                  : "◷"}
              </span>

              {page}

              {page === "Incidents" && (
                <span className="nav-count">{incidents.length}</span>
              )}

              {page === "Deployments" && (
                <span className="nav-count">{deployments.length}</span>
              )}
            </button>
          ))}
        </div>

        <div className="sidebar-section">
          <p className="section-label">CONFIGURATION</p>

          <button
            className={`nav-item ${
              currentPage === "Settings" ? "active" : ""
            }`}
            onClick={() => setCurrentPage("Settings")}
          >
            ⚙ Settings
          </button>
        </div>

        <div className="sidebar-user">
          <div className="avatar">AP</div>
          <div>
            <strong>Admin User</strong>
            <p>Cloud Administrator</p>
          </div>
        </div>
      </aside>

      {/* Main Workspace */}
      <main className="main-content">
        <header className="topbar">
          <div>
            Workspace <span>/</span> {currentPage}
          </div>

          <div className="connection-status">
            <span className="connection-dot"></span>
            Connected to API
            <div className="avatar">AP</div>
            <button type="button" className="secondary-button" onClick={handleLogout}>Logout</button>
          </div>
        </header>

        <div className="page-content">
          {/* Page Heading */}
          <div className="page-heading">
            <div>
              <p className="eyebrow">OPERATIONS CENTER</p>

              <h1>
                {isDeploymentPage
                  ? "Deployment Management"
                  : currentPage === "Incidents"
                  ? "Incident Management"
                  : currentPage}
              </h1>

              <p className="page-description">
                {isDeploymentPage
                  ? "Track application releases across development, staging, and production environments."
                  : "Create, track, and resolve infrastructure incidents."}
              </p>
            </div>

            {(isIncidentPage || isDeploymentPage) && (
              <button
                className="primary-button"
                onClick={() => setShowModal(true)}
              >
                {isDeploymentPage
                  ? "+ Create Deployment"
                  : "+ Create Incident"}
              </button>
            )}
          </div>

          {/* Notifications */}
          {error && <div className="error-message">{error}</div>}
          {success && <div className="success-message">{success}</div>}

          {/* Incident Management */}
          {isIncidentPage && (
            <>
              <div className="stats-grid">
                <div className="stat-card">
                  <p>Total Incidents</p>
                  <h2>{totalIncidents}</h2>
                  <span>All recorded incidents</span>
                </div>

                <div className="stat-card">
                  <p>Active Incidents</p>
                  <h2>{activeIncidents}</h2>
                  <span className="red-text">Require attention</span>
                </div>

                <div className="stat-card">
                  <p>Critical Incidents</p>
                  <h2>{criticalIncidents}</h2>
                  <span className="red-text">High priority issues</span>
                </div>

                <div className="stat-card">
                  <p>Resolved</p>
                  <h2>{resolvedIncidents}</h2>
                  <span className="green-text">
                    Successfully resolved
                  </span>
                </div>
              </div>

              <div className="table-card">
                <div className="table-heading">
                  <div>
                    <h3>All Incidents</h3>
                    <p>Search and manage reported issues</p>
                  </div>

                  <span className="results-count">
                    {filteredIncidents.length} results
                  </span>
                </div>

                <div className="filters">
                  <input
                    type="text"
                    placeholder="Search incident, ID, or service..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />

                  <select
                    value={severityFilter}
                    onChange={(e) => setSeverityFilter(e.target.value)}
                  >
                    <option value="All">All Severities</option>
                    <option value="Critical">Critical</option>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>

                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
                    <option value="All">All Statuses</option>
                    <option value="Open">Open</option>
                    <option value="Investigating">Investigating</option>
                    <option value="Monitoring">Monitoring</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                </div>

                <div className="table-wrapper">
                  <table>
                    <thead>
                      <tr>
                        <th>INCIDENT</th>
                        <th>SERVICE</th>
                        <th>SEVERITY</th>
                        <th>STATUS</th>
                        <th>CREATED</th>
                        <th>ACTION</th>
                      </tr>
                    </thead>

                    <tbody>
                      {loading ? (
                        <tr>
                          <td colSpan="6" className="empty-state">
                            Loading incidents...
                          </td>
                        </tr>
                      ) : filteredIncidents.length === 0 ? (
                        <tr>
                          <td colSpan="6" className="empty-state">
                            No incidents found. Try changing your filters.
                          </td>
                        </tr>
                      ) : (
                        filteredIncidents.map((incident) => (
                          <tr key={incident._id}>
                            <td>
                              <strong>{incident.title}</strong>
                              <p className="incident-id">
                                {incident._id} · {incident.description}
                              </p>
                            </td>

                            <td>{incident.service}</td>

                            <td>
                              <span
                                className={`severity-badge ${incident.severity.toLowerCase()}`}
                              >
                                {incident.severity}
                              </span>
                            </td>

                            <td>{incident.status}</td>

                            <td>{formatDate(incident.createdAt)}</td>

                            <td>
                              <div className="action-buttons">
                                {incident.status !== "Resolved" ? (
                                  <button
                                    className="action-btn"
                                    onClick={() =>
                                      updateStatus(
                                        incident._id,
                                        incident.status
                                      )
                                    }
                                  >
                                    Update Status
                                  </button>
                                ) : (
                                  <span className="green-text">
                                    ✓ Resolved
                                  </span>
                                )}

                                <button
                                  className="delete-btn"
                                  onClick={() =>
                                    deleteIncident(incident._id)
                                  }
                                >
                                  Delete
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {/* Deployment Management */}
          {isDeploymentPage && (
            <>
              <div className="stats-grid">
                <div className="stat-card">
                  <p>Total Deployments</p>
                  <h2>{totalDeployments}</h2>
                  <span>All recorded releases</span>
                </div>

                <div className="stat-card">
                  <p>Successful</p>
                  <h2>{successfulDeployments}</h2>
                  <span className="green-text">
                    Successfully completed
                  </span>
                </div>

                <div className="stat-card">
                  <p>In Progress</p>
                  <h2>{activeDeployments}</h2>
                  <span>Pending or ongoing</span>
                </div>

                <div className="stat-card">
                  <p>Failed</p>
                  <h2>{failedDeployments}</h2>
                  <span className="red-text">
                    Requires investigation
                  </span>
                </div>
              </div>

              <div className="table-card">
                <div className="table-heading">
                  <div>
                    <h3>All Deployments</h3>
                    <p>Track releases and deployment status</p>
                  </div>

                  <span className="results-count">
                    {filteredDeployments.length} of {deployments.length} deployments
                  </span>
                </div>

                <div className="filters deployment-filters">
                  <input
                    type="text"
                    placeholder="Search service, version, or deployment ID..."
                    value={deploymentSearch}
                    onChange={(e) => setDeploymentSearch(e.target.value)}
                  />

                  <select
                    value={deploymentEnvironmentFilter}
                    onChange={(e) => setDeploymentEnvironmentFilter(e.target.value)}
                  >
                    <option value="All">All Environments</option>
                    <option value="Development">Development</option>
                    <option value="Staging">Staging</option>
                    <option value="Production">Production</option>
                  </select>

                  <select
                    value={deploymentStatusFilter}
                    onChange={(e) => setDeploymentStatusFilter(e.target.value)}
                  >
                    <option value="All">All Statuses</option>
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Successful">Successful</option>
                    <option value="Failed">Failed</option>
                  </select>

                  <button
                    type="button"
                    className="secondary-button"
                    onClick={clearDeploymentFilters}
                  >
                    Clear Filters
                  </button>
                </div>

                <div className="table-wrapper">
                  <table>
                    <thead>
                      <tr>
                        <th>SERVICE / VERSION</th>
                        <th>ENVIRONMENT</th>
                        <th>STATUS</th>
                        <th>DEPLOYED BY</th>
                        <th>CREATED</th>
                        <th>ACTION</th>
                      </tr>
                    </thead>

                    <tbody>
                      {deployments.length === 0 ? (
                        <tr>
                          <td colSpan="6" className="empty-state">
                            No deployments found. Create your first deployment.
                          </td>
                        </tr>
                      ) : filteredDeployments.length === 0 ? (
                        <tr>
                          <td colSpan="6" className="empty-state">
                            No deployments match these filters. Try clearing or changing them.
                          </td>
                        </tr>
                      ) : (
                        filteredDeployments.map((deployment) => (
                          <tr key={deployment._id}>
                            <td>
                              <strong>{deployment.service}</strong>
                              <p className="incident-id">
                                {deployment.version} · {deployment.description}
                              </p>
                            </td>

                            <td>{deployment.environment}</td>

                            <td>
                              <span
                                className={`severity-badge ${deployment.status.toLowerCase().replace(" ", "-")}`}
                              >
                                {deployment.status}
                              </span>
                            </td>

                            <td>{deployment.deployedBy}</td>

                            <td>{formatDate(deployment.createdAt)}</td>

                            <td>
                              <div className="action-buttons">
                                <select
                                  value={deployment.status}
                                  onChange={(e) =>
                                    updateDeploymentStatus(
                                      deployment._id,
                                      e.target.value
                                    )
                                  }
                                >
                                  <option value="Pending">Pending</option>
                                  <option value="In Progress">
                                    In Progress
                                  </option>
                                  <option value="Successful">
                                    Successful
                                  </option>
                                  <option value="Failed">Failed</option>
                                </select>

                                <button
                                  className="delete-btn"
                                  onClick={() =>
                                    deleteDeployment(deployment._id)
                                  }
                                >
                                  Delete
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {/* Activity Logs */}
          {currentPage === "Activity Logs" && (
            <div className="table-card">
              <div className="table-heading"><div><h3>Recent Activity</h3><p>Audit trail of actions performed in CloudOps</p></div><button className="secondary-button" onClick={fetchActivityLogs}>Refresh</button></div>
              <div className="table-wrapper"><table>
                <thead><tr><th>USER</th><th>ACTION</th><th>RESOURCE</th><th>DETAILS</th><th>TIME</th></tr></thead>
                <tbody>{activityLogs.length === 0 ? <tr><td colSpan="5" className="empty-state">No activity logs found.</td></tr> : activityLogs.map((log) => <tr key={log._id}><td>{log.user?.name || log.user?.email || "User"}</td><td>{log.action}</td><td>{log.resource}</td><td>{log.details || log.resourceId || "—"}</td><td>{formatDate(log.createdAt)}</td></tr>)}</tbody>
              </table></div>
            </div>
          )}

          {/* Other pages */}
          {!isIncidentPage && !isDeploymentPage && currentPage !== "Activity Logs" && (
            <div className="table-card">
              <div className="table-heading">
                <div>
                  <h3>{currentPage}</h3>
                  <p>
                    This section is reserved for future platform features.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Create Incident Modal */}
      {showModal && isIncidentPage && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2>Create Incident</h2>
              <button
                className="close-btn"
                onClick={() => setShowModal(false)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={createIncident}>
              <label>Incident Title</label>
              <input
                type="text"
                required
                minLength="3"
                maxLength="100"
                placeholder="Example: Database connection failure"
                value={form.title}
                onChange={(e) =>
                  setForm({ ...form, title: e.target.value })
                }
              />

              <label>Service</label>
              <input
                type="text"
                required
                placeholder="Example: API Gateway"
                value={form.service}
                onChange={(e) =>
                  setForm({ ...form, service: e.target.value })
                }
              />

              <label>Severity</label>
              <select
                value={form.severity}
                onChange={(e) =>
                  setForm({ ...form, severity: e.target.value })
                }
              >
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>

              <label>Description</label>
              <textarea
                placeholder="Describe the incident..."
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
              />

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>

                <button type="submit" className="primary-button">
                  Create Incident
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Deployment Modal */}
      {showModal && isDeploymentPage && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2>Create Deployment</h2>
              <button
                className="close-btn"
                onClick={() => setShowModal(false)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={createDeployment}>
              <label>Service Name</label>
              <input
                type="text"
                required
                placeholder="Example: CloudOps Backend"
                value={deploymentForm.service}
                onChange={(e) =>
                  setDeploymentForm({
                    ...deploymentForm,
                    service: e.target.value,
                  })
                }
              />

              <label>Version</label>
              <input
                type="text"
                required
                placeholder="Example: v1.0.0"
                value={deploymentForm.version}
                onChange={(e) =>
                  setDeploymentForm({
                    ...deploymentForm,
                    version: e.target.value,
                  })
                }
              />

              <label>Environment</label>
              <select
                value={deploymentForm.environment}
                onChange={(e) =>
                  setDeploymentForm({
                    ...deploymentForm,
                    environment: e.target.value,
                  })
                }
              >
                <option value="Development">Development</option>
                <option value="Staging">Staging</option>
                <option value="Production">Production</option>
              </select>

              <label>Deployed By</label>
              <input
                type="text"
                required
                value={deploymentForm.deployedBy}
                onChange={(e) =>
                  setDeploymentForm({
                    ...deploymentForm,
                    deployedBy: e.target.value,
                  })
                }
              />

              <label>Description</label>
              <textarea
                placeholder="Describe this deployment..."
                value={deploymentForm.description}
                onChange={(e) =>
                  setDeploymentForm({
                    ...deploymentForm,
                    description: e.target.value,
                  })
                }
              />

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>

                <button type="submit" className="primary-button">
                  Create Deployment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
