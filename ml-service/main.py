import os
import re
from urllib.parse import urlparse
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import joblib
import pandas as pd
from typing import List

app = FastAPI(
    title="CyberShield Phishing Detection ML Service",
    description="Machine Learning service using Random Forest Classifier for URL-based threat and phishing detection",
    version="1.0.0"
)

# Enable CORS for frontend and backend access
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

MODEL_PATH = os.path.join(os.path.dirname(__file__), 'models', 'phishing_rf.pkl')
model = None

def load_model():
    global model
    if os.path.exists(MODEL_PATH):
        try:
            model = joblib.load(MODEL_PATH)
            print("[OK] Random Forest Phishing Model loaded successfully")
        except Exception as e:
            print(f"Error loading model: {e}")

load_model()

class URLRequest(BaseModel):
    url: str

SUSPICIOUS_KEYWORDS = [
    'login', 'signin', 'verify', 'update', 'banking', 'secure', 'account',
    'wallet', 'paypal', 'appleid', 'security', 'checkpoint', 'confirm',
    'recovery', 'support', 'free', 'bonus', 'claim', 'service', 'portal'
]

def extract_features(url: str) -> dict:
    url_clean = str(url).strip()
    parsed = urlparse(url_clean if url_clean.startswith(('http://', 'https://')) else f'http://{url_clean}')
    hostname = parsed.hostname or ''
    path = parsed.path or ''
    
    has_ip = 1 if re.match(r'^(?:\d{1,3}\.){3}\d{1,3}$', hostname) else 0

    url_lower = url_clean.lower()
    has_suspicious = 1 if any(kw in url_lower for kw in SUSPICIOUS_KEYWORDS) else 0

    host_parts = hostname.split('.')
    subdomain_count = max(0, len(host_parts) - 2)

    return {
        'length': len(url_clean),
        'num_dots': url_clean.count('.'),
        'num_hyphens': url_clean.count('-'),
        'num_at': url_clean.count('@'),
        'num_slash': url_clean.count('/'),
        'num_special_chars': sum(1 for c in url_clean if not c.isalnum() and c not in ['-', '.', '/', ':']),
        'has_https': 1 if url_clean.lower().startswith('https') else 0,
        'has_ip': has_ip,
        'has_suspicious_word': has_suspicious,
        'subdomain_count': subdomain_count
    }

@app.get("/")
def read_root():
    return {
        "status": "online",
        "service": "CyberShield ML Service",
        "model_loaded": model is not None,
        "algorithm": "RandomForestClassifier",
        "framework": "scikit-learn"
    }

@app.get("/health")
def health_check():
    return {"status": "healthy", "model_active": model is not None}

@app.post("/predict")
def predict_phishing(request: URLRequest):
    global model
    if model is None:
        load_model()

    url = request.url.strip()
    if not url:
        return {"error": "Empty URL provided"}

    features = extract_features(url)

    if model is None:
        return {
            "prediction": "unknown",
            "confidence": 0.5,
            "risk": "Medium",
            "reasons": ["ML Model weights could not be loaded from storage."],
            "features": features
        }

    df = pd.DataFrame([features])
    prediction_num = int(model.predict(df)[0])
    probabilities = model.predict_proba(df)[0]
    confidence = float(max(probabilities))

    is_phishing = prediction_num == 1
    prediction = "phishing" if is_phishing else "legitimate"

    risk = "High" if is_phishing and confidence > 0.70 else ("Medium" if is_phishing else "Low")

    # Generate explanatory rationale
    reasons = []
    if features['has_https'] == 0:
        reasons.append("Unencrypted connection: URL does not use TLS/HTTPS protocol")
    if features['has_ip'] == 1:
        reasons.append("Host is an IP address instead of an authenticated domain name")
    if features['num_hyphens'] > 2:
        reasons.append(f"Excessive hyphens ({features['num_hyphens']}) detected; often used for domain typosquatting")
    if features['has_suspicious_word'] == 1:
        reasons.append("Target URL contains security/credential harvesting trigger words (e.g. login, verify, banking)")
    if features['subdomain_count'] >= 2:
        reasons.append(f"Deep nested subdomain hierarchy ({features['subdomain_count']} subdomains)")
    if features['length'] > 75:
        reasons.append(f"Abnormally long URL length ({features['length']} characters)")
    if features['num_at'] > 0:
        reasons.append("Embedded '@' character used to obscure true destination host")

    if not reasons:
        reasons.append("Lexical URL features align with established legitimate domain architectures")

    return {
        "url": url,
        "prediction": prediction,
        "confidence": round(confidence, 4),
        "risk": risk,
        "reasons": reasons,
        "features": features,
        "message": "Note: Machine Learning predictions represent statistical risk indicators rather than absolute proof."
    }
