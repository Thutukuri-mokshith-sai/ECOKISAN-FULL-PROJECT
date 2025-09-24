from flask import Flask, jsonify, request
from flask_cors import CORS
from market.commodities import fetch_commodities
from market.geographies import fetch_geographies
from market.markets import fetch_markets  # Import the function we created
from market.prices import fetch_prices
from market.price_trend_analysis import price_trend_analysis
from predicts.Predict_disease_class import predict_class
import os
import pandas as pd
import joblib
from  market.predict import predict_market_prices
app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

# Commodities route
@app.route("/market/commodities")
def get_commodities():
    commodities = fetch_commodities()
    return jsonify(commodities)

# Geographies route
@app.route("/market/geographies")
def get_geographies():
    geographies = fetch_geographies()
    return jsonify(geographies)

# Markets route
@app.route("/market/markets", methods=["POST"])
def get_markets():
    """
    Expects JSON payload like:
    {
        "commodity_id": 3,
        "state_id": 3,
        "district_id": 41,
        "indicator": "price"  # optional
    }
    """
    data = request.json
    if not data:
        return jsonify({"error": "JSON payload required"}), 400

    commodity_id = data.get("commodity_id")
    state_id = data.get("state_id")
    district_id = data.get("district_id")
    indicator = data.get("indicator", "price")

    if not all([commodity_id, state_id, district_id]):
        return jsonify({"error": "commodity_id, state_id, and district_id are required"}), 400

    markets = fetch_markets(commodity_id, state_id, district_id, indicator)
    return jsonify(markets)
# Prices route
@app.route("/market/prices", methods=["POST"])
def get_prices():
    """
    Expects JSON payload like:
    {
        "commodity_id": 1,
        "state_id": 8,
        "district_id": [104],
        "market_id": [255],
        "from_date": "2025-03-01",
        "to_date": "2025-06-01"
    }
    """
    data = request.json
    if not data:
        return jsonify({"error": "JSON payload required"}), 400

    required_fields = ["commodity_id", "state_id", "district_id", "market_id", "from_date", "to_date"]
    if not all(field in data for field in required_fields):
        return jsonify({"error": f"Missing one of required fields: {required_fields}"}), 400

    prices = fetch_prices(
        commodity_id=data["commodity_id"],
        state_id=data["state_id"],
        district_id=data["district_id"],
        market_id=data["market_id"],
        from_date=data["from_date"],
        to_date=data["to_date"]
    )

    return jsonify(prices)
@app.route("/market/price_trend_analysis", methods=["GET"])
def get_price_trend():
    try:
        # Get query params
        district_name = request.args.get("district_name")
        market_name = request.args.get("market_name")
        commodity = request.args.get("commodity")
        variety = request.args.get("variety")
        grade = request.args.get("grade")

        if not all([district_name, market_name, commodity, variety, grade]):
            return jsonify({"error": "Missing one or more required query parameters"}), 400

        # Call your analysis function (using pretrained model)
        df = price_trend_analysis(
            district_name=district_name,
            market_name=market_name,
            commodity=commodity,
            variety=variety,
            grade=grade
        )

        return jsonify(df.to_dict(orient="records"))

    except Exception as e:
        return jsonify({"error": str(e)}), 400

@app.route("/predict_disease", methods=["POST"])
def predict():
    # Expecting an uploaded image file
    if "file" not in request.files:
        return jsonify({"error": "No file uploaded"}), 400

    file = request.files["file"]

    # Save temporarily
    filepath = os.path.join("uploads", file.filename)
    os.makedirs("uploads", exist_ok=True)
    file.save(filepath)

    # Run prediction
    predicted_class = predict_class(filepath)

    # Optionally delete file after prediction
    os.remove(filepath)

    return jsonify({"class": predicted_class})


# --- Load data & model ---
df = pd.read_csv("./notebooks/data/processed/processed_features_ahmedabad_vadodara_2023_24.csv")
model = joblib.load("./models/xgb_yield_model.pkl")
model_features = model.get_booster().feature_names

@app.route("/yield_prediction", methods=["POST"])
def yield_prediction():
    data = request.json
    input_data = pd.DataFrame([data])

    # One-hot encode
    input_encoded = pd.get_dummies(input_data, columns=['district','crop'])
    for col in model_features:
        if col not in input_encoded.columns:
            input_encoded[col] = 0
    input_encoded = input_encoded[model_features]

    # Prediction
    pred = model.predict(input_encoded)[0]

    # Feature importance (gain)
    booster = model.get_booster()
    importance = booster.get_score(importance_type="gain")
    imp_sorted = sorted(importance.items(), key=lambda x: x[1], reverse=True)

    return jsonify({
        "prediction": round(float(pred), 2),
        "entered_features": data,
        "feature_importance": imp_sorted
    })

# Flask route
@app.route("/predict_prices", methods=["POST"])
def predict_prices_route():
    input_data = request.get_json()
    result = predict_market_prices(input_data)
    return jsonify(result)

if __name__ == "__main__":
    app.run(debug=True,port=4000)
