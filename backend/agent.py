class LearningRecommendationAgent:
    """Rule-based agent for personalised learning recommendations."""

    LEVEL_ORDER = {
        "Beginner": 1,
        "Intermediate": 2,
        "Advanced": 3
    }

    def __init__(self, resources):
        self.resources = resources

    def determine_level(self, score):
        score = float(score)
        if score < 40:
            return "Beginner"
        if score < 70:
            return "Intermediate"
        return "Advanced"

    def analyze_student(self, student_profile):
        score = float(student_profile["latest_score"])
        return {
            "student_name": student_profile["name"],
            "performance": score,
            "understanding_level": self.determine_level(score),
            "preferred_format": student_profile["preferred_format"],
            "focus_topic": student_profile.get("latest_topic")
        }

    def recommend(self, student_profile, completed_ids=None, in_progress_ids=None, limit=3):
        completed_ids = completed_ids or []
        in_progress_ids = in_progress_ids or []
        analysis = self.analyze_student(student_profile)
        student_level = analysis["understanding_level"]
        preferred_format = analysis["preferred_format"]
        focus_topic = (analysis["focus_topic"] or "").strip().lower()

        # Keep recommendations relevant to the student's assessed topic.
        topic_resources = [
            resource for resource in self.resources
            if resource["topic"].strip().lower() == focus_topic
        ]

        if not topic_resources:
            return {
                "analysis": analysis,
                "recommendations": [],
                "reasoning": (
                    "No learning resources are currently available for "
                    "the selected topic."
                )
            }

        ranked_resources = []
        student_level_number = self.LEVEL_ORDER[student_level]

        for resource in topic_resources:
            resource_id = resource["id"]
            if resource_id in completed_ids:
                continue

            match_score = 40
            reasons = ["Matches your assessed learning topic."]
            resource_level = self.LEVEL_ORDER[resource["difficulty"]]
            level_difference = abs(resource_level - student_level_number)

            if level_difference == 0:
                match_score += 35
                reasons.append("Matches your current understanding level.")
            elif level_difference == 1:
                match_score += 20
                reasons.append("Provides a suitable learning progression.")

            if resource["format"].strip().lower() == preferred_format.strip().lower():
                match_score += 25
                reasons.append("Matches your preferred learning format.")

            if resource_id in in_progress_ids:
                match_score += 10
                reasons.append("Continue your previously started resource.")

            ranked_resources.append({
                **resource,
                "match_score": match_score,
                "reasons": reasons
            })

        ranked_resources.sort(
            key=lambda item: (item["match_score"], item["id"]),
            reverse=True
        )

        return {
            "analysis": analysis,
            "recommendations": ranked_resources[:limit],
            "reasoning": (
                "Resources were filtered by the assessed topic and ranked "
                "using understanding level, learning preference and learning progress."
            )
        }
