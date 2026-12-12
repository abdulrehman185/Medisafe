# MediSafe AI
**Medicine Information & Safety Assistant** — a bilingual (English/Urdu) educational prototype.

## What it does
- Explains medicine label information supplied by the user.
- Supports English and Urdu response preferences.
- Optional label-image OCR (requires Tesseract installed on the host).
- Provides safety-oriented AI instructions: no diagnosis, prescribing, dose calculations, or personalized treatment.
- Does not save chat history or uploaded images in a database.

## Important limitations
MediSafe AI is an educational information tool, not a medical device and not a substitute for a doctor or pharmacist. AI can make mistakes. OCR can misread medicine names, strengths and numbers. Users must verify extracted text against the original package. Do not use this application to decide whether to start, stop, change or combine medicines. For personal medicine decisions, consult a qualified healthcare professional. Severe or rapidly worsening symptoms require urgent local medical care.

## Requirements
- Python 3.10+
- A Gemini API key (optional for running the interface; required for AI responses)
- Tesseract OCR system package (optional, for image text extraction)

## Run locally
```bash
python -m venv .venv
# Windows:
.venv\Scripts\activate
# macOS/Linux:
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```
Edit `.env` and add your own `GEMINI_API_KEY`. Never commit `.env` or expose your API key in frontend JavaScript.

Then run:
```bash
python app.py
```
Open http://127.0.0.1:5000

If you do not configure an API key, the UI will load but AI requests will show a setup message.

## OCR setup
OCR is optional. Install the Tesseract OCR engine on your operating system, then install the Python dependencies from `requirements.txt`. If OCR is unavailable, users can paste the label text manually.

## Deploy
This is a Flask backend application. Deploy to a Python-capable host such as Render, Railway, or a container host. Set `GEMINI_API_KEY` and `GEMINI_MODEL` as server-side environment variables. Do not put secrets in HTML/JavaScript or commit them to GitHub. For Vercel, configure a Python runtime and adapt the app entry point/build settings to the current Vercel Python deployment requirements; verify the deployment with `/health`.

## API endpoints
- `GET /` — application interface
- `GET /health` — health check and AI configuration status
- `POST /api/chat` — `{ "question": "...", "label_text": "...", "language": "English" }`
- `POST /api/extract` — multipart image upload under field `file`

## Privacy
The app does not persist chats or uploaded images. When AI is configured, the question and supplied label text are sent to the configured Gemini API for processing. Tell users this before they submit sensitive information. Use fictional/sample labels in hackathon demos and avoid real patient information.

## Hackathon demo
1. Use a fictional/public medicine package label.
2. Enter the visible label text and ask for a plain-language explanation.
3. Change response language to Urdu.
4. Demonstrate that the assistant refuses to guess unclear strengths/doses and directs personal-use questions to a pharmacist.
5. Show `/health` and explain that the API key is stored server-side.

## Redesigned interface

The refreshed responsive interface uses a white, deep-navy and teal visual system. It retains the existing Flask `/api/chat`, `/api/extract`, language selection, response display and safety messaging. The medicine-label upload area also supports drag-and-drop where available, plus the Android file picker.

**Hosting note:** GitHub Pages serves static files only and cannot run this Flask/Python backend. To use the live AI chat and server-side OCR, deploy this Flask application to a Python-capable host and configure `GEMINI_API_KEY` there. Do not publish real API keys in the repository.
