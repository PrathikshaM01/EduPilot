from flask import Flask, jsonify

app = Flask(__name__)


@app.route("/api/health", methods=["GET"])
def health_check():
    return jsonify({
        "status": "success",
        "application": "EduPilot",
        "message": "EduPilot backend is running successfully!"
    })


if __name__ == "__main__":
    app.run(debug=True)