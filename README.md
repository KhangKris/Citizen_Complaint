# Smart City Citizen Report System

A complete full-stack solution for intelligent city management using FastAPI, SQLite, and React Native (Expo).

## Project Structure

```
smart-city-app/
│
├── mobile/        (React Native app)
│   ├── app/       (Expo Router screens)
│   ├── context/   (State management)
│   └── services/  (API client)
│
├── server/        (FastAPI backend)
│   ├── main.py    (Endpoints)
│   ├── models.py  (SQLAlchemy models)
│   └── ai_engine.py (NLP Logic)
│
└── requirements.txt (Python dependencies)
```

## Features

- **AI Classification**: Automatically categorizes reports into Infrastructure, Lighting, Environment, Traffic, Public Safety, or Other.
- **Emergency Detection**: Scans for keywords (fire, accident, etc.) in English and Vietnamese to assign high priority.
- **Duplicate Detection**: Uses semantic similarity to flag potential duplicate reports.
- **IoT-Ready Dashboard**: Admin dashboard with real-time stats and report management.

## Installation

### 1. Backend Setup
```bash
# Navigate to root
pip install -r server/requirements.txt
python3 -m uvicorn server.main:app --reload
```

### 2. Mobile Setup
```bash
cd mobile
npm install
npx expo start
```

## How to Run Locally

1. Start the FastAPI server first. It will download the necessary AI models on the first run.
2. Ensure the `API_URL` in `mobile/services/api.js` matches your server's address (default is `http://127.0.0.1:8000`).
3. Run the Expo app and open it in your preferred environment (iOS, Android, or Web).

## Tech Stack

- **Frontend**: React Native, Expo, Axios, Context API.
- **Backend**: FastAPI, SQLite, SQLAlchemy.
- **AI**: HuggingFace Transformers (BART for classification), Sentence-Transformers for similarity.
