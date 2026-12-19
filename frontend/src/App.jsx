import { useEffect, useMemo, useState } from "react";
import MyProfile from "./pages/MyProfile";
import Assessments from "./pages/Assessments";
import {
  GraduationCap,
  Home,
  BookOpen,
  ClipboardCheck,
  Sparkles,
  TrendingUp,
  UserRound,
  Search,
  ChevronRight,
  ArrowRight,
  Clock3,
  Award,
  Target,
  Menu,
  X,
  CheckCircle2,
  Code,
  Braces,
  Coffee,
  Globe,
  Terminal,
  Database,
  Smartphone,
  Layers,
  BrainCircuit,
  FileText,
  LoaderCircle,
  Play,
} from "lucide-react";
import Recommendations from "./pages/Recommendations";
import "./App.css";

const STUDENT_ID = 1;
// Demonstration learning-resource catalogue. These records will move to SQLite.
const courseCatalog = [
  {
    id: 1,
    title: "Web Development",
    subtitle: "HTML, CSS and JavaScript",
    category: "Development",
    progress: 60,
    level: "Intermediate",
    icon: Code,
    tone: "violet",
    image: "/images/course-web.webp",
    lessons: 24,
    duration: "6 weeks",
  },
  {
    id: 2,
    title: "Python Programming",
    subtitle: "Learn Python from scratch",
    category: "Programming",
    progress: 40,
    level: "Beginner",
    icon: Code,
    tone: "blue",
    image: "/images/course-python.webp",
    lessons: 18,
    duration: "4 weeks",
  },
  {
    id: 3,
    title: "Database Management",
    subtitle: "SQL and database concepts",
    category: "Technology",
    progress: 0,
    level: "Beginner",
    icon: Database,
    tone: "pink",
    image: "/images/course-database.webp",
    lessons: 16,
    duration: "3 weeks",
  },
  {
    id: 4,
    title: "Mobile App Development",
    subtitle: "Build Android applications",
    category: "Development",
    progress: 0,
    level: "Intermediate",
    icon: Smartphone,
    tone: "orange",
    image: "/images/course-mobile.webp",
    lessons: 20,
    duration: "5 weeks",
  },
  {
    id: 5,
    title: "Data Structures",
    subtitle: "Core data structures and algorithms",
    category: "Programming",
    progress: 0,
    level: "Intermediate",
    icon: Layers,
    tone: "cyan",
    image: "/images/course-data.webp",
    lessons: 14,
    duration: "4 weeks",
  },
  {
    id: 6,
    title: "AI Basics",
    subtitle: "Introduction to AI and machine learning",
    category: "Technology",
    progress: 0,
    level: "Beginner",
    icon: BrainCircuit,
    tone: "purple",
    image: "/images/course-ai.webp",
    lessons: 12,
    duration: "3 weeks",
  },
];

// The application is intentionally limited to the six agreed student pages.
const navItems = [
  { label: "Dashboard", icon: Home },
  { label: "My Learning", icon: BookOpen },
  { label: "Recommendations", icon: Sparkles },
  { label: "Assessments", icon: ClipboardCheck },
  { label: "Progress", icon: TrendingUp },
  { label: "My Profile", icon: UserRound },
];

function Logo({ light = false }) {
  return (
    <div className={`brand-lockup ${light ? "brand-light" : ""}`}>
      <span className="brand-mark">
        <GraduationCap size={25} strokeWidth={2.5} />
      </span>
      <span className="brand-word">EduPilot</span>
    </div>
  );
}

