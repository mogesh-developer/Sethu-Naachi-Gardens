from flask import Flask, jsonify
from flask_cors import CORS
import os
from dotenv import load_dotenv

from pathlib import Path
# Load root .env file dynamically
env_path = Path(__file__).resolve().parent.parent.parent / '.env'
load_dotenv(dotenv_path=env_path)

app = Flask(__name__)

# Configure CORS
CORS(app, resources={r"/*": {"origins": "*"}})

import sys
from pathlib import Path

# Add current folder to sys.path to enable absolute imports of blueprints
sys.path.append(str(Path(__file__).parent))

# Import Blueprints
from blueprints.search import search_bp
from blueprints.chat import chat_bp
from blueprints.admin import admin_bp
from blueprints.auth import auth_bp
from blueprints.categories import categories_bp

# Register Blueprints with prefixes
app.register_blueprint(search_bp, url_prefix="/api/search")
app.register_blueprint(chat_bp, url_prefix="/api/chat")
app.register_blueprint(admin_bp, url_prefix="/api/admin")
app.register_blueprint(auth_bp, url_prefix="/api/auth")
app.register_blueprint(categories_bp, url_prefix="/api/categories")

@app.route("/")
def root():
    return jsonify({"message": "Welcome to Sethunaachi Nursery API (Flask Edition)"})

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=True)
