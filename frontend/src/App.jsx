import { useMemo, useState } from "react";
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
  Database,
  Smartphone,
  Layers,
  BrainCircuit,
  FileText,
  Play,
} from "lucide-react";
import Recommendations from "./pages/Recommendations";
import "./App.css";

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
      ) : activePage === "Recommendations" ? (
        <Recommendations />
      ) : activePage === "Assessments" ? (
        <AssessmentsPage />
      ) : activePage === "My Profile" ? (
        <MyProfile />
      ) : (
        <div className="coming-soon panel">
          <div className="coming-icon">
            <Sparkles size={30} />
          </div>

          <h2>{activePage}</h2>

          <p>
            This section will be developed in the upcoming EduPilot
            implementation stages.
          </p>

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
  const firstName = userName.split(" ")[0] || "Learner";
  const overallProgress = Math.round(
    courseCatalog.reduce((total, course) => total + course.progress, 0) / courseCatalog.length
  );

  return (
    <>
      <section className="dashboard-welcome">
        <div>
          <span className="eyebrow">YOUR LEARNING OVERVIEW</span>
          <h2>Hello, {firstName}! <span className="wave">👋</span></h2>
          <p>Continue your learning journey with EduPilot.</p>
        </div>
        <button className="button button-primary" onClick={() => setActivePage("My Learning")}>
          Explore learning <ArrowRight size={16} />
        </button>
      </section>

      <section className="stat-grid">
        <StatCard icon={BookOpen} label="Learning resources" value="6" note="Available in your study space" tone="pink" />
        <StatCard icon={ClipboardCheck} label="Practice questions" value="3" note="Check your understanding" tone="purple" />
        <StatCard icon={TrendingUp} label="Overall progress" value={`${overallProgress}%`} note="Based on listed learning resources" tone="blue" />
        <StatCard icon={Sparkles} label="Learning agent" value="Ready" note="Personalised recommendations" tone="orange" />
      </section>

      <section className="dashboard-grid dashboard-grid-main">
        <div className="panel continue-panel">
          <PanelHeading
            title="Continue Learning"
            subtitle="Pick up where you left off"
            action="View learning"
            onAction={() => setActivePage("My Learning")}
          />
          {courseCatalog.filter((course) => course.progress > 0).map((course) => (
            <div className="continue-course" key={course.id}>
              <div className="continue-photo">
                <img src={course.image} alt={`${course.title} course`} />
              </div>
              <div className="continue-details">
                <span className="mini-label">{course.category.toUpperCase()}</span>
                <strong>{course.title}</strong>
                <small>{course.lessons} learning lessons</small>
                <div className="progress-line">
                  <i style={{ width: `${course.progress}%` }} />
                </div>
              </div>
              <div className="continue-percent">{course.progress}%</div>
              <button
                className="icon-square"
                onClick={() => setActivePage("My Learning")}
                aria-label={`Open ${course.title}`}
              >
                <Play size={16} />
              </button>
            </div>
          ))}
        </div>

        <div className="panel daily-pick-panel">
          <PanelHeading title="Personalised Learning" subtitle="Recommendations based on your needs" />
          <div className="daily-pick">
            <span className="daily-pick-icon"><Sparkles size={25} /></span>
            <div>
              <strong>Get a learning recommendation</strong>
              <p>EduPilot analyses your assessment result, topic, preferences and learning progress.</p>
            </div>
          </div>
          <button className="button button-soft full-button" onClick={() => setActivePage("Recommendations")}>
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
                background: `conic-gradient(#8535ad 0 ${overallProgress}%, #ed5caf ${overallProgress}% ${Math.min(overallProgress + 10, 100)}%, #f3e9f4 ${Math.min(overallProgress + 10, 100)}% 100%)`,
              }}
            >
              <div><strong>{overallProgress}%</strong><small>Complete</small></div>
            </div>
            <div className="chart-legend">
              <span><i className="legend-dot done" />Completed <b>0</b></span>
              <span><i className="legend-dot ongoing" />In progress <b>2</b></span>
              <span><i className="legend-dot not-started" />Not started <b>4</b></span>
            </div>
          </div>
        </div>

        <div className="panel quiz-summary-panel">
          <PanelHeading
            title="Practice Assessment"
            subtitle="Check your current understanding"
            action="Take quiz"
            onAction={() => setActivePage("Assessments")}
          />
          <div className="quiz-row">
            <span className="quiz-row-icon"><FileText size={15} /></span>
            <span>Web Development Basics</span>
            <strong>3 questions</strong>
          </div>
          <p className="dashboard-helper-text">Your assessment results can guide future learning recommendations.</p>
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

