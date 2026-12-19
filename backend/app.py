from flask import Flask, jsonify, request
from database import get_connection
from quiz_data import QUIZZES

from agent import LearningRecommendationAgent
from sample_data import DEMO_STUDENT, LEARNING_RESOURCES


app = Flask(__name__)

# Initialise the intelligent learning agent.
learning_agent = LearningRecommendationAgent(
    LEARNING_RESOURCES
)


@app.route("/api/health", methods=["GET"])
def health_check():
    return jsonify({
        "status": "success",
        "application": "EduPilot",
        "message": "EduPilot backend is running successfully!"
    })



@app.route("/api/recommendations", methods=["POST"])
def get_recommendations():

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "status": "error",
            "message": "A valid JSON request body is required."
        }), 400

    student_id = data.get("student_id", 1)

    if type(student_id) is not int or student_id < 1:
        return jsonify({
            "status": "error",
            "message": "A valid student ID is required."
        }), 400

    # Load the saved student and latest assessment as defaults.
    with get_connection() as connection:
        student_record = connection.execute("""
            SELECT student_id, name, preferred_format
            FROM students
            WHERE student_id = ?
        """, (student_id,)).fetchone()

        latest_assessment = connection.execute("""
            SELECT topic, score
            FROM assessments
            WHERE student_id = ?
            ORDER BY completed_at DESC, rowid DESC
            LIMIT 1
        """, (student_id,)).fetchone()

    if student_record is None:
        return jsonify({
            "status": "error",
            "message": "Student not found. Please create a student profile."
        }), 404

    # Values submitted from the editable Recommendations page take priority.
    name = data.get("name", student_record["name"])
    preferred_format = data.get(
        "preferred_format",
        student_record["preferred_format"]
    )

    default_topic = (
        latest_assessment["topic"]
        if latest_assessment is not None
        else DEMO_STUDENT["latest_topic"]
    )
    default_score = (
        latest_assessment["score"]
        if latest_assessment is not None
        else DEMO_STUDENT["latest_score"]
    )

    latest_topic = data.get("latest_topic", default_topic)
    latest_score = data.get("latest_score", default_score)

    # Validate the student name.
    if not isinstance(name, str) or not name.strip():
        return jsonify({
            "status": "error",
            "message": "Student name is required."
        }), 400

    name = name.strip()

    # Validate that the subject is one of the six supported quiz subjects.
    if not isinstance(latest_topic, str) or latest_topic not in QUIZZES:
        return jsonify({
            "status": "error",
            "message": "Choose a valid subject from the six available subjects."
        }), 400

    # Validate the assessment score.
    if isinstance(latest_score, bool):
        return jsonify({
            "status": "error",
            "message": "Assessment score must be a number between 0 and 100."
        }), 400

    try:
        score = float(latest_score)
    except (ValueError, TypeError):
        return jsonify({
            "status": "error",
            "message": "Assessment score must be a number."
        }), 400

    if not 0 <= score <= 100:
        return jsonify({
            "status": "error",
            "message": "Assessment score must be between 0 and 100."
        }), 400

    # Validate the preferred learning format.
    allowed_formats = ["Video", "Reading", "Practical"]

    if preferred_format not in allowed_formats:
        return jsonify({
            "status": "error",
            "message": "Choose Video, Reading or Practical as the learning format."
        }), 400

    student = {
        "id": student_id,
        "name": name,
        "preferred_format": preferred_format,
        "latest_topic": latest_topic,
        "latest_score": score
    }

    # Read actual learning progress from SQLite; manual form edits do not change it.
    with get_connection() as connection:
        progress_records = connection.execute("""
            SELECT resource_id, status
            FROM learning_progress
            WHERE student_id = ?
        """, (student_id,)).fetchall()

    completed_ids = [
        record["resource_id"]
        for record in progress_records
        if record["status"] == "completed"
    ]

    in_progress_ids = [
        record["resource_id"]
        for record in progress_records
        if record["status"] == "in_progress"
    ]

    limit = data.get("limit", 3)

    if type(limit) is not int or not 1 <= limit <= len(LEARNING_RESOURCES):
        return jsonify({
            "status": "error",
            "message": "Invalid recommendation limit."
        }), 400

    result = learning_agent.recommend(
        student_profile=student,
        completed_ids=completed_ids,
        in_progress_ids=in_progress_ids,
        limit=limit
    )

    return jsonify({
        "status": "success",
        "student": {
            "student_id": student_id,
            "name": student["name"],
            "preferred_format": student["preferred_format"]
        },
        "assessment_source": "manual_input" if (
            "latest_topic" in data or "latest_score" in data
        ) else ("database" if latest_assessment is not None else "demo_fallback"),
        "latest_assessment": {
            "topic": student["latest_topic"],
            "score": student["latest_score"]
        },
        **result
    })


