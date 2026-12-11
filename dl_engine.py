
import os
import threading

import numpy as np
from PIL import Image, UnidentifiedImageError

from tensorflow.keras.applications.mobilenet_v2 import (
    MobileNetV2,
    preprocess_input,
    decode_predictions
)


class ImageRecognitionEngine:

    def __init__(self):
        self.model = None

    def load_model(self):

        if self.model is None:
            self.model = MobileNetV2(
                weights="imagenet",
                include_top=True
            )

        return self.model

    def recognize(self, image_path):

        try:
            model = self.load_model()

            image = Image.open(image_path).convert("RGB")
            image = image.resize((224, 224))

            image_array = np.array(image)
            image_array = np.expand_dims(
                image_array,
                axis=0
            )

            image_array = preprocess_input(image_array)

            predictions = model.predict(
                image_array,
                verbose=0
            )

            results = decode_predictions(
                predictions,
                top=3
            )[0]

            output = []

            for _, label, probability in results:

                output.append({
                    "label": label.replace("_", " ").title(),
                    "confidence": round(
                        float(probability) * 100,
                        2
                    )
                })

            return output

        except UnidentifiedImageError:
            raise ValueError("The uploaded file is not a valid image.")

        except Exception as error:
            raise RuntimeError(
                "Image recognition failed: " + str(error)
            )


image_engine = ImageRecognitionEngine()


def recognize_image(image_path):
    return image_engine.recognize(image_path)