function CourseCard({ course, onContinue }) {
  const Icon = course.icon;

  return (
    <article className="catalog-card">
      <div className={`catalog-art tone-${course.tone}`}>
        {course.image ? <img className="catalog-photo" src={course.image} alt={`${course.title} course`} /> : <Icon size={38} />}
        <span className="catalog-photo-shade" />
        <span className="catalog-art-label">{course.category}</span>
      </div>
      <div className="catalog-card-body">
        <span className="mini-label">{course.level.toUpperCase()} · {course.lessons} LESSONS</span>
        <h3>{course.title}</h3>
        <p>{course.subtitle}</p>
        <div className="catalog-progress-row">
          <span>Progress</span>
          <strong>{course.progress}%</strong>
        </div>
        <div className="progress-line">
          <i style={{ width: `${course.progress}%` }} />
        </div>
        <div className="catalog-card-bottom">
          <span><Clock3 size={14} /> {course.duration}</span>
          <button className="button button-soft button-xs" onClick={onContinue}>
            {course.progress > 0 ? "Continue" : "Start learning"} <ArrowRight size={13} />
          </button>
        </div>
      </div>
    </article>
  );
}

function MyLearningPage({ setActivePage, searchQuery }) {
  const [category, setCategory] = useState("All Categories");
  const categories = ["All Categories", "Development", "Programming", "Technology"];
  const filteredCourses = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return courseCatalog.filter((course) => {
      const matchesCategory = category === "All Categories" || course.category === category;
      const matchesSearch = !query || `${course.title} ${course.subtitle} ${course.category}`.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [category, searchQuery]);

  return (
    <>
      <div className="page-intro-row">
        <div>
          <span className="eyebrow">YOUR STUDY SPACE</span>
          <h2>My Learning</h2>
          <p>View learning resources, continue lessons and practise your skills.</p>
        </div>
        <div className="filter-control">
          <span>Category</span>
          <select value={category} onChange={(event) => setCategory(event.target.value)} aria-label="Filter learning resources by category">
            {categories.map((item) => <option key={item}>{item}</option>)}
          </select>
        </div>
      </div>

      <div className="catalog-grid">
        {filteredCourses.map((course) => (
          <CourseCard key={course.id} course={course} onContinue={() => setActivePage("Assessments")} />
        ))}
      </div>

      {filteredCourses.length === 0 && (
        <div className="panel empty-state">
          <Search size={27} />
          <h3>No learning resources found</h3>
          <p>Try another search term or category.</p>
        </div>
      )}
    </>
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
  const activeCourses = courseCatalog.filter((course) => course.progress > 0);
  const completedCourses = courseCatalog.filter((course) => course.progress === 100).length;
  const overallProgress = Math.round(courseCatalog.reduce((total, course) => total + course.progress, 0) / courseCatalog.length);

  return (
    <>
      <div className="page-intro-row">
        <div>
          <span className="eyebrow">YOUR LEARNING JOURNEY</span>
          <h2>Progress</h2>
          <p>Review your learning activity and course completion.</p>
        </div>
        <span className="assessment-count"><TrendingUp size={16} /> Learning overview</span>
      </div>

      <section className="stat-grid progress-stat-grid">
        <StatCard icon={TrendingUp} label="Overall progress" value={`${overallProgress}%`} note="Across listed resources" tone="purple" />
        <StatCard icon={BookOpen} label="Resources started" value={activeCourses.length} note="Learning in progress" tone="blue" />
        <StatCard icon={Award} label="Resources completed" value={completedCourses} note="Completed learning resources" tone="pink" />
        <StatCard icon={Target} label="Available resources" value={courseCatalog.length} note="In your learning space" tone="orange" />
      </section>

      <section className="panel progress-list-panel">
        <PanelHeading title="Course progress" subtitle="A simple overview of your current learning status" />
        <div className="learning-list">
          {courseCatalog.map((course) => {
            const Icon = course.icon;
            return (
              <div className="learning-list-card" key={course.id}>
                <div className={`course-symbol tone-${course.tone}`}><Icon size={23} /></div>
                <div className="learning-list-info">
                  <span className="mini-label">{course.category}</span>
                  <strong>{course.title}</strong>
                  <small>{course.progress}% completed · {course.lessons} lessons</small>
                  <div className="progress-line"><i style={{ width: `${course.progress}%` }} /></div>
                </div>
                <span className="progress-status-label">{course.progress === 100 ? "Completed" : course.progress > 0 ? "In progress" : "Not started"}</span>
              </div>
            );
          })}
        </div>
        <p className="assessment-note">Progress values are demonstration data until student activity is connected to SQLite.</p>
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
