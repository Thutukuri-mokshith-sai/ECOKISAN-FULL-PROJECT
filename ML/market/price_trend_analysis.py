import pandas as pd
import numpy as np
from datetime import datetime, timedelta
import os
from dotenv import load_dotenv
from pathlib import Path

# Import your pretrained model + encoders
import joblib

base_dir = os.path.dirname(os.path.abspath(__file__))
model = joblib.load(os.path.join(base_dir, "rf_model.pkl"))
encoders = joblib.load(os.path.join(base_dir, "rf_encoders.pkl"))

# Load .env from root directory
dotenv_path = Path(__file__).resolve().parent.parent / ".env"
load_dotenv(dotenv_path=dotenv_path)

def predict_market_prices(input_data):
    """
    Uses the pretrained model + encoders to predict prices.
    input_data: dict with keys:
        'District Name', 'Market Name', 'Commodity', 'Variety', 'Grade', 'day', 'month', 'year'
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

        prediction = model.predict([encoded])[0]

        return {
            "min_price": round(prediction[0], 2),
            "max_price": round(prediction[1], 2),
            "modal_price": round(prediction[2], 2)
        }
    except Exception as e:
        return {"error": str(e)}

def fetch_and_predict(district_name, market_name, commodity, variety, grade, target_date):
    """
    Predict prices using the pretrained model for a given date & inputs.
    """
    target_date_dt = pd.to_datetime(target_date)

    input_data = {
        "District Name": district_name,
        "Market Name": market_name,
        "Commodity": commodity,
        "Variety": variety,
        "Grade": grade,
        "day": target_date_dt.day,
        "month": target_date_dt.month,
        "year": target_date_dt.year
    }

    return predict_market_prices(input_data)

def price_trend_analysis(district_name, market_name, commodity, variety, grade):
    """
    Predict prices for yesterday, last_week, last_month, last_year, today,
    tomorrow, next_week, and next_month using the pretrained model.
    """
    today = datetime.today().date()

    # Define reference dates
    dates = {
        "yesterday": today - timedelta(days=1),
        "last_week": today - timedelta(days=7),
        "last_month": today - timedelta(days=30),
        "last_year": today - timedelta(days=365),
        "today": today,
        "tomorrow": today + timedelta(days=1),
        "next_week": today + timedelta(days=7),
        "next_month": today + timedelta(days=30)
    }

    results = []

    for label, date in dates.items():
        predicted = fetch_and_predict(
            district_name=district_name,
            market_name=market_name,
            commodity=commodity,
            variety=variety,
            grade=grade,
            target_date=date.strftime("%Y-%m-%d")
        )
        results.append({
            "label": label,
            "date": date,
            "min_price": predicted["min_price"],
            "max_price": predicted["max_price"],
            "modal_price": predicted["modal_price"]
        })

    # Convert to DataFrame
    df_results = pd.DataFrame(results)

    # Get today's predicted prices
    today_prices = df_results[df_results['label'] == "today"].iloc[0]

    # Differences vs today (today - other_date)
    for col in ["min_price", "max_price", "modal_price"]:
        df_results[f"{col}_diff_from_today"] = today_prices[col] - df_results[col]
    
    return df_results

# # Example usage
# df = price_trend_analysis(
#     district_name="Guntur",
#     market_name="Guntur Market",
#     commodity="Chili",
#     variety="Teja",
#     grade="FAQ"
# )
# print(df)
