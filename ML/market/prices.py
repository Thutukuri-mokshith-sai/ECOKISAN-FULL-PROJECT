import requests
import os
from dotenv import load_dotenv
from pathlib import Path

# Load .env from root directory
dotenv_path = Path(__file__).resolve().parent.parent / ".env"
load_dotenv(dotenv_path=dotenv_path)

API_KEY = os.getenv("AGMARKNET_API_KEY")
API_URL = "https://api.ceda.ashoka.edu.in/v1/agmarknet/prices"

HEADERS = {
    "accept": "application/json",
    "Authorization": f"Bearer {API_KEY}",
    "Content-Type": "application/json"
}

def fetch_prices(commodity_id, state_id, district_id, market_id, from_date, to_date):
    """Fetch Agmarknet price data for a specific commodity, state, district, and market."""
    payload = {
        "commodity_id": commodity_id,
        "state_id": state_id,
        "district_id": district_id,   # list of district IDs
        "market_id": market_id,       # list of market IDs
        "from_date": from_date,
        "to_date": to_date
    }

    try:
        response = requests.post(API_URL, headers=HEADERS, json=payload)
        response.raise_for_status()
        data = response.json()
        # Print full response for inspection
        print(data)
        # Return the list of price data
        return data.get("output", {}).get("data", [])
    except requests.RequestException as e:
        print(f"Error fetching prices: {e}")
        return []
