import { useEffect, useMemo, useState } from "react";

const defaultProgram = {
  name: "CMCEP",
  headline: "",
  subheadline: "",
  metrics: [],
  features: [],
  workflow: [],
  faqs: [],
  contact: {},
  demoCredentials: { email: "", password: "" },
};

const emptyContact = {
  college: "",
  name: "",
  email: "",
  message: "",
};

const emptyLogin = {
  email: "",
  password: "",
};

function App() {
  const [program, setProgram] = useState(defaultProgram);
  const [contactForm, setContactForm] = useState(emptyContact);
  const [contactStatus, setContactStatus] = useState("");
  const [loginForm, setLoginForm] = useState(emptyLogin);
  const [loginStatus, setLoginStatus] = useState("");
  const [dashboard, setDashboard] = useState(null);
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem("cmcep-token") || "");
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    const loadProgram = async () => {
      try {
        const response = await fetch("/api/program");
        const data = await response.json();
        setProgram(data);
        setLoginForm(data.demoCredentials);
      } catch (error) {
        console.error("Failed to load public program data", error);
      }
    };

    loadProgram();
  }, []);

  useEffect(() => {
    if (!token) {
      return;
    }

    const storedUser = localStorage.getItem("cmcep-user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }

    loadDashboard(token);
  }, [token]);

  const filteredMattresses = useMemo(() => {
    if (!dashboard) {
      return [];
    }

    return dashboard.mattresses.filter((mattress) => {
      const matchesFilter = filter === "all" || mattress.status === filter;
      const haystack = [
        mattress.id,
        mattress.qr_tag,
        mattress.campus,
        mattress.residence_hall,
        mattress.badge_label,
        mattress.location,
      ]
        .join(" ")
        .toLowerCase();
      const matchesSearch = haystack.includes(search.toLowerCase());
      return matchesFilter && matchesSearch;
    });
  }, [dashboard, filter, search]);

  async function loadDashboard(authToken) {
    try {
      const response = await fetch("/api/dashboard", {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      if (!response.ok) {
        throw new Error("Unable to load dashboard.");
      }

      const data = await response.json();
      setDashboard(data);
    } catch (error) {
      console.error(error);
      setLoginStatus(error.message);
    }
  }

  const handleContactChange = (event) => {
    const { name, value } = event.target;
    setContactForm((current) => ({ ...current, [name]: value }));
  };

  const handleLoginChange = (event) => {
    const { name, value } = event.target;
    setLoginForm((current) => ({ ...current, [name]: value }));
  };

  const submitContact = async (event) => {
    event.preventDefault();
    setContactStatus("Sending...");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(contactForm),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to send request.");
      }

      setContactStatus(data.message);
      setContactForm(emptyContact);
    } catch (error) {
      setContactStatus(error.message);
    }
  };

  const submitLogin = async (event) => {
    event.preventDefault();
    setLoginStatus("Signing in...");

    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(loginForm),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to sign in.");
      }

      localStorage.setItem("cmcep-token", data.token);
      localStorage.setItem("cmcep-user", JSON.stringify(data.user));
      setToken(data.token);
      setUser(data.user);
      setLoginStatus(`Signed in as ${data.user.name}.`);
    } catch (error) {
      setLoginStatus(error.message);
    }
  };

  const useDemoAccess = () => {
    setLoginForm(program.demoCredentials);
    setLoginStatus("Demo credentials filled in. Sign in to continue.");
  };

  const logout = () => {
    localStorage.removeItem("cmcep-token");
    localStorage.removeItem("cmcep-user");
    setToken("");
    setUser(null);
    setDashboard(null);
    setLoginStatus("Signed out.");
  };

  const updateStatus = async (mattressId, status) => {
    try {
      const response = await fetch(`/api/mattresses/${mattressId}/status`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update status.");
      }

      setDashboard((current) => {
        if (!current) {
          return current;
        }

        const mattresses = current.mattresses.map((mattress) =>
          mattress.id === mattressId ? data.mattress : mattress,
        );

        const statusBuckets = mattresses.reduce(
          (accumulator, mattress) => ({
            ...accumulator,
            [mattress.status]: (accumulator[mattress.status] || 0) + 1,
          }),
          { approved: 0, refurbish: 0, recycle: 0, quarantine: 0 },
        );

        return {
          ...current,
          mattresses,
          statusBuckets,
          summary: {
            tracked: mattresses.length,
            cycleAlerts: mattresses.filter((mattress) => mattress.cycle_year >= 7).length,
            approvedForUse: statusBuckets.approved,
            needsAttention:
              statusBuckets.refurbish + statusBuckets.recycle + statusBuckets.quarantine,
          },
        };
      });
    } catch (error) {
      setLoginStatus(error.message);
    }
  };

  return (
    <div className="page-shell">
      <header className="hero">
        <nav className="topbar">
          <div className="brand-lockup">
            <span className="brand-pill">College enrollment + lifecycle tracking</span>
            <span className="brand-name">{program.name}</span>
          </div>
          <div className="nav-actions">
            <a className="top-link" href="#contact">
              Contact sales
            </a>
            <a className="top-link solid" href="#portal">
              Employee portal
            </a>
          </div>
        </nav>

        <div className="hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">Penn State-inspired operations platform</p>
            <h1>{program.headline}</h1>
            <p className="hero-text">{program.subheadline}</p>
            <div className="hero-actions">
              <a className="primary-button" href="#contact">
                Enroll your college
              </a>
              <a className="secondary-button" href="#portal">
                Open employee demo
              </a>
            </div>
          </div>

          <div className="hero-card">
            <div className="stat-highlight">
              <span className="stat-label">Operations snapshot</span>
              <strong>Every mattress tracked across the full 7-year cycle</strong>
            </div>
            <div className="route-diagram">
              <div className="route-stop">QR tag assigned</div>
              <div className="route-line" />
              <div className="route-stop">Inspected and serviced</div>
              <div className="route-line" />
              <div className="route-stop">Badge updated for next action</div>
            </div>
            <p className="hero-note">
              Internal teams can instantly see whether a mattress is good to
              use, needs refurbishment, should be quarantined, or must be recycled.
            </p>
          </div>
        </div>
      </header>

      <main>
        <section className="impact-panel">
          <div className="section-heading">
            <p className="eyebrow">Why colleges enroll</p>
            <h2>Operational visibility, lower waste, and clearer service decisions</h2>
          </div>
          <div className="metrics-grid">
            {program.metrics.map((metric) => (
              <article className="metric-card" key={metric.label}>
                <strong>{metric.value}</strong>
                <span>{metric.label}</span>
              </article>
            ))}
          </div>
        </section>

        <section className="journey-section">
          <div className="section-heading narrow">
            <p className="eyebrow">Service model</p>
            <h2>How the college program runs</h2>
          </div>
          <div className="timeline">
            {program.workflow.map((stage, index) => (
              <article className="timeline-card" key={stage.title}>
                <span className="timeline-index">0{index + 1}</span>
                <h3>{stage.title}</h3>
                <p>{stage.summary}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="split-section">
          <article className="glass-panel">
            <p className="eyebrow">What your team gets</p>
            <h2>A service layer for campuses and a working system for employees</h2>
            <div className="benefit-list">
              {program.features.map((feature) => (
                <div className="benefit-item" key={feature.title}>
                  <h3>{feature.title}</h3>
                  <p>{feature.summary}</p>
                </div>
              ))}
            </div>
          </article>

          <article className="partner-panel">
            <p className="eyebrow">FAQ</p>
            <h2>What colleges usually ask first</h2>
            <div className="faq-list">
              {program.faqs.map((faq) => (
                <div className="faq-item" key={faq.question}>
                  <strong>{faq.question}</strong>
                  <p>{faq.answer}</p>
                </div>
              ))}
            </div>
          </article>
        </section>

        <section className="contact-section" id="contact">
          <div className="section-heading narrow">
            <p className="eyebrow">Campus partnerships</p>
            <h2>Contact the company to enroll your college</h2>
            <p>
              Housing teams can reach the CMCEP partnerships group directly or
              submit a rollout request below.
            </p>
            <div className="contact-card">
              <strong>{program.contact.team}</strong>
              <span>{program.contact.email}</span>
              <span>{program.contact.phone}</span>
              <span>{program.contact.hours}</span>
            </div>
          </div>

          <form className="contact-form" onSubmit={submitContact}>
            <label>
              College or university
              <input
                name="college"
                value={contactForm.college}
                onChange={handleContactChange}
                placeholder="Penn State"
                required
              />
            </label>
            <label>
              Contact name
              <input
                name="name"
                value={contactForm.name}
                onChange={handleContactChange}
                placeholder="Morgan Ellis"
                required
              />
            </label>
            <label>
              Work email
              <input
                name="email"
                type="email"
                value={contactForm.email}
                onChange={handleContactChange}
                placeholder="morgan@university.edu"
                required
              />
            </label>
            <label>
              Notes
              <input
                name="message"
                value={contactForm.message}
                onChange={handleContactChange}
                placeholder="Interested in a 2026 pilot for 8 residence halls."
              />
            </label>
            <button className="primary-button submit-button" type="submit">
              Request enrollment call
            </button>
            {contactStatus && <p className="form-status">{contactStatus}</p>}
          </form>
        </section>

        <section className="portal-section" id="portal">
          <div className="section-heading narrow">
            <p className="eyebrow">Employee portal</p>
            <h2>Demo login and internal mattress tracking tool</h2>
            <p>
              Staff can log in to inspect inventory, update badge status, and
              manage every mattress across the full service lifecycle.
            </p>
          </div>

          {!dashboard ? (
            <div className="portal-grid">
              <form className="login-card" onSubmit={submitLogin}>
                <div className="login-header">
                  <strong>Demo access</strong>
                  <button
                    className="ghost-button"
                    type="button"
                    onClick={useDemoAccess}
                  >
                    Fill demo credentials
                  </button>
                </div>
                <label>
                  Email
                  <input
                    name="email"
                    type="email"
                    value={loginForm.email}
                    onChange={handleLoginChange}
                    required
                  />
                </label>
                <label>
                  Password
                  <input
                    name="password"
                    type="password"
                    value={loginForm.password}
                    onChange={handleLoginChange}
                    required
                  />
                </label>
                <button className="primary-button submit-button" type="submit">
                  Login to employee portal
                </button>
                {loginStatus && <p className="form-status">{loginStatus}</p>}
              </form>

              <div className="login-card accent-card">
                <strong>Quick dev credentials</strong>
                <p>
                  Email: <span>{program.demoCredentials.email}</span>
                </p>
                <p>
                  Password: <span>{program.demoCredentials.password}</span>
                </p>
                <p>
                  This shortcut is only for development so teammates can access
                  the internal workflow without a full auth system yet.
                </p>
              </div>
            </div>
          ) : (
            <section className="dashboard-shell">
              <div className="dashboard-topbar">
                <div>
                  <p className="eyebrow">Signed in</p>
                  <h3>{user?.name || "Employee"}</h3>
                  <p className="dashboard-subtitle">
                    {user?.role} • {user?.email}
                  </p>
                </div>
                <button className="secondary-button logout-button" onClick={logout}>
                  Logout
                </button>
              </div>

              <div className="dashboard-metrics">
                <article className="dashboard-metric">
                  <strong>{dashboard.summary.tracked}</strong>
                  <span>Total mattresses tracked</span>
                </article>
                <article className="dashboard-metric">
                  <strong>{dashboard.summary.approvedForUse}</strong>
                  <span>Approved for use</span>
                </article>
                <article className="dashboard-metric">
                  <strong>{dashboard.summary.needsAttention}</strong>
                  <span>Need action</span>
                </article>
                <article className="dashboard-metric">
                  <strong>{dashboard.summary.cycleAlerts}</strong>
                  <span>At or beyond year 7</span>
                </article>
              </div>

              <div className="toolbar">
                <input
                  className="search-input"
                  placeholder="Search by QR tag, campus, hall, or status..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
                <div className="filter-row">
                  {["all", "approved", "refurbish", "quarantine", "recycle"].map((item) => (
                    <button
                      key={item}
                      type="button"
                      className={filter === item ? "filter-chip active" : "filter-chip"}
                      onClick={() => setFilter(item)}
                    >
                      {item === "all" ? "All" : item}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mattress-grid">
                {filteredMattresses.map((mattress) => (
                  <article className="mattress-card" key={mattress.id}>
                    <div className="mattress-card-top">
                      <div>
                        <span className="mattress-id">{mattress.id}</span>
                        <h4>{mattress.residence_hall}</h4>
                      </div>
                      <span className={`badge status-${mattress.status}`}>
                        {mattress.badge_label}
                      </span>
                    </div>
                    <div className="details-grid">
                      <span>Campus: {mattress.campus}</span>
                      <span>QR: {mattress.qr_tag}</span>
                      <span>Type: {mattress.type}</span>
                      <span>Cycle year: {mattress.cycle_year}</span>
                      <span>Condition score: {mattress.condition_score}</span>
                      <span>Next review: {mattress.next_review}</span>
                      <span>Location: {mattress.location}</span>
                      <span>Assigned: {mattress.assigned_to}</span>
                    </div>
                    <p className="mattress-notes">{mattress.notes}</p>
                    <div className="status-controls">
                      {["approved", "refurbish", "quarantine", "recycle"].map((status) => (
                        <button
                          key={status}
                          type="button"
                          className={
                            mattress.status === status
                              ? "status-button selected"
                              : "status-button"
                          }
                          onClick={() => updateStatus(mattress.id, status)}
                        >
                          {status}
                        </button>
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
