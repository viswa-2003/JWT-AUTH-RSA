✅ Recommended README.md (Evaluator-Ready)
md
Copy code
# Secure JWT Authentication Service (RS256)

This project implements a secure, stateless authentication API using **JSON Web Tokens (JWT)** signed with **RSA (RS256)**, along with **refresh tokens, bcrypt password hashing, rate limiting, and PostgreSQL**.  
The entire system is **containerized with Docker Compose** for one-command deployment.

---

## ✅ Features

- User registration with **bcrypt hashing (10 rounds)**
- Login with **RS256-signed access tokens (15 min expiry)**
- Secure **refresh tokens (7 days expiry)** stored in database
- Protected route: `/api/profile`
- Public token verification endpoint: `/api/verify-token`
- Logout endpoint to revoke refresh tokens
- **Rate limiting** on login (5 attempts per minute per IP)
- PostgreSQL database with health checks
- Fully Dockerized setup

---

## 🏗️ Tech Stack

| Component | Technology |
|-----------|------------|
| Backend | Node.js + Express |
| Database | PostgreSQL |
| Authentication | JWT (RS256) |
| Password Hashing | bcrypt |
| Containerization | Docker + Docker Compose |
| Key Management | OpenSSL (RSA-2048) |

---

## 📁 Project Structure

jwt-auth-rsa/
│
├── docker-compose.yml
├── Dockerfile
├── .env.example
├── .gitignore
├── generate-keys.sh
├── test-auth-flow.sh
├── README.md
│
├── keys/ # (Generated locally, NOT in Git)
│ ├── private.pem
│ └── public.pem
│
├── src/
│ ├── app.js
│ ├── db.js
│ ├── routes/
│ │ ├── authRoutes.js
│ │ ├── profileRoutes.js
│ │ └── verifyTokenRoutes.js
│ ├── models/
│ │ ├── userModel.js
│ │ └── refreshTokenModel.js
│ ├── utils/
│ │ └── jwtUtils.js
│ └── middleware/
│ └── rateLimit.js
│
└── package.json

yaml
Copy code

---

## 🚀 Setup & Run (One Command)

### **1️⃣ Generate RSA Keys**

```bash
chmod +x generate-keys.sh
./generate-keys.sh
This creates:

arduino
Copy code
keys/private.pem
keys/public.pem
⚠️ These keys are excluded from Git via .gitignore.

2️⃣ Create .env file
Copy the example file:

bash
Copy code
cp .env.example .env
Example .env:

ini
Copy code
API_PORT=8080
DATABASE_URL=postgresql://postgres:password@db:5432/authdb
JWT_PRIVATE_KEY_PATH=./keys/private.pem
JWT_PUBLIC_KEY_PATH=./keys/public.pem
DB_USER=postgres
DB_PASSWORD=password
DB_NAME=authdb
3️⃣ Start the system with Docker
bash
Copy code
docker-compose up --build -d
Check health:

bash
Copy code
docker ps
Both app and db should be healthy.

4️⃣ Verify server is running
bash
Copy code
curl http://localhost:8080/health
Expected:

json
Copy code
{"status":"ok"}
🔐 API Endpoints
Register
arduino
Copy code
POST /auth/register
json
Copy code
{
  "username": "string",
  "email": "string",
  "password": "string"
}
Login
bash
Copy code
POST /auth/login
json
Copy code
{
  "username": "string",
  "password": "string"
}
Response:

json
Copy code
{
  "token_type": "Bearer",
  "access_token": "...",
  "expires_in": 900,
  "refresh_token": "..."
}
Refresh
bash
Copy code
POST /auth/refresh
json
Copy code
{
  "refresh_token": "string"
}
Profile (Protected)
sql
Copy code
GET /api/profile
Authorization: Bearer <access_token>
Verify Token
bash
Copy code
GET /api/verify-token?token=<access_token>
Logout
bash
Copy code
POST /auth/logout
json
Copy code
{
  "refresh_token": "string"
}
🧪 Automated Test Script
Run the full authentication flow:

bash
Copy code
chmod +x test-auth-flow.sh
./test-auth-flow.sh
This will:

Register a new user

Login

Access protected profile

Refresh token

Access profile again

Logout

🔒 Security Notes
Private keys are never committed to Git

Passwords are hashed with bcrypt (10 rounds)

Access tokens expire in 15 minutes

Refresh tokens are stored securely in DB

Login is rate-limited to prevent brute force attacks

✅ Submission Checklist
Ensure these exist in your repo:
docker-compose.yml
Dockerfile
.env.example
generate-keys.sh
test-auth-flow.sh
README.md
.gitignore includes keys/, .env, db-data/