@app.route("/api/students", methods=["POST"])
def create_student():

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "status": "error",
            "message": "Valid JSON data is required."
        }), 400

    name = data.get("name", "").strip()
    preferred_format = data.get("preferred_format", "")

    allowed_formats = ["Video", "Reading", "Practical"]

    if not name:
        return jsonify({
            "status": "error",
            "message": "Student name is required."
        }), 400

    if preferred_format not in allowed_formats:
        return jsonify({
            "status": "error",
            "message": "Invalid learning preference."
        }), 400

    with get_connection() as connection:

        cursor = connection.execute("""
            INSERT INTO students (
                name,
                preferred_format
            )
            VALUES (?, ?)
        """, (name, preferred_format))

        student_id = cursor.lastrowid

        connection.commit()

    return jsonify({
        "status": "success",
        "message": "Student profile created successfully.",
        "student_id": student_id,
        "name": name,
        "preferred_format": preferred_format
    }), 201


@app.route("/api/students/<int:student_id>", methods=["GET"])
def get_student(student_id):

    with get_connection() as connection:

        student = connection.execute("""
            SELECT *
            FROM students
            WHERE student_id = ?
        """, (student_id,)).fetchone()

    if student is None:
        return jsonify({
            "status": "error",
            "message": "Student not found."
        }), 404

    return jsonify({
        "status": "success",
        "student": dict(student)
    })


@app.route("/api/students/<int:student_id>", methods=["PUT"])
def update_student(student_id):

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "status": "error",
            "message": "Valid JSON data is required."
        }), 400

    name = data.get("name", "").strip()
    preferred_format = data.get("preferred_format", "")

    if not name:
        return jsonify({
            "status": "error",
            "message": "Student name is required."
        }), 400

    if preferred_format not in ["Video", "Reading", "Practical"]:
        return jsonify({
            "status": "error",
            "message": "Invalid learning preference."
        }), 400

    with get_connection() as connection:

        cursor = connection.execute("""
            UPDATE students
            SET name = ?,
                preferred_format = ?,
                updated_at = CURRENT_TIMESTAMP
            WHERE student_id = ?
        """, (name, preferred_format, student_id))

        connection.commit()

        if cursor.rowcount == 0:
            return jsonify({
                "status": "error",
                "message": "Student not found."
            }), 404

    return jsonify({
        "status": "success",
        "message": "Student profile updated successfully."
    })


# ==========================================
# LEARNING RESOURCE APIs
# ==========================================

@app.route("/api/resources", methods=["GET"])
def get_resources():

    with get_connection() as connection:

        resources = connection.execute("""
            SELECT *
            FROM learning_resources
            ORDER BY resource_id
        """).fetchall()

    return jsonify({
        "status": "success",
        "total_resources": len(resources),
        "resources": [dict(resource) for resource in resources]
    })


# ==========================================
# STUDENT LEARNING RESOURCES AND PROGRESS
# ==========================================

