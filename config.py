import os

# API provider (currently only 'apisports' supported)
FOOTBALL_API_PROVIDER = os.getenv('FOOTBALL_API_PROVIDER', 'apisports').lower()

# API-Sports (API-Football) settings
APISPORTS_BASE_URL = os.getenv('APISPORTS_BASE_URL', 'https://v3.football.api-sports.io')
APISPORTS_KEY = os.getenv('APISPORTS_KEY', '')  # put your key in .env
