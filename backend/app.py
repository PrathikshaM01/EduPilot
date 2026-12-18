from flask import Flask, jsonify, request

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


if __name__ == "__main__":
    app.run(
        host="127.0.0.1",
        port=5000,
        debug=True
    )