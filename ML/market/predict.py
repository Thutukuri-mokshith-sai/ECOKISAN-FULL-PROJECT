from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import os
base_dir = os.path.dirname(os.path.abspath(__file__))

# Load model and encoders
model = joblib.load(os.path.join(base_dir, "rf_model.pkl"))
encoders = joblib.load(os.path.join(base_dir, "rf_encoders.pkl"))

def predict_market_prices(input_data):
    print(input_data)
    """
    input_data: dict with keys
        'District Name', 'Market Name', 'Commodity', 'Variety', 'Grade', 'day', 'month', 'year'
    returns: dict with predicted prices
    """
    try:
        # Encode categorical features
        encoded = [
            encoders['District Name'].transform([input_data['District Name']])[0],
            encoders['Market Name'].transform([input_data['Market Name']])[0],
            encoders['Commodity'].transform([input_data['Commodity']])[0],
            encoders['Variety'].transform([input_data['Variety']])[0],
            encoders['Grade'].transform([input_data['Grade']])[0],
            input_data['day'],
            input_data['month'],
            input_data['year']
        ]

        # Predict
        prediction = model.predict([encoded])[0]

        # Return formatted result
        result = {
            "Min Price": round(prediction[0], 2),
            "Max Price": round(prediction[1], 2),
            "Modal Price": round(prediction[2], 2)
        }
        print(result)
        return result

    except Exception as e:
        return {"error": str(e)}