@app.route("/api/students/<int:student_id>/resources", methods=["GET"])
def get_student_resources(student_id):

    with get_connection() as connection:

        # Check whether the student exists.
        student = connection.execute("""
            SELECT student_id
            FROM students
            WHERE student_id = ?
        """, (student_id,)).fetchone()

        if student is None:
            return jsonify({
                "status": "error",
                "message": "Student not found."
            }), 404

        # Retrieve all resources and their progress.
        resources = connection.execute("""
            SELECT
                lr.resource_id,
                lr.title,
                lr.topic,
                lr.format,
                lr.difficulty,
                lr.description,
                lr.duration,

                COALESCE(lp.status, 'not_started') AS status,

                COALESCE(
                    lp.completion_percentage, 0
                ) AS completion_percentage,

                lp.updated_at AS progress_updated_at

            FROM learning_resources lr

            LEFT JOIN learning_progress lp
                ON lr.resource_id = lp.resource_id
                AND lp.student_id = ?

            ORDER BY lr.resource_id

        """, (student_id,)).fetchall()

    resource_list = [dict(resource) for resource in resources]

    total_resources = len(resource_list)

    started_resources = sum(
        1 for resource in resource_list
        if resource["status"] in ["in_progress", "completed"]
    )

    completed_resources = sum(
        1 for resource in resource_list
        if resource["status"] == "completed"
    )

    overall_progress = (
        round(
            sum(
                resource["completion_percentage"]
                for resource in resource_list
            ) / total_resources
        )
        if total_resources > 0 else 0
    )

    return jsonify({
        "status": "success",
        "student_id": student_id,

        "summary": {
            "total_resources": total_resources,
            "started_resources": started_resources,
            "completed_resources": completed_resources,
            "overall_progress": overall_progress
        },

        "resources": resource_list
    })


# ==========================================
# UPDATE STUDENT LEARNING PROGRESS
# ==========================================

@app.route("/api/progress", methods=["POST"])
def update_learning_progress():

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "status": "error",
            "message": "Valid JSON data is required."
        }), 400

    student_id = data.get("student_id")
    resource_id = data.get("resource_id")
    status = data.get("status")
    completion = data.get("completion_percentage")

    # Validate student and resource IDs.
    if (
        type(student_id) is not int or student_id < 1
        or type(resource_id) is not int or resource_id < 1
    ):
        return jsonify({
            "status": "error",
            "message": "Valid student and resource IDs are required."
        }), 400

    # Validate progress status.
    allowed_statuses = [
        "not_started",
        "in_progress",
        "completed"
    ]

    if status not in allowed_statuses:
        return jsonify({
            "status": "error",
            "message": "Invalid learning progress status."
        }), 400

    # Validate completion percentage.
    if (
        type(completion) is not int
        or not 0 <= completion <= 100
    ):
        return jsonify({
            "status": "error",
            "message": "Completion percentage must be between 0 and 100."
        }), 400

    if status == "completed" and completion != 100:
        return jsonify({
            "status": "error",
            "message": "Completed resources must have 100% progress."
        }), 400

    if status == "not_started" and completion != 0:
        return jsonify({
            "status": "error",
            "message": "Not started resources must have 0% progress."
        }), 400

    if status == "in_progress" and completion == 100:
        return jsonify({
            "status": "error",
            "message": "Use completed status for 100% progress."
        }), 400

    with get_connection() as connection:

        # Confirm student exists.
        student = connection.execute("""
            SELECT student_id
            FROM students
            WHERE student_id = ?
        """, (student_id,)).fetchone()

        if student is None:
            return jsonify({
                "status": "error",
                "message": "Student not found."
            }), 404

        # Confirm resource exists.
        resource = connection.execute("""
            SELECT resource_id
            FROM learning_resources
            WHERE resource_id = ?
        """, (resource_id,)).fetchone()

        if resource is None:
            return jsonify({
                "status": "error",
                "message": "Learning resource not found."
            }), 404

        # Insert or update learning progress.
        connection.execute("""
            INSERT INTO learning_progress (
                student_id,
                resource_id,
                status,
                completion_percentage
            )
            VALUES (?, ?, ?, ?)

            ON CONFLICT(student_id, resource_id)
            DO UPDATE SET
                status = excluded.status,
                completion_percentage = excluded.completion_percentage,
                updated_at = CURRENT_TIMESTAMP

        """, (
            student_id,
            resource_id,
            status,
            completion
        ))

        connection.commit()

    return jsonify({
        "status": "success",
        "message": "Learning progress updated successfully.",
        "student_id": student_id,
        "resource_id": resource_id,
        "status_value": status,
        "completion_percentage": completion
    })


    # ==========================================
# QUIZ APIs
# ==========================================

@app.route("/api/quizzes", methods=["GET"])
def get_quiz():

    topic = request.args.get("topic", "").strip()

    if topic not in QUIZZES:
        return jsonify({
            "status": "error",
            "message": "Invalid topic. Choose Python, Data Structures or Web Development."
        }), 400

    questions = []

    for question in QUIZZES[topic]:

        questions.append({
            "question_id": question["question_id"],
            "question": question["question"],
            "options": question["options"]
        })

    return jsonify({
        "status": "success",
        "topic": topic,
        "total_questions": len(questions),
        "questions": questions
    })


