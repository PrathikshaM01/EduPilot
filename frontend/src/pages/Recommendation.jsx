import { useState } from "react";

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

import { getRecommendations } from "../services/recommendationService";


function Recommendations() {

  const [student, setStudent] = useState({
    name: "Demo Student",
    preferred_format: "Video",
    latest_score: 35,
    latest_topic: "Python",
  });

  const [progressStatus, setProgressStatus] = useState("in_progress");

  const [result, setResult] = useState(null);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");


  function handleChange(event) {
    const { name, value } = event.target;

    setStudent((previous) => ({
      ...previous,
      [name]: value,
    }));
  }


  async function handleSubmit(event) {

    event.preventDefault();

    setLoading(true);
    setError("");
    setResult(null);

    try {

      const studentData = {
        ...student,

        latest_score: Number(student.latest_score),

        completed_ids:
          progressStatus === "completed" ? [1] : [],

        in_progress_ids:
          progressStatus === "in_progress" ? [1] : [],

        limit: 3,
      };

      const response = await getRecommendations(studentData);

      setResult(response);

    } catch (err) {

      setError(err.message);

    } finally {

      setLoading(false);

    }
  }


  function getResourceIcon(format) {

    if (format === "Video") {
      return <Video size={19} />;
    }

    if (format === "Practical") {
      return <Code size={19} />;
    }

    return <BookOpen size={19} />;
  }


  return (

    <div className="recommendations-page">

      <section className="recommendation-intro">

        <div className="recommendation-intro-icon">
          <BrainCircuit size={27} />
        </div>

        <div>
          <span className="section-label">
            INTELLIGENT LEARNING SYSTEM
          </span>

          <h2>Personalised Recommendations</h2>

          <p>
            Let EduPilot analyse your learning profile and
            suggest resources that match your learning needs.
          </p>
        </div>

      </section>


      <div className="recommendation-layout">


        {/* Student profile form */}

        <section className="panel student-form-panel">

          <div className="panel-heading">

            <div>
              <h3>
                <Target size={18} />
                Student learning profile
              </h3>

              <p>Enter your learning information.</p>
            </div>

          </div>


          <form onSubmit={handleSubmit}>

            <div className="form-group">

              <label htmlFor="student-name">
                Student name
              </label>

              <input
                id="student-name"
                name="name"
                type="text"
                value={student.name}
                onChange={handleChange}
                required
              />

            </div>


            <div className="form-group">

              <label htmlFor="student-score">
                Latest assessment score (%)
              </label>

              <input
                id="student-score"
                name="latest_score"
                type="number"
                min="0"
                max="100"
                value={student.latest_score}
                onChange={handleChange}
                required
              />

              <small>Enter a score between 0 and 100.</small>

            </div>


            <div className="form-group">

              <label htmlFor="student-topic">
                Learning topic
              </label>

              <select
                id="student-topic"
                name="latest_topic"
                value={student.latest_topic}
                onChange={handleChange}
              >
                <option value="Python">Python</option>
                <option value="Data Structures">
                  Data Structures
                </option>
                <option value="Web Development">
                  Web Development
                </option>
              </select>

            </div>


            <div className="form-group">

              <label htmlFor="learning-format">
                Preferred learning format
              </label>

              <select
                id="learning-format"
                name="preferred_format"
                value={student.preferred_format}
                onChange={handleChange}
              >
                <option value="Video">Video lessons</option>
                <option value="Reading">Reading materials</option>
                <option value="Practical">Practical exercises</option>
              </select>

            </div>


            <div className="form-group">

              <label htmlFor="resource-progress">
                Python Fundamentals progress
              </label>

              <select
                id="resource-progress"
                value={progressStatus}
                onChange={(event) =>
                  setProgressStatus(event.target.value)
                }
              >
                <option value="not_started">Not started</option>
                <option value="in_progress">In progress</option>
                <option value="completed">Completed</option>
              </select>

              <small>
                This lets the agent consider your learning progress.
              </small>

            </div>


            <button
              type="submit"
              className="primary-button generate-button"
              disabled={loading}
            >

              {loading ? (
                <>
                  <LoaderCircle size={18} />
                  Analysing profile...
                </>
              ) : (
                <>
                  <Sparkles size={18} />
                  Generate Recommendations
                </>
              )}

            </button>

          </form>

        </section>


        {/* Recommendation results */}

        <section className="panel results-panel">

          <div className="panel-heading">

            <div>
              <h3>
                <Sparkles size={18} className="purple-text" />
                Learning recommendations
              </h3>

              <p>
                Recommendations generated by your intelligent agent.
              </p>
            </div>

          </div>


          {!result && !loading && !error && (

            <div className="empty-recommendations">

              <div className="empty-icon">
                <BrainCircuit size={35} />
              </div>

              <h3>Ready to personalise your learning?</h3>

              <p>
                Enter your learning details and let EduPilot
                discover suitable learning resources.
              </p>

            </div>

          )}


          {loading && (

            <div className="empty-recommendations">
              <LoaderCircle size={35} className="loading-icon" />
              <h3>Analysing your learning profile</h3>
              <p>The intelligent agent is evaluating your information.</p>
            </div>

          )}


          {error && (

            <div className="error-message">
              <AlertCircle size={20} />
              <span>{error}</span>
            </div>

          )}


          {result && (

            <div className="results-content">

              <div className="student-analysis">

                <div>
                  <span>STUDENT</span>
                  <strong>
                    {result.analysis.student_name}
                  </strong>
                </div>

                <div>
                  <span>PERFORMANCE</span>
                  <strong>
                    {result.analysis.performance}%
                  </strong>
                </div>

                <div>
                  <span>UNDERSTANDING LEVEL</span>
                  <strong className="level-result">
                    {result.analysis.understanding_level}
                  </strong>
                </div>

              </div>


              <div className="results-heading">
                <CheckCircle2 size={18} />
                <strong>
                  {result.recommendations.length} recommended resources
                </strong>
              </div>


              {result.recommendations.map((resource, index) => (

                <article
                  className="recommended-resource"
                  key={resource.id}
                >

                  <div className="resource-top">

                    <div className="resource-number">
                      {String(index + 1).padStart(2, "0")}
                    </div>

                    <div className="resource-title">
                      <span>{resource.topic}</span>
                      <h4>{resource.title}</h4>
                    </div>

                    <div className="match-score">
                      <strong>{resource.match_score}</strong>
                      <span>Match points</span>
                    </div>

                  </div>


                  <p className="resource-description">
                    {resource.description}
                  </p>


                  <div className="resource-tags">

                    <span>
                      {getResourceIcon(resource.format)}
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


                  <div className="reason-box">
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


              <p className="reasoning-note">
                <BrainCircuit size={16} />
                {result.reasoning}
              </p>

            </div>

          )}

        </section>

      </div>

    </div>

  );

}


export default Recommendations;