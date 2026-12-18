from agent import LearningRecommendationAgent
from sample_data import DEMO_STUDENT, LEARNING_RESOURCES


agent = LearningRecommendationAgent(LEARNING_RESOURCES)


print("\n===== EDUPILOT INTELLIGENT AGENT =====")

result = agent.recommend(
    student_profile=DEMO_STUDENT,
    completed_ids=[],
    in_progress_ids=[1],
    limit=3
)

print("\nSTUDENT ANALYSIS")
print("----------------")

for key, value in result["analysis"].items():
    print(f"{key}: {value}")

print("\nPERSONALISED RECOMMENDATIONS")
print("----------------------------")

for resource in result["recommendations"]:
    print(f"\nResource: {resource['title']}")
    print(f"Topic: {resource['topic']}")
    print(f"Level: {resource['difficulty']}")
    print(f"Format: {resource['format']}")
    print(f"Match Score: {resource['match_score']}")

    print("Reasons:")

    for reason in resource["reasons"]:
        print(f"- {reason}")