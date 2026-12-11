
import numpy as np
from sklearn.ensemble import RandomForestClassifier


class AdaptiveLearningEngine:

    def __init__(self):
        self.model = RandomForestClassifier(
            n_estimators=100,
            max_depth=6,
            random_state=42
        )
        self.train_model()

    def train_model(self):
        X = []
        y = []

        for accuracy in range(0, 101, 5):
            for attempts in range(1, 11):
                for previous in range(0, 101, 20):

                    current_level = (
                        1 if accuracy < 50 else
                        2 if accuracy < 80 else 3
                    )

                    X.append([
                        accuracy,
                        attempts,
                        previous,
                        current_level
                    ])

                    if accuracy < 50:
                        target = 1
                    elif accuracy < 80:
                        target = 2
                    else:
                        target = 3

                    y.append(target)

        self.model.fit(np.array(X), np.array(y))

    def predict_level(
        self,
        accuracy,
        attempts,
        previous_accuracy,
        current_level
    ):

        level_values = {
            "Beginner": 1,
            "Intermediate": 2,
            "Advanced": 3
        }

        if isinstance(current_level, str):
            current_level = level_values.get(
                current_level,
                1
            )

        features = [[
            float(accuracy),
            int(attempts),
            float(previous_accuracy),
            int(current_level)
        ]]

        prediction = int(self.model.predict(features)[0])

        return {
            1: "Beginner",
            2: "Intermediate",
            3: "Advanced"
        }.get(prediction, "Beginner")

    def recommend_topics(self, topic_data):

        if not topic_data:
            return [
                {
                    "topic": "Colors",
                    "reason": "Start with basic color learning."
                },
                {
                    "topic": "Shapes",
                    "reason": "Explore basic shapes."
                }
            ]

        recommendations = []

        for topic in topic_data:

            accuracy = float(topic.get("accuracy", 0))
            name = topic.get("topic", "Learning")

            if accuracy < 50:
                reason = "Needs additional practice."
            elif accuracy < 80:
                reason = "Continue practicing."
            else:
                reason = "Ready for more challenging activities."

            recommendations.append({
                "topic": name,
                "accuracy": round(accuracy, 2),
                "reason": reason
            })

        recommendations.sort(
            key=lambda item: item["accuracy"]
        )

        return recommendations
