import os
import re
from urllib.parse import urlparse
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report, accuracy_score
import joblib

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
    
    # Check IP address usage
    has_ip = 1 if re.match(r'^(?:\d{1,3}\.){3}\d{1,3}$', hostname) else 0

    # Suspicious keywords in domain or path
    url_lower = url_clean.lower()
    has_suspicious = 1 if any(kw in url_lower for kw in SUSPICIOUS_KEYWORDS) else 0

    # Subdomain depth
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

def train_model():
    dataset = [
        # Legitimate websites (label = 0)
        {"url": "https://www.google.com", "label": 0},
        {"url": "https://www.github.com", "label": 0},
        {"url": "https://www.wikipedia.org", "label": 0},
        {"url": "https://www.microsoft.com/en-us", "label": 0},
        {"url": "https://react.dev/learn", "label": 0},
        {"url": "https://nodejs.org/en/about", "label": 0},
        {"url": "https://www.amazon.com/gp/help/customer", "label": 0},
        {"url": "https://developer.mozilla.org/en-US", "label": 0},
        {"url": "https://stackoverflow.com/questions", "label": 0},
        {"url": "https://www.linkedin.com/feed", "label": 0},
        {"url": "https://fastapi.tiangolo.com", "label": 0},
        {"url": "https://scikit-learn.org/stable", "label": 0},
        {"url": "https://www.nytimes.com", "label": 0},
        {"url": "https://www.apple.com/mac", "label": 0},
        {"url": "https://tailwindcss.com/docs", "label": 0},
        {"url": "https://www.coursera.org/browse", "label": 0},
        {"url": "https://expressjs.com/en/guide/routing.html", "label": 0},
        {"url": "https://www.kaggle.com/datasets", "label": 0},
        {"url": "https://www.mongodb.com/docs", "label": 0},
        {"url": "https://www.python.org/downloads", "label": 0},

        # Phishing / Suspicious websites (label = 1)
        {"url": "http://secure-login-update-paypal.com/verify", "label": 1},
        {"url": "http://192.168.1.100/admin/bank-login.php", "label": 1},
        {"url": "http://free-gift-card-claim-now.xyz/win", "label": 1},
        {"url": "http://account-verification-support-appleid.com", "label": 1},
        {"url": "http://apple-id-verify-alert.net/auth/index.php", "label": 1},
        {"url": "http://secure-crypto-wallet-validation.ru", "label": 1},
        {"url": "http://netflix-billing-update-alert.co/login", "label": 1},
        {"url": "http://banking-service-auth-portal-check.cc", "label": 1},
        {"url": "http://185.220.101.4/secure/signin", "label": 1},
        {"url": "http://amazon-security-alert-verification.top", "label": 1},
        {"url": "http://google-drive-shared-doc-view-secure.tk/login", "label": 1},
        {"url": "http://microsoft-outlook-office365-login-verify.info", "label": 1},
        {"url": "http://secure-account-access-checkpoint.click", "label": 1},
        {"url": "http://paypal-resolution-center-case993.org/signin", "label": 1},
        {"url": "http://wallet-connect-airdrop-claim.live", "label": 1},
        {"url": "http://update-chase-online-access.biz", "label": 1},
        {"url": "http://104.244.72.115/auth/security.html", "label": 1},
        {"url": "http://facebook-security-verification-team.site/login", "label": 1},
        {"url": "http://free-robux-generator-no-survey.club", "label": 1},
        {"url": "http://bank-of-america-verify-session-id.me", "label": 1}
    ]

    df = pd.DataFrame(dataset)
    features_list = [extract_features(row['url']) for _, row in df.iterrows()]
    X = pd.DataFrame(features_list)
    y = df['label']

    model = RandomForestClassifier(n_estimators=30, max_depth=6, random_state=42)
    model.fit(X, y)

    y_pred = model.predict(X)
    acc = accuracy_score(y, y_pred)
    print(f"RandomForest Model Training Accuracy: {acc * 100:.1f}%")
    print(classification_report(y, y_pred, target_names=['Legitimate', 'Phishing']))

    os.makedirs('models', exist_ok=True)
    joblib.dump(model, 'models/phishing_rf.pkl')
    print("[SUCCESS] Model saved to models/phishing_rf.pkl")

if __name__ == "__main__":
    train_model()
