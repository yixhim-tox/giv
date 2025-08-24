import os
from flask import Flask, jsonify, send_from_directory
from flask_cors import CORS
from dotenv import load_dotenv
from utils import fetch_live_fixtures_apisports, filter_halftime_one_goal

# Load environment variables from .env if present
load_dotenv()

app = Flask(__name__, static_folder='.', static_url_path='')
CORS(app)

@app.route('/')
def root():
    # Serve the front-end index.html
    return send_from_directory('.', 'index.html')

@app.route('/style.css')
def css():
    return send_from_directory('.', 'style.css')

@app.route('/script.js')
def js():
    return send_from_directory('.', 'script.js')

@app.route('/api/halftime')
def halftime():
    """
    Returns only fixtures that are at halftime (HT) with score 1-0 or 0-1.
    """
    provider = os.getenv('FOOTBALL_API_PROVIDER', 'apisports').lower()

    try:
        if provider == 'apisports':
            api_key = os.getenv('APISPORTS_KEY')  # API-Sports (api-football) key
            if not api_key:
                return jsonify({
                    "ok": False,
                    "error": "Missing APISPORTS_KEY. Set it in a .env file or environment variable.",
                    "hint": "Create .env with APISPORTS_KEY=your_key_here"
                }), 500

            data = fetch_live_fixtures_apisports(api_key=api_key)
        else:
            return jsonify({
                "ok": False,
                "error": f"Unsupported provider '{provider}'. Set FOOTBALL_API_PROVIDER=apisports"
            }), 400

        filtered = filter_halftime_one_goal(data)
        return jsonify({"ok": True, "count": len(filtered), "fixtures": filtered})
    except Exception as e:
        return jsonify({"ok": False, "error": str(e)}), 500


if __name__ == '__main__':
    port = int(os.getenv('PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=True)