function AppShell({ userName, activePage, setActivePage }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  function selectPage(page) {
    setActivePage(page);
    setSidebarOpen(false);
  }

  return (
    <div className="app-shell">
      <aside className={`app-sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-brand-row">
          <button
            className="plain-brand"
            onClick={() => selectPage("Dashboard")}
            aria-label="Go to dashboard"
          >
            <Logo light />
          </button>
          <button
            className="sidebar-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation"
          >
            <X size={19} />
          </button>
        </div>

        <div className="sidebar-caption">STUDENT LEARNING SPACE</div>

        <nav className="sidebar-nav" aria-label="Main navigation">
          {navItems.map(({ label, icon: Icon }) => (
            <button
              key={label}
              className={`sidebar-link ${activePage === label ? "selected" : ""}`}
              onClick={() => selectPage(label)}
            >
              <Icon size={18} />
              <span>{label}</span>
              {label === "Recommendations" && <span className="nav-new">AI</span>}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom-block">
          <div className="sidebar-agent">
            <div className="agent-status-icon">
              <BrainCircuit size={19} />
            </div>
            <div>
              <strong>Learning Agent</strong>
              <small><i /> Ready to personalise</small>
            </div>
          </div>

          <div className="sidebar-user">
            <span className="user-avatar">{userName.slice(0, 1).toUpperCase()}</span>
            <div>
              <strong>{userName}</strong>
              <small>Student profile</small>
            </div>
            <button
              aria-label="Open my profile"
              onClick={() => selectPage("My Profile")}
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </aside>

      {sidebarOpen && (
        <button
          aria-label="Close navigation overlay"
          className="sidebar-scrim"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <main className="app-main">
        <header className="app-topbar">
          <div className="topbar-left">
            <button
              className="mobile-menu"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={20} />
            </button>
            <div>
              <div className="topbar-kicker">YOUR PERSONAL LEARNING SPACE</div>
              <h1>{activePage}</h1>
            </div>
          </div>

          <div className="topbar-right">
            <label className="top-search">
              <Search size={16} />
              <input
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search learning resources..."
                aria-label="Search learning resources"
              />
            </label>
            <button
              className="top-user"
              onClick={() => selectPage("My Profile")}
              title="My profile"
              aria-label="Open my profile"
            >
              {userName.slice(0, 1).toUpperCase()}
            </button>
          </div>
        </header>

        <div className="app-content">
          {renderPage(activePage, setActivePage, userName, searchQuery)}
        </div>

        <footer className="app-footer">
          <span>© 2026 EduPilot</span>
          <span>Learn smarter, at your own pace <Sparkles size={13} /></span>
        </footer>
      </main>
    </div>
  );
}

function renderPage(activePage, setActivePage, userName, searchQuery) {
  return (
    <div className="page-content">
      {activePage === "Dashboard" ? (
        <DashboardPage
          userName={userName}
          setActivePage={setActivePage}
        />
      ) : activePage === "My Learning" ? (
        <MyLearningPage
          setActivePage={setActivePage}
          searchQuery={searchQuery}
        />
      ) : activePage === "Recommendations" ? (
        <Recommendations />
      ) : activePage === "Assessments" ? (
        <Assessments />
      ) : activePage === "Progress" ? (
        <ProgressPage />
      ) : activePage === "My Profile" ? (
        <MyProfile />
      ) : (
        <div className="coming-soon panel">
          <div className="coming-icon">
            <Sparkles size={30} />
          </div>
          <h2>{activePage}</h2>
          <p>This section is not available yet.</p>
          <button
            className="primary-button"
            onClick={() => setActivePage("Dashboard")}
          >
            Back to dashboard
          </button>
        </div>
      )}
    </div>
  );
}



function DashboardPage({ userName, setActivePage }) {
  const [studentName, setStudentName] = useState(userName);
  const [resources, setResources] = useState([]);
  const [summary, setSummary] = useState({
    total_resources: 0,
    started_resources: 0,
    completed_resources: 0,
    overall_progress: 0,
  });
  const [assessments, setAssessments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadDashboard() {
      try {
        setLoading(true);
        setError("");

        const [resourceResponse, assessmentResponse, studentResponse] =
          await Promise.all([
            fetch("/api/students/1/resources"),
            fetch("/api/assessments/1"),
            fetch("/api/students/1"),
          ]);

        const resourceData = await resourceResponse.json();
        const assessmentData = await assessmentResponse.json();
        const studentData = await studentResponse.json();

        if (!resourceResponse.ok || resourceData.status !== "success") {
          throw new Error("Unable to load learning resources.");
        }

        if (!assessmentResponse.ok || assessmentData.status !== "success") {
          throw new Error("Unable to load assessment history.");
        }

        if (!studentResponse.ok || studentData.status !== "success") {
          throw new Error("Unable to load student information.");
        }

        setResources(resourceData.resources || []);
        setSummary(resourceData.summary);
        setAssessments(assessmentData.assessments || []);
        setStudentName(studentData.student.name || userName);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, [userName]);

  if (loading) {
    return (
      <div className="assessment-loading">
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="assessment-error">
        {error}
      </div>
    );
  }

  const inProgressResources = resources.filter(
    (resource) => resource.status === "in_progress"
  );

  const notStartedCount = resources.filter(
    (resource) => resource.status === "not_started"
  ).length;

  const completedCount = summary.completed_resources;
  const totalResources = summary.total_resources;

  const completedShare = totalResources
    ? (completedCount / totalResources) * 100
    : 0;

  const inProgressShare = totalResources
    ? (summary.started_resources - completedCount) / totalResources * 100
    : 0;

  const latestAssessment = assessments[0];

  return (
    <>
      <section className="dashboard-welcome">
        <div>
          <span className="eyebrow">YOUR LEARNING OVERVIEW</span>
          <h2>
            Hello, {studentName.split(" ")[0]}!{" "}
            <span className="wave">👋</span>
          </h2>
          <p>Continue your learning journey with EduPilot.</p>
        </div>

        <button
          className="button button-primary"
          onClick={() => setActivePage("My Learning")}
        >
          Explore learning <ArrowRight size={16} />
        </button>
      </section>

      <section className="stat-grid">
        <StatCard
          icon={BookOpen}
          label="Learning resources"
          value={totalResources}
          note="Available in your study space"
          tone="pink"
        />

        <StatCard
          icon={ClipboardCheck}
          label="Assessments taken"
          value={assessments.length}
          note="Stored assessment attempts"
          tone="purple"
        />

        <StatCard
          icon={TrendingUp}
          label="Overall progress"
          value={`${summary.overall_progress}%`}
          note="Based on saved learning progress"
          tone="blue"
        />

        <StatCard
          icon={Sparkles}
          label="Resources completed"
          value={completedCount}
          note="Successfully completed"
          tone="orange"
        />
      </section>

      <section className="dashboard-grid dashboard-grid-main">
        <div className="panel continue-panel">
          <PanelHeading
            title="Continue Learning"
            subtitle="Pick up where you left off"
            action="View learning"
            onAction={() => setActivePage("My Learning")}
          />

          {inProgressResources.length === 0 ? (
            <p className="dashboard-helper-text">
              No learning resources are currently in progress.
              Start a resource from My Learning.
            </p>
          ) : (
            inProgressResources.map((resource) => {
              const { icon: ResourceIcon, image: resourceImage } =
                getResourceVisual(resource.topic);

              return (
                <div
                  className="continue-course"
                  key={resource.resource_id}
                >
                  <div className="continue-photo">
                    {resourceImage ? (
                      <img
                        src={resourceImage}
                        alt={`${resource.topic} logo`}
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "contain",
                          padding: "8px",
                          boxSizing: "border-box",
                        }}
                      />
                    ) : (
                      <ResourceIcon size={24} />
                    )}
                  </div>

                  <div className="continue-details">
                    <span className="mini-label">
                      {resource.topic.toUpperCase()}
                    </span>

                    <strong>{resource.title}</strong>

                    <small>
                      {resource.duration} minutes · {resource.format}
                    </small>

                    <div className="progress-line">
                      <i
                        style={{
                          width: `${resource.completion_percentage}%`,
                        }}
                      />
                    </div>
                  </div>

                  <div className="continue-percent">
                    {resource.completion_percentage}%
                  </div>

                  <button
                    className="icon-square"
                    onClick={() => setActivePage("My Learning")}
                    aria-label={`Continue ${resource.title}`}
                  >
                    <ArrowRight size={16} />
                  </button>
                </div>
              );
            })
          )}
        </div>

        <div className="panel daily-pick-panel">
          <PanelHeading
            title="Personalised Learning"
            subtitle="Recommendations based on your needs"
          />

          <div className="daily-pick">
            <span className="daily-pick-icon">
              <Sparkles size={25} />
            </span>

            <div>
              <strong>Get a learning recommendation</strong>
              <p>
                EduPilot analyses your assessment results,
                learning preferences and progress.
              </p>
            </div>
          </div>

          <button
            className="button button-soft full-button"
            onClick={() => setActivePage("Recommendations")}
          >
            Open recommendations <ArrowRight size={15} />
          </button>
        </div>
      </section>

      <section className="dashboard-grid dashboard-grid-secondary">
        <div className="panel progress-summary-panel">
          <PanelHeading
            title="Learning Progress"
            subtitle="Your current learning status"
            action="View progress"
            onAction={() => setActivePage("Progress")}
          />

          <div className="progress-summary-content">
            <div
              className="donut-chart"
              style={{
                background: `conic-gradient(
                  #8535ad 0% ${completedShare}%,
                  #ed5caf ${completedShare}% ${completedShare + inProgressShare}%,
                  #f3e9f4 ${completedShare + inProgressShare}% 100%
                )`,
              }}
            >
              <div>
                <strong>{summary.overall_progress}%</strong>
                <small>Complete</small>
              </div>
            </div>

            <div className="chart-legend">
              <span>
                <i className="legend-dot done" />
                Completed <b>{completedCount}</b>
              </span>

              <span>
                <i className="legend-dot ongoing" />
                In progress <b>{inProgressResources.length}</b>
              </span>

              <span>
                <i className="legend-dot not-started" />
                Not started <b>{notStartedCount}</b>
              </span>
            </div>
          </div>
        </div>

        <div className="panel quiz-summary-panel">
          <PanelHeading
            title="Practice Assessment"
            subtitle="Your latest assessment result"
            action="Take quiz"
            onAction={() => setActivePage("Assessments")}
          />

          {latestAssessment ? (
            <>
              <div className="quiz-row">
                <span className="quiz-row-icon">
                  <FileText size={15} />
                </span>

                <span>{latestAssessment.topic}</span>

                <strong>{latestAssessment.score}%</strong>
              </div>

              <p className="dashboard-helper-text">
                {latestAssessment.correct_answers} out of{" "}
                {latestAssessment.total_questions} correct answers.
              </p>
            </>
          ) : (
            <p className="dashboard-helper-text">
              You have not completed an assessment yet.
              Take your first quiz to evaluate your understanding.
            </p>
          )}
        </div>
      </section>
    </>
  );
}


function StatCard({ icon: Icon, label, value, note, tone }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon tone-${tone}`}><Icon size={20} /></div>
      <div className="stat-copy">
        <span>{label}</span>
        <strong>{value}</strong>
        <small>{note}</small>
      </div>
    </div>
  );
}

