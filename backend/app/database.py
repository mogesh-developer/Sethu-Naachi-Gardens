from supabase import create_client, Client
import os
from dotenv import load_dotenv
from pathlib import Path

# Load root .env file dynamically
env_path = Path(__file__).resolve().parent.parent.parent / '.env'
load_dotenv(dotenv_path=env_path)

url: str = os.environ.get("SUPABASE_URL") or "https://placeholder-url.supabase.co"
key: str = os.environ.get("SUPABASE_SERVICE_ROLE_KEY") or os.environ.get("SUPABASE_ANON_KEY") or "placeholder-anon-key"

# Ensure the key format does not crash supabase client creation (must be JWT structure)
dummy_jwt = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJyYW5kb20iOiJzdWZmIn0.dummy-signature"

try:
    # If the key provided in env doesn't look like a JWT, it will throw. We check here.
    if not (key.startswith("ey") and len(key.split(".")) == 3):
        raise ValueError("Key is not in valid JWT format.")
    supabase: Client = create_client(url, key)
except Exception as e:
    print(f"⚠️ WARNING: Failed to initialize Supabase client with configured key: {e}.")
    print("👉 Falling back to dummy Supabase client to prevent server crash.")
    supabase = create_client("https://placeholder-url.supabase.co", dummy_jwt)

def get_supabase():
    return supabase
