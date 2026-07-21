from flask import Blueprint, request, jsonify
import google.generativeai as genai
import os

chat_bp = Blueprint("chat", __name__)

def get_gen_ai():
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key: return None
    genai.configure(api_key=api_key)
    return genai

system_instruction = "You are Sethunaachi Nursery Assistant, a friendly plant expert. Answer in English AND Tamil."

@chat_bp.route("/", methods=["POST"])
def chat():
    try:
        data = request.get_json() or {}
        message = data.get("message", "")
        
        gen_ai = get_gen_ai()
        if not gen_ai: 
            return jsonify({"reply": "API Key missing"})
            
        model = gen_ai.GenerativeModel("gemini-pro", system_instruction=system_instruction)
        response = model.generate_content(message)
        return jsonify({"reply": response.text})
    except Exception as e:
        return jsonify({"reply": f"Error: {str(e)}"})
