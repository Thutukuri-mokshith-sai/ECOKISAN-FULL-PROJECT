import requests
import pandas as pd
from sklearn.ensemble import RandomForestRegressor
import matplotlib.pyplot as plt


def predict_weather(lat, lon, start_date, end_date, predict_start, predict_end):
    """
    Train Random Forest models on historical weather data from Open-Meteo
    and predict multiple variables for a future date range.

    Variables predicted:
    - temperature_2m_max
    - temperature_2m_min
    - precipitation_sum
    - et0_fao_evapotranspiration
    - relative_humidity_2m_mean
    """
    # Step 1: Fetch historical data
    url = "https://archive-api.open-meteo.com/v1/archive"
    params = {
        "latitude": lat,
        "longitude": lon,
        "start_date": start_date,
        "end_date": end_date,
        "daily": "temperature_2m_max,temperature_2m_min,precipitation_sum,et0_fao_evapotranspiration,relative_humidity_2m_mean",
        "timezone": "auto"
    }

    response = requests.get(url, params=params)
    data = response.json()
    df = pd.DataFrame(data['daily'])

    # Convert time to datetime
    df['time'] = pd.to_datetime(df['time'])

    # Feature engineering
    df['dayofyear'] = df['time'].dt.dayofyear
    df['month'] = df['time'].dt.month
    df['year'] = df['time'].dt.year

    # Future dates
    future_dates = pd.date_range(start=predict_start, end=predict_end, freq='D')
    future_df = pd.DataFrame({"time": future_dates})
    future_df['dayofyear'] = future_df['time'].dt.dayofyear
    future_df['month'] = future_df['time'].dt.month
    future_df['year'] = future_df['time'].dt.year

    # Features used for training
    features = ['dayofyear', 'month', 'year']

    # Variables to predict
    variables = [
        "temperature_2m_max",
        "temperature_2m_min",
        "precipitation_sum",
        "et0_fao_evapotranspiration",
        "relative_humidity_2m_mean"
    ]

    # Step 2: Train a model for each variable
    for var in variables:
        df_clean = df.dropna(subset=[var])
        if df_clean.empty:
            print(f"⚠️ Skipping {var}, no data available")
            continue

        X = df_clean[features]
        y = df_clean[var]

        model = RandomForestRegressor(n_estimators=200, random_state=42)
        model.fit(X, y)

        # Predict for future dates
        future_df[f"pred_{var}"] = model.predict(future_df[features])

    # Step 3: Plot results (optional, only for temperature here to avoid clutter)
    plt.figure(figsize=(12, 6))
    plt.plot(df['time'], df['temperature_2m_max'], label="Historical Max Temp")
    plt.plot(future_df['time'], future_df['pred_temperature_2m_max'], label="Predicted Max Temp")
    plt.legend()
    plt.show()

    return future_df