function PanelHeading({ title, subtitle, action, onAction }) {
  return (
    <div className="panel-heading">
      <div>
        <h3>{title}</h3>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {action && (
        <button className="text-link" onClick={onAction}>
          {action} <ChevronRight size={15} />
        </button>
      )}
    </div>
  );
}


function getResourceVisual(topic) {
  const value = topic.toLowerCase();

  // Use the supplied subject logos for Python, Java and JavaScript.
  if (value.includes("javascript")) {
    return {
      icon: Braces,
      tone: "orange",
      image: "/images/javascript-logo.png",
    };
  }

  if (value.includes("python")) {
    return {
      icon: Terminal,
      tone: "blue",
      image: "/images/python-logo.png",
    };
  }

  if (value === "java" || value.includes("java programming")) {
    return {
      icon: Coffee,
      tone: "orange",
      image: "/images/java-logo.png",
    };
  }

  if (value.includes("data structure")) {
    return { icon: Layers, tone: "cyan" };
  }

  if (value.includes("database")) {
    return { icon: Database, tone: "pink" };
  }

  if (value.includes("mobile")) {
    return { icon: Smartphone, tone: "orange" };
  }

  if (value.includes("ai")) {
    return { icon: BrainCircuit, tone: "purple" };
  }

  if (value.includes("web")) {
    return { icon: Globe, tone: "violet" };
  }

  return { icon: Code, tone: "blue" };
}


