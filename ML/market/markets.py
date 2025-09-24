import requests
import os
from dotenv import load_dotenv
from pathlib import Path

# Load .env from root directory
dotenv_path = Path(__file__).resolve().parent.parent / ".env"
load_dotenv(dotenv_path=dotenv_path)

API_KEY = os.getenv("AGMARKNET_API_KEY")
API_URL = "https://api.ceda.ashoka.edu.in/v1/agmarknet/markets"
HEADERS = {
    "accept": "application/json",
    "Authorization": f"Bearer {API_KEY}",
    "Content-Type": "application/json"
}

def fetch_markets(commodity_id, state_id, district_id, indicator="price"):
    """Fetch markets data for a given commodity, state, and district"""
    payload = {
        "commodity_id": commodity_id,
        "state_id": state_id,
        "district_id": district_id,
        "indicator": indicator
    }

    try:
        response = requests.post(API_URL, headers=HEADERS, json=payload)
        response.raise_for_status()
        data = response.json()
        print(response.json())
        return data.get("output", {}).get("data", [])
    except requests.RequestException as e:
        print(f"Error fetching markets: {e}")
        return []
