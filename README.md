# ✨ MailMind AI

### AI-Powered Contextual Email Prioritization and Smart Reply Generator

MailMind AI is a full-stack, AI-powered email management application designed to improve productivity by intelligently classifying emails, identifying important messages, and generating contextual smart replies using Google Gemini AI.

## 🌐 Live Demo

- **Live Website:** https://mail-mind-ai-five.vercel.app/
- **GitHub Repository:** https://github.com/Deep-344/MailMind-AI

> The application uses password-protected demo access. Demo credentials are available upon request from the project developer.

## 🚀 Features

### AI-Powered Features

- Intelligent email priority classification (High, Medium, Low).
- Contextual email categorization.
- AI-generated smart replies.
- Batch classification of pending emails.
- AI-powered email analysis.

### Email Management

- Interactive inbox dashboard.
- Compose emails and save drafts.
- Manage sent email records.
- Star and unstar emails.
- Mark emails as read or unread.
- Archive and restore emails.
- Move emails to trash.
- Search, filter, and sort emails.
- Persistent email storage using MongoDB.

### Dashboard and Analytics

- Total email count.
- Unread email count.
- Sent email count.
- Draft email count.
- Email priority analytics.
- Email category distribution.
- Responsive desktop and mobile interface.

### Security

- JWT-based authentication.
- Password-protected demo access.
- Protected backend API routes.
- Login attempt rate limiting.
- General API rate limiting.
- AI-specific request limiting.
- Server-side Gemini request quota protection.
- Environment-based credential management.

## 🛠️ Technology Stack

| Technology | Purpose |
|------------|---------|
| React.js | Frontend development |
| Vite | Frontend build tool |
| Tailwind CSS | UI styling |
| Lucide React | UI icons |
| Node.js | Backend runtime |
| Express.js | REST API development |
| MongoDB Atlas | Cloud database |
| Mongoose | Database modeling |
| Google Gemini AI | Email classification and smart replies |
| JSON Web Token | Authentication |
| Express Rate Limit | API request limiting |
| Git & GitHub | Version control |
| Vercel | Frontend deployment |
| Render | Backend deployment |

## 🏗️ System Architecture

```mermaid
flowchart TD
    A[User] --> B[React Frontend]
    B --> C[Express REST API]
    C --> D[JWT Authentication]
    D --> E[API Rate Limiting]
    E --> F[Email Management]
    E --> G[AI Processing]
    F --> H[(MongoDB Atlas)]
    G --> I[Google Gemini AI]
    G --> H
```

## 🧠 How It Works

1. The user logs in using the demo password.
2. The backend verifies the password and generates a JWT token.
3. The frontend sends authenticated requests to the backend.
4. Email records are retrieved from MongoDB Atlas.
5. Gemini AI analyzes email content and determines its priority and category.
6. Users can generate contextual smart replies.
7. Email management actions are stored in the database.
8. The dashboard displays updated email statistics.

## 📂 Project Structure

```text
MailMind-AI/
│
├── backend/
│   ├── models/
│   │   └── Email.js
│   ├── server.js
│   ├── package.json
│   └── .env
│
├── public/
│
├── src/
│   ├── assets/
│   ├── data/
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
│
├── .env
├── .gitignore
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/login | Authenticate demo user |
| GET | /api/emails | Retrieve email records |
| GET | /api/emails/:id | Retrieve a specific email |
| POST | /api/prioritize-email | Analyze email priority |
| POST | /api/generate-reply | Generate AI smart reply |
| POST | /api/auto-classify | Classify pending emails |
| PATCH | /api/emails/:id | Update email details or status |
| POST | /api/send-email | Save sent email record |
| POST | /api/save-draft | Save email draft |

Protected endpoints require a valid JWT authentication token.

## ⚙️ Local Installation and Setup

### Prerequisites

- Node.js
- npm
- Git
- MongoDB Atlas account
- Google Gemini API key

### 1. Clone the Repository

```bash
git clone https://github.com/Deep-344/MailMind-AI.git
cd MailMind-AI
```

### 2. Install Frontend Dependencies

```bash
npm install
```

### 3. Install Backend Dependencies

```bash
cd backend
npm install
```

### 4. Configure Backend Environment Variables

Create a `.env` file inside the `backend` directory.

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
GEMINI_API_KEY=your_gemini_api_key
JWT_SECRET=your_generated_jwt_secret
DEMO_PASSWORD=your_private_demo_password
```

Use the MongoDB environment variable name expected by the backend source code.

Never commit actual credentials to GitHub.

### 5. Configure Frontend Environment Variables

Create a `.env` file in the project root directory.

```env
VITE_API_URL=http://localhost:5000
```

### 6. Start the Backend

From the backend directory:

```bash
npm run dev
```

Backend runs at:

```text
http://localhost:5000
```

### 7. Start the Frontend

Open another terminal in the project root directory.

```bash
npm run dev
```

Frontend runs at:

```text
http://localhost:5173
```

## ☁️ Deployment

The application is deployed using a cloud-based architecture.

| Service | Platform |
|---------|----------|
| Frontend | Vercel |
| Backend | Render |
| Database | MongoDB Atlas |
| AI Services | Google Gemini API |
| Source Code | GitHub |

## 📌 Current Limitations

- The application uses a shared demo authentication system rather than individual user accounts.
- Email management operates on database-backed email records.
- Real Gmail synchronization and external email delivery are not currently implemented.
- Free-tier hosting may introduce cold-start delays.
- AI usage is subject to Gemini API quotas.
- In-memory AI quota protection applies to a single running backend instance.

## 🔮 Future Enhancements

- Gmail API integration.
- OAuth 2.0 authentication.
- Real-time email synchronization.
- Actual email sending and receiving.
- Individual user accounts.
- Personalized AI email recommendations.
- Email summarization.
- Advanced dashboard analytics.
- Dark mode support.
- Multi-language smart replies.

## 🎯 Project Objective

The objective of MailMind AI is to demonstrate how artificial intelligence can be integrated with modern full-stack web technologies to improve email organization, reduce manual effort, and enhance productivity.

## 👨‍💻 Developer

**Paramdeep Atulkar**

Computer Science and Engineering

Interests: Full-Stack Development, Java, React.js, and Artificial Intelligence.

- GitHub: https://github.com/Deep-344
- LinkedIn: https://www.linkedin.com/in/paramdeep-atulkar-b8386130a

---

⭐ If you find this project useful, consider starring the repository.

**Built with React, Node.js, MongoDB, and Google Gemini AI.**
