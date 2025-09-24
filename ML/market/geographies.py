import requests
import os
from dotenv import load_dotenv
from pathlib import Path

# Load .env from root directory
dotenv_path = Path(__file__).resolve().parent.parent / ".env"
load_dotenv(dotenv_path=dotenv_path)

API_KEY = os.getenv("AGMARKNET_API_KEY")

API_URL = "https://api.ceda.ashoka.edu.in/v1/agmarknet/geographies"
HEADERS = {
    "accept": "application/json",
    "Authorization": f"Bearer {API_KEY}"
}

def fetch_geographies():
    """Fetch geographies data from external API"""
    try:
        response = requests.get(API_URL, headers=HEADERS)
        response.raise_for_status()
        data = response.json()
        # Return only the "data" array
        return data.get("output", {}).get("data", [])
    except requests.RequestException as e:
        print(f"Error fetching geographies: {e}")
        return []

# Example usage
if __name__ == "__main__":
    geographies = fetch_geographies()
    print(geographies)