# ==========================================
# SUBMIT AND EVALUATE ASSESSMENTS
# ==========================================

@app.route("/api/assessments", methods=["POST"])
def submit_assessment():

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "status": "error",
            "message": "Valid JSON data is required."
        }), 400

    student_id = data.get("student_id")
    topic = data.get("topic")
    answers = data.get("answers")

    if type(student_id) is not int or student_id < 1:
        return jsonify({
            "status": "error",
            "message": "A valid student ID is required."
        }), 400

    if topic not in QUIZZES:
        return jsonify({
            "status": "error",
            "message": "Invalid assessment topic."
        }), 400

    questions = QUIZZES[topic]

    if not isinstance(answers, list) or len(answers) != len(questions):
        return jsonify({
            "status": "error",
            "message": "Please answer all quiz questions."
        }), 400

    question_lookup = {
        question["question_id"]: question
        for question in questions
    }

    submitted_answers = {}

    for answer in answers:

        if not isinstance(answer, dict):
            return jsonify({
                "status": "error",
                "message": "Invalid answer format."
            }), 400

        question_id = answer.get("question_id")
        selected_option = answer.get("selected_option")

        if type(question_id) is not int or question_id not in question_lookup:
            return jsonify({
                "status": "error",
                "message": "Invalid question ID."
            }), 400

        if question_id in submitted_answers:
            return jsonify({
                "status": "error",
                "message": "Duplicate question answers are not allowed."
            }), 400

        question = question_lookup[question_id]

        if selected_option not in question["options"]:
            return jsonify({
                "status": "error",
                "message": "Invalid answer option."
            }), 400

        submitted_answers[question_id] = selected_option

    if set(submitted_answers) != set(question_lookup):
        return jsonify({
            "status": "error",
            "message": "Please answer every question."
        }), 400

    correct_count = 0
    question_results = []

    for question in questions:

        selected = submitted_answers[question["question_id"]]
        correct = question["correct_answer"]

        is_correct = selected == correct

        if is_correct:
            correct_count += 1

        question_results.append({
            "question_id": question["question_id"],
            "question": question["question"],
            "selected_answer": selected,
            "correct_answer": correct,
            "is_correct": is_correct,
            "explanation": question["explanation"]
        })

    total_questions = len(questions)

    score = round(
        (correct_count / total_questions) * 100,
        2
    )

    # Use the same understanding-level rules as the agent.
    understanding_level = learning_agent.determine_level(score)

    with get_connection() as connection:

        student = connection.execute("""
            SELECT student_id
            FROM students
            WHERE student_id = ?
        """, (student_id,)).fetchone()

        if student is None:
            return jsonify({
                "status": "error",
                "message": "Student not found."
            }), 404

        cursor = connection.execute("""
            INSERT INTO assessments (
                student_id,
                topic,
                score,
                correct_answers,
                total_questions
            )
            VALUES (?, ?, ?, ?, ?)
        """, (
            student_id,
            topic,
            score,
            correct_count,
            total_questions
        ))

        assessment_id = cursor.lastrowid

        connection.commit()

    return jsonify({
        "status": "success",
        "message": "Assessment submitted successfully.",
        "assessment_id": assessment_id,
        "student_id": student_id,
        "topic": topic,
        "correct_answers": correct_count,
        "total_questions": total_questions,
        "score": score,
        "understanding_level": understanding_level,
        "question_results": question_results
    }), 201


# ==========================================
# STUDENT ASSESSMENT HISTORY
# ==========================================

@app.route("/api/assessments/<int:student_id>", methods=["GET"])
def get_assessment_history(student_id):

    with get_connection() as connection:

        history = connection.execute("""
            SELECT *
            FROM assessments
            WHERE student_id = ?
            ORDER BY completed_at DESC
        """, (student_id,)).fetchall()

    return jsonify({
        "status": "success",
        "total_assessments": len(history),
        "assessments": [dict(item) for item in history]
    })

if __name__ == "__main__":
    app.run(
        host="127.0.0.1",
        port=5000,
        debug=True
    )