function MyLearningPage({ setActivePage, searchQuery }) {
  const [resources, setResources] = useState([]);
  const [summary, setSummary] = useState(null);

  const [category, setCategory] = useState("All Topics");
  const [draftProgress, setDraftProgress] = useState({});

  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    loadResources();
  }, []);

  // Retrieve learning resources and progress from SQLite.
  async function loadResources(showLoader = true) {
    if (showLoader) {
      setLoading(true);
    }

    setError("");

    try {
      const response = await fetch(
        `/api/students/${STUDENT_ID}/resources`
      );

      const data = await response.json();

      if (!response.ok || data.status !== "success") {
        throw new Error(
          data.message || "Unable to load learning resources."
        );
      }

      setResources(data.resources || []);
      setSummary(data.summary || null);
      setDraftProgress({});

    } catch (err) {
      setError(err.message);
    } finally {
      if (showLoader) {
        setLoading(false);
      }
    }
  }

  // Update the student's learning progress in SQLite.
  async function saveResourceProgress(resource, status, percentage) {
    setUpdatingId(resource.resource_id);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/progress", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          student_id: STUDENT_ID,
          resource_id: resource.resource_id,
          status,
          completion_percentage: percentage,
        }),
      });

      const data = await response.json();

      if (!response.ok || data.status !== "success") {
        throw new Error(
          data.message || "Unable to update learning progress."
        );
      }

      setMessage(`${resource.title} progress updated successfully.`);

      await loadResources(false);

    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingId(null);
    }
  }

  // Generate topic filters from actual database resources.
  const categories = useMemo(() => {
    const topics = [...new Set(
      resources.map((resource) => resource.topic)
    )];

    return ["All Topics", ...topics];
  }, [resources]);

  // Apply topic and search filters.
  const filteredResources = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return resources.filter((resource) => {
      const matchesCategory =
        category === "All Topics" ||
        resource.topic === category;

      const searchableText = [
        resource.title,
        resource.topic,
        resource.description,
        resource.format,
        resource.difficulty,
      ].join(" ").toLowerCase();

      const matchesSearch =
        !query || searchableText.includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [resources, category, searchQuery]);

  if (loading) {
    return (
      <div className="assessment-loading">
        <LoaderCircle size={28} />
        <p>Loading your learning resources...</p>
      </div>
    );
  }

  return (
    <div className="my-learning-page">

      {/* Page heading */}
      <div className="page-intro-row">
        <div>
          <span className="eyebrow">YOUR STUDY SPACE</span>
          <h2>My Learning</h2>
          <p>
            Explore resources, continue learning and track your completion.
          </p>
        </div>

        <div className="filter-control">
          <span>Topic</span>

          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            aria-label="Filter resources by topic"
          >
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Resource summary */}
      {summary && (
        <section className="stat-grid">
          <StatCard
            icon={BookOpen}
            label="Available resources"
            value={summary.total_resources}
            note="Learning materials"
            tone="purple"
          />

          <StatCard
            icon={Play}
            label="Started resources"
            value={summary.started_resources}
            note="Started or completed"
            tone="blue"
          />

          <StatCard
            icon={CheckCircle2}
            label="Completed resources"
            value={summary.completed_resources}
            note="Successfully completed"
            tone="pink"
          />

          <StatCard
            icon={TrendingUp}
            label="Overall progress"
            value={`${summary.overall_progress}%`}
            note="Average completion"
            tone="orange"
          />
        </section>
      )}

      {message && (
        <div className="profile-success">
          <CheckCircle2 size={17} />
          {message}
        </div>
      )}

      {error && (
        <div className="recommendation-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* Learning resource catalogue */}
      <div className="catalog-grid">

        {filteredResources.map((resource) => {
          const { icon: Icon, tone } =
            getResourceVisual(resource.topic);

          const visualCourse = courseCatalog.find((course) =>
            course.title.toLowerCase().includes(
              resource.topic.toLowerCase()
            )
          );

          const percentage =
            draftProgress[resource.resource_id] ??
            resource.completion_percentage;

          const isUpdating =
            updatingId === resource.resource_id;

          return (
            <article
              className="catalog-card"
              key={resource.resource_id}
            >

              <div className={`catalog-art tone-${tone}`}>

                {visualCourse?.image ? (
                  <img
                    className="catalog-photo"
                    src={visualCourse.image}
                    alt={`${resource.topic} learning`}
                  />
                ) : (
                  <Icon size={38} />
                )}

                <span className="catalog-photo-shade" />

                <span className="catalog-art-label">
                  {resource.topic}
                </span>

              </div>

              <div className="catalog-card-body">

                <span className="mini-label">
                  {resource.difficulty.toUpperCase()} · {resource.format.toUpperCase()}
                </span>

                <h3>{resource.title}</h3>

                <p>{resource.description}</p>

                <div className="catalog-progress-row">
                  <span>Completion</span>
                  <strong>{resource.completion_percentage}%</strong>
                </div>

                <div className="progress-line">
                  <i
                    style={{
                      width: `${resource.completion_percentage}%`,
                    }}
                  />
                </div>

                <div className="resource-status-row">
                  <span
                    className={`resource-status status-${resource.status}`}
                  >
                    {resource.status.replace("_", " ")}
                  </span>

                  <span className="resource-duration">
                    <Clock3 size={13} />
                    {resource.duration} min
                  </span>
                </div>

                {/* Not started */}
                {resource.status === "not_started" && (
                  <button
                    className="button button-soft button-xs resource-action"
                    onClick={() =>
                      saveResourceProgress(resource, "in_progress", 0)
                    }
                    disabled={isUpdating}
                  >
                    {isUpdating ? "Starting..." : "Start Learning"}
                    <ArrowRight size={13} />
                  </button>
                )}

                {/* In progress */}
                {resource.status === "in_progress" && (
                  <div className="resource-progress-control">

                    <div className="resource-progress-label">
                      <span>Update completion</span>
                      <strong>{percentage}%</strong>
                    </div>

                    <input
                      type="range"
                      min="0"
                      max="99"
                      step="1"
                      className="resource-progress-range"
                      value={percentage}
                      onChange={(event) =>
                        setDraftProgress((previous) => ({
                          ...previous,
                          [resource.resource_id]: Number(event.target.value),
                        }))
                      }
                    />

                    <button
                      className="button button-primary button-xs resource-action"
                      onClick={() =>
                        saveResourceProgress(
                          resource,
                          "in_progress",
                          Number(percentage)
                        )
                      }
                      disabled={isUpdating}
                    >
                      {isUpdating ? "Saving..." : "Save Progress"}
                    </button>

                    <button
                      className="button button-soft button-xs resource-action"
                      onClick={() =>
                        saveResourceProgress(resource, "completed", 100)
                      }
                      disabled={isUpdating}
                    >
                      Mark as Completed
                      <CheckCircle2 size={14} />
                    </button>

                  </div>
                )}

                {/* Completed */}
                {resource.status === "completed" && (
                  <div className="resource-completed-message">
                    <CheckCircle2 size={16} />
                    Successfully completed
                  </div>
                )}

              </div>
            </article>
          );
        })}

      </div>

      {filteredResources.length === 0 && (
        <div className="panel empty-state">
          <Search size={27} />
          <h3>No learning resources found</h3>
          <p>Try another search term or topic.</p>
        </div>
      )}

    </div>
  );
}

const quizQuestions = [
  {
    q: "Which language is primarily used to add interactivity to web pages?",
    options: ["HTML", "CSS", "JavaScript", "SQL"],
    answer: "JavaScript",
  },
  {
    q: "Which HTML element is used to create a hyperlink?",
    options: ["<link>", "<a>", "<href>", "<url>"],
    answer: "<a>",
  },
  {
    q: "Which CSS property changes the text colour?",
    options: ["font-style", "background", "color", "text-size"],
    answer: "color",
  },
];

function AssessmentsPage() {
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const score = quizQuestions.filter((question, index) => answers[index] === question.answer).length;
  const percentage = Math.round((score / quizQuestions.length) * 100);

  function submitQuiz(event) {
    event.preventDefault();
    setSubmitted(true);
  }

  return (
    <>
      <div className="page-intro-row">
        <div>
          <span className="eyebrow">CHECK YOUR UNDERSTANDING</span>
          <h2>Assessments</h2>
          <p>Complete a short quiz to check your current understanding.</p>
        </div>
        <span className="assessment-count"><ClipboardCheck size={16} /> Practice quiz · 3 questions</span>
      </div>

      <form className="panel quiz-panel" onSubmit={submitQuiz}>
        <div className="quiz-topline">
          <div>
            <span className="mini-label">WEB DEVELOPMENT · PRACTICE</span>
            <h3>Web Development Basics – Quiz</h3>
          </div>
          <span className="quiz-progress-label">{Object.keys(answers).length} of {quizQuestions.length} answered</span>
        </div>

        <div className="quiz-progress">
          <i style={{ width: `${(Object.keys(answers).length / quizQuestions.length) * 100}%` }} />
        </div>

        {quizQuestions.map((question, index) => (
          <div className="question-block" key={question.q}>
            <div className="question-meta">QUESTION {index + 1} OF {quizQuestions.length}</div>
            <h4>{question.q}</h4>
            <div className="answer-options">
              {question.options.map((option) => (
                <label className={`answer-option ${answers[index] === option ? "answer-selected" : ""}`} key={option}>
                  <input
                    type="radio"
                    name={`question-${index}`}
                    value={option}
                    checked={answers[index] === option}
                    onChange={() => {
                      setAnswers((previous) => ({ ...previous, [index]: option }));
                      setSubmitted(false);
                    }}
                  />
                  <span>{option}</span>
                </label>
              ))}
            </div>
            {submitted && (
              <div className={`answer-feedback ${answers[index] === question.answer ? "feedback-correct" : "feedback-incorrect"}`}>
                {answers[index] === question.answer ? "Correct answer" : `Correct answer: ${question.answer}`}
              </div>
            )}
          </div>
        ))}

        <div className="quiz-submit-row">
          {submitted && <strong className="quiz-final-score">Your score: {percentage}%</strong>}
          <button className="button button-primary" type="submit" disabled={Object.keys(answers).length !== quizQuestions.length}>
            {submitted ? "Submit again" : "Submit assessment"} <ArrowRight size={16} />
          </button>
        </div>
        {submitted && <p className="assessment-note">This is a demonstration quiz. Assessment results will be stored in the database during the next implementation stage.</p>}
      </form>
    </>
  );
}

function ProgressPage() {
  const [resources, setResources] = useState([]);
  const [summary, setSummary] = useState({
    total_resources: 0,
    started_resources: 0,
    completed_resources: 0,
    overall_progress: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProgress() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch("/api/students/1/resources");
        const data = await response.json();

        if (!response.ok || data.status !== "success") {
          throw new Error(data.message || "Unable to load learning progress.");
        }

        setResources(data.resources || []);

        setSummary({
          total_resources: data.summary?.total_resources ?? 0,
          started_resources: data.summary?.started_resources ?? 0,
          completed_resources: data.summary?.completed_resources ?? 0,
          overall_progress: data.summary?.overall_progress ?? 0,
        });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadProgress();
  }, []);

  if (loading) {
    return (
      <div className="assessment-loading">
        <LoaderCircle size={28} />
        <p>Loading your learning progress...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="assessment-error">
        {error}
      </div>
    );
  }

  return (
    <>
      <div className="page-intro-row">
        <div>
          <span className="eyebrow">YOUR LEARNING JOURNEY</span>
          <h2>Progress</h2>
          <p>Review your learning activity and resource completion.</p>
        </div>
        <span className="assessment-count">
          <TrendingUp size={16} /> Learning overview
        </span>
      </div>

      <section className="stat-grid progress-stat-grid">
        <StatCard
          icon={TrendingUp}
          label="Overall progress"
          value={`${summary.overall_progress}%`}
          note="Across all learning resources"
          tone="purple"
        />

        <StatCard
          icon={BookOpen}
          label="Resources started"
          value={summary.started_resources}
          note="Started or completed"
          tone="blue"
        />

        <StatCard
          icon={Award}
          label="Resources completed"
          value={summary.completed_resources}
          note="Successfully completed"
          tone="pink"
        />

        <StatCard
          icon={Target}
          label="Available resources"
          value={summary.total_resources}
          note="In your learning space"
          tone="orange"
        />
      </section>

      <section className="panel progress-list-panel">
        <PanelHeading
          title="Learning resource progress"
          subtitle="Your actual learning activity saved in EduPilot"
        />

        <div className="learning-list">
          {resources.length === 0 ? (
            <p>No learning resources are currently available.</p>
          ) : (
            resources.map((resource) => {
              const percentage = Number(
                resource.completion_percentage || 0
              );

              const status =
                resource.status || "not_started";

              const statusLabel = {
                not_started: "Not started",
                in_progress: "In progress",
                completed: "Completed",
              }[status] || "Not started";

              return (
                <div
                  className="learning-list-card"
                  key={resource.resource_id}
                >
                  <div className="course-symbol tone-purple">
                    <BookOpen size={23} />
                  </div>

                  <div className="learning-list-info">
                    <span className="mini-label">
                      {resource.topic} · {resource.format}
                    </span>

                    <strong>{resource.title}</strong>

                    <small>
                      {percentage}% completed
                      {resource.duration
                        ? ` · ${resource.duration} minutes`
                        : ""}
                    </small>

                    <div className="progress-line">
                      <i style={{ width: `${percentage}%` }} />
                    </div>
                  </div>

                  <span className="progress-status-label">
                    {statusLabel}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </section>
    </>
  );
}

function ProfilePage({ userName }) {
  const [profile, setProfile] = useState({
    name: userName,
    email: "student@example.com",
    interest: "Software Engineering",
    format: "Video",
    level: "Intermediate",
  });
  const [saved, setSaved] = useState(false);

  function handleChange(event) {
    setProfile((previous) => ({ ...previous, [event.target.name]: event.target.value }));
    setSaved(false);
  }

  return (
    <>
      <div className="page-intro-row">
        <div>
          <span className="eyebrow">YOUR LEARNING PROFILE</span>
          <h2>My Profile</h2>
          <p>Maintain your student information and learning preferences.</p>
        </div>
      </div>

      <div className="profile-layout">
        <div className="panel profile-card">
          <div className="profile-avatar-large">{profile.name.slice(0, 1).toUpperCase()}</div>
          <h3>{profile.name}</h3>
          <p>EduPilot Student</p>
          <span className="profile-member"><GraduationCap size={14} /> Learning profile</span>
        </div>

        <form className="panel profile-form" onSubmit={(event) => { event.preventDefault(); setSaved(true); }}>
          <PanelHeading title="Student information" subtitle="These preferences will help personalise recommendations" />
          <div className="profile-form-grid">
            <FormField label="Full name">
              <input name="name" value={profile.name} onChange={handleChange} required />
            </FormField>
            <FormField label="Email address">
              <input type="email" name="email" value={profile.email} onChange={handleChange} required />
            </FormField>
            <FormField label="Study area">
              <select name="interest" value={profile.interest} onChange={handleChange}>
                <option>Software Engineering</option>
                <option>Computer Science</option>
                <option>Information Technology</option>
              </select>
            </FormField>
            <FormField label="Preferred learning format">
              <select name="format" value={profile.format} onChange={handleChange}>
                <option>Video</option>
                <option>Reading</option>
                <option>Practical</option>
              </select>
            </FormField>
            <FormField label="Current understanding level">
              <select name="level" value={profile.level} onChange={handleChange}>
                <option>Beginner</option>
                <option>Intermediate</option>
                <option>Advanced</option>
              </select>
            </FormField>
          </div>
          {saved && <p className="success-message"><CheckCircle2 size={15} /> Profile changes saved in this preview.</p>}
          <button className="button button-primary" type="submit">Save profile <ArrowRight size={15} /></button>
        </form>
      </div>
    </>
  );
}

function FormField({ label, children }) {
  return <label className="profile-field"><span>{label}</span>{children}</label>;
}

export default function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [userName] = useState("Prathiksha");

  return (
    <AppShell
      userName={userName}
      activePage={activePage}
      setActivePage={setActivePage}
    />
  );
}
