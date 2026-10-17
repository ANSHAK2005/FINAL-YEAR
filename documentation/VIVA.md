# CyberShield Viva Preparation

## 1. Project Background
**Q: Why did you choose this project?**
A: To address the growing threat of web application vulnerabilities and phishing attacks. CyberShield integrates security scanning and ML-based phishing detection into an accessible, centralized platform.

**Q: Why focus on Cyber Security?**
A: With the exponential growth of web applications, cyber threats are at an all-time high. Defensive security mechanisms are crucial to protect user data and maintain trust.

## 2. Technology Stack
**Q: Why React for the frontend?**
A: React allows for the creation of dynamic, fast, single-page applications using reusable components. The virtual DOM ensures efficient updates.

**Q: Why Node.js and Express for the backend?**
A: Node.js offers a non-blocking, event-driven architecture suitable for I/O heavy tasks like API requests and database operations. Express provides a minimal and flexible framework to build RESTful APIs quickly.

**Q: Why MongoDB?**
A: It's a NoSQL database that stores data in flexible JSON-like documents. It is highly scalable and fits well with the JavaScript-based (MERN) stack.

**Q: Why Python and FastAPI for the ML service?**
A: Python has the best ecosystem for Machine Learning (scikit-learn, pandas). FastAPI is a modern, fast web framework for building APIs with Python, perfectly suited for serving ML models with low latency.

## 3. Security Mechanisms
**Q: How does JWT (JSON Web Token) work?**
A: JWT is an open standard that defines a compact, self-contained way for securely transmitting information between parties as a JSON object. We use it for stateless authentication; the server signs the token, and the client sends it in the authorization header.

**Q: How are passwords stored?**
A: Passwords are never stored in plain text. They are hashed and salted using `bcrypt` before being stored in the database.

**Q: What is CORS?**
A: Cross-Origin Resource Sharing. It is a security feature implemented by browsers that restricts web pages from making requests to a different domain than the one that served the web page.

**Q: What is CSP?**
A: Content Security Policy is an added layer of security that helps detect and mitigate certain types of attacks, including Cross-Site Scripting (XSS) and data injection attacks.

**Q: What is rate limiting?**
A: A technique used to control the amount of incoming traffic to a network or server. It prevents brute-force attacks and DDoS attacks.

**Q: What is XSS (Cross-Site Scripting)?**
A: A vulnerability where attackers inject malicious scripts into web pages viewed by other users. We mitigate this using React (which escapes inputs automatically) and the Helmet middleware on the backend.

**Q: What is SQL Injection? Does it affect this project?**
A: SQL Injection is a vulnerability where malicious SQL statements are inserted into entry fields. Since we use MongoDB (NoSQL), we are not vulnerable to SQL injection, but we protect against NoSQL injection using Mongoose's strict schema validation.

**Q: What is HTTPS?**
A: Hypertext Transfer Protocol Secure is an extension of HTTP. It is used for secure communication over a computer network by encrypting data using TLS.

## 4. Machine Learning Module
**Q: How does the phishing detection work?**
A: We extract structural features from the URL (length, special characters, HTTPS presence, IP usage) and feed them into a trained Machine Learning classifier.

**Q: What ML algorithm was used?**
A: Random Forest Classifier. It operates by constructing a multitude of decision trees at training time and outputting the class that is the mode of the classes of the individual trees.

**Q: What features are extracted from URLs?**
A: Total length, number of dots, hyphens, special characters, presence of HTTPS, and whether an IP address is used instead of a domain name.

**Q: What is precision?**
A: The ratio of correctly predicted positive observations to the total predicted positive observations. High precision relates to a low false positive rate.

**Q: What is recall?**
A: The ratio of correctly predicted positive observations to all observations in actual class.

**Q: What is a false positive?**
A: When the model predicts an attack (e.g., a phishing URL) when it is actually a legitimate URL.

## 5. System Limitations
**Q: What are the limitations of the project?**
A: 
1. The ML model is trained on a limited dataset and relies solely on lexical URL features rather than page content.
2. The URL scanner performs passive/basic checks (headers, HTTPS) rather than active exploitation (like DAST scanners).
3. The system is designed for educational/academic purposes and not meant to replace enterprise tools like Nessus or Burp Suite.
