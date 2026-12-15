# PrepPilot AI

**Prepare Smarter. Interview Better.**

PrepPilot AI is an AI-powered interview preparation companion that helps users prepare for interviews using their resume, self-description, and job description.

## Live Demo

**Application:** https://prep-pilot-ai-taupe.vercel.app

**Backend API:** https://preppilot-ai-backend-ben0.onrender.com

## Features

- User registration and login.
- Secure authentication using JWT and HTTP-only cookies.
- Upload a PDF resume for interview preparation.
- Generate an AI-powered interview report using resume and job information.
- View previously generated interview reports.
- Generate and download a resume PDF.

## Tech Stack

### Frontend
- React.js
- Vite
- JavaScript
- Axios
- Sass

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Tokens (JWT)
- bcryptjs
- Multer
- pdf-parse
- Puppeteer

### AI Integration
- Google Gemini API

## Project Structure

```text
PrepPilot-AI/
│
├── Backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middlewares/
│   │   ├── models/
│   │   ├── routes/
│   │   └── services/
│   ├── server.js
│   └── package.json
│
├── Frontend/
│   ├── public/
│   ├── src/
│   │   ├── features/
│   │   └── ...
│   └── package.json
│
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- Node.js and npm
- MongoDB Atlas account or a MongoDB instance
- Google Gemini API key

### 1. Clone the repository

```bash
git clone https://github.com/Kushagra95/PrepPilot-AI.git
cd PrepPilot-AI
```

### 2. Set up the backend

```bash
cd Backend
npm install
```

Create a `.env` file inside the `Backend` folder:

```env
PORT=3000
NODE_ENV=development
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
GOOGLE_GENAI_API_KEY=your_gemini_api_key
FRONTEND_URL=http://localhost:5173
```

Start the backend:

```bash
npm run dev
```

### 3. Set up the frontend

Open a second terminal:

```bash
cd Frontend
npm install
```

Create a `.env` file inside the `Frontend` folder:

```env
VITE_API_URL=http://localhost:3000
```

Start the frontend:

```bash
npm run dev
```

Open the local frontend URL shown in your terminal, usually:

`http://localhost:5173`

## API Routes

### Authentication

| Method | Endpoint |
|---|---|
| POST | `/api/auth/register` |
| POST | `/api/auth/login` |
| GET | `/api/auth/logout` |
| GET | `/api/auth/get-me` |

### Interview

| Method | Endpoint |
|---|---|
| POST | `/api/interview/` |
| GET | `/api/interview/` |
| GET | `/api/interview/report/:interviewId` |
| POST | `/api/interview/resume/pdf/:interviewReportId` |

## Deployment

- **Frontend:** Vercel
- **Backend:** Render
- **Database:** MongoDB Atlas

Configure environment variables in the respective hosting dashboards. Never commit API keys, database credentials, JWT secrets, or `.env` files.

## Author

**Kushagra Gupta**

GitHub: https://github.com/Kushagra95

---

*PrepPilot AI — Your AI-powered interview preparation companion.*
