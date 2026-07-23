from flask import Blueprint, request, jsonify
import resend
import os

admin_bp = Blueprint("admin", __name__)

@admin_bp.route("/notify", methods=["POST"])
def notify_admin():
    api_key = os.environ.get("RESEND_API_KEY")
    admin_email = os.environ.get("ADMIN_EMAIL") or os.environ.get("VITE_ADMIN_EMAIL") or os.environ.get("NEXT_PUBLIC_ADMIN_EMAIL") or ""
    
    if not api_key or api_key == "re_placeholder_key":
        return jsonify({"success": True, "mocked": True})
        
    resend.api_key = api_key
    try:
        payload = request.get_json() or {}
        alert_type = payload.get("type", "Generic Alert")
        user = payload.get("user", {})
        
        r = resend.Emails.send({
            "from": "Sethunaachi Nursery <onboarding@resend.dev>",
            "to": admin_email,
            "subject": f"System Alert: {alert_type}",
            "html": f"<p>Detail: {user}</p>",
            "reply_to": user.get("email")
        })
        return jsonify({"success": True, "id": r.get("id")})
    except Exception as e:
        return jsonify({"error": str(e)}), 500
