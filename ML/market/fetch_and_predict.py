import pandas as pd
import numpy as np
from datetime import datetime, timedelta
from sklearn.ensemble import RandomForestRegressor
from sklearn.multioutput import MultiOutputRegressor
from prices import fetch_prices

def fetch_and_predict(commodity_id, state_id, district_id, market_id, target_date):
    """
    Fetch Agmarknet price data (min, max, modal) from same date last year to today,
    train a RandomForestRegressor, and predict prices for target_date.
    """
    # Calculate dates
    today = datetime.today()
    last_year = today - timedelta(days=365)
    from_date = last_year.strftime("%Y-%m-%d")
    to_date = today.strftime("%Y-%m-%d")
    
    # Fetch price data
    data = fetch_prices(
        commodity_id=commodity_id,
        state_id=state_id,
        district_id=district_id,
        market_id=market_id,
        from_date=from_date,
        to_date=to_date
    )
    
    if not data:
        print("No data fetched.")
        return None
    
    # Convert data to DataFrame
    df = pd.DataFrame(data)
    
    # Ensure required columns exist
    required_cols = {'date', 'min_price', 'max_price', 'modal_price'}
    if not required_cols.issubset(df.columns):
        print(f"Data format unexpected. Missing one of {required_cols}")
        return None
    
    # Convert dates and prices
    df['date'] = pd.to_datetime(df['date'])
    df['date_ordinal'] = df['date'].apply(lambda x: x.toordinal())
    
    for col in ['min_price', 'max_price', 'modal_price']:
        df[col] = pd.to_numeric(df[col], errors='coerce')
    
    # Drop rows with NaN
    df = df.dropna(subset=['min_price', 'max_price', 'modal_price'])
    
    X = df[['date_ordinal']]
    y = df[['min_price', 'max_price', 'modal_price']]
    
    # Train Random Forest (multi-output)
    model = MultiOutputRegressor(RandomForestRegressor(n_estimators=100, random_state=42))
    model.fit(X, y)
    
    # Predict for target date
    target_date_dt = pd.to_datetime(target_date)
    target_ordinal = np.array([[target_date_dt.toordinal()]])
    predicted_prices = model.predict(target_ordinal)[0]
    
    result = {
        "min_price": round(predicted_prices[0], 2),
        "max_price": round(predicted_prices[1], 2),
        "modal_price": round(predicted_prices[2], 2)
    }
    
    print(f"Predicted prices for {target_date}: {result}")
    return result


# Example usage
fetch_and_predict(
    commodity_id=78,
    state_id=28,
    district_id=[554],
    market_id=[382],
    target_date="2025-09-30"
)
