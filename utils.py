import requests
import time
from typing import Dict, Any, List
from config import APISPORTS_BASE_URL

def fetch_live_fixtures_apisports(api_key: str) -> Dict[str, Any]:
    """
    Fetch live fixtures from API-Football (API-Sports).
    Endpoint: /fixtures?live=all
    Docs: https://www.api-football.com/documentation-v3
    """
    url = f"{APISPORTS_BASE_URL}/fixtures"
    headers = {"x-apisports-key": api_key}
    params = {"live": "all"}

    resp = requests.get(url, headers=headers, params=params, timeout=20)
    resp.raise_for_status()
    return resp.json()

def is_halftime_short(status_short: str) -> bool:
    # API-Football uses 'HT' for halftime
    return status_short == 'HT'

def filter_halftime_one_goal(raw: Dict[str, Any]) -> List[Dict[str, Any]]:
    """
    From API-Sports response, return fixtures at HT with score 1-0 or 0-1.
    Normalize output for the frontend.
    """
    results = []
    if not raw or "response" not in raw:
        return results

    for item in raw["response"]:
        fixture = item.get("fixture", {})
        league = item.get("league", {})
        teams = item.get("teams", {})
        goals = item.get("goals", {})

        status = fixture.get("status", {}) or {}
        status_short = status.get("short")

        if not is_halftime_short(status_short):
            continue

        home_goals = goals.get("home")
        away_goals = goals.get("away")

        # Only 1-0 or 0-1
        valid_scores = (home_goals, away_goals) in [(1, 0), (0, 1)]
        if not valid_scores:
            continue

        normalized = {
            "fixture_id": fixture.get("id"),
            "timestamp": fixture.get("timestamp"),
            "elapsed": status.get("elapsed"),
            "status_short": status_short,
            "league": {
                "id": league.get("id"),
                "name": league.get("name"),
                "country": league.get("country"),
                "season": league.get("season"),
                "round": league.get("round"),
            },
            "home_team": {
                "id": teams.get("home", {}).get("id"),
                "name": teams.get("home", {}).get("name"),
                "logo": teams.get("home", {}).get("logo"),
                "winner": teams.get("home", {}).get("winner"),
            },
            "away_team": {
                "id": teams.get("away", {}).get("id"),
                "name": teams.get("away", {}).get("name"),
                "logo": teams.get("away", {}).get("logo"),
                "winner": teams.get("away", {}).get("winner"),
            },
            "score": {
                "home": home_goals,
                "away": away_goals,
            },
        }
        results.append(normalized)

    # Sort by league then by timestamp (oldest first)
    results.sort(key=lambda x: (x["league"]["name"] or "", x["timestamp"] or 0))
    return results
