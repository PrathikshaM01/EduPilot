import { useEffect, useState } from "react";

import {
  ClipboardCheck,
  BrainCircuit,
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
  Trophy,
  RotateCcw,
  BookOpen,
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

function Assessments() {
  const [topic, setTopic] = useState("Python");
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    loadQuiz();
    loadHistory();
  }, [topic]);

  async function loadQuiz() {
    setLoading(true);
    setError("");
    setResult(null);
    setAnswers({});

    try {
      const response = await fetch(
        `/api/quizzes?topic=${encodeURIComponent(topic)}`
      );

      const data = await response.json();

      if (!response.ok || data.status !== "success") {
        throw new Error(data.message || "Unable to load quiz.");
      }

      setQuestions(data.questions);
    } catch (err) {
      setQuestions([]);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function loadHistory() {
    try {
      const response = await fetch(
        `/api/assessments/${STUDENT_ID}`
      );

      const data = await response.json();

      if (response.ok) {
        setHistory(data.assessments || []);
      }
    } catch (err) {
      console.error("Unable to load assessment history:", err);
    }
  }

  function handleAnswer(questionId, selectedOption) {
    setAnswers((previous) => ({
      ...previous,
      [questionId]: selectedOption,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (questions.some((question) => !answers[question.question_id])) {
      setError("Please answer all questions before submitting.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const payload = {
        student_id: STUDENT_ID,
        topic,
        answers: questions.map((question) => ({
          question_id: question.question_id,
          selected_option: answers[question.question_id],
        })),
      };

      const response = await fetch("/api/assessments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok || data.status !== "success") {
        throw new Error(data.message || "Assessment submission failed.");
      }

      setResult(data);
      await loadHistory();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  function retakeQuiz() {
    setAnswers({});
    setResult(null);
    setError("");
  }

  if (loading) {
    return (
      <div className="assessment-loading">
        <LoaderCircle size={28} />
        <p>Loading assessment...</p>
      </div>
    );
  }

  return (
    <div className="assessment-page">
      <section className="assessment-hero">
    <div className="assessment-hero-content">
    <div className="assessment-hero-icon">
      <ClipboardCheck size={27} />
    </div>

    <div className="assessment-hero-text">
      <span>YOUR LEARNING JOURNEY</span>
         <h2>Assess Your Knowledge</h2>
            <p>
             Test your understanding, discover your strengths,
             and identify the topics you need to improve.
           </p>
        </div>
     </div>

        <div className="assessment-hero-count">
           <strong>{TOPICS.length}</strong>
           <span>Quiz Subjects</span>
        </div>
      </section>

      <section className="panel assessment-selector">
        <div className="panel-heading">
          <div>
            <h3>
              <BookOpen size={18} />
              Select a learning topic
            </h3>
            <p>Choose the subject you want to assess.</p>
          </div>
        </div>

        <select
          className="assessment-topic-select"
          value={topic}
          onChange={(event) => setTopic(event.target.value)}
          disabled={loading || submitting}
        >
          {TOPICS.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <div className="assessment-meta">
          <span>{questions.length} questions</span>
          <span>Multiple choice</span>
          <span>Equal marks per question</span>
        </div>
      </section>

      {error && (
        <div className="assessment-error">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {!result && questions.length > 0 && (
        <form onSubmit={handleSubmit}>
          <div className="assessment-questions">
            {questions.map((question, index) => (
              <article
                className="panel question-card"
                key={question.question_id}
              >
                <div className="question-heading">
                  <span className="question-number">
                    QUESTION {index + 1}
                  </span>

                  <span className="question-mark">1 mark</span>
                </div>

                <h3>{question.question}</h3>

                <div className="answer-options">
                  {question.options.map((option) => (
                    <label
                      key={option}
                      className={`answer-option ${
                        answers[question.question_id] === option
                          ? "selected"
                          : ""
                      }`}
                    >
                      <input
                        type="radio"
                        name={`question-${question.question_id}`}
                        value={option}
                        checked={
                          answers[question.question_id] === option
                        }
                        onChange={() =>
                          handleAnswer(question.question_id, option)
                        }
                      />

                      <span>{option}</span>
                    </label>
                  ))}
                </div>
              </article>
            ))}
          </div>

          <div className="assessment-submit-area">
            <span>
              {Object.keys(answers).length} of {questions.length} answered
            </span>

            <button
              type="submit"
              className="submit-assessment-btn"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <LoaderCircle size={18} />
                  Evaluating...
                </>
              ) : (
                <>
                  
                  Submit Assessment
                </>
              )}
            </button>
          </div>
        </form>
      )}

      {result && (
        <section className="panel assessment-result">
          <div className="result-icon">
            <Trophy size={34} />
          </div>

          <span className="section-label">ASSESSMENT COMPLETED</span>

          <h2>Your Results</h2>

          <div className="result-score">
            {result.score}%
          </div>

          <p>
            You answered {result.correct_answers} out of{" "}
            {result.total_questions} questions correctly.
          </p>

          <div className="result-level">
            Understanding level:
            <strong>{result.understanding_level}</strong>
          </div>

          <div className="question-review">
            <h3>Answer Review</h3>

            {result.question_results.map((item, index) => (
              <div
                className="review-item"
                key={item.question_id}
              >
                <div className="review-question">
                  <strong>
                    {index + 1}. {item.question}
                  </strong>

                  {item.is_correct ? (
                    <CheckCircle2 color="green" size={19} />
                  ) : (
                    <AlertCircle color="#d66b6b" size={19} />
                  )}
                </div>

                <p>
                  Your answer: <strong>{item.selected_answer}</strong>
                </p>

                {!item.is_correct && (
                  <p>
                    Correct answer:{" "}
                    <strong>{item.correct_answer}</strong>
                  </p>
                )}

                <p className="review-explanation">
                  {item.explanation}
                </p>
              </div>
            ))}
          </div>

          <button
            className="primary-button"
            onClick={retakeQuiz}
          >
            <RotateCcw size={17} />
            Take Another Assessment
          </button>
        </section>
      )}

      <section className="panel assessment-history">
        <div className="panel-heading">
          <div>
            <h3>
              <BrainCircuit size={18} />
              Assessment History
            </h3>

            <p>Your previously completed assessments.</p>
          </div>
        </div>

        {history.length === 0 ? (
          <p className="history-empty">
            No completed assessments yet.
          </p>
        ) : (
          <div className="history-list">
            {history.map((item) => (
              <div
                className="history-item"
                key={item.assessment_id}
              >
                <div>
                  <strong>{item.topic}</strong>
                  <span>{item.completed_at}</span>
                </div>

                <strong>{item.score}%</strong>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default Assessments;