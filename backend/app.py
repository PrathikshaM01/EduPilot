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

    # Start with the demonstration profile.
    student = DEMO_STUDENT.copy()

    # Update the profile with the received information.
    student["name"] = data.get("name", student["name"])
    student["preferred_format"] = data.get(
        "preferred_format",
        student["preferred_format"]
    )
    student["latest_topic"] = data.get(
        "latest_topic",
        student["latest_topic"]
    )

    # Validate the assessment score.
    try:
        score = float(
            data.get("latest_score", student["latest_score"])
        )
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

    student["latest_score"] = score

    # Validate preferred learning format.
    allowed_formats = ["Video", "Reading", "Practical"]

    selected_format = student["preferred_format"]

    if not isinstance(selected_format, str):
        return jsonify({
            "status": "error",
            "message": "Invalid learning format."
        }), 400

    matching_format = next(
        (
            item for item in allowed_formats
            if item.lower() == selected_format.lower()
        ),
        None
    )

    if matching_format is None:
        return jsonify({
            "status": "error",
            "message": "Choose Video, Reading or Practical."
        }), 400

    student["preferred_format"] = matching_format

    # Validate the student name and learning topic.
    if not isinstance(student["name"], str) or not student["name"].strip():
        return jsonify({
            "status": "error",
            "message": "Student name is required."
        }), 400

    if not isinstance(student["latest_topic"], str) or not student["latest_topic"].strip():
        return jsonify({
            "status": "error",
            "message": "Learning topic is required."
        }), 400

    student["name"] = student["name"].strip()
    student["latest_topic"] = student["latest_topic"].strip()

    # Validate resource progress information.
    completed_ids = data.get("completed_ids", [])
    in_progress_ids = data.get("in_progress_ids", [])

    for field_name, resource_ids in [
        ("completed_ids", completed_ids),
        ("in_progress_ids", in_progress_ids)
    ]:
        if (
            not isinstance(resource_ids, list)
            or any(
                type(resource_id) is not int or resource_id < 1
                for resource_id in resource_ids
            )
        ):
            return jsonify({
                "status": "error",
                "message": f"{field_name} must be a list of positive integer IDs."
            }), 400

    # Validate recommendation limit.
    limit = data.get("limit", 3)

    if type(limit) is not int or not 1 <= limit <= len(LEARNING_RESOURCES):
        return jsonify({
            "status": "error",
            "message": "Invalid recommendation limit."
        }), 400

    # Ask the intelligent agent to analyse and recommend resources.
    result = learning_agent.recommend(
        student_profile=student,
        completed_ids=completed_ids,
        in_progress_ids=in_progress_ids,
        limit=limit
    )

    return jsonify({
        "status": "success",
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