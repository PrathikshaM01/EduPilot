
import { useEffect, useState } from "react";
import {
  Sparkles,
  BrainCircuit,
  BookOpen,
  Video,
  Code,
  Clock3,
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
  Target,
} from "lucide-react";

const STUDENT_ID = 1;

const TOPICS = [
  "Python",
  "Data Structures",
  "Web Development",
  "JavaScript",
  "Database Management",
  "Java",
];

export default function Recommendations() {
  const [formData, setFormData] = useState({
    name: "",
    latest_topic: "Python",
    latest_score: "50",
    preferred_format: "Video",
  });

  const [profileLoading, setProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState("");

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Load the student's saved profile and assessment history.
  useEffect(() => {
    loadStudentData();
  }, []);

  async function loadStudentData() {
    setProfileLoading(true);
    setProfileError("");

    try {
      const [profileResponse, historyResponse] = await Promise.all([
        fetch(`/api/students/${STUDENT_ID}`),
        fetch(`/api/assessments/${STUDENT_ID}`),
      ]);

      const profileData = await profileResponse.json();
      const historyData = await historyResponse.json();

      if (
        !profileResponse.ok ||
        profileData.status !== "success"
      ) {
        throw new Error(
          profileData.message || "Unable to load student profile."
        );
      }

      if (
        !historyResponse.ok ||
        historyData.status !== "success"
      ) {
        throw new Error(
          historyData.message || "Unable to load assessment history."
        );
      }

      const assessments = historyData.assessments || [];
      const latest = assessments.length > 0 ? assessments[0] : null;

      // Prefill the editable form with saved profile and latest quiz values.
      // These values can be changed here without modifying the database.
      setFormData({
        name: profileData.student.name || "",
        latest_topic: latest?.topic || "Python",
        latest_score: String(latest?.score ?? 50),
        preferred_format: profileData.student.preferred_format || "Video",
      });

    } catch (err) {
      setProfileError(err.message);
    } finally {
      setProfileLoading(false);
    }
  }

  // Keep the editable profile values in React state.
  function handleFieldChange(event) {
    const { name, value } = event.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
    setResult(null);
    setError("");
  }

  // Send the values entered on this page directly to the recommendation agent.
  async function handleSubmit(event) {
    event.preventDefault();

    const score = Number(formData.latest_score);

    if (!formData.name.trim()) {
      setError("Please enter the student's name.");
      return;
    }

    if (!TOPICS.includes(formData.latest_topic)) {
      setError("Please select a valid subject.");
      return;
    }

    if (
      formData.latest_score === "" ||
      !Number.isFinite(score) ||
      score < 0 ||
      score > 100
    ) {
      setError("Enter an assessment score between 0 and 100.");
      return;
    }

    if (!["Video", "Reading", "Practical"].includes(formData.preferred_format)) {
      setError("Please select a valid learning format.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch("/api/recommendations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          student_id: STUDENT_ID,
          name: formData.name.trim(),
          latest_topic: formData.latest_topic,
          latest_score: score,
          preferred_format: formData.preferred_format,
          limit: 3,
        }),
      });

      const data = await response.json();

      if (!response.ok || data.status !== "success") {
        throw new Error(data.message || "Unable to generate recommendations.");
      }

      setResult(data);
    } catch (err) {
      setError(err.message || "Unable to generate recommendations.");
    } finally {
      setLoading(false);
    }
  }

  function resourceIcon(format) {
    if (format === "Video") return <Video size={16} />;
    if (format === "Practical") return <Code size={16} />;
    return <BookOpen size={16} />;
  }

  return (
    <div className="recommendations-page">

      {/* Recommendation banner */}
      <section className="recommendation-banner">
        <div className="recommendation-banner-icon">
          <BrainCircuit size={28} />
        </div>

        <div>
          <span className="eyebrow">POWERED BY YOUR LEARNING AGENT</span>
          <h2>AI Learning Recommendations</h2>
          <p>
            Personalised suggestions based on your selected subject, score
            and learning preferences.
          </p>
        </div>

        <span className="agent-ready">
          <i /> Agent ready
        </span>
      </section>

      <div className="recommendation-layout">

        {/* Student profile panel */}
        <section className="panel recommendation-form-panel">

          <div className="panel-heading">
            <div>
              <h3>
                <Target size={18} />
                Your Learning Profile
              </h3>
              <p>
                Edit these details to customise your learning recommendations.
              </p>
            </div>
          </div>

          {profileLoading ? (
            <div className="recommendation-empty">
              <LoaderCircle size={28} className="spin-icon" />
              <p>Loading your learning profile...</p>
            </div>
          ) : profileError ? (
            <div className="recommendation-error">
              <AlertCircle size={18} />
              <span>{profileError}</span>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="recommendation-form">

              <label className="form-field">
                <span>Student name</span>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleFieldChange}
                  placeholder="Enter student name"
                  required
                />
              </label>

              <label className="form-field">
                <span>Latest assessed subject</span>
                <select
                  name="latest_topic"
                  value={formData.latest_topic}
                  onChange={handleFieldChange}
                  required
                >
                  {TOPICS.map((topic) => (
                    <option key={topic} value={topic}>{topic}</option>
                  ))}
                </select>
              </label>

              <label className="form-field">
                <span>Latest assessment score (%)</span>
                <input
                  type="number"
                  name="latest_score"
                  value={formData.latest_score}
                  onChange={handleFieldChange}
                  min="0"
                  max="100"
                  step="0.01"
                  placeholder="Enter a score from 0 to 100"
                  required
                />
              </label>

              <label className="form-field">
                <span>Preferred learning format</span>
                <select
                  name="preferred_format"
                  value={formData.preferred_format}
                  onChange={handleFieldChange}
                  required
                >
                  <option value="Video">Video</option>
                  <option value="Reading">Reading</option>
                  <option value="Practical">Practical</option>
                </select>
              </label>

              <p className="assessment-note">
                These changes are used for this recommendation request only. Your saved profile and assessment history will not be changed.
              </p>

              <button
                className="button button-primary recommendation-submit"
                type="submit"
                disabled={loading || profileLoading}
              >
                {loading ? (
                  <>
                    <LoaderCircle className="spin-icon" size={17} />
                    Analysing profile...
                  </>
                ) : (
                  <>
                    <Sparkles size={17} />
                    Generate Recommendations
                  </>
                )}
              </button>

            </form>
          )}

          <div className="agent-explainer">
            <Sparkles size={16} />
            <span>
              The agent analyses your assessment performance,
              preferred learning format and understanding level
              to select suitable resources.
            </span>
          </div>
        </section>

        {/* Recommendation results */}
        <section className="panel recommendation-results-panel">

          <div className="panel-heading">
            <div>
              <h3>
                <Sparkles size={18} />
                Recommended for you
              </h3>
              <p>
                Resources selected by your intelligent learning agent.
              </p>
            </div>
          </div>

          {!result && !loading && !error && (
            <div className="recommendation-empty">
              <div className="recommendation-empty-icon">
                <BrainCircuit size={34} />
              </div>
              <h3>Your learning path starts here</h3>
              <p>
                Your learning agent will analyse the details you enter above to generate suitable resources.
              </p>
            </div>
          )}

          {loading && (
            <div className="recommendation-empty">
              <LoaderCircle size={34} className="spin-icon" />
              <h3>Analysing your learning profile</h3>
              <p>
                Your learning agent is evaluating your information.
              </p>
            </div>
          )}

          {error && (
            <div className="recommendation-error">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          {result && (
            <div className="recommendation-result-content">

              {/* Student analysis */}
              <div className="student-result-summary">

                <div>
                  <span>STUDENT</span>
                  <strong>{result.analysis.student_name}</strong>
                </div>

                <div>
                  <span>ASSESSMENT</span>
                  <strong>{result.analysis.performance}%</strong>
                </div>

                <div>
                  <span>LEVEL</span>
                  <strong className="level-chip">
                    {result.analysis.understanding_level}
                  </strong>
                </div>

              </div>

              <div className="recommendation-result-heading">
                <CheckCircle2 size={17} />
                <strong>
                  {result.recommendations.length} recommended resources
                </strong>
              </div>

              {/* Recommended learning resources */}
              {result.recommendations.map((resource, index) => (

                <article
                  className="recommendation-resource-card"
                  key={resource.id}
                >

                  <div className="recommendation-resource-top">

                    <span className="recommendation-rank">
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <div className="recommendation-resource-title">
                      <span>{resource.topic}</span>
                      <h4>{resource.title}</h4>
                    </div>

                    <div className="recommendation-score">
                      <strong>{resource.match_score}</strong>
                      <small>Match points</small>
                    </div>

                  </div>

                  <p className="recommendation-description">
                    {resource.description}
                  </p>

                  <div className="recommendation-tags">

                    <span>
                      {resourceIcon(resource.format)}
                      {resource.format}
                    </span>

                    <span>
                      <BookOpen size={15} />
                      {resource.difficulty}
                    </span>

                    <span>
                      <Clock3 size={15} />
                      {resource.duration} min
                    </span>

                  </div>

                  <div className="recommendation-reasons">
                    <strong>Why this resource?</strong>

                    {resource.reasons.map((reason, i) => (
                      <p key={i}>
                        <CheckCircle2 size={14} />
                        {reason}
                      </p>
                    ))}

                  </div>

                </article>

              ))}

              {result.recommendations.length === 0 && (
                <div className="recommendation-empty compact-empty">
                  <h3>No matching resources found</h3>
                  <p>
                    There are no available resources for this topic yet.
                  </p>
                </div>
              )}

              <div className="recommendation-reasoning">
                <BrainCircuit size={16} />
                <span>{result.reasoning}</span>
              </div>

            </div>
          )}

        </section>
      </div>
    </div>
  );
}
