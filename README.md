# Zenve Intelligence Engine (ZIE)

Zenve Intelligence Engine is a high-performance Business Intelligence and Analytics platform for Zenve Pets Healthcare. It provides real-time sales performance tracking, machine learning prediction models, pipeline analytics, and executive telemetry dashboards.

---

## 🏗️ System Architecture

- **Backend**: FastAPI (Python 3.10+) asynchronous API server powered by SQLAlchemy ORM, Pydantic data schemas, and Uvicorn.
- **Frontend**: Vite + React 18 single-page application with modular dynamic analytics panels and dashboard visualizations.
- **Database**: MySQL relational database storing sales records, metrics telemetry, and ML inference logs.

---

## 🚀 Quick Start Guide

### 1. Backend Setup
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

Run the backend server:
```bash
uvicorn app.main:app --reload --port 8000
```
- API Base URL: `http://127.0.0.1:8000`
- Interactive OpenAPI Docs: `http://127.0.0.1:8000/api/docs`

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
- Local Web Server: `http://localhost:3001`

---

## 📂 Project Structure

```
intelligence_engine/
├── backend/
│   ├── app/
│   │   ├── api/          # API Endpoint routes (v1)
│   │   ├── core/         # Core configuration & database connection
│   │   ├── models/       # SQLAlchemy database models
│   │   ├── schemas/      # Pydantic validation schemas
│   │   ├── services/     # Business logic & ML pipeline services
│   │   ├── utils/        # Export & helper utilities
│   │   ├── scripts/      # Database seeding scripts
│   │   └── main.py       # FastAPI application entry point
│   ├── tests/            # Pytest test suite
│   ├── requirements.txt  # Python package dependencies
│   └── Dockerfile
├── frontend/
│   ├── public/           # Static assets, scripts, and CSS
│   ├── src/
│   │   ├── components/   # UI components
│   │   ├── hooks/        # React hooks
│   │   ├── services/     # API integration services
│   │   └── utils/        # Helper utilities & constants
│   ├── package.json
│   ├── vite.config.js
│   └── Dockerfile
└── database/
    └── init/             # Database initialization SQL scripts
```

---

## 🧪 Testing

Run backend tests using `pytest`:
```bash
cd backend
source .venv/bin/activate
pytest tests/
```

---

## 📄 License
Internal proprietary software for Zenve Healthcare Inc.
