from ultralytics import YOLO

# Load model once when the module is imported (better performance)
model = YOLO(r"predicts\best.pt")  # full absolute path

def predict_class(image_path: str) -> str:
    """
    Predict the top class name for an input image using a YOLO classification model.

    Args:
        image_path (str): Path to the image for prediction.

    Returns:
        str: Predicted class name
    """
    results = model.predict(source=image_path)
    for result in results:
        probs = result.probs
        top_class_id = int(probs.top1)
        print(model.names[top_class_id])
        return model.names[top_class_id]
