# CyberShield - AI-Powered Web Application Security Platform

## 1. Project Title
**CyberShield – AI-Powered Web Application Security and Threat Detection Platform**

## 2. Abstract
CyberShield is a comprehensive defensive-security web application designed for academic evaluation. It provides developers and analysts with tools to scan URLs for security misconfigurations, detect phishing links using Machine Learning, evaluate password strength, and manage security incidents via a professional dashboard.

## 3. Features Implemented
- **User Authentication**: Secure JWT-based login/registration with bcrypt password hashing.
- **Role-Based Access Control**: Separate dashboards and API access for standard users and administrators.
- **URL Security Scanner**: Deterministic scanner checking for HTTPS implementation and security headers (HSTS, CSP, X-Frame-Options).
- **Phishing URL Detection**: Python-based Machine Learning service utilizing a Random Forest classifier to predict malicious URLs based on lexical features.
- **Incident Management**: CRUD operations for tracking and resolving security incidents.
- **Professional Analytics Dashboard**: Responsive React interface showing findings, severity distribution, and security scores.

## 4. Technology Stack
- **Frontend**: React.js, Tailwind CSS, Vite
- **Backend API**: Node.js, Express.js
- **Machine Learning API**: Python, FastAPI, Scikit-Learn
- **Database**: MongoDB

## 5. Installation & Running Locally

### Prerequisites
- Node.js (v18+)
- Python (3.10+)
- MongoDB running locally or a MongoDB Atlas URI

### A. Database
Create a MongoDB database. By default, the app looks for `mongodb://localhost:27017/cybershield`.

### B. Node Backend
```bash
cd server
npm install
# Create a .env file with MONGO_URI and JWT_SECRET
node index.js
```

### C. Python ML Service
```bash
cd ml-service
python -m venv venv
# Activate venv: `source venv/bin/activate` (Linux/Mac) or `.\venv\Scripts\activate` (Windows)
pip install -r requirements.txt
python train.py # To train the model
uvicorn main:app --reload
```

### D. React Frontend
```bash
cd client
npm install
npm run dev
```

## 6. Environment Variables
**Server (`server/.env`)**
- `PORT=5000`
- `MONGO_URI=mongodb://localhost:27017/cybershield`
- `JWT_SECRET=your_super_secret_jwt_key`

**Client (`client/.env`)**
- `VITE_API_URL=http://localhost:5000/api`
- `VITE_ML_API_URL=http://localhost:8000`

## 7. Deployment Instructions

- **Frontend**: Deploy to Vercel. Connect your GitHub repository, set the build command to `npm run build`, and output directory to `dist`. Add `VITE_API_URL`.
- **Node Backend**: Deploy to Render as a Web Service. Use `npm start` (ensure it points to `node index.js`). Add `MONGO_URI` and `JWT_SECRET` as environment variables.
- **ML Service**: Deploy to Render as a Web Service. Use build command `pip install -r requirements.txt` and start command `uvicorn main:app --host 0.0.0.0 --port $PORT`.

## 8. Limitations & Future Scope
This is an academic project. The ML model is trained on a synthetic/small dataset and is intended for demonstration. The URL scanner performs passive validation and should not be used as a replacement for enterprise DAST tools. Future scope includes active payload testing and deep-learning integration.
