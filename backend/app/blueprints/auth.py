from flask import Blueprint, jsonify
from database import get_supabase

auth_bp = Blueprint("auth", __name__)

@auth_bp.route("/logout", methods=["POST"])
def logout():
    db = get_supabase()
    try:
        db.auth.sign_out()
        return jsonify({"message": "Logged out"})
    except Exception as e:
        return jsonify({"error": str(e)}), 500
