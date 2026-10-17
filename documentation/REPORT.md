# CyberShield Final Year Project Report

## 1. Abstract
CyberShield is a comprehensive web application security and threat detection platform developed to address the escalating risks of web-based vulnerabilities and phishing attacks. The system integrates a traditional web vulnerability scanner with a machine-learning-powered phishing URL detector.

## 2. Introduction
With the rapid digitalization of services, web applications have become the primary target for cyber attacks. CyberShield aims to provide developers and security analysts with an intuitive, centralized dashboard to scan URLs, manage security incidents, and evaluate password strength, all backed by modern web technologies.

## 3. Problem Statement
Many existing security tools are either too complex for beginners or prohibitively expensive. Furthermore, traditional scanners lack intelligent detection mechanisms for novel phishing URLs. There is a need for an accessible, integrated academic platform that combines deterministic security scanning with predictive machine learning.

## 4. Objectives
- To develop a secure, RESTful web application for managing security scans.
- To implement a machine learning classifier to detect phishing URLs based on lexical features.
- To provide a professional, responsive user interface for displaying security analytics and findings.
- To securely manage users, roles (admin/user), and security incidents.

## 5. Technology Stack
- **Frontend**: React.js, Vite, Tailwind CSS, React Router
- **Backend**: Node.js, Express.js
- **Database**: MongoDB, Mongoose
- **Machine Learning**: Python, FastAPI, Scikit-Learn, Pandas, Joblib

## 6. System Architecture
The system follows a microservices-inspired architecture:
1. **Client Tier**: React frontend handles UI/UX and client-side routing.
2. **API Tier**: Node.js backend handles business logic, authentication, database transactions, and deterministic URL scanning.
3. **ML Tier**: Python FastAPI service exclusively handles the machine learning inference for phishing detection.
4. **Data Tier**: MongoDB securely stores users, scans, findings, and incidents.

## 7. Database Schema
- **User**: _id, username, email, password (hashed), role (user/admin), createdAt
- **Scan**: _id, url, user (ref), score, riskLevel, findings (ref array), createdAt
- **Finding**: _id, title, description, severity, affectedUrl, recommendation, scan (ref), timestamp
- **Incident**: _id, title, description, category, severity, status, user (ref), createdAt

## 8. Limitations & Future Scope
**Limitations**:
- Phishing detection relies strictly on URL syntax; it does not analyze page content or HTML DOM.
- URL scanner only evaluates passive headers and TLS availability.
**Future Scope**:
- Integrate headless browsing (e.g., Puppeteer) for DOM-based XSS detection.
- Implement an automated cron-job scheduling system for recurring scans.
- Expand the ML dataset to hundreds of thousands of URLs to improve model recall.
