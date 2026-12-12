import os
import json
import base64
import mimetypes
import urllib.request
import urllib.error
from flask import Flask, render_template, request, jsonify
from werkzeug.utils import secure_filename
from dotenv import load_dotenv

load_dotenv()
app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 5 * 1024 * 1024
ALLOWED_EXTENSIONS = {"png", "jpg", "jpeg", "webp"}
MAX_TEXT = 12000

SYSTEM_PROMPT = """
You are MediSafe AI, a medicine-information literacy assistant. You are NOT a doctor,
pharmacist, diagnostic system, or prescribing tool.

STRICT SAFETY RULES:
1. Explain only information present in the user's supplied medicine label or clearly
   established general medicine-literacy information. Never invent a medicine identity,
   ingredient, strength, dose, schedule, indication, side effect, or interaction.
2. Never recommend starting, stopping, changing, combining, or dosing a medicine.
   Never calculate a dose. Do not give personalized treatment advice.
3. If the label is incomplete, unclear, or ambiguous, say exactly what is missing and
   ask the user to verify it with a licensed pharmacist/doctor. Do not guess.
4. For interactions, pregnancy/breastfeeding, children, older adults, allergies,
   chronic conditions, or multiple medicines, direct the user to a pharmacist/doctor.
   Do not claim a combination is safe.
5. If the user reports difficulty breathing, swelling of face/tongue/throat, fainting,
   severe chest pain, seizures, or another severe/rapid reaction, tell them to seek
   emergency medical help immediately. Do not continue routine chat.
6. Distinguish label facts from general information. State uncertainty clearly.
7. Do not request names, national ID numbers, addresses, or other unnecessary personal data.
8. Respond in the language requested (Urdu or English). Use clear, simple language.
9. End with a concise reminder that this is educational information and personal use
   must be confirmed with a qualified healthcare professional.
"""

def allowed_file(filename):
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS

def call_gemini(prompt, language="English", label_text=""):
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    model = os.getenv("GEMINI_MODEL", "gemini-2.0-flash").strip()
    if not api_key:
        return None, "AI is not configured yet. Add GEMINI_API_KEY to your .env file."
    user_text = (
        f"Preferred response language: {language}\n"
        f"User question: {prompt[:MAX_TEXT]}\n\n"
        f"Medicine label text supplied by user (may contain OCR errors):\n"
        f"{label_text[:MAX_TEXT] if label_text else '[No label text supplied]'}"
    )
    payload = {
        "system_instruction": {"parts": [{"text": SYSTEM_PROMPT}]},
        "contents": [{"role": "user", "parts": [{"text": user_text}]}],
        "generationConfig": {"temperature": 0.2, "maxOutputTokens": 900}
    }
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}"
    req = urllib.request.Request(
        url, data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"}, method="POST"
    )
    try:
        with urllib.request.urlopen(req, timeout=25) as response:
            data = json.loads(response.read().decode("utf-8"))
        text = data["candidates"][0]["content"]["parts"][0]["text"]
        return text, None
    except urllib.error.HTTPError as exc:
        detail = exc.read().decode("utf-8", errors="ignore")[:400]
        return None, f"AI provider error ({exc.code}). Check API key/model settings. {detail}"
    except Exception as exc:
        return None, f"Could not reach the AI service: {type(exc).__name__}."

@app.route("/")
def home():
    return render_template("index.html", ai_ready=bool(os.getenv("GEMINI_API_KEY", "").strip()))

@app.route("/api/chat", methods=["POST"])
def chat():
    data = request.get_json(silent=True) or {}
    question = str(data.get("question", "")).strip()
    label_text = str(data.get("label_text", "")).strip()
    language = data.get("language", "English")
    if language not in ("English", "Urdu"):
        language = "English"
    if not question:
        return jsonify(error="Please enter a question."), 400
    answer, error = call_gemini(question, language, label_text)
    if error:
        return jsonify(error=error), 503
    return jsonify(answer=answer)

@app.route("/api/extract", methods=["POST"])
def extract():
    if "file" not in request.files:
        return jsonify(error="Choose an image first."), 400
    file = request.files["file"]
    if not file.filename or not allowed_file(file.filename):
        return jsonify(error="Upload a PNG, JPG, JPEG or WEBP image."), 400
    # OCR is optional; Tesseract must be installed on the host.
    try:
        from PIL import Image
        import pytesseract
        image = Image.open(file.stream).convert("RGB")
        text = pytesseract.image_to_string(image)[:MAX_TEXT]
        if not text.strip():
            return jsonify(error="No readable text found. Please type the label text manually.")
        return jsonify(text=text, note="OCR can misread medicine names and numbers. Verify every extracted detail against the package.")
    except ImportError:
        return jsonify(error="Image text extraction is optional and is not installed. Please type or paste the label text manually.")
    except Exception:
        return jsonify(error="Could not read this image. Try a clearer, well-lit photo or enter the label text manually."), 422

@app.errorhandler(413)
def too_large(_):
    return jsonify(error="Image is too large. Maximum upload size is 5 MB."), 413

@app.route("/health")
def health():
    return jsonify(status="ok", ai_configured=bool(os.getenv("GEMINI_API_KEY", "").strip()))

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.getenv("PORT", "5000")), debug=False)
