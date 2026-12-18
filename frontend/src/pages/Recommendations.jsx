import { useState } from "react";
import {
  Sparkles, BrainCircuit, BookOpen, Video, Code, Clock3,
  CheckCircle2, AlertCircle, LoaderCircle, Target
} from "lucide-react";
import { getRecommendations } from "../services/recommendationService";

export default function Recommendations() {
  const [student, setStudent] = useState({
    name: "Prathiksha",
    preferred_format: "Video",
    latest_score: 50,
    latest_topic: "Web Development",
  });
  const [progressStatus, setProgressStatus] = useState("not_started");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;
    setStudent((previous) => ({ ...previous, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const resourceByTopic = {
        "Web Development": 10,
        Python: 1,
        "Data Structures": 7,
      };
      const progressResourceId = resourceByTopic[student.latest_topic] || 1;

      const studentData = {
        ...student,
        latest_score: Number(student.latest_score),
        completed_ids: progressStatus === "completed" ? [progressResourceId] : [],
        in_progress_ids: progressStatus === "in_progress" ? [progressResourceId] : [],
        limit: 3,
      };
      const response = await getRecommendations(studentData);
      setResult(response);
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
      <section className="recommendation-banner">
        <div className="recommendation-banner-icon"><BrainCircuit size={28} /></div>
        <div>
          <span className="eyebrow">POWERED BY YOUR LEARNING AGENT</span>
          <h2>AI Learning Recommendations</h2>
          <p>Personalised suggestions based on your learning progress and assessment results.</p>
        </div>
        <span className="agent-ready"><i /> Agent ready</span>
      </section>

      <div className="recommendation-layout">
        <section className="panel recommendation-form-panel">
          <div className="panel-heading">
            <div><h3><Target size={18} /> Learning profile</h3><p>Tell EduPilot about your current learning needs.</p></div>
          </div>
          <form onSubmit={handleSubmit} className="recommendation-form">
            <label className="form-field"><span>Student name</span><input name="name" value={student.name} onChange={handleChange} required /></label>
            <label className="form-field"><span>Latest assessment score (%)</span><input name="latest_score" type="number" min="0" max="100" value={student.latest_score} onChange={handleChange} required /></label>
            <label className="form-field"><span>Learning topic</span><select name="latest_topic" value={student.latest_topic} onChange={handleChange}><option>Web Development</option><option>Python</option><option>Data Structures</option></select></label>
            <label className="form-field"><span>Preferred learning format</span><select name="preferred_format" value={student.preferred_format} onChange={handleChange}><option value="Video">Video lessons</option><option value="Reading">Reading materials</option><option value="Practical">Practical exercises</option></select></label>
            <label className="form-field"><span>Learning resource progress</span><select value={progressStatus} onChange={(e) => setProgressStatus(e.target.value)}><option value="not_started">Not started</option><option value="in_progress">In progress</option><option value="completed">Completed</option></select></label>
            <button className="button button-primary recommendation-submit" type="submit" disabled={loading}>{loading ? <><LoaderCircle className="spin-icon" size={17} /> Analysing profile...</> : <><Sparkles size={17} /> Generate recommendations</>}</button>
          </form>
          <div className="agent-explainer"><Sparkles size={16} /><span>The agent compares topic relevance, understanding level, preferred format and learning progress.</span></div>
        </section>

        <section className="panel recommendation-results-panel">
          <div className="panel-heading"><div><h3><Sparkles size={18} /> Recommended for you</h3><p>Resources selected by your intelligent learning agent.</p></div></div>

          {!result && !loading && !error && <div className="recommendation-empty"><div className="recommendation-empty-icon"><BrainCircuit size={34} /></div><h3>Your learning path starts here</h3><p>Submit your learning profile to receive resources selected for your current needs.</p></div>}
          {loading && <div className="recommendation-empty"><LoaderCircle size={34} className="spin-icon" /><h3>Analysing your learning profile</h3><p>Your learning agent is evaluating your information.</p></div>}
          {error && <div className="recommendation-error"><AlertCircle size={18} /><span>{error}</span></div>}

          {result && <div className="recommendation-result-content">
            <div className="student-result-summary">
              <div><span>STUDENT</span><strong>{result.analysis.student_name}</strong></div>
              <div><span>ASSESSMENT</span><strong>{result.analysis.performance}%</strong></div>
              <div><span>LEVEL</span><strong className="level-chip">{result.analysis.understanding_level}</strong></div>
            </div>
            <div className="recommendation-result-heading"><CheckCircle2 size={17} /><strong>{result.recommendations.length} recommended resources</strong></div>
            {result.recommendations.map((resource, index) => <article className="recommendation-resource-card" key={resource.id}>
              <div className="recommendation-resource-top">
                <span className="recommendation-rank">{String(index + 1).padStart(2, "0")}</span>
                <div className="recommendation-resource-title"><span>{resource.topic}</span><h4>{resource.title}</h4></div>
                <div className="recommendation-score"><strong>{resource.match_score}</strong><small>Match points</small></div>
              </div>
              <p className="recommendation-description">{resource.description}</p>
              <div className="recommendation-tags"><span>{resourceIcon(resource.format)}{resource.format}</span><span><BookOpen size={15} />{resource.difficulty}</span><span><Clock3 size={15} />{resource.duration} min</span></div>
              <div className="recommendation-reasons"><strong>Why this resource?</strong>{resource.reasons.map((reason, i) => <p key={i}><CheckCircle2 size={14} />{reason}</p>)}</div>
            </article>)}
            {result.recommendations.length === 0 && <div className="recommendation-empty compact-empty"><h3>No matching resources found</h3><p>There are no available resources for this topic yet.</p></div>}
            <div className="recommendation-reasoning"><BrainCircuit size={16} /><span>{result.reasoning}</span></div>
          </div>}
        </section>
      </div>
    </div>
  );
}
