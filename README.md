# Placement AI — AI Placement Strategy Generator

> Turn your resume into a personalized, role-specific placement preparation roadmap.

![React](https://img.shields.io/badge/React-19-087EA4?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-Frontend-646CFF?logo=vite&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Backend-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-REST_API-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white)
![Groq](https://img.shields.io/badge/Groq-LLM_Inference-F55036)
![Vercel](https://img.shields.io/badge/Vercel-Frontend-000000?logo=vercel&logoColor=white)
![Render](https://img.shields.io/badge/Render-Backend-46E3B7?logo=render&logoColor=black)

**[Live application](https://frontend-chi-seven-95.vercel.app/dashboard)** · **[Backend API](https://ai-placement-strategy-backend.onrender.com)** · **[Health check](https://ai-placement-strategy-backend.onrender.com/api/health)**

## Overview

Placement AI is a full-stack MERN application that helps students prepare for technical placements. It extracts resume text, compares detected skills against a selected career track, identifies gaps in resume skill coverage, and uses a large language model through Groq to generate a preparation strategy tailored to the student's available study time.

Rather than offering a generic learning roadmap, the application combines deterministic skill matching with generative AI to produce a practical, role-specific schedule.

## Features

| Feature | Description |
| --- | --- |
| Resume parsing | Extracts readable text from PDF and DOCX resumes up to 5 MB. |
| Career track selection | Choose from eight technical roles with predefined, editable skill checklists. |
| Skill gap analysis | Identifies matched, missing and additional skills using normalized keyword and alias matching. |
| Skill coverage | Calculates the percentage of the selected role's checklist mentioned in the resume. |
| Personalized AI roadmap | Generates a plan for 1–12 weeks and 0.5–8 hours per study day. |
| Daily schedules | Requests six study days and one rest day per week, with practical tasks and deliverables. |
| Project-based learning | Includes a progressive project blueprint, interview discussion topics and resume improvement suggestions. |
| Session continuity | Preserves the current workflow using browser session storage. |
| Database persistence | Saves structured analyses and generated strategies in MongoDB. |
| Markdown rendering | Displays generated plans in readable sections and tables. |

## Supported career tracks

| | |
| --- | --- |
| Frontend Developer | Backend Developer |
| Full-Stack Developer | Java Developer |
| Data Scientist | Data Analyst |
| AI/ML Engineer | AI Engineer |

## How it works

1. **Upload resume:** Submit a text-based PDF or DOCX document for in-memory text extraction.
2. **Select target role:** Choose the desired technical career track.
3. **Analyze skills:** Compare detected skills with the role's predefined checklist.
4. **Set preparation time:** Specify the number of weeks and daily study hours.
5. **Generate strategy:** Send role, skill lists and study budget to Groq to generate a personalized Markdown roadmap.
6. **Review plan:** View weekly topics, daily schedules, project milestones and interview preparation guidance.

## Architecture

```mermaid
flowchart TD
    U[Student] --> F[React + Vite / Vercel]
    F -->|HTTPS REST API| B[Express + Node.js / Render]
    B --> P[PDF and DOCX text extraction]
    B --> S[Rule-based skill matching]
    S --> D[(MongoDB Atlas)]
    B -->|Role, skills and time budget| G[Groq LLM API]
    G -->|Markdown strategy| B
    B --> D
    B -->|Analysis and preparation plan| F
```

### Skill coverage calculation

```text
Skill coverage (%) = round((Matched checklist skills / Total checklist skills) × 100)
```

The skill engine normalizes resume text and matches known aliases with boundary-aware regular expressions. The score measures **resume mentions against a project-defined checklist**, not proficiency, ATS ranking, hiring probability or employer eligibility. A missing skill may simply be omitted from the resume.

### AI strategy generation

The backend sends structured role information, skill lists and a calculated study budget to Groq. The prompt requests a weekly roadmap with daily tasks, time allocations, project deliverables, interview topics and truthful resume suggestions. The backend validates inputs, checks for incomplete responses and verifies that every requested weekly heading is present in order. Generated time allocations and advice still require human review.

## Technology stack

| Layer | Technologies |
| --- | --- |
| Frontend | React, Vite, React Router, CSS |
| Markdown | react-markdown, remark-gfm |
| Backend | Node.js, Express, REST APIs |
| Database | MongoDB Atlas, Mongoose |
| Document processing | Multer, pdf-parse, Mammoth |
| AI | Groq OpenAI-compatible Chat Completions API |
| Configuration | dotenv, CORS |
| Deployment | Vercel, Render, GitHub |

## Project structure

```text
AI_Placement_Strategy_Generator/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── models/
│   │   ├── Analysis.js
│   │   └── Strategy.js
│   ├── routes/
│   │   ├── resumeRoutes.js
│   │   ├── analysisRoutes.js
│   │   └── strategyRoutes.js
│   ├── utils/
│   │   └── skillAnalysis.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── api.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── package.json
│   └── vercel.json
├── .gitignore
└── README.md
```

## Getting started

### Prerequisites

- Node.js 24 (matching the reported Render deployment runtime) and npm
- Git
- A MongoDB Atlas database and connection URI
- A Groq API key and an available model ID

### 1. Clone the repository

```bash
git clone https://github.com/Thareesh2311/AI_Placement_Strategy_Generator.git
cd AI_Placement_Strategy_Generator
```

If the repository is private, cloning requires authorized GitHub access.

### 2. Configure the backend (Windows PowerShell)

```powershell
cd backend
npm ci
Copy-Item .env.example .env
```

Edit `backend/.env`:

```dotenv
PORT=5001
NODE_ENV=development
CLIENT_URL=http://localhost:5173
MONGODB_URI=your_mongodb_connection_uri
GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=your_available_groq_model_id
```

Replace the placeholders with your own values. Configure Atlas network access for your development machine. Never commit actual credentials.

```powershell
npm run dev
```

Backend: <http://localhost:5001>  
Health check: <http://localhost:5001/api/health>

### 3. Configure the frontend

Open a separate terminal from the project root:

```powershell
cd frontend
npm ci
Copy-Item .env.example .env
```

Edit `frontend/.env`:

```dotenv
VITE_API_URL=http://localhost:5001
```

```powershell
npm run dev
```

Frontend: <http://localhost:5173>

## REST API reference

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/` | API service information |
| GET | `/api/health` | Backend and database connectivity status |
| GET | `/api/skills/roles` | Available career tracks |
| POST | `/api/resumes/upload` | Upload resume and extract text |
| POST | `/api/skills/analyze` | Analyze resume skills and save results |
| POST | `/api/strategies/generate` | Generate and save an AI preparation strategy |

### Resume upload

Content type: `multipart/form-data`; file field: `resume`.

```powershell
curl.exe -X POST http://localhost:5001/api/resumes/upload -F "resume=@resume.pdf"
```

### Skill analysis

`POST /api/skills/analyze` — JSON body:

```json
{
  "text": "Python, SQL, Pandas, Machine Learning",
  "roleId": "data-scientist"
}
```

Returns detected, matched, missing and additional skills, coverage percentage and a saved `analysisId`.

### Strategy generation

`POST /api/strategies/generate` — JSON body:

```json
{
  "analysisId": "REPLACE_WITH_ANALYSIS_ID",
  "weeks": 4,
  "dailyHours": 2
}
```

Use the actual analysis ID from the previous response. Returns a strategy ID and Markdown plan content.

## Deployment

The application uses separate frontend and backend hosting services.

| Service | Configuration |
| --- | --- |
| Render | Node web service; root `backend`; build `npm ci`; start `npm start`; health path `/api/health` |
| Vercel | Vite; root `frontend`; install `npm ci`; build `npm run build`; output `dist` |
| MongoDB Atlas | Cloud database with authorized network access |

**Render environment variables:** `MONGODB_URI`, `GROQ_API_KEY`, `GROQ_MODEL`, `NODE_ENV=production`, and `CLIENT_URL=https://frontend-chi-seven-95.vercel.app`. Render provides `PORT` automatically.

**Vercel environment variable:**

```dotenv
VITE_API_URL=https://ai-placement-strategy-backend.onrender.com
```

The Vercel SPA rewrite configuration supports client-side route refreshes. After changing environment variables, redeploy the affected service. Free hosting may introduce cold starts and AI provider quota limits.

## Privacy and security

- Resume files are processed in memory rather than permanently uploaded to disk by the resume endpoint.
- Extracted resume text is returned to the frontend and stored in the browser session.
- MongoDB stores skill analysis results and generated strategies; the original resume text is not part of the analysis schema.
- Groq receives the selected role, skill lists and study budget instead of the original resume document.
- The deployment preparation included basic security headers, API rate limiting and environment-based CORS configuration.
- Actual API keys and database credentials belong only in private environment variables, never in Git or frontend builds.
- The current project is intended as a demonstration; authentication, per-user ownership checks and a database retention policy are not implemented in the inspected source.

## Testing and validation

Run frontend checks from `frontend/`:

```powershell
npm run lint
npm run build
```

Manually verify the following using a non-sensitive sample resume:

- Backend health endpoint and database connectivity.
- Valid PDF and DOCX extraction; rejection of unsupported or oversized files.
- Role selection and skill coverage calculation.
- Strategy generation with valid preparation settings.
- Direct navigation and refresh on hosted frontend routes.

Local functional checks and the production build were reported as passing during deployment preparation. Full automated testing and independent live end-to-end verification are not claimed.

## Current limitations and future scope

- Image-only scanned resumes require OCR, which is not currently included.
- Keyword-based matching does not verify skill proficiency or capture every semantic variation.
- Career checklists are illustrative, not live employer requirements.
- AI-generated schedules may contain errors and should be reviewed before use.
- Authentication, stronger API abuse protection, automated tests and dependency vulnerability remediation are future improvements.
- Potential extensions include semantic skill matching, downloadable preparation plans and user-owned strategy history.

## Author

**Gatti Thareesh Kumar**  
GitHub: [Thareesh2311](https://github.com/Thareesh2311)

---

Built to help students prepare for technical placements with clearer goals, practical projects and structured learning schedules.